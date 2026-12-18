'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { LearningInfo } from '@/components/learning/learning-info';

type UploadSize = 5 | 250;
type UploadPhase = 'idle' | 'presigning' | 'uploading' | 'confirmed';

const UPLOAD_PHASE_LABEL: Record<UploadPhase, string> = {
  idle: 'Sẵn sàng kiểm thử luồng upload',
  presigning: 'Bước 1/3: API kiểm tra quyền & ký URL tạm (~1 KB)…',
  uploading: 'Bước 2/3: Trình duyệt PUT thẳng file lên Object Storage…',
  confirmed: 'Bước 3/3: API xác nhận metadata & hoàn tất.',
};

/**
 * So sánh upload truyền thống qua RAM server với mô hình Presigned URL trực tiếp lên S3.
 */
export function PresignedUploadExperiment() {
  const [fileSize, setFileSize] = useState<UploadSize>(250);
  const [phase, setPhase] = useState<UploadPhase>('idle');
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const handleRunUpload = () => {
    clearTimers();
    setPhase('presigning');

    const t1 = window.setTimeout(() => {
      setPhase('uploading');
    }, 550);

    const t2 = window.setTimeout(() => {
      setPhase('confirmed');
    }, 1250);

    timersRef.current = [t1, t2];
  };

  const isRunning = phase === 'presigning' || phase === 'uploading';
  const isHeavyFile = fileSize === 250;

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Presigned URL Upload
          </h3>
          <p className="text-xs text-muted-foreground">
            So sánh tải file qua RAM API server và PUT thẳng lên Object Storage
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Dung lượng file:
          </span>
          {([5, 250] as const).map((size) => (
            <Button
              key={size}
              type="button"
              size="sm"
              variant={fileSize === size ? 'default' : 'outline'}
              aria-pressed={fileSize === size}
              onClick={() => {
                clearTimers();
                setFileSize(size);
                setPhase('idle');
              }}
            >
              {size} MB
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            onClick={handleRunUpload}
            disabled={isRunning}
          >
            {isRunning ? 'Đang chạy…' : 'Chạy thử Upload'}
          </Button>
        </div>
      </div>

      <p
        role="status"
        className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground"
      >
        Trạng thái: {UPLOAD_PHASE_LABEL[phase]}
      </p>

      <div className="grid gap-3 md:grid-cols-2">
        <div
          className={`space-y-2 rounded-lg border p-3 ${
            isHeavyFile && phase !== 'idle'
              ? 'border-destructive/50 bg-destructive/10'
              : 'border-border bg-background'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              Qua RAM Server
            </span>
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${
                isHeavyFile
                  ? 'bg-destructive/15 text-destructive'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              Server RAM: {phase === 'idle' ? '0 MB' : `${fileSize} MB`}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            API server giữ toàn bộ {fileSize} MB trong bộ nhớ trước khi chuyển
            tiếp.
          </p>
          <p
            className={`text-xs font-medium ${
              isHeavyFile ? 'text-destructive' : 'text-muted-foreground'
            }`}
          >
            {isHeavyFile
              ? 'Nguy cơ OOM / Timeout khi nhiều người dùng tải cùng lúc.'
              : 'File nhỏ tạm ổn, nhưng vẫn tốn băng thông và worker API.'}
          </p>
        </div>

        <div
          className={`space-y-2 rounded-lg border p-3 ${
            phase === 'confirmed'
              ? 'border-primary bg-primary/10'
              : 'border-border bg-background'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              Presigned URL lên S3
            </span>
            <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium text-primary">
              Server RAM: 0 MB
            </span>
          </div>
          <ol className="space-y-1.5 text-xs text-foreground">
            <li
              className={
                phase === 'presigning'
                  ? 'font-semibold text-primary'
                  : 'text-muted-foreground'
              }
            >
              1. <code>POST /uploads/presign</code> — API ký PUT URL 60s (~1 KB)
            </li>
            <li
              className={
                phase === 'uploading'
                  ? 'font-semibold text-primary'
                  : 'text-muted-foreground'
              }
            >
              2. Trình duyệt <code>PUT</code> thẳng {fileSize} MB lên Object
              Storage
            </li>
            <li
              className={
                phase === 'confirmed'
                  ? 'font-semibold text-primary'
                  : 'text-muted-foreground'
              }
            >
              3. <code>POST /uploads/confirm</code> — API xác thực metadata
            </li>
          </ol>
        </div>
      </div>

      <LearningInfo title="Presigned URL Upload">
        <p>
          Server chỉ kiểm tra quyền và ký URL tạm; file đi thẳng từ trình duyệt
          lên S3 để API không bị nghẽn RAM.
        </p>
      </LearningInfo>
    </section>
  );
}

type GuardStage = {
  id: 'middleware' | 'interceptor' | 'guard' | 'controller';
  name: string;
  detail: string;
  status: 'passed' | 'blocked' | 'skipped';
};

/**
 * Minh họa pipeline bảo vệ request qua 4 lớp: Edge Middleware -> Client Interceptor -> NestJS Guard -> Controller.
 */
export function AuthGuardPipelineExperiment() {
  const [validCookie, setValidCookie] = useState(true);
  const [autoRefreshJwt, setAutoRefreshJwt] = useState(true);
  const [validTenantRole, setValidTenantRole] = useState(true);
  const [ipAllowed, setIpAllowed] = useState(true);
  const [requestCount, setRequestCount] = useState(0);

  let httpStatus = '200 OK';
  let blockedBy = 'Controller đã xử lý thành công';
  let isBlocked = false;

  const stages: GuardStage[] = [];

  if (!validCookie) {
    isBlocked = true;
    httpStatus = '302 Redirect /login';
    blockedBy = 'Chặn tại Edge Middleware (Cookie không hợp lệ)';
    stages.push(
      {
        id: 'middleware',
        name: '1. Edge Middleware',
        detail: 'Cookie thiếu hoặc hết hạn -> 302 Redirect /login',
        status: 'blocked',
      },
      {
        id: 'interceptor',
        name: '2. Client Interceptor',
        detail: 'Bỏ qua do đã chuyển hướng ở Edge',
        status: 'skipped',
      },
      {
        id: 'guard',
        name: '3. NestJS Guard',
        detail: 'Chưa chạm tới API server',
        status: 'skipped',
      },
      {
        id: 'controller',
        name: '4. Controller',
        detail: 'Không được gọi',
        status: 'skipped',
      },
    );
  } else if (!autoRefreshJwt) {
    isBlocked = true;
    httpStatus = '401 Unauthorized';
    blockedBy = 'Chặn tại Client Interceptor (JWT hết hạn & tắt tự refresh)';
    stages.push(
      {
        id: 'middleware',
        name: '1. Edge Middleware',
        detail: 'Cookie hợp lệ -> cho đi tiếp',
        status: 'passed',
      },
      {
        id: 'interceptor',
        name: '2. Client Interceptor',
        detail: 'JWT hết hạn & tắt refresh -> 401 Unauthorized',
        status: 'blocked',
      },
      {
        id: 'guard',
        name: '3. NestJS Guard',
        detail: 'Dừng trước khi xử lý nghiệp vụ',
        status: 'skipped',
      },
      {
        id: 'controller',
        name: '4. Controller',
        detail: 'Không được gọi',
        status: 'skipped',
      },
    );
  } else if (!validTenantRole || !ipAllowed) {
    isBlocked = true;
    httpStatus = '403 Forbidden';
    blockedBy = !ipAllowed
      ? 'Chặn tại NestJS Guard (IP không nằm trong allowlist)'
      : 'Chặn tại NestJS Guard (Sai Tenant hoặc thiếu Role)';
    stages.push(
      {
        id: 'middleware',
        name: '1. Edge Middleware',
        detail: 'Cookie hợp lệ -> cho đi tiếp',
        status: 'passed',
      },
      {
        id: 'interceptor',
        name: '2. Client Interceptor',
        detail: 'Đính kèm Bearer JWT + x-tenant-code (đã refresh)',
        status: 'passed',
      },
      {
        id: 'guard',
        name: '3. NestJS Guard',
        detail: !ipAllowed
          ? 'IP bị chặn -> 403 Forbidden'
          : 'Sai Tenant hoặc Role -> 403 Forbidden',
        status: 'blocked',
      },
      {
        id: 'controller',
        name: '4. Controller',
        detail: 'Không được gọi',
        status: 'skipped',
      },
    );
  } else {
    stages.push(
      {
        id: 'middleware',
        name: '1. Edge Middleware',
        detail: 'Cookie hợp lệ -> cho đi tiếp',
        status: 'passed',
      },
      {
        id: 'interceptor',
        name: '2. Client Interceptor',
        detail: 'Gắn Bearer JWT + x-tenant-code thành công',
        status: 'passed',
      },
      {
        id: 'guard',
        name: '3. NestJS Guard',
        detail: 'Xác thực JWT, Role, Tenant & IP hợp lệ',
        status: 'passed',
      },
      {
        id: 'controller',
        name: '4. Controller',
        detail: '200 OK · Trả dữ liệu item',
        status: 'passed',
      },
    );
  }

  const toggles = [
    {
      label: 'Cookie hợp lệ',
      value: validCookie,
      onToggle: () => setValidCookie((prev) => !prev),
    },
    {
      label: 'Tự refresh JWT',
      value: autoRefreshJwt,
      onToggle: () => setAutoRefreshJwt((prev) => !prev),
    },
    {
      label: 'Đúng Tenant & Role',
      value: validTenantRole,
      onToggle: () => setValidTenantRole((prev) => !prev),
    },
    {
      label: 'IP được phép',
      value: ipAllowed,
      onToggle: () => setIpAllowed((prev) => !prev),
    },
  ];

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Auth & Guard Pipeline
          </h3>
          <p className="text-xs text-muted-foreground">
            Bật/tắt từng điều kiện để xem request bị chặn hoặc đi qua 4 lớp bảo vệ
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={() => setRequestCount((c) => c + 1)}
        >
          Gửi Request{requestCount > 0 ? ` (#${requestCount})` : ''}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {toggles.map((item) => (
          <Button
            key={item.label}
            type="button"
            size="sm"
            variant={item.value ? 'default' : 'outline'}
            aria-pressed={item.value}
            onClick={item.onToggle}
          >
            {item.label}: {item.value ? 'Bật' : 'Tắt'}
          </Button>
        ))}
      </div>

      <div
        role="status"
        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
          isBlocked
            ? 'border-destructive/50 bg-destructive/10 text-destructive'
            : 'border-primary/50 bg-primary/10 text-primary'
        }`}
      >
        <span>Kết quả: {httpStatus}</span>
        <span>{blockedBy}</span>
      </div>

      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map((stage) => {
          const cardTone =
            stage.status === 'blocked'
              ? 'border-destructive/60 bg-destructive/10'
              : stage.status === 'passed'
                ? 'border-primary/50 bg-background'
                : 'border-border bg-muted/50 opacity-70';

          const badgeTone =
            stage.status === 'blocked'
              ? 'text-destructive'
              : stage.status === 'passed'
                ? 'text-primary'
                : 'text-muted-foreground';

          return (
            <li
              key={stage.id}
              className={`space-y-1 rounded-lg border p-3 ${cardTone}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">
                  {stage.name}
                </span>
                <span className={`text-[11px] font-medium ${badgeTone}`}>
                  {stage.status === 'blocked'
                    ? 'Chặn'
                    : stage.status === 'passed'
                      ? 'Qua'
                      : 'Bỏ qua'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{stage.detail}</p>
            </li>
          );
        })}
      </ol>

      <LearningInfo title="Auth & Guard Pipeline">
        <p>
          Chia lớp bảo vệ từ ngoài vào trong: Middleware chặn sớm ở trình
          duyệt, Interceptor tự làm mới token, Guard khóa quyền và tenant ở
          server.
        </p>
      </LearningInfo>
    </section>
  );
}

const CQRS_STEPS = [
  {
    title: '1. Command Store (NoSQL)',
    detail: 'Ghi nhận thao tác ngay (~15ms)',
  },
  {
    title: '2. Queue / Stream (SQS)',
    detail: 'Đẩy sự kiện bất đồng bộ',
  },
  {
    title: '3. Read Model (SQL)',
    detail: 'Cập nhật bảng truy vấn',
  },
  {
    title: '4. Realtime Push (WebSocket/SSE)',
    detail: 'Đẩy thông báo về UI không cần F5!',
  },
] as const;

/**
 * Minh họa luồng CQRS bất đồng bộ kèm kiểm tra ranh giới import kiến trúc.
 */
export function CqrsRealtimeExperiment() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [crossImportAttempt, setCrossImportAttempt] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const handleSendCommand = () => {
    clearTimers();
    setActiveStep(1);

    const t1 = window.setTimeout(() => setActiveStep(2), 450);
    const t2 = window.setTimeout(() => setActiveStep(3), 900);
    const t3 = window.setTimeout(() => setActiveStep(4), 1350);

    timersRef.current = [t1, t2, t3];
  };

  const isRunning = activeStep > 0 && activeStep < 4;

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            CQRS + Realtime Push
          </h3>
          <p className="text-xs text-muted-foreground">
            Tách luồng ghi nhanh khỏi luồng đồng bộ đọc và đẩy cập nhật về UI
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={handleSendCommand}
            disabled={isRunning}
          >
            {isRunning ? 'Đang xử lý…' : 'Gửi lệnh Ghi (Command)'}
          </Button>

          <Button
            type="button"
            size="sm"
            variant={crossImportAttempt ? 'destructive' : 'outline'}
            aria-pressed={crossImportAttempt}
            onClick={() => setCrossImportAttempt((prev) => !prev)}
          >
            Thử gọi chéo Prisma từ Command Service
          </Button>
        </div>
      </div>

      <p
        role="status"
        className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium text-foreground"
      >
        {activeStep === 0 && 'Chưa gửi lệnh ghi.'}
        {activeStep === 1 && 'Đang ghi Command Store (~15ms)…'}
        {activeStep === 2 && 'Đã đẩy sự kiện vào Queue / Stream (SQS)…'}
        {activeStep === 3 && 'Worker đang cập nhật Read Model (SQL)…'}
        {activeStep === 4 &&
          'Hoàn tất: UI đã nhận Realtime Push qua WebSocket/SSE!'}
      </p>

      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {CQRS_STEPS.map((step, index) => {
          const stepNumber = index + 1;
          const isDone = activeStep >= stepNumber;
          const isCurrent = activeStep === stepNumber;

          return (
            <li
              key={step.title}
              className={`space-y-1 rounded-lg border p-3 ${
                isCurrent
                  ? 'border-primary bg-primary/10'
                  : isDone
                    ? 'border-primary/40 bg-background'
                    : 'border-border bg-background opacity-75'
              }`}
            >
              <p className="text-xs font-semibold text-foreground">
                {step.title}
              </p>
              <p className="text-xs text-muted-foreground">{step.detail}</p>
            </li>
          );
        })}
      </ol>

      {crossImportAttempt && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
        >
          Bị chặn bởi depcruise / ast-grep: Command Service chỉ được phát sự
          kiện, không import trực tiếp PrismaService.
        </div>
      )}

      <LearningInfo title="CQRS & Ranh giới kiến trúc">
        <p>
          Tách luồng Ghi nhanh khỏi luồng Đọc phức tạp qua Queue, đồng thời dùng
          linter kiến trúc (depcruise) khóa chặt ranh giới code.
        </p>
      </LearningInfo>
    </section>
  );
}

type DtoMode = 'standard' | 'renamed';

/**
 * Mô phỏng hợp đồng OpenAPI/Swagger giữa Backend DTO và Frontend TypeScript type.
 */
export function OpenApiContractExperiment() {
  const [dtoMode, setDtoMode] = useState<DtoMode>('standard');
  const isRenamed = dtoMode === 'renamed';

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            OpenAPI Contract
          </h3>
          <p className="text-xs text-muted-foreground">
            Sinh TypeScript type tự động từ Swagger để phát hiện lệch API ngay
            lúc code
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={!isRenamed ? 'default' : 'outline'}
            aria-pressed={!isRenamed}
            onClick={() => setDtoMode('standard')}
          >
            DTO chuẩn (title: string)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={isRenamed ? 'default' : 'outline'}
            aria-pressed={isRenamed}
            onClick={() => setDtoMode('renamed')}
          >
            Backend đổi field (bookTitle: string)
          </Button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-border bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              Backend Swagger DTO
            </span>
            <span className="rounded bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              openapi-typescript
            </span>
          </div>
          <pre className="overflow-x-auto rounded-md border border-border bg-card p-3 text-xs leading-relaxed text-foreground">
            <code>{`// Swagger schema -> api.d.ts
export interface ItemDto {
  id: string;
  ${isRenamed ? 'bookTitle: string;' : 'title: string;'}
}`}</code>
          </pre>
        </div>

        <div
          className={`space-y-2 rounded-lg border p-4 ${
            isRenamed
              ? 'border-destructive/50 bg-destructive/10'
              : 'border-primary/40 bg-background'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-foreground">
              Frontend Hook / Fetch
            </span>
            <span
              className={`rounded px-2 py-0.5 text-xs font-medium ${
                isRenamed
                  ? 'bg-destructive/15 text-destructive'
                  : 'bg-primary/15 text-primary'
              }`}
            >
              {isRenamed ? 'Compile Error' : '200 OK · Type-safe'}
            </span>
          </div>
          <pre className="overflow-x-auto rounded-md border border-border bg-card p-3 text-xs leading-relaxed text-foreground">
            <code>{`const item: components['schemas']['ItemDto'] = data;
return <span>{item.title}</span>;`}</code>
          </pre>
          <div role="status" className="space-y-1 text-xs">
            {isRenamed ? (
              <>
                <p className="font-medium text-destructive">
                  TypeScript báo lỗi ngay lúc code (Property &apos;title&apos;
                  does not exist on type &apos;ItemDto&apos;)
                </p>
                <p className="text-muted-foreground">
                  Nếu viết tay interface: Chạy lên mới crash undefined!
                </p>
              </>
            ) : (
              <p className="font-medium text-primary">
                200 OK · TypeScript khớp 100%
              </p>
            )}
          </div>
        </div>
      </div>

      <LearningInfo title="OpenAPI Contract">
        <p>
          Sinh type tự động từ Swagger giúp Frontend phát hiện lệch API ngay lúc
          code thay vì chờ chạy lên mới lỗi.
        </p>
      </LearningInfo>
    </section>
  );
}

type BatchPhase = 'idle' | 'accepted' | 'chunk1' | 'chunk2' | 'done';

const BATCH_STATUS_LABEL: Record<BatchPhase, string> = {
  idle: 'Sẵn sàng chạy import 500 dòng qua Async Job.',
  accepted: '202 Accepted (Job ID: job_batch_092) — API trả về ngay, worker bắt đầu chạy.',
  chunk1: 'Chunk 1/2 (250 dòng OK) — Đang xử lý nửa còn lại…',
  chunk2: 'Chunk 2/2 (248 OK · 2 lỗi) — Đang tổng hợp báo cáo từng dòng…',
  done: 'Hoàn tất (Partial Success) — 498/500 dòng thành công, 2 dòng lỗi được ghi nhận.',
};

const BATCH_PROGRESS: Record<BatchPhase, number> = {
  idle: 0,
  accepted: 15,
  chunk1: 55,
  chunk2: 90,
  done: 100,
};

/**
 * Mô phỏng xử lý file lớn bằng 202 Accepted Job ID, chia chunk chạy nền và báo lỗi từng dòng.
 */
export function AsyncBatchJobExperiment() {
  const [phase, setPhase] = useState<BatchPhase>('idle');
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const handleRunBatch = () => {
    clearTimers();
    setPhase('accepted');

    const t1 = window.setTimeout(() => setPhase('chunk1'), 500);
    const t2 = window.setTimeout(() => setPhase('chunk2'), 1100);
    const t3 = window.setTimeout(() => setPhase('done'), 1700);

    timersRef.current = [t1, t2, t3];
  };

  const isRunning =
    phase === 'accepted' || phase === 'chunk1' || phase === 'chunk2';
  const progress = BATCH_PROGRESS[phase];
  const showErrors = phase === 'chunk2' || phase === 'done';

  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">
            Async Batch Job (202)
          </h3>
          <p className="text-xs text-muted-foreground">
            Trả về 202 Job ID, chia chunk chạy nền và báo lỗi từng dòng không
            làm timeout HTTP
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={handleRunBatch}
          disabled={isRunning}
        >
          {isRunning ? 'Đang chạy Job…' : 'Chạy Import 500 dòng (có 2 dòng lỗi)'}
        </Button>
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-background p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span role="status" className="font-medium text-foreground">
            {BATCH_STATUS_LABEL[phase]}
          </span>
          {phase !== 'idle' && (
            <span className="rounded bg-primary/15 px-2 py-0.5 font-mono font-semibold text-primary">
              HTTP 202 · {progress}%
            </span>
          )}
        </div>

        <div
          aria-label="Tiến độ xử lý batch"
          className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1.5 rounded-lg border border-border bg-background p-4 text-xs">
          <p className="font-semibold text-foreground">Các bước xử lý nền</p>
          <ul className="space-y-1 text-muted-foreground">
            <li className={phase === 'accepted' ? 'font-semibold text-primary' : ''}>
              1. 202 Accepted (Job ID) — giải phóng HTTP request ngay
            </li>
            <li className={phase === 'chunk1' ? 'font-semibold text-primary' : ''}>
              2. Chunk 1/2 (250 dòng OK)
            </li>
            <li className={phase === 'chunk2' ? 'font-semibold text-primary' : ''}>
              3. Chunk 2/2 (248 OK · 2 lỗi)
            </li>
            <li className={phase === 'done' ? 'font-semibold text-primary' : ''}>
              4. Hoàn tất (Partial Success)
            </li>
          </ul>
        </div>

        <div
          className={`space-y-1.5 rounded-lg border p-4 text-xs ${
            showErrors
              ? 'border-destructive/50 bg-destructive/10'
              : 'border-border bg-background'
          }`}
        >
          <p className="font-semibold text-foreground">
            Báo lỗi chi tiết từng dòng
          </p>
          {showErrors ? (
            <ul className="space-y-1 text-destructive">
              <li>Dòng 312: thiếu tên</li>
              <li>Dòng 489: số lượng &lt; 0</li>
            </ul>
          ) : (
            <p className="text-muted-foreground">
              Chưa phát hiện dòng lỗi (các dòng hợp lệ vẫn được lưu bình thường).
            </p>
          )}
        </div>
      </div>

      <LearningInfo title="Async Batch Job (202)">
        <p>
          File lớn không xử lý trực tiếp trong 1 request; trả về 202 Job ID,
          chia chunk chạy nền và báo lỗi chi tiết từng dòng.
        </p>
      </LearningInfo>
    </section>
  );
}
