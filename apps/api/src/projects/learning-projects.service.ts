import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type LearningProject } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { validateBlueprint, validateProjectMutation, validateSessionMutation } from './project-validation.js';

const PROJECT_LIMIT = 50;
const toJson = (value: unknown) => JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

@Injectable()
export class LearningProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(ownerAccountId: string, page = 1, limit = 20) {
    if (!Number.isSafeInteger(page) || page < 1 || page > 10000 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
      throw new BadRequestException('page/limit không hợp lệ (page 1–10000, limit tối đa 50)');
    }
    const where = { ownerAccountId, deletedAt: null };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.learningProject.findMany({ where, orderBy: { updatedAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      this.prisma.learningProject.count({ where }),
    ]);
    return { items, page, limit, total };
  }

  async create(ownerAccountId: string, input: unknown) {
    const metadata = validateBlueprint(input);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const count = await tx.learningProject.count({ where: { ownerAccountId, deletedAt: null } });
        if (count >= PROJECT_LIMIT) throw new ConflictException(`Mỗi tài khoản tối đa ${PROJECT_LIMIT} project`);
        return tx.learningProject.create({
          data: { ownerAccountId, slug: metadata.slug, name: metadata.name, blueprint: toJson(input), schemaVersion: metadata.schemaVersion as number },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException('Project slug đã tồn tại trong tài khoản');
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') throw new ConflictException('Quota thay đổi đồng thời; vui lòng thử lại');
      throw error;
    }
  }

  private assertProjectId(id: string) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new NotFoundException('Không tìm thấy project');
  }

  private async owned(ownerAccountId: string, id: string): Promise<LearningProject> {
    this.assertProjectId(id);
    const project = await this.prisma.learningProject.findFirst({ where: { id, ownerAccountId, deletedAt: null } });
    if (!project) throw new NotFoundException('Không tìm thấy project');
    return project;
  }

  async get(ownerAccountId: string, id: string) {
    return this.owned(ownerAccountId, id);
  }

  async update(ownerAccountId: string, id: string, body: unknown) {
    this.assertProjectId(id);
    const input = validateProjectMutation(body);
    let result: { count: number };
    try {
      result = await this.prisma.learningProject.updateMany({
      where: { id, ownerAccountId, deletedAt: null, revision: input.revision },
      data: { blueprint: toJson(input.blueprint), schemaVersion: input.schemaVersion, slug: input.slug, name: input.name, revision: { increment: 1 } },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException('Project slug đã tồn tại trong tài khoản');
      throw error;
    }
    if (!result.count) {
      const exists = await this.prisma.learningProject.findFirst({ where: { id, ownerAccountId, deletedAt: null }, select: { id: true } });
      if (!exists) throw new NotFoundException('Không tìm thấy project');
      throw new ConflictException('Project đã thay đổi; tải phiên bản mới trước khi lưu');
    }
    return this.owned(ownerAccountId, id);
  }

  async remove(ownerAccountId: string, id: string, revision: number) {
    this.assertProjectId(id);
    if (!Number.isSafeInteger(revision) || revision < 1) throw new ConflictException('Cần revision hiện tại để xóa');
    const result = await this.prisma.learningProject.updateMany({
      where: { id, ownerAccountId, deletedAt: null, revision },
      data: { deletedAt: new Date(), revision: { increment: 1 } },
    });
    if (!result.count) {
      const exists = await this.prisma.learningProject.findFirst({ where: { id, ownerAccountId, deletedAt: null }, select: { id: true } });
      if (!exists) throw new NotFoundException('Không tìm thấy project');
      throw new ConflictException('Project đã thay đổi; tải phiên bản mới trước khi xóa');
    }
    return { ok: true };
  }

  async getSession(ownerAccountId: string, projectId: string) {
    await this.owned(ownerAccountId, projectId);
    const session = await this.prisma.learningProjectSession.findUnique({
      where: { ownerAccountId_projectId: { ownerAccountId, projectId } },
    });
    return session ?? { projectId, revision: 0, payload: null };
  }

  async putSession(ownerAccountId: string, projectId: string, body: unknown) {
    await this.owned(ownerAccountId, projectId);
    const input = validateSessionMutation(body);
    if (input.revision === 0) {
      try {
        return await this.prisma.learningProjectSession.create({
          data: { ownerAccountId, projectId, payload: toJson(input.payload) },
        });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException('Session đã được tạo ở phiên khác; tải lại trước khi lưu');
        throw error;
      }
    }
    const result = await this.prisma.learningProjectSession.updateMany({
      where: { ownerAccountId, projectId, revision: input.revision },
      data: { payload: toJson(input.payload), revision: { increment: 1 } },
    });
    if (!result.count) {
      const exists = await this.prisma.learningProjectSession.findUnique({ where: { ownerAccountId_projectId: { ownerAccountId, projectId } }, select: { id: true } });
      if (!exists) throw new ConflictException('Session chưa tồn tại; tải lại trước khi lưu');
      throw new ConflictException('Session đã thay đổi; tải phiên bản mới trước khi lưu');
    }
    return this.prisma.learningProjectSession.findUniqueOrThrow({
      where: { ownerAccountId_projectId: { ownerAccountId, projectId } },
    });
  }
}
