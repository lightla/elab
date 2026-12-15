import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AuthModule } from '../auth/auth.module.js';
import { LabModule } from './lab.module.js';

describe('Lab HTTP with global auth guard', () => {
  let app: INestApplication;
  let base: string;
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AuthModule, LabModule],
    }).compile();
    app = module.createNestApplication();
    await app.listen(0, '127.0.0.1');
    base = await app.getUrl();
  });
  afterAll(async () => {
    await app?.close();
  });
  const send = (path: string, method = 'GET', body?: unknown) =>
    fetch(`${base}/lab/${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  it('allows anonymous CRUD and emits empty 204 responses', async () => {
    const list = await send('notes');
    expect(list.status).toBe(200);
    expect(await list.json()).toHaveLength(2);
    const created = await send('notes', 'POST', {
      title: '  HTTP note  ',
      content: 'example',
    });
    expect(created.status).toBe(201);
    const note = await created.json();
    expect(note).toMatchObject({ title: 'HTTP note', completed: false });
    expect(await (await send(`notes/${note.id}`)).json()).toEqual(note);
    const updated = await send(`notes/${note.id}`, 'PATCH', {
      completed: true,
    });
    expect(updated.status).toBe(200);
    expect(await updated.json()).toEqual({ ...note, completed: true });
    const deleted = await send(`notes/${note.id}`, 'DELETE');
    expect(deleted.status).toBe(204);
    expect(await deleted.text()).toBe('');
    for (const method of ['GET', 'PATCH', 'DELETE']) {
      expect(
        (
          await send(
            `notes/${note.id}`,
            method,
            method === 'PATCH' ? { title: 'valid' } : undefined,
          )
        ).status,
      ).toBe(404);
    }
  });

  it('rejects invalid bodies over HTTP', async () => {
    for (const body of [
      { title: ' ' },
      { title: 'x', id: 'override' },
      { title: 'x', content: 'a'.repeat(2001) },
      { title: 'x', completed: 'true' },
      [],
    ]) {
      expect((await send('notes', 'POST', body)).status).toBe(400);
    }
    expect(
      (await send('notes/note-1', 'PATCH', { unexpected: true })).status,
    ).toBe(400);
  });

  it('exposes learning controls and a static architectural trace', async () => {
    expect((await send('notes?fail=true')).status).toBe(503);
    expect((await send('notes?fail=false&delayMs=1')).status).toBe(200);
    expect((await send('notes?delayMs=bad')).status).toBe(400);
    const response = await send('architecture');
    expect(response.status).toBe(200);
    const architecture = await response.json();
    expect(
      architecture.trace.map((step: { layer: string }) => step.layer),
    ).toEqual(['controller', 'service', 'repository']);
    expect(await (await send('architecture')).json()).toEqual(architecture);
  });

  it('documents explicit note response schemas and delete status', () => {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().build(),
    );
    expect(document.paths['/lab/notes'].get?.responses['200']).toMatchObject({
      content: {
        'application/json': {
          schema: {
            type: 'array',
            items: { $ref: '#/components/schemas/NoteDto' },
          },
        },
      },
    });
    expect(document.paths['/lab/notes'].post?.responses['201']).toMatchObject({
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/NoteDto' },
        },
      },
    });
    expect(
      document.paths['/lab/notes/{id}'].patch?.responses['200'],
    ).toMatchObject({
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/NoteDto' },
        },
      },
    });
    expect(
      document.paths['/lab/notes/{id}'].delete?.responses['204'],
    ).toBeDefined();
  });
});
