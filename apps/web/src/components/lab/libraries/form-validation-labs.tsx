'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type BookTitleForm = {
  title: string;
};

function ControlledStatePanel() {
  const id = useId();
  const inputId = `${id}-controlled-title`;
  const errorId = `${id}-controlled-error`;

  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  const renderCount = useRef(0);
  const badgeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    renderCount.current += 1;
    if (badgeRef.current) {
      badgeRef.current.textContent = String(renderCount.current);
    }
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Nhập tên sách');
      setSubmittedTitle(null);
      return;
    }
    if (trimmed.length < 3) {
      setError('Ít nhất 3 ký tự');
      setSubmittedTitle(null);
      return;
    }
    setError(null);
    setSubmittedTitle(trimmed);
  }

  return (
    <div className="flex flex-col justify-between space-y-4 rounded-lg bg-background p-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            Controlled (<code>useState</code>)
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
            <span>Số lần render:</span>
            <span
              ref={badgeRef}
              className="font-mono font-semibold text-primary"
            >
              1
            </span>
          </span>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor={inputId}
              className="block text-sm font-medium text-foreground"
            >
              Tên sách
            </label>
            <Input
              id={inputId}
              type="text"
              value={title}
              placeholder="Ví dụ: Thiết kế hệ thống"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError(null);
              }}
            />
            {error ? (
              <p
                id={errorId}
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {error}
              </p>
            ) : null}
          </div>

          <Button type="submit" size="sm">
            Lưu vào thư viện
          </Button>
        </form>
      </div>

      <div
        role="status"
        className="rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground"
      >
        {submittedTitle ? (
          <span className="text-foreground">
            Đã thêm sách: <strong>{submittedTitle}</strong>
          </span>
        ) : (
          <span>Gõ từng ký tự để quan sát bộ đếm render tăng liên tục.</span>
        )}
      </div>
    </div>
  );
}

function RhfUncontrolledPanel() {
  const id = useId();
  const inputId = `${id}-rhf-title`;
  const errorId = `${id}-rhf-error`;

  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookTitleForm>({
    defaultValues: { title: '' },
  });

  const renderCount = useRef(0);
  const badgeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    renderCount.current += 1;
    if (badgeRef.current) {
      badgeRef.current.textContent = String(renderCount.current);
    }
  });

  function onSubmit(values: BookTitleForm) {
    setSubmittedTitle(values.title.trim());
  }

  return (
    <div className="flex flex-col justify-between space-y-4 rounded-lg bg-background p-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            Uncontrolled (<code>react-hook-form</code>)
          </h3>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
            <span>Số lần render:</span>
            <span
              ref={badgeRef}
              className="font-mono font-semibold text-primary"
            >
              1
            </span>
          </span>
        </div>

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor={inputId}
              className="block text-sm font-medium text-foreground"
            >
              Tên sách
            </label>
            <Input
              id={inputId}
              type="text"
              placeholder="Ví dụ: Thiết kế hệ thống"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? errorId : undefined}
              {...register('title', {
                required: 'Nhập tên sách',
                minLength: { value: 3, message: 'Ít nhất 3 ký tự' },
              })}
            />
            {errors.title ? (
              <p
                id={errorId}
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {errors.title.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" size="sm">
            Lưu vào thư viện
          </Button>
        </form>
      </div>

      <div
        role="status"
        className="rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground"
      >
        {submittedTitle ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-foreground">
            <span>
              Đã thêm sách: <strong>{submittedTitle}</strong>
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('moka:select-lib-experiment', {
                    detail: 'sonner',
                  }),
                )
              }
            >
              Cần báo kết quả? → Mở Sonner (Toast)
            </Button>
          </div>
        ) : (
          <span>
            Gõ từng ký tự: DOM giữ giá trị qua ref nên component không re-render.
          </span>
        )}
      </div>
    </div>
  );
}

export function RhfVsStateExperiment() {
  return (
    <section
      aria-label="So sánh Controlled useState và React Hook Form"
      className="space-y-4"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <ControlledStatePanel />
        <RhfUncontrolledPanel />
      </div>

      <LearningInfo title="Tại sao dùng React Hook Form?">
        <p>
          Thay vì re-render cả form mỗi phím gõ như <code>useState</code>,{' '}
          <code>react-hook-form</code> giữ giá trị qua ref để form dài luôn
          mượt mà.
        </p>
      </LearningInfo>
    </section>
  );
}

type BookDraft = {
  title: string;
  pages: number;
};

const bookSchema = z.object({
  title: z.string().trim().min(3, 'Tên sách tối thiểu 3 ký tự'),
  pages: z
    .number({ error: 'Số trang phải là số' })
    .int('Số trang phải là số nguyên')
    .min(1, 'Số trang phải lớn hơn 0'),
});

type RawPayload = {
  title: unknown;
  pages: unknown;
};

type PresetItem = {
  id: string;
  label: string;
  payload: RawPayload;
};

const PRESETS: PresetItem[] = [
  {
    id: 'valid',
    label: 'Hợp lệ',
    payload: { title: 'Thiết kế hệ thống', pages: 240 },
  },
  {
    id: 'negative-pages',
    label: 'Số trang âm',
    payload: { title: 'Clean Code', pages: -15 },
  },
  {
    id: 'wrong-type',
    label: 'Sai kiểu từ API',
    payload: { title: 'Next.js Handbook', pages: 'hai trăm' },
  },
  {
    id: 'short-title',
    label: 'Tên quá ngắn',
    payload: { title: 'JS', pages: 120 },
  },
];

function parseRawPagesInput(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  const asNumber = Number(trimmed);
  return Number.isNaN(asNumber) ? raw : asNumber;
}

export function ZodVsTsExperiment() {
  const id = useId();
  const titleInputId = `${id}-zod-title`;
  const pagesInputId = `${id}-zod-pages`;
  const titleErrorId = `${id}-zod-title-error`;
  const pagesErrorId = `${id}-zod-pages-error`;

  const [titleInput, setTitleInput] = useState('Thiết kế hệ thống');
  const [pagesInput, setPagesInput] = useState('240');
  const [activePresetId, setActivePresetId] = useState<string | null>('valid');
  const [payload, setPayload] = useState<RawPayload>(PRESETS[0].payload);

  const zodResult = bookSchema.safeParse(payload);
  const tsAssumed = payload as BookDraft;

  const fieldErrors: { title?: string; pages?: string } = {};
  if (!zodResult.success) {
    for (const issue of zodResult.error.issues) {
      const field = issue.path[0];
      if (field === 'title' && !fieldErrors.title) {
        fieldErrors.title = issue.message;
      }
      if (field === 'pages' && !fieldErrors.pages) {
        fieldErrors.pages = issue.message;
      }
    }
  }

  function applyPreset(preset: PresetItem) {
    setActivePresetId(preset.id);
    setPayload(preset.payload);
    setTitleInput(String(preset.payload.title ?? ''));
    setPagesInput(String(preset.payload.pages ?? ''));
  }

  function handleInspectSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActivePresetId(null);
    setPayload({
      title: titleInput,
      pages: parseRawPagesInput(pagesInput),
    });
  }

  return (
    <section
      aria-label="So sánh TypeScript tĩnh và Zod lúc runtime"
      className="space-y-4"
    >
      <div className="space-y-3 rounded-lg bg-background p-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Mẫu dữ liệu thử nhanh (giả lập dữ liệu từ form / API):
          </p>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <Button
                key={preset.id}
                type="button"
                size="sm"
                variant={activePresetId === preset.id ? 'default' : 'outline'}
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        <form
          noValidate
          onSubmit={handleInspectSubmit}
          className="grid gap-3 border-t border-border pt-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <div className="space-y-1.5">
            <label
              htmlFor={titleInputId}
              className="block text-sm font-medium text-foreground"
            >
              Tên sách
            </label>
            <Input
              id={titleInputId}
              type="text"
              value={titleInput}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? titleErrorId : undefined}
              onChange={(event) => setTitleInput(event.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={pagesInputId}
              className="block text-sm font-medium text-foreground"
            >
              Số trang
            </label>
            <Input
              id={pagesInputId}
              type="text"
              value={pagesInput}
              aria-invalid={Boolean(fieldErrors.pages)}
              aria-describedby={fieldErrors.pages ? pagesErrorId : undefined}
              onChange={(event) => setPagesInput(event.target.value)}
            />
          </div>

          <Button type="submit" size="sm">
            Kiểm tra dữ liệu
          </Button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2.5 rounded-lg bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              Chỉ dùng TypeScript (<code>data as BookDraft</code>)
            </h3>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
              Đi qua không báo lỗi
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Kiểu TypeScript bị xóa khi biên dịch sang JS, nên dữ liệu sai vẫn
            lọt qua.
          </p>
          <div
            role="status"
            className="rounded-md bg-muted/50 p-3 font-mono text-xs text-foreground"
          >
            <pre className="overflow-x-auto whitespace-pre-wrap break-words">
              {JSON.stringify(tsAssumed, null, 2)}
            </pre>
            <p className="mt-2 border-t border-border pt-2 font-sans text-xs text-muted-foreground">
              Runtime:{' '}
              <code className="rounded bg-muted px-1 py-0.5 text-foreground">
                typeof pages === &apos;{typeof tsAssumed.pages}&apos;
              </code>
            </p>
          </div>
        </div>

        <div className="space-y-2.5 rounded-lg bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              <code>zod.safeParse(payload)</code>
            </h3>
            <span
              className={
                zodResult.success
                  ? 'rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-primary'
                  : 'rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive'
              }
            >
              {zodResult.success ? 'Hợp lệ' : 'Chặn dữ liệu lỗi'}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Zod kiểm tra từng trường lúc runtime trước khi chạm state hay API.
          </p>

          {zodResult.success ? (
            <div
              role="status"
              className="rounded-md bg-muted/50 p-3 font-mono text-xs text-foreground"
            >
              <pre className="overflow-x-auto whitespace-pre-wrap break-words">
                {JSON.stringify(zodResult.data, null, 2)}
              </pre>
            </div>
          ) : (
            <div
              role="alert"
              className="space-y-1.5 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive"
            >
              {fieldErrors.title ? (
                <p id={titleErrorId}>
                  <strong>title:</strong> {fieldErrors.title}
                </p>
              ) : null}
              {fieldErrors.pages ? (
                <p id={pagesErrorId}>
                  <strong>pages:</strong> {fieldErrors.pages}
                </p>
              ) : null}
            </div>
          )}
        </div>
      </div>

      <LearningInfo title="Tại sao dùng Zod?">
        <p>
          TypeScript bị xóa khi chạy trên trình duyệt, nên cần <code>zod</code>{' '}
          để kiểm tra và chặn dữ liệu sai từ form hoặc API ngay lúc runtime.
        </p>
      </LearningInfo>
    </section>
  );
}
