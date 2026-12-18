'use client';

import { useId, useState } from 'react';
import type { VariantProps } from 'class-variance-authority';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;
type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;

const VARIANT_OPTIONS: { value: ButtonVariant; label: string }[] = [
  { value: 'default', label: 'default (Chính)' },
  { value: 'outline', label: 'outline (Viền)' },
  { value: 'secondary', label: 'secondary (Phụ)' },
  { value: 'destructive', label: 'destructive (Cảnh báo)' },
  { value: 'ghost', label: 'ghost (Trong suốt)' },
];

const SIZE_OPTIONS: { value: ButtonSize; label: string }[] = [
  { value: 'sm', label: 'sm (Nhỏ)' },
  { value: 'default', label: 'default (Vừa)' },
  { value: 'lg', label: 'lg (Lớn)' },
];

export function CvaCnExperiment() {
  const paddingId = useId();
  const radiusId = useId();

  const [variant, setVariant] = useState<ButtonVariant>('default');
  const [size, setSize] = useState<ButtonSize>('default');
  const [overridePadding, setOverridePadding] = useState(false);
  const [overrideRadius, setOverrideRadius] = useState(false);

  const overrideClass = cn(
    overridePadding && 'px-8',
    overrideRadius && 'rounded-full',
  );

  // Tính toán chuỗi className cuối cùng đúng như bên trong <Button /> để học viên quan sát trực tiếp.
  const resolvedClassName = cn(
    buttonVariants({ variant, size, className: overrideClass || undefined }),
  );

  return (
    <section
      aria-label="Thí nghiệm cva và cn cho nút thư viện sách cá nhân"
      className="space-y-4 text-foreground"
    >
      <div className="grid gap-4 rounded-lg bg-background p-4 sm:grid-cols-2">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">
            Biến thể (<code className="text-xs">variant</code>)
          </legend>
          <div className="flex flex-wrap gap-2">
            {VARIANT_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={variant === option.value ? 'default' : 'outline'}
                aria-pressed={variant === option.value}
                onClick={() => setVariant(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">
            Kích thước (<code className="text-xs">size</code>)
          </legend>
          <div className="flex flex-wrap gap-2">
            {SIZE_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={size === option.value ? 'default' : 'outline'}
                aria-pressed={size === option.value}
                onClick={() => setSize(option.value)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2 border-t border-border pt-3 sm:col-span-2">
          <legend className="text-sm font-medium">
            Class ghi đè (<code className="text-xs">className</code>)
          </legend>
          <div className="flex flex-wrap gap-4">
            <label
              htmlFor={paddingId}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                id={paddingId}
                type="checkbox"
                checked={overridePadding}
                onChange={(event) => setOverridePadding(event.target.checked)}
                className="size-4 accent-primary"
              />
              <span>
                Ghi đè padding:{' '}
                <code className="rounded bg-muted px-1 py-0.5 text-xs">
                  px-8
                </code>
              </span>
            </label>

            <label
              htmlFor={radiusId}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                id={radiusId}
                type="checkbox"
                checked={overrideRadius}
                onChange={(event) => setOverrideRadius(event.target.checked)}
                className="size-4 accent-primary"
              />
              <span>
                Ghi đè bo góc:{' '}
                <code className="rounded bg-muted px-1 py-0.5 text-xs">
                  rounded-full
                </code>
              </span>
            </label>
          </div>
        </fieldset>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-background p-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Kết quả hiển thị trực tiếp
          </p>
          <Button
            type="button"
            variant={variant}
            size={size}
            className={overrideClass || undefined}
          >
            Xem thử Button
          </Button>
        </div>

        <div
          role="status"
          className="text-xs text-muted-foreground sm:text-right"
        >
          {overridePadding || overrideRadius ? (
            <p className="font-medium text-foreground">
              Đã gộp bằng <code>cn()</code>:{' '}
              {overridePadding && <span>px-2.5 → px-8</span>}
              {overridePadding && overrideRadius && <span> · </span>}
              {overrideRadius && <span>rounded-lg → rounded-full</span>}
            </p>
          ) : (
            <p>Đang dùng 100% class mặc định từ cva.</p>
          )}
        </div>
      </div>

      <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs leading-relaxed text-foreground">
        <code>{resolvedClassName}</code>
      </pre>

      <LearningInfo title="Tại sao dùng cva và cn?">
        <p>
          <code>cva</code> chuẩn hóa các biến thể giao diện (variant, size), còn{' '}
          <code>cn()</code> gộp class và tự loại bỏ Tailwind class bị xung đột.
        </p>
      </LearningInfo>
    </section>
  );
}

type BookIconId = 'book' | 'sparkles' | 'check' | 'alert';

type BookIconOption = {
  id: BookIconId;
  name: string;
  label: string;
  caption: string;
  Icon: LucideIcon;
  toneClass: string;
};

const BOOK_ICON_OPTIONS: BookIconOption[] = [
  {
    id: 'book',
    name: 'BookOpen',
    label: 'Đang đọc',
    caption: 'Mở trang ghi chú cho cuốn sách đang đọc dở trên kệ.',
    Icon: BookOpen,
    toneClass: 'text-primary',
  },
  {
    id: 'sparkles',
    name: 'Sparkles',
    label: 'Gợi ý mới',
    caption: 'Đề xuất một đầu sách phù hợp với chủ đề bạn vừa lưu.',
    Icon: Sparkles,
    toneClass: 'text-foreground',
  },
  {
    id: 'check',
    name: 'CheckCircle2',
    label: 'Hoàn thành',
    caption: 'Đánh dấu đã đọc xong và chuyển vào danh sách lưu trữ.',
    Icon: CheckCircle2,
    toneClass: 'text-primary',
  },
  {
    id: 'alert',
    name: 'AlertTriangle',
    label: 'Sắp đến hạn',
    caption: 'Nhắc nhở cuốn sách mượn từ bạn bè sắp đến ngày trả.',
    Icon: AlertTriangle,
    toneClass: 'text-destructive',
  },
];

export function BaseUiExperiment() {
  const [clickCount, setClickCount] = useState(0);
  const [isDisabled, setIsDisabled] = useState(false);

  return (
    <section
      aria-label="Thí nghiệm Base UI: khả năng truy cập bàn phím"
      className="space-y-4 text-foreground"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-background p-4">
        <p role="status" className="text-sm font-medium">
          Bộ đếm lượt thao tác chung: {clickCount}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={isDisabled}
            onClick={() => setIsDisabled((prev) => !prev)}
          >
            {isDisabled ? 'Đang bật disabled' : 'Thử trạng thái disabled'}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setClickCount(0)}
          >
            Đặt lại bộ đếm
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2.5 rounded-lg bg-background p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Không có primitive (chỉ gắn <code>onClick</code> lên{' '}
            <code>&lt;div&gt;</code>)
          </p>
          <div
            onClick={() => {
              if (!isDisabled) {
                setClickCount((prev) => prev + 1);
              }
            }}
            className={cn(
              'inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-secondary px-3 text-sm font-medium text-secondary-foreground select-none',
              isDisabled && 'opacity-50',
            )}
          >
            Thẻ div tự chế
          </div>
          <p className="text-xs text-muted-foreground">
            Phím <code>Tab</code> bỏ qua thẻ này, <code>Enter</code>/
            <code>Space</code> không kích hoạt được nếu thiếu{' '}
            <code>tabIndex</code>, <code>role</code> và <code>onKeyDown</code>.
          </p>
        </div>

        <div className="space-y-2.5 rounded-lg bg-background p-4">
          <p className="text-xs font-medium text-muted-foreground">
            Base UI <code>&lt;Button&gt;</code>
          </p>
          <Button
            type="button"
            disabled={isDisabled}
            onClick={() => setClickCount((prev) => prev + 1)}
          >
            Button Base UI
          </Button>
          <p className="text-xs text-muted-foreground">
            Tự động hỗ trợ focus ring (<code>focus-visible</code>), kích hoạt
            bằng <code>Enter</code>/<code>Space</code> và ngữ nghĩa{' '}
            <code>disabled</code>.
          </p>
        </div>
      </div>

      <LearningInfo title="Tại sao dùng Base UI?">
        <p>
          <strong>Base UI</strong> xử lý sẵn điều hướng bàn phím (Tab, Enter,
          Escape) và chuẩn accessibility để bạn không phải tự viết lại từng
          hành vi.
        </p>
      </LearningInfo>
    </section>
  );
}

export function LucideAnimateExperiment() {
  const [selectedIconId, setSelectedIconId] = useState<BookIconId>('book');
  const [replayKey, setReplayKey] = useState(0);

  const selectedOption =
    BOOK_ICON_OPTIONS.find((item) => item.id === selectedIconId) ??
    BOOK_ICON_OPTIONS[0];
  const SelectedIcon = selectedOption.Icon;

  return (
    <section
      aria-label="Thí nghiệm Lucide Icons và tw-animate-css"
      className="space-y-4 text-foreground"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-background p-4">
        <div className="flex flex-wrap gap-2">
          {BOOK_ICON_OPTIONS.map((option) => {
            const Icon = option.Icon;
            const isSelected = option.id === selectedIconId;
            return (
              <Button
                key={option.id}
                type="button"
                size="sm"
                variant={isSelected ? 'default' : 'outline'}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedIconId(option.id);
                  setReplayKey((prev) => prev + 1);
                }}
              >
                <Icon aria-hidden="true" />
                <span>{option.name}</span>
              </Button>
            );
          })}
        </div>

        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => setReplayKey((prev) => prev + 1)}
        >
          Phát lại hiệu ứng
        </Button>
      </div>

      {/* Đổi key để React mount lại thẻ preview, kích hoạt ngay animate-in từ tw-animate-css. */}
      <div
        key={`${selectedOption.id}-${replayKey}`}
        role="status"
        className="flex items-start gap-3 rounded-lg bg-background p-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
      >
        <div className="rounded-md bg-muted p-2">
          <SelectedIcon
            aria-hidden="true"
            className={cn('size-5', selectedOption.toneClass)}
          />
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-medium">
            {selectedOption.label} ({selectedOption.name})
          </p>
          <p className="text-xs text-muted-foreground">
            {selectedOption.caption}
          </p>
        </div>
      </div>

      <LearningInfo title="Tại sao dùng Lucide và tw-animate-css?">
        <p>
          <strong>Lucide</strong> cung cấp icon SVG gọn nhẹ và{' '}
          <strong>tw-animate-css</strong> thêm hiệu ứng chuyển động bằng class
          CSS sẵn có mà không cần viết keyframes thủ công.
        </p>
      </LearningInfo>
    </section>
  );
}

type LayoutMode = 'flex' | 'grid';

export function LayoutStructureExperiment() {
  const [showHeader, setShowHeader] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showFooter, setShowFooter] = useState(true);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('flex');

  const middleClass =
    layoutMode === 'grid'
      ? showSidebar
        ? 'grid grid-cols-[200px_1fr] flex-1'
        : 'grid grid-cols-1 flex-1'
      : 'flex flex-1';

  const layoutLines: string[] = [
    'export default function RootLayout({',
    '  children,',
    '}: {',
    '  children: React.ReactNode;',
    '}) {',
    '  return (',
    '    <html lang="vi">',
    '      <body className="min-h-screen flex flex-col">',
  ];

  if (showHeader) {
    layoutLines.push('        <Header />');
  }

  layoutLines.push(`        <div className="${middleClass}">`);

  if (showSidebar) {
    layoutLines.push('          <Sidebar />');
  }

  layoutLines.push('          <main className="flex-1">{children}</main>');
  layoutLines.push('        </div>');

  if (showFooter) {
    layoutLines.push('        <Footer />');
  }

  layoutLines.push('      </body>', '    </html>', '  );', '}');
  const layoutCode = layoutLines.join('\n');

  const wireframeMiddleClass =
    layoutMode === 'grid' && showSidebar
      ? 'flex-1 grid grid-cols-[110px_1fr] gap-2'
      : 'flex-1 flex gap-2';

  return (
    <section
      aria-label="Thí nghiệm dựng khung trang với app/layout.tsx"
      className="space-y-4 text-foreground"
    >
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-background p-4">
        <Button
          type="button"
          size="sm"
          variant={showHeader ? 'default' : 'outline'}
          aria-pressed={showHeader}
          onClick={() => setShowHeader((prev) => !prev)}
        >
          Header (trên)
        </Button>

        <Button
          type="button"
          size="sm"
          variant={showSidebar ? 'default' : 'outline'}
          aria-pressed={showSidebar}
          onClick={() => setShowSidebar((prev) => !prev)}
        >
          Sidebar (trái)
        </Button>

        <Button
          type="button"
          size="sm"
          variant={showFooter ? 'default' : 'outline'}
          aria-pressed={showFooter}
          onClick={() => setShowFooter((prev) => !prev)}
        >
          Footer (dưới)
        </Button>

        <Button
          type="button"
          size="sm"
          variant="secondary"
          aria-pressed={layoutMode === 'grid'}
          onClick={() =>
            setLayoutMode((prev) => (prev === 'flex' ? 'grid' : 'flex'))
          }
        >
          {layoutMode === 'flex' ? 'Chia cột: Flex' : 'Chia cột: Grid'}
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Khung trang trực quan
          </p>
          <div className="flex min-h-[210px] flex-col gap-2 rounded-lg bg-background p-3">
            {showHeader && (
              <div className="rounded-md border border-border bg-muted px-3 py-2 text-xs font-medium text-foreground">
                Header · Logo &amp; Menu
              </div>
            )}

            <div className={wireframeMiddleClass}>
              {showSidebar && (
                <aside
                  className={cn(
                    'rounded-md border border-border bg-muted px-3 py-2 text-xs font-medium text-foreground',
                    layoutMode === 'flex' && 'w-[110px] shrink-0',
                  )}
                >
                  Sidebar · Menu trái
                </aside>
              )}

              <main className="flex flex-1 items-center justify-center rounded-md border border-primary/40 bg-card p-3 text-center text-xs font-medium text-foreground">
                Body (<code>{'{children}'}</code>) · Nội dung từng trang
              </main>
            </div>

            {showFooter && (
              <div className="rounded-md border border-border bg-muted px-3 py-2 text-xs font-medium text-foreground">
                Footer · Chân trang
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Code app/layout.tsx tương ứng
          </p>
          <pre className="min-h-[210px] overflow-x-auto rounded-lg bg-background p-4 text-xs leading-relaxed text-foreground">
            <code>{layoutCode}</code>
          </pre>
        </div>
      </div>

      <LearningInfo title="Cách app/layout.tsx hoạt động">
        <p>
          app/layout.tsx giữ khung chung (Header, Sidebar, Footer), còn{' '}
          <code>{'{children}'}</code> tự động đổi theo từng trang (page.tsx).
        </p>
      </LearningInfo>
    </section>
  );
}
