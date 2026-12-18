'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { parseAsString, useQueryState } from 'nuqs';
import { Toaster, toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LearningInfo } from '@/components/learning/learning-info';

type BookCategory = 'frontend' | 'backend';

type LibraryBook = {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
};

const LIBRARY_BOOKS: LibraryBook[] = [
  {
    id: 'book-1',
    title: 'Thiết kế giao diện React hiện đại',
    author: 'Nguyễn Minh',
    category: 'frontend',
  },
  {
    id: 'book-2',
    title: 'Quản lý trạng thái & Bộ nhớ đệm Web',
    author: 'Trần Lan',
    category: 'frontend',
  },
  {
    id: 'book-3',
    title: 'Kiến trúc API bền vững với NestJS',
    author: 'Lê Hoàng',
    category: 'backend',
  },
  {
    id: 'book-4',
    title: 'Cơ sở dữ liệu & Truy vấn tối ưu',
    author: 'Phạm Thảo',
    category: 'backend',
  },
];

function simulateFetchBooks(signal?: AbortSignal): Promise<LibraryBook[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      resolve(LIBRARY_BOOKS);
    }, 400);

    if (signal) {
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(timer);
          reject(new DOMException('Đã hủy yêu cầu', 'AbortError'));
        },
        { once: true },
      );
    }
  });
}

function RawFetchPanel({ onNetworkHit }: { onNetworkHit: () => void }) {
  const [books, setBooks] = useState<LibraryBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    onNetworkHit();

    simulateFetchBooks(controller.signal)
      .then((data) => {
        if (!active) return;
        setBooks(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError('Không thể tải danh sách sách.');
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [onNetworkHit]);

  return (
    <div className="space-y-3 rounded-lg bg-background p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">
          Raw fetch (<code>useEffect</code>)
        </h3>
        <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          Không có cache
        </span>
      </div>

      {loading && (
        <p role="status" className="text-sm text-muted-foreground">
          Đang gọi mạng (400ms)…
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {!loading && !error && (
        <ul className="space-y-1.5 text-sm">
          {books.map((book) => (
            <li
              key={book.id}
              className="rounded-md bg-muted/50 px-3 py-2 text-foreground"
            >
              <span className="font-medium">{book.title}</span>
              <span className="text-muted-foreground"> · {book.author}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TanStackQueryPanel({ onNetworkHit }: { onNetworkHit: () => void }) {
  const { data, isPending, isFetching, error } = useQuery({
    queryKey: ['lib-lab-books'],
    queryFn: async ({ signal }) => {
      onNetworkHit();
      return simulateFetchBooks(signal);
    },
  });

  const isServedFromCache = !isPending && !isFetching;

  return (
    <div className="space-y-3 rounded-lg bg-background p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">
          TanStack Query (<code>useQuery</code>)
        </h3>
        <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          {isServedFromCache ? 'Từ cache (0ms)' : 'Đang gọi mạng'}
        </span>
      </div>

      {isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          Đang tải lần đầu (400ms)…
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Không thể tải danh sách sách.
        </p>
      )}
      {data && (
        <ul className="space-y-1.5 text-sm">
          {data.map((book) => (
            <li
              key={book.id}
              className="rounded-md bg-muted/50 px-3 py-2 text-foreground"
            >
              <span className="font-medium">{book.title}</span>
              <span className="text-muted-foreground"> · {book.author}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TanStackQueryExperimentInner() {
  const queryClient = useQueryClient();
  const [visible, setVisible] = useState(true);
  const [rawHits, setRawHits] = useState(0);
  const [queryHits, setQueryHits] = useState(0);

  const [handleRawHit] = useState(() => () => {
    setRawHits((prev) => prev + 1);
  });

  const [handleQueryHit] = useState(() => () => {
    setQueryHits((prev) => prev + 1);
  });

  return (
    <section
      aria-label="So sánh Raw fetch và TanStack Query"
      className="space-y-4 text-foreground"
    >
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setVisible((prev) => !prev)}>
          Ẩn / Hiện danh sách sách
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            void queryClient.invalidateQueries({ queryKey: ['lib-lab-books'] })
          }
        >
          Xóa cache (invalidateQueries)
        </Button>
      </div>

      <div role="status" className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-background p-4 text-sm">
          <p className="text-muted-foreground">Số lần gọi mạng (Raw fetch)</p>
          <p className="mt-1 text-xl font-semibold text-foreground">{rawHits}</p>
        </div>
        <div className="rounded-lg bg-background p-4 text-sm">
          <p className="text-muted-foreground">
            Số lần gọi mạng (TanStack Query)
          </p>
          <p className="mt-1 text-xl font-semibold text-foreground">
            {queryHits}
          </p>
        </div>
      </div>

      {visible ? (
        <div className="grid gap-4 md:grid-cols-2">
          <RawFetchPanel onNetworkHit={handleRawHit} />
          <TanStackQueryPanel onNetworkHit={handleQueryHit} />
        </div>
      ) : (
        <p
          role="status"
          className="rounded-lg bg-background p-4 text-sm text-muted-foreground"
        >
          Danh sách đang ẩn. Bấm hiện lại để so sánh số lần gọi mạng.
        </p>
      )}

      <LearningInfo
        title="Tại sao dùng TanStack Query?"
        source="components/lab/libraries/data-url-labs.tsx"
      >
        <p>
          Thay vì gọi lại API mỗi lần mở màn hình như <code>useEffect</code>,{' '}
          <code>useQuery</code> tự cache dữ liệu để hiển thị ngay lập tức và
          tránh trùng request.
        </p>
      </LearningInfo>
    </section>
  );
}

export function TanStackQueryExperiment() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            retry: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <TanStackQueryExperimentInner />
    </QueryClientProvider>
  );
}

const CATEGORY_OPTIONS: { value: 'all' | BookCategory; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'backend', label: 'Backend' },
];

function NuqsExperimentInner() {
  const inputId = useId();
  const [libQ, setLibQ] = useQueryState('libQ', parseAsString.withDefault(''));
  const [libCat, setLibCat] = useQueryState(
    'libCat',
    parseAsString.withDefault('all'),
  );

  // State cục bộ thuần túy để đối chiếu: mất sạch khi reload.
  const [localQ, setLocalQ] = useState(libQ);
  const [localCat, setLocalCat] = useState(libCat);
  const [reloadNote, setReloadNote] = useState<string | null>(null);

  const normalizedCat =
    libCat === 'frontend' || libCat === 'backend' ? libCat : 'all';

  const filteredBooks = LIBRARY_BOOKS.filter((book) => {
    const matchesQuery =
      !libQ.trim() ||
      book.title.toLowerCase().includes(libQ.trim().toLowerCase()) ||
      book.author.toLowerCase().includes(libQ.trim().toLowerCase());
    const matchesCategory =
      normalizedCat === 'all' || book.category === normalizedCat;
    return matchesQuery && matchesCategory;
  });

  const previewSearch = `?libQ=${encodeURIComponent(libQ)}&libCat=${encodeURIComponent(normalizedCat)}`;

  function handleQueryChange(nextValue: string) {
    setLocalQ(nextValue);
    setReloadNote(null);
    void setLibQ(nextValue || null, { history: 'replace' });
  }

  function handleCategoryChange(nextCat: 'all' | BookCategory) {
    setLocalCat(nextCat);
    setReloadNote(null);
    void setLibCat(nextCat === 'all' ? null : nextCat, { history: 'push' });
  }

  function handleSimulateReload() {
    setLocalQ('');
    setLocalCat('all');
    const currentSearch =
      typeof window !== 'undefined' && window.location.search
        ? window.location.search
        : '(trống - đang dùng giá trị mặc định)';
    setReloadNote(
      `Đã mô phỏng reload: useState bị reset về mặc định, còn URL vẫn giữ "${currentSearch}".`,
    );
  }

  return (
    <section
      aria-label="Đồng bộ bộ lọc với URL bằng nuqs"
      className="space-y-4 text-foreground"
    >
      <div className="space-y-3 rounded-lg bg-background p-4">
        <div className="space-y-1.5">
          <label htmlFor={inputId} className="block text-sm font-medium">
            Tìm sách trong thư viện
          </label>
          <Input
            id={inputId}
            value={libQ}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Nhập tên sách hoặc tác giả (ví dụ: React, NestJS)…"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORY_OPTIONS.map((option) => (
            <Button
              key={option.value}
              size="sm"
              variant={normalizedCat === option.value ? 'default' : 'outline'}
              onClick={() => handleCategoryChange(option.value)}
            >
              {option.label} ({option.value})
            </Button>
          ))}
          <Button size="sm" variant="secondary" onClick={handleSimulateReload}>
            Mô phỏng Reload trang
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg bg-background p-4 text-xs">
          <p className="font-medium text-foreground">
            State từ URL (nuqs — sống sót qua reload)
          </p>
          <p className="mt-1 font-mono text-muted-foreground">
            libQ = {JSON.stringify(libQ)} · libCat = {JSON.stringify(normalizedCat)}
          </p>
        </div>
        <div className="rounded-lg bg-background p-4 text-xs">
          <p className="font-medium text-foreground">
            State cục bộ (useState — mất khi reload)
          </p>
          <p className="mt-1 font-mono text-muted-foreground">
            localQ = {JSON.stringify(localQ)} · localCat ={' '}
            {JSON.stringify(localCat)}
          </p>
        </div>
      </div>

      <p className="rounded-lg bg-background px-3.5 py-2.5 font-mono text-xs text-foreground">
        URL query hiện tại: {previewSearch}
      </p>

      {reloadNote && (
        <p
          role="status"
          className="rounded-lg bg-background p-3.5 text-sm text-foreground"
        >
          {reloadNote}
        </p>
      )}

      <ul className="grid gap-3 sm:grid-cols-2">
        {filteredBooks.map((book) => (
          <li
            key={book.id}
            className="rounded-lg bg-background p-3.5 text-sm"
          >
            <p className="font-medium text-foreground">{book.title}</p>
            <p className="text-xs text-muted-foreground">
              {book.author} · {book.category}
            </p>
          </li>
        ))}
      </ul>

      {filteredBooks.length === 0 && (
        <p role="status" className="text-sm text-muted-foreground">
          Không tìm thấy cuốn sách nào khớp bộ lọc.
        </p>
      )}

      <LearningInfo
        title="Tại sao dùng nuqs?"
        source="components/lab/libraries/data-url-labs.tsx"
      >
        <p>
          <code>nuqs</code> lưu bộ lọc, tìm kiếm, phân trang lên URL thay cho{' '}
          <code>useState</code> để người dùng reload hoặc chia sẻ link không bị
          mất trạng thái.
        </p>
      </LearningInfo>
    </section>
  );
}

export function NuqsExperiment() {
  return (
    <NuqsAdapter>
      <NuqsExperimentInner />
    </NuqsAdapter>
  );
}

export function SonnerExperiment() {
  const [statusMessage, setStatusMessage] = useState(
    'Chưa có thao tác lưu sách nào được thực hiện.',
  );
  const [isBusy, setIsBusy] = useState(false);

  function handleSaveSuccess() {
    setIsBusy(true);
    setStatusMessage('Đang lưu sách vào thư viện cá nhân…');

    const saveTask = new Promise<string>((resolve) => {
      setTimeout(() => {
        resolve('Đã lưu sách "Kiến trúc API bền vững" vào thư viện.');
      }, 600);
    });

    toast.promise(saveTask, {
      loading: 'Đang lưu sách vào thư viện…',
      success: (message) => message,
      error: 'Không thể lưu sách.',
    });

    void saveTask.finally(() => {
      setIsBusy(false);
      setStatusMessage('Lưu sách thành công (Promise đã resolve sau 600ms).');
    });
  }

  function handleSaveErrorWithRetry() {
    setIsBusy(true);
    setStatusMessage('Đang thử lưu sách (kịch bản lỗi)…');

    const failingTask = new Promise<never>((_, reject) => {
      setTimeout(() => {
        reject(new Error('Mất kết nối tới máy chủ thư viện'));
      }, 600);
    });

    toast.promise(failingTask, {
      loading: 'Đang lưu sách vào thư viện…',
      success: 'Đã lưu sách.',
      error: (err: unknown) => {
        const message =
          err instanceof Error ? err.message : 'Lưu sách thất bại.';
        return {
          message: `${message}. Bạn có thể thử lại.`,
          action: {
            label: 'Thử lại',
            onClick: () => {
              handleSaveSuccess();
            },
          },
        };
      },
    });

    void failingTask
      .catch(() => {
        setStatusMessage(
          'Lưu sách thất bại (Promise bị reject). Đã hiển thị nút Thử lại.',
        );
      })
      .finally(() => {
        setIsBusy(false);
      });
  }

  function handleBurstNotifications() {
    toast.info('Đang đồng bộ danh mục thư viện sách…');
    toast.success('Đã cập nhật 4 đầu sách mới vào kệ.');
    toast.warning('Có 1 cuốn sách chưa gắn thẻ thể loại.');
    setStatusMessage(
      'Đã gửi 3 thông báo liên tiếp (info, success, warning) để minh họa xếp chồng tự động.',
    );
  }

  return (
    <section
      aria-label="Thông báo phản hồi và hàng đợi bằng Sonner"
      className="space-y-4 text-foreground"
    >
      <Toaster
        closeButton
        theme="light"
        style={
          {
            '--normal-bg': 'var(--card)',
            '--normal-text': 'var(--foreground)',
            '--normal-border': 'var(--border)',
          } as CSSProperties
        }
        toastOptions={{
          style: {
            background: 'var(--card)',
            color: 'var(--foreground)',
            borderColor: 'var(--border)',
          },
        }}
      />

      <div className="flex flex-wrap gap-3 rounded-lg bg-background p-4">
        <Button disabled={isBusy} onClick={handleSaveSuccess}>
          Lưu sách (Promise thành công)
        </Button>
        <Button
          variant="outline"
          disabled={isBusy}
          onClick={handleSaveErrorWithRetry}
        >
          Lưu sách (Promise lỗi + nút Thử lại)
        </Button>
        <Button variant="secondary" onClick={handleBurstNotifications}>
          Gửi 3 thông báo liên tiếp
        </Button>
      </div>

      <p
        role="status"
        className="rounded-lg bg-background p-3.5 text-sm text-foreground"
      >
        {statusMessage}
      </p>

      <LearningInfo
        title="Tại sao dùng Sonner?"
        source="components/lab/libraries/data-url-labs.tsx"
      >
        <p>
          <code>Sonner</code> tự động chuyển đổi toast từ đang xử lý sang
          thành công hoặc lỗi (kèm nút thử lại) và xếp hàng nhiều thông báo gọn
          gàng.
        </p>
      </LearningInfo>
    </section>
  );
}
