import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import type { PublicAccount } from '../auth/auth.service.js';
import { LearningProjectsService } from './learning-projects.service.js';

type AuthenticatedRequest = Request & { user: PublicAccount };
@ApiTags('learning-projects')
@Controller('learning/projects')
export class LearningProjectsController {
  constructor(private readonly projects: LearningProjectsService) {}

  @Get()
  list(@Req() request: AuthenticatedRequest, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.projects.list(request.user.id, page === undefined ? 1 : Number(page), limit === undefined ? 20 : Number(limit));
  }

  @Post()
  @ApiBody({ schema: { type: 'object', required: ['schemaVersion', 'project', 'requirements', 'architecture'], properties: { schemaVersion: { type: 'integer', enum: [1, 2] }, project: { type: 'object' }, requirements: { type: 'object' }, architecture: { type: 'object' }, acceptanceCriteria: { type: 'array' }, milestones: { type: 'array' }, createdAt: { type: 'string', format: 'date-time' } } } })
  create(@Req() request: AuthenticatedRequest, @Body() body: unknown) {
    return this.projects.create(request.user.id, body);
  }

  @Get(':id')
  get(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.projects.get(request.user.id, id);
  }

  @Put(':id')
  @ApiBody({ schema: { type: 'object', required: ['revision', 'blueprint'], properties: { revision: { type: 'integer', minimum: 1 }, blueprint: { type: 'object' } } } })
  update(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.projects.update(request.user.id, id, body);
  }

  @Delete(':id')
  remove(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Query('revision') revision: string) {
    return this.projects.remove(request.user.id, id, Number(revision));
  }

  @Get(':id/session')
  getSession(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.projects.getSession(request.user.id, id);
  }

  @Put(':id/session')
  @ApiBody({ schema: { type: 'object', required: ['revision', 'payload'], properties: { revision: { type: 'integer', minimum: 0, description: '0 creates the first session revision' }, payload: { type: 'object' } } } })
  putSession(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() body: unknown) {
    return this.projects.putSession(request.user.id, id, body);
  }
}
