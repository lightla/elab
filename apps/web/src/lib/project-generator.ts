import { projectBlueprintSchema, type ProjectBlueprint } from './project-blueprint';

export type GeneratedProjectFile = { path: string; content: string };

const encoder = new TextEncoder();

export function validateGeneratedPaths(paths: string[]) {
  if (paths.length === 0 || paths.length > 40) throw new Error('Số lượng file sinh ra nằm ngoài giới hạn cho phép.');
  const seen = new Set<string>();
  for (const rawPath of paths) {
    if (!rawPath || rawPath.length > 240 || rawPath.startsWith('/') || rawPath.includes(String.fromCharCode(92)) || /[\u0000-\u001f\u007f]/.test(rawPath) || /^[a-z]:/i.test(rawPath)) {
      throw new Error('Đường dẫn file không hợp lệ.');
    }
    const segments = rawPath.split('/');
    const reservedWindowsName = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\..*)?$/i;
    if (segments.some((segment) =>
      !segment || segment === '.' || segment === '..' ||
      !/^[A-Za-z0-9._-]+$/.test(segment) || /[. ]$/.test(segment) ||
      reservedWindowsName.test(segment)
    )) {
      throw new Error('Đường dẫn file chứa segment không an toàn hoặc không portable.');
    }
    const normalizedPath = rawPath.toLowerCase();
    if (seen.has(normalizedPath)) throw new Error('Blueprint tạo ra đường dẫn file trùng nhau hoặc khác chữ hoa/thường.');
    seen.add(normalizedPath);
  }
  return true;
}

export function validateGeneratedFiles(files: GeneratedProjectFile[]) {
  validateGeneratedPaths(files.map((file) => file.path));
  let totalBytes = 0;
  for (const file of files) {
    if (typeof file.content !== 'string' || file.content.includes('\0')) throw new Error('Nội dung file sinh ra không hợp lệ.');
    totalBytes += encoder.encode(file.content).byteLength;
  }
  if (totalBytes > 500_000) throw new Error('Starter vượt quá giới hạn dung lượng 500 KB.');
  return { fileCount: files.length, totalBytes };
}

const reservedIdentifiers = new Set(['await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else', 'enum', 'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'import', 'in', 'instanceof', 'new', 'null', 'return', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield', 'implements', 'interface', 'let', 'package', 'private', 'protected', 'public', 'static']);
const safeIdentifier = (value: string) => /^[A-Za-z][A-Za-z0-9_]*$/.test(value) && !reservedIdentifiers.has(value);
const safeApiPath = (value: string) => { const parts = value.split('/'); return parts[0] === '' && parts[1] === 'api' && parts.slice(2).every((part) => /^[A-Za-z0-9_-]+$/.test(part) || /^:[A-Za-z][A-Za-z0-9_]*$/.test(part)); };
const safeWebRoute = (value: string) => value === '/' || (value.startsWith('/') && value.slice(1).split('/').every((part) => /^[A-Za-z0-9_-]+$/.test(part)));

export function validateBlueprintForGeneration(input: unknown): ProjectBlueprint {
  const parsed = projectBlueprintSchema.safeParse(input);
  if (!parsed.success) throw new Error('Blueprint không hợp lệ hoặc chưa được cập nhật.');
  const blueprint = parsed.data;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(blueprint.project.slug)) throw new Error('Tên thư mục project không an toàn.');
  for (const entity of blueprint.architecture.entities) {
    if (!safeIdentifier(entity.name) || entity.fields.some((field) => !safeIdentifier(field.name))) {
      throw new Error('Tên entity/field chỉ được chứa chữ, số và dấu gạch dưới; phải bắt đầu bằng chữ.');
    }
  }
  if (blueprint.architecture.apiEndpoints.some((endpoint) => !safeApiPath(endpoint.path))) {
    throw new Error('API path chứa ký tự không được hỗ trợ bởi starter template.');
  }
  if (blueprint.architecture.routes.some((route) => !safeWebRoute(route.path))) {
    throw new Error('Web route chứa ký tự không được hỗ trợ bởi starter template.');
  }
  return blueprint;
}

function toComponentName(value: string) {
  const parts = value.split(/[^A-Za-z0-9]+/).filter(Boolean);
  return parts.map((part) => part[0].toUpperCase() + part.slice(1)).join('') || 'GeneratedScreen';
}

function safeJson(value: unknown) {
  return JSON.stringify(value, null, 2);
}

function escapeJsxText(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/{/g, '&#123;').replace(/}/g, '&#125;');
}

function tsType(type: ProjectBlueprint['architecture']['entities'][number]['fields'][number]['type']) {
  if (type === 'number') return 'number';
  if (type === 'boolean') return 'boolean';
  return 'string';
}

function entityTypeSource(blueprint: ProjectBlueprint) {
  const entity = blueprint.architecture.entities[0];
  const lines = [`export type ${entity.name} = {`, ...entity.fields.map((field) => `  ${field.name}: ${tsType(field.type)};`), '};'];
  return lines.join(String.fromCharCode(10)) + String.fromCharCode(10);
}

export function buildStarterFiles(input: ProjectBlueprint): GeneratedProjectFile[] {
  const blueprint = validateBlueprintForGeneration(input);
  const projectName = blueprint.project.name;
  const features = blueprint.requirements.coreFeatures;
  const entity = blueprint.architecture.entities[0];
  const entityType = entityTypeSource(blueprint);
  const entityFields = entity.fields.map((field) => ({ name: field.name, type: field.type, required: field.required, description: field.description }));
  const screenRows = blueprint.architecture.routes.map((route) => ({ path: route.path, screen: route.screen, purpose: route.purpose }));
  const apiRows = blueprint.architecture.apiEndpoints.map((endpoint) => ({ method: endpoint.method, path: endpoint.path, purpose: endpoint.purpose, request: endpoint.request, response: endpoint.response, statusCodes: endpoint.statusCodes }));
  const apiResource = blueprint.architecture.apiEndpoints[0]?.path.split('/').filter(Boolean)[1] ?? 'items';
  if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(apiResource) || blueprint.architecture.apiEndpoints.some((endpoint) => endpoint.path.split('/').filter(Boolean)[1] !== apiResource)) {
    throw new Error('Các API endpoint phải dùng chung một resource path an toàn.');
  }
  const webFiles: GeneratedProjectFile[] = [
    {
      path: 'apps/web/package.json',
      content: safeJson({ name: 'web', private: true, scripts: { dev: 'next dev --port 3000', build: 'next build', start: 'next start' }, dependencies: { next: '^16.0.0', react: '^19.0.0', 'react-dom': '^19.0.0' }, devDependencies: { '@types/node': '^22.0.0', '@types/react': '^19.0.0', '@types/react-dom': '^19.0.0', typescript: '^5.0.0' } }),
    },
    {
      path: 'apps/web/tsconfig.json',
      content: safeJson({ compilerOptions: { target: 'ES2017', lib: ['dom', 'dom.iterable', 'esnext'], allowJs: true, skipLibCheck: true, strict: true, noEmit: true, esModuleInterop: true, module: 'esnext', moduleResolution: 'bundler', resolveJsonModule: true, isolatedModules: true, jsx: 'preserve', incremental: true, plugins: [{ name: 'next' }], paths: { '@/*': ['./src/*'] } }, include: ['next-env.d.ts', '.next/types/**/*.ts', '**/*.ts', '**/*.tsx'], exclude: ['node_modules'] }),
    },
    { path: 'apps/web/next.config.ts', content: 'import type { NextConfig } from "next";\nconst nextConfig: NextConfig = {};\nexport default nextConfig;\n' },
    { path: 'apps/web/src/app/layout.tsx', content: `import type { ReactNode } from 'react';\nimport './globals.css';\nexport const metadata = { title: ${JSON.stringify(projectName)}, description: ${JSON.stringify(blueprint.project.description)} };\nexport default function RootLayout({ children }: { children: ReactNode }) { return <html lang="vi"><body>{children}</body></html>; }\n` },
    { path: 'apps/web/src/app/globals.css', content: '*,*::before,*::after{box-sizing:border-box}body{margin:0;background:#f3f5f7;color:#17212b;font-family:Arial,sans-serif}main{max-width:880px;margin:0 auto;padding:48px 24px}section{background:#fbfcfd;border:1px solid #dbe2e8;border-radius:16px;padding:24px;margin-top:20px}li{margin:10px 0}.muted{color:#526273}\n' },
    { path: 'apps/web/src/app/page.tsx', content: `const features = ${safeJson(features)};\nconst entity = ${safeJson({ name: entity.name, description: entity.description, fields: entityFields })};\nconst routes = ${safeJson(screenRows)};\nconst endpoints: { method: string; path: string; purpose: string; request: string[]; response: string[]; statusCodes: number[] }[] = ${safeJson(apiRows)};\nexport default function HomePage() { return <main><p className="muted">PROJECT STARTER · ${blueprint.project.slug}</p><h1>${escapeJsxText(projectName)}</h1><p className="muted">${escapeJsxText(blueprint.project.description)}</p><section><h2>Chức năng cốt lõi</h2><ul>{features.map((feature: string) => <li key={feature}>{feature}</li>)}</ul></section><section><h2>Domain model: {entity.name}</h2><p>{entity.description}</p><ul>{entity.fields.map((field: {name:string;type:string;required:boolean;description:string}) => <li key={field.name}><strong>{field.name}</strong> · {field.type} · {field.required ? 'bắt buộc' : 'tùy chọn'} — {field.description}</li>)}</ul></section><section><h2>Màn hình</h2><ul>{routes.map((route: {path:string;screen:string;purpose:string}) => <li key={route.path}><code>{route.path}</code> — {route.screen}: {route.purpose}</li>)}</ul></section><section><h2>API contract</h2><ul>{endpoints.map((api: {method:string;path:string;purpose:string}) => <li key={api.method+api.path}><code>{api.method} {api.path}</code> — {api.purpose}</li>)}</ul></section><section><h2>Bước tiếp theo</h2><p>Đọc README, chạy ứng dụng và triển khai từng chức năng theo Blueprint.</p></section></main>; }\n` },
    { path: `apps/web/src/lib/${entity.name.toLowerCase()}.ts`, content: entityType },
  ];

  const backendFiles: GeneratedProjectFile[] = blueprint.architecture.apiEndpoints.length
    ? [
        {
          path: 'apps/api/package.json',
          content: safeJson({ name: 'api', private: true, scripts: { dev: 'nest start --watch', build: 'nest build', start: 'node dist/main' }, dependencies: { '@nestjs/common': '^12.0.1', '@nestjs/core': '^12.0.1', '@nestjs/platform-express': '^12.0.1', 'reflect-metadata': '^0.2.0', rxjs: '^7.8.0' }, devDependencies: { '@nestjs/cli': '^10.0.0', '@types/node': '^22.0.0', typescript: '^5.0.0' } }),
        },
        { path: 'apps/api/tsconfig.json', content: safeJson({ compilerOptions: { module: 'commonjs', declaration: true, removeComments: true, emitDecoratorMetadata: true, experimentalDecorators: true, allowSyntheticDefaultImports: true, target: 'ES2021', sourceMap: true, outDir: './dist', baseUrl: './', incremental: true, strictNullChecks: true, noImplicitAny: true, skipLibCheck: true }, include: ['src/**/*.ts'] }) },
        { path: 'apps/api/src/main.ts', content: "import 'reflect-metadata';\nimport { NestFactory } from '@nestjs/core';\nimport { AppModule } from './app.module';\nasync function bootstrap() { const app = await NestFactory.create(AppModule); app.setGlobalPrefix('api'); await app.listen(Number(process.env.PORT ?? 3001)); }\nvoid bootstrap();\n" },
        { path: 'apps/api/src/app.module.ts', content: "import { Module } from '@nestjs/common';\nimport { ItemsModule } from './items/items.module';\n@Module({ imports: [ItemsModule] }) export class AppModule {}\n" },
        { path: 'apps/api/src/items/items.module.ts', content: "import { Module } from '@nestjs/common';\nimport { ItemsController } from './items.controller';\nimport { ItemsService } from './items.service';\n@Module({ controllers: [ItemsController], providers: [ItemsService] }) export class ItemsModule {}\n" },
        { path: 'apps/api/src/items/items.controller.ts', content: `import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';\nimport { ItemsService } from './items.service';\n@Controller('${apiResource}') export class ItemsController { constructor(private readonly items: ItemsService) {} @Get() list() { return this.items.list(); } @Post() create(@Body() body: Record<string, unknown>) { return this.items.create(body); } @Patch(':id') update(@Param('id') id: string, @Body() body: Record<string, unknown>) { return this.items.update(id, body); } @Delete(':id') @HttpCode(204) remove(@Param('id') id: string) { this.items.remove(id); } }\n` },
        { path: 'apps/api/src/items/item.model.ts', content: entityType },
        { path: 'apps/api/src/items/items.service.ts', content: `import { Injectable } from '@nestjs/common';\nimport type { ${entity.name} } from './item.model';\n@Injectable() export class ItemsService { private readonly items: ${entity.name}[] = []; list(): ${entity.name}[] { return this.items; } create(input: Partial<${entity.name}>): ${entity.name} { const item = { ...input, id: String(Date.now()) } as ${entity.name}; this.items.push(item); return item; } update(id: string, input: Partial<${entity.name}>) { const index = this.items.findIndex((item) => String(item.id) === id); if (index < 0) return undefined; this.items[index] = { ...this.items[index], ...input }; return this.items[index]; } remove(id: string) { const index = this.items.findIndex((item) => String(item.id) === id); if (index >= 0) this.items.splice(index, 1); } }\n` },
      ]
    : [];

  const routeFiles: GeneratedProjectFile[] = blueprint.architecture.routes.filter((route) => route.path !== '/').map((route) => ({ path: `apps/web/src/app/${route.path.slice(1).split('/').join('/')}/page.tsx`, content: `export default function ${toComponentName(route.screen)}Page() { return <main><h1>${escapeJsxText(route.screen)}</h1><p>${escapeJsxText(route.purpose)}</p><p>Tiếp tục triển khai màn hình này theo Blueprint.</p></main>; }` + String.fromCharCode(10) }));

  const rootFiles: GeneratedProjectFile[] = [
    { path: 'package.json', content: safeJson({ name: blueprint.project.slug, private: true, scripts: { 'dev:web': 'pnpm --filter web dev', ...(backendFiles.length ? { 'dev:api': 'pnpm --filter api dev' } : {}), build: 'pnpm -r build' } }) },
    { path: 'pnpm-workspace.yaml', content: "packages:\n  - 'apps/*'\n" },
    { path: 'README.md', content: `# ${projectName}\n\n${blueprint.project.description}\n\n## Bắt đầu\n\nYêu cầu: Node.js 20+ và pnpm.\n\n- Cài dependencies: \`pnpm install\`\n- Chạy frontend: \`pnpm dev:web\`\n${backendFiles.length ? '- Chạy backend trong terminal khác: `pnpm dev:api` (API port 3001, prefix /api).\n' : ''}\n## Chức năng\n\n${features.map((feature) => `- [ ] ${feature}`).join('\n')}\n\n## Blueprint\n\nXem \`project-blueprint.json\` để đọc requirements, kiến trúc và acceptance criteria.\n\n## Lưu ý học tập\n\nAPI mẫu dùng in-memory array để tập trung vào controller/service. Dữ liệu sẽ mất khi restart; hãy thay bằng repository/database khi đã hiểu luồng cơ bản.\n` },
    { path: 'project-blueprint.json', content: safeJson(blueprint) },
  ];
  const files = [...rootFiles, ...webFiles, ...routeFiles, ...backendFiles];
  validateGeneratedFiles(files);
  return files;
}

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function write16(view: DataView, offset: number, value: number) { view.setUint16(offset, value, true); }
function write32(view: DataView, offset: number, value: number) { view.setUint32(offset, value >>> 0, true); }

export function createProjectZip(files: GeneratedProjectFile[]) {
  validateGeneratedFiles(files);
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = encoder.encode(file.path);
    const data = encoder.encode(file.content);
    const crc = crc32(data);
    const local = new Uint8Array(30 + name.length + data.length);
    const localView = new DataView(local.buffer);
    write32(localView, 0, 0x04034b50); write16(localView, 4, 20); write16(localView, 6, 0x0800);
    write16(localView, 8, 0); write16(localView, 10, 0); write16(localView, 12, 0);
    write32(localView, 14, crc); write32(localView, 18, data.length); write32(localView, 22, data.length);
    write16(localView, 26, name.length); write16(localView, 28, 0);
    local.set(name, 30); local.set(data, 30 + name.length);
    localParts.push(local);

    const central = new Uint8Array(46 + name.length);
    const centralView = new DataView(central.buffer);
    write32(centralView, 0, 0x02014b50); write16(centralView, 4, 20); write16(centralView, 6, 20);
    write16(centralView, 8, 0x0800); write16(centralView, 10, 0);
    write16(centralView, 12, 0); write16(centralView, 14, 0);
    write32(centralView, 16, crc); write32(centralView, 20, data.length); write32(centralView, 24, data.length);
    write16(centralView, 28, name.length); write16(centralView, 30, 0); write16(centralView, 32, 0);
    write16(centralView, 34, 0); write16(centralView, 36, 0); write32(centralView, 38, 0); write32(centralView, 42, offset);
    central.set(name, 46); centralParts.push(central);
    offset += local.length;
  }
  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  write32(endView, 0, 0x06054b50); write16(endView, 4, 0); write16(endView, 6, 0);
  write16(endView, 8, files.length); write16(endView, 10, files.length);
  write32(endView, 12, centralSize); write32(endView, 16, offset); write16(endView, 20, 0);
  const total = offset + centralSize + end.length;
  const archive = new Uint8Array(total);
  let cursor = 0;
  for (const part of [...localParts, ...centralParts, end]) { archive.set(part, cursor); cursor += part.length; }
  return archive;
}
