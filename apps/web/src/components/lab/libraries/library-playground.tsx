'use client';

import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { libraryExamples } from '@/lib/library-examples';
import {
  AsyncBatchJobExperiment,
  AuthGuardPipelineExperiment,
  CqrsRealtimeExperiment,
  OpenApiContractExperiment,
  PresignedUploadExperiment,
} from './cloud-aws-labs';
import {
  NuqsExperiment,
  SonnerExperiment,
  TanStackQueryExperiment,
} from './data-url-labs';
import { RhfVsStateExperiment, ZodVsTsExperiment } from './form-validation-labs';
import {
  BaseUiExperiment,
  CvaCnExperiment,
  LayoutStructureExperiment,
  LucideAnimateExperiment,
} from './ui-system-labs';

const SELECT_EXPERIMENT_EVENT = 'moka:select-lib-experiment';

type ExperimentGroup = 'step-ui' | 'step-form' | 'step-api' | 'step-cloud';
type ExperimentPurpose =
  | 'ui'
  | 'form'
  | 'api'
  | 'url'
  | 'notification'
  | 'cloud';
type PurposeFilter = 'all' | ExperimentPurpose;

interface ExperimentDefinition {
  id: string;
  group: ExperimentGroup;
  purpose: ExperimentPurpose;
  keywords: readonly string[];
  nextStep?: { targetId: string; label: string };
  label: string;
  exampleKey: string;
  summary: string;
  lesson: string;
  lessonLabel: string;
  docsHref: string;
  quickTry: string;
  render: () => ReactNode;
}

const PURPOSE_FILTERS: readonly { id: PurposeFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ui', label: 'Layout & UI' },
  { id: 'form', label: 'Form & Kiểm tra' },
  { id: 'api', label: 'API & Cache' },
  { id: 'url', label: 'URL Filter' },
  { id: 'notification', label: 'Notification / Toast' },
  { id: 'cloud', label: 'Cloud & AWS' },
];

const EXPERIMENTS: readonly ExperimentDefinition[] = [
  {
    id: 'layout',
    group: 'step-ui',
    purpose: 'ui',
    keywords: ['layout', 'khung trang', 'header', 'sidebar', 'footer', 'bố cục'],
    nextStep: {
      targetId: 'baseui',
      label: 'Xong khung trang → Gắn nút bấm (Base UI)',
    },
    label: 'Khung trang (Layout)',
    exampleKey: 'React + Next.js',
    summary:
      'Chia bố cục trang từ ngoài vào trong: Header trên, Sidebar trái, Body giữa, Footer dưới.',
    lesson: 'routing',
    lessonLabel: 'Bài: Routing & Layout',
    docsHref: 'https://nextjs.org/docs/app/getting-started/layouts-and-pages',
    quickTry:
      'Bấm bật/tắt Header, Sidebar, Footer để xem khung trang và code layout.tsx đổi theo.',
    render: () => <LayoutStructureExperiment />,
  },
  {
    id: 'baseui',
    group: 'step-ui',
    purpose: 'ui',
    keywords: ['base ui', 'shadcn', 'button', 'a11y', 'accessibility', 'bàn phím'],
    nextStep: {
      targetId: 'cva',
      label: 'Có nút rồi → Tạo các biến thể (cva + cn)',
    },
    label: 'Base UI',
    exampleKey: 'Base UI + shadcn/ui',
    summary: 'Xử lý sẵn phím Tab, Enter, Escape cho nút và dialog.',
    lesson: 'web-accessibility',
    lessonLabel: 'Bài: Bàn phím & Accessibility',
    docsHref: 'https://ui.shadcn.com/docs/forms/react-hook-form',
    quickTry: 'Nhấn Tab rồi Enter vào cả 2 nút.',
    render: () => <BaseUiExperiment />,
  },
  {
    id: 'cva',
    group: 'step-ui',
    purpose: 'ui',
    keywords: ['cva', 'cn', 'tailwind', 'variant', 'class', 'giao diện'],
    nextStep: {
      targetId: 'rhf',
      label: 'Xong giao diện → Tạo form nhập liệu (React Hook Form)',
    },
    label: 'cva + cn',
    exampleKey: 'Tailwind + cva + cn',
    summary: 'Quản lý các biến thể nút (variant, size) và gộp class không bị trùng.',
    lesson: 'css-layout',
    lessonLabel: 'Bài: Box model, Flex & Grid',
    docsHref: 'https://tailwindcss.com/docs/theme',
    quickTry: 'Đổi variant/size và bật override để xem chuỗi class.',
    render: () => <CvaCnExperiment />,
  },
  {
    id: 'lucide',
    group: 'step-ui',
    purpose: 'ui',
    keywords: ['lucide', 'icon', 'tw-animate-css', 'animation', 'hiệu ứng'],
    label: 'Lucide + tw-animate-css',
    exampleKey: 'Lucide + tw-animate-css',
    summary: 'Thêm icon SVG và hiệu ứng xuất hiện bằng CSS.',
    lesson: 'responsive-css',
    lessonLabel: 'Bài: CSS & Responsive',
    docsHref: 'https://lucide.dev/guide/packages/lucide-react',
    quickTry: 'Chọn icon rồi bấm Phát lại hiệu ứng.',
    render: () => <LucideAnimateExperiment />,
  },
  {
    id: 'rhf',
    group: 'step-form',
    purpose: 'form',
    keywords: ['react hook form', 'rhf', 'form', 'tạo mới', 'nhập liệu', 'input'],
    nextStep: {
      targetId: 'zod',
      label: 'Có form rồi → Kiểm tra dữ liệu (Zod)',
    },
    label: 'React Hook Form',
    exampleKey: 'React Hook Form',
    summary: 'Quản lý form mượt, không render lại cả form mỗi lần gõ phím.',
    lesson: 'forms',
    lessonLabel: 'Bài: Form & Validation',
    docsHref: 'https://react-hook-form.com/get-started',
    quickTry: 'Gõ vào cả 2 ô và nhìn bộ đếm số lần render.',
    render: () => <RhfVsStateExperiment />,
  },
  {
    id: 'zod',
    group: 'step-form',
    purpose: 'form',
    keywords: ['zod', 'resolvers', 'validation', 'kiểm tra', 'schema', 'lỗi'],
    nextStep: {
      targetId: 'sonner',
      label: 'Dữ liệu hợp lệ → Báo kết quả (Sonner Toast)',
    },
    label: 'Zod + resolvers',
    exampleKey: 'Zod + resolvers',
    summary:
      'Kiểm tra dữ liệu thật lúc chạy (form, API) mà TypeScript không bắt được.',
    lesson: 'typescript',
    lessonLabel: 'Bài: TypeScript & Runtime',
    docsHref: 'https://zod.dev/basics',
    quickTry: 'Bấm các nút dữ liệu mẫu để xem Zod bắt lỗi ngay.',
    render: () => <ZodVsTsExperiment />,
  },
  {
    id: 'query',
    group: 'step-api',
    purpose: 'api',
    keywords: ['tanstack query', 'react query', 'api', 'fetch', 'cache', 'loading'],
    nextStep: {
      targetId: 'nuqs',
      label: 'Có danh sách rồi → Giữ bộ lọc trên URL (nuqs)',
    },
    label: 'TanStack Query',
    exampleKey: 'TanStack Query',
    summary: 'Gọi API, tự cache và tránh gọi trùng lặp khi chuyển màn hình.',
    lesson: 'api',
    lessonLabel: 'Bài: HTTP & CRUD',
    docsHref:
      'https://tanstack.com/query/latest/docs/framework/react/overview',
    quickTry: 'Bấm Ẩn / Hiện danh sách 2 lần để xem số lần gọi mạng.',
    render: () => <TanStackQueryExperiment />,
  },
  {
    id: 'nuqs',
    group: 'step-api',
    purpose: 'url',
    keywords: ['nuqs', 'url', 'filter', 'bộ lọc', 'query string', 'reload'],
    nextStep: {
      targetId: 'sonner',
      label: 'Thao tác xong → Báo kết quả (Sonner Toast)',
    },
    label: 'nuqs',
    exampleKey: 'nuqs',
    summary:
      'Lưu bộ lọc lên thanh địa chỉ URL để reload hoặc gửi link không bị mất.',
    lesson: 'url-state',
    lessonLabel: 'Bài: URL State với nuqs',
    docsHref: 'https://nuqs.dev/docs/basic-usage',
    quickTry: 'Chọn bộ lọc rồi bấm Mô phỏng Reload.',
    render: () => <NuqsExperiment />,
  },
  {
    id: 'sonner',
    group: 'step-api',
    purpose: 'notification',
    keywords: ['sonner', 'notification', 'noti', 'toast', 'thông báo', 'phản hồi'],
    label: 'Sonner',
    exampleKey: 'Sonner',
    summary: 'Hiện thông báo trạng thái (đang lưu, xong, lỗi) tự động.',
    lesson: 'notifications',
    lessonLabel: 'Bài: Thông báo với Sonner',
    docsHref: 'https://sonner.emilkowal.ski/',
    quickTry: 'Bấm các nút để xem thông báo tự chuyển trạng thái.',
    render: () => <SonnerExperiment />,
  },
  {
    id: 's3-upload',
    group: 'step-cloud',
    purpose: 'cloud',
    keywords: ['s3', 'upload', 'presigned', 'file', 'storage', 'aws', 'cloud'],
    nextStep: {
      targetId: 'auth-guard',
      label: 'Upload an toàn → Bảo vệ đa tầng (Middleware + Guard)',
    },
    label: 'S3 Presigned Upload',
    exampleKey: 'S3 Presigned Upload',
    summary:
      'Browser đẩy file thẳng lên S3 bằng URL tạm có chữ ký, không làm nghẽn RAM API.',
    lesson: 'api',
    lessonLabel: 'Bài: HTTP & CRUD',
    docsHref:
      'https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html',
    quickTry:
      'Chọn 250 MB rồi bấm Chạy thử Upload để so sánh với cách đẩy qua RAM server.',
    render: () => <PresignedUploadExperiment />,
  },
  {
    id: 'auth-guard',
    group: 'step-cloud',
    purpose: 'cloud',
    keywords: [
      'auth',
      'middleware',
      'guard',
      'jwt',
      'refresh',
      'tenant',
      'ip',
      'aws',
      'cloud',
    ],
    nextStep: {
      targetId: 'cqrs-realtime',
      label: 'Qua cổng bảo vệ → Tách Ghi/Đọc & Realtime (CQRS)',
    },
    label: 'Middleware + Guard',
    exampleKey: 'Middleware + Guard (Auth & Tenant)',
    summary:
      'Bảo vệ request 3 lớp: Edge Middleware, Client Token Refresh và NestJS Guard.',
    lesson: 'auth',
    lessonLabel: 'Bài: Auth, Cookie & Guard',
    docsHref: 'https://docs.nestjs.com/guards',
    quickTry:
      'Bật/tắt các điều kiện Cookie, Refresh, Tenant, IP rồi bấm Gửi Request.',
    render: () => <AuthGuardPipelineExperiment />,
  },
  {
    id: 'cqrs-realtime',
    group: 'step-cloud',
    purpose: 'cloud',
    keywords: [
      'cqrs',
      'sqs',
      'queue',
      'realtime',
      'websocket',
      'sse',
      'depcruise',
      'aws',
      'cloud',
    ],
    label: 'CQRS + Realtime',
    exampleKey: 'CQRS + Queue + Realtime',
    summary:
      'Tách luồng Ghi/Đọc qua Queue, đẩy kết quả realtime về UI và khóa ranh giới code.',
    lesson: 'architecture',
    lessonLabel: 'Bài: Feature-first & Adapter',
    docsHref: 'https://docs.nestjs.com/recipes/cqrs',
    quickTry:
      'Bấm Gửi lệnh Ghi (Command) và thử bật nút vi phạm ranh giới Prisma.',
    render: () => <CqrsRealtimeExperiment />,
  },
  {
    id: 'openapi-contract',
    group: 'step-cloud',
    purpose: 'cloud',
    keywords: ['swagger', 'openapi', 'typescript', 'dto', 'contract', 'api'],
    label: 'OpenAPI Contract',
    exampleKey: 'Swagger + openapi-typescript',
    summary:
      'Sinh TypeScript type tự động từ Swagger để Frontend và Backend luôn khớp dữ liệu.',
    lesson: 'openapi',
    lessonLabel: 'Bài: Swagger & Type Generation',
    docsHref: 'https://openapi-ts.dev/introduction',
    quickTry:
      'Bấm đổi field ở Backend để xem TypeScript bắt lệch ngay lúc code.',
    render: () => <OpenApiContractExperiment />,
  },
  {
    id: 'async-job',
    group: 'step-cloud',
    purpose: 'cloud',
    keywords: [
      'csv',
      'excel',
      'import',
      'export',
      'batch',
      '202',
      'chunk',
      'worker',
      'cloud',
    ],
    label: 'Async Batch Job (202)',
    exampleKey: 'Async Batch Import / Export (202 Job)',
    summary:
      'Xử lý file lớn chạy nền bằng 202 Job ID, chia nhỏ chunk và báo lỗi từng dòng.',
    lesson: 'async-await',
    lessonLabel: 'Bài: Async / Await & Parallel Work',
    docsHref:
      'https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html',
    quickTry:
      'Bấm Chạy Import 500 dòng để xem luồng 202 Job và kết quả Partial Success.',
    render: () => <AsyncBatchJobExperiment />,
  },
];

const EXPERIMENT_GROUPS: readonly {
  id: ExperimentGroup;
  label: string;
  items: readonly ExperimentDefinition[];
}[] = [
  {
    id: 'step-ui',
    label: 'Bước 1 · Dựng giao diện',
    items: EXPERIMENTS.filter((item) => item.group === 'step-ui'),
  },
  {
    id: 'step-form',
    label: 'Bước 2 · Form & Kiểm tra',
    items: EXPERIMENTS.filter((item) => item.group === 'step-form'),
  },
  {
    id: 'step-api',
    label: 'Bước 3 · API, URL & Thông báo',
    items: EXPERIMENTS.filter((item) => item.group === 'step-api'),
  },
  {
    id: 'step-cloud',
    label: 'Bước 4 · Cloud & AWS',
    items: EXPERIMENTS.filter((item) => item.group === 'step-cloud'),
  },
];

export function JumpToExperimentButton({
  experimentId,
  label = 'Thử ngay ở trên ↑',
}: {
  experimentId: string;
  label?: string;
}) {
  const handleClick = () => {
    window.dispatchEvent(
      new CustomEvent<string>(SELECT_EXPERIMENT_EVENT, { detail: experimentId }),
    );
    document
      .getElementById('library-playground')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="cursor-pointer rounded-sm font-medium text-primary underline underline-offset-4 hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}
    </button>
  );
}

export function LibraryPlayground() {
  const [activeId, setActiveId] = useState<string>(EXPERIMENTS[0].id);
  const [purposeFilter, setPurposeFilter] = useState<PurposeFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredExperiments = EXPERIMENTS.filter((item) => {
    if (purposeFilter !== 'all' && item.purpose !== purposeFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.label.toLowerCase().includes(normalizedQuery) ||
      item.summary.toLowerCase().includes(normalizedQuery) ||
      item.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery))
    );
  });

  const selectExperiment = (targetId: string) => {
    if (!EXPERIMENTS.some((item) => item.id === targetId)) {
      return;
    }
    setPurposeFilter('all');
    setSearchQuery('');
    setActiveId(targetId);
  };

  useEffect(() => {
    const handleSelect = (event: Event) => {
      const nextId = (event as CustomEvent<string>).detail;
      if (EXPERIMENTS.some((item) => item.id === nextId)) {
        setPurposeFilter('all');
        setSearchQuery('');
        setActiveId(nextId);
      }
    };

    window.addEventListener(SELECT_EXPERIMENT_EVENT, handleSelect);
    return () => {
      window.removeEventListener(SELECT_EXPERIMENT_EVENT, handleSelect);
    };
  }, []);

  const current =
    filteredExperiments.find((item) => item.id === activeId) ??
    filteredExperiments[0] ??
    null;
  const exampleSnippet = current ? libraryExamples[current.exampleKey] : undefined;

  const filteredGroups = EXPERIMENT_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      filteredExperiments.some((matched) => matched.id === item.id),
    ),
  })).filter((group) => group.items.length > 0);

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (filteredExperiments.length === 0) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % filteredExperiments.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex =
        (index - 1 + filteredExperiments.length) % filteredExperiments.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = filteredExperiments.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = filteredExperiments[nextIndex];
      setActiveId(target.id);
      tabRefs.current[target.id]?.focus();
    }
  };

  return (
    <section
      id="library-playground"
      aria-labelledby="library-playground-heading"
      className="scroll-mt-4 space-y-5 rounded-xl border bg-card p-5"
    >
      <div className="space-y-1">
        <h2
          id="library-playground-heading"
          className="text-lg font-semibold text-foreground"
        >
          Bước 1–3: Giao diện, Form &amp; Kết nối API
        </h2>
        <p className="text-sm text-muted-foreground">
          Chọn từng thư viện theo thứ tự làm web để xem tác dụng và thử ngay.
        </p>
      </div>

      <div className="space-y-2.5 rounded-lg border bg-background/60 p-3">
        <div>
          <label htmlFor="lib-filter-search" className="sr-only">
            Tìm thư viện theo tên hoặc mục đích
          </label>
          <Input
            id="lib-filter-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Tìm theo tên hoặc mục đích (vd: notification, toast, form, cache, layout)..."
          />
        </div>
        <div
          role="group"
          aria-label="Lọc theo mục đích sử dụng"
          className="flex flex-wrap gap-1.5"
        >
          {PURPOSE_FILTERS.map((filter) => {
            const isSelected = purposeFilter === filter.id;
            return (
              <Button
                key={filter.id}
                type="button"
                size="sm"
                variant={isSelected ? 'default' : 'outline'}
                aria-pressed={isSelected}
                onClick={() => setPurposeFilter(filter.id)}
              >
                {filter.label}
              </Button>
            );
          })}
        </div>
      </div>

      {filteredGroups.length > 0 ? (
        <div
          role="tablist"
          aria-label="Danh sách thư viện thí nghiệm"
          className="space-y-2.5"
        >
          {filteredGroups.map((group) => (
            <div
              key={group.id}
              role="presentation"
              className="flex flex-wrap items-center gap-2"
            >
              <span className="min-w-52 text-xs font-medium text-muted-foreground">
                {group.label}
              </span>
              <div role="presentation" className="flex flex-wrap gap-1.5">
                {group.items.map((experiment) => {
                  const index = filteredExperiments.findIndex(
                    (item) => item.id === experiment.id,
                  );
                  const isActive = current?.id === experiment.id;
                  const tabId = `library-tab-${experiment.id}`;
                  const panelId = `library-panel-${experiment.id}`;

                  return (
                    <button
                      key={experiment.id}
                      ref={(el) => {
                        tabRefs.current[experiment.id] = el;
                      }}
                      id={tabId}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={panelId}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveId(experiment.id)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                      className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'border bg-background text-foreground hover:bg-muted'
                      }`}
                    >
                      {experiment.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {current ? (
        <div
          id={`library-panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`library-tab-${current.id}`}
          className="space-y-4 border-t pt-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-foreground">
                {current.label}
              </h3>
              <p className="text-sm text-muted-foreground">{current.summary}</p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm shrink-0">
              <Link
                href={`/learn/${current.lesson}`}
                className="text-primary underline underline-offset-4 hover:text-primary/80"
              >
                {current.lessonLabel}
              </Link>
              <a
                href={current.docsHref}
                target="_blank"
                rel="noreferrer"
                className="text-primary underline underline-offset-4 hover:text-primary/80"
              >
                Tài liệu ↗
              </a>
            </div>
          </div>

          <p className="rounded-lg bg-background px-3.5 py-2.5 text-sm text-foreground">
            <span className="font-medium text-primary">Thử nhanh: </span>
            <span>{current.quickTry}</span>
          </p>

          <div>{current.render()}</div>

          {current.nextStep ? (
            <div className="flex justify-end pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => selectExperiment(current.nextStep!.targetId)}
              >
                {current.nextStep.label}
              </Button>
            </div>
          ) : null}

          {exampleSnippet ? (
            <details className="rounded-lg bg-background p-3">
              <summary className="cursor-pointer text-xs font-medium text-primary">
                Xem code mẫu tối giản
              </summary>
              <pre
                tabIndex={0}
                aria-label={`Code mẫu ${current.label}`}
                className="mt-3 overflow-x-auto rounded-md bg-muted/50 p-3 text-xs leading-relaxed text-foreground"
              >
                <code>{exampleSnippet}</code>
              </pre>
            </details>
          ) : null}
        </div>
      ) : (
        <p
          role="status"
          className="border-t pt-4 text-sm text-muted-foreground"
        >
          Không tìm thấy thư viện phù hợp với bộ lọc hiện tại.
        </p>
      )}
    </section>
  );
}
