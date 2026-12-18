'use client';

import { Curriculum } from '@/components/lab/curriculum';
import { LibraryDirectory } from '@/components/lab/libraries/library-directory';
import { LibraryPlayground } from '@/components/lab/libraries/library-playground';

const SELECT_EXPERIMENT_EVENT = 'moka:select-lib-experiment';

type InteractiveStep = {
  id: 'layout' | 'rhf' | 'query';
  title: string;
  description: string;
};

const interactiveSteps: readonly InteractiveStep[] = [
  {
    id: 'layout',
    title: 'Bước 1 · Khung trang & UI',
    description: 'Chia Header, Sidebar, Body, Footer rồi gắn nút bấm.',
  },
  {
    id: 'rhf',
    title: 'Bước 2 · Form & Kiểm tra',
    description: 'Nhận dữ liệu người dùng và chặn dữ liệu sai.',
  },
  {
    id: 'query',
    title: 'Bước 3 · API, URL & Toast',
    description: 'Gọi API có cache, giữ bộ lọc URL và báo kết quả.',
  },
];

function selectStep(experimentId: InteractiveStep['id']) {
  window.dispatchEvent(
    new CustomEvent<string>(SELECT_EXPERIMENT_EVENT, { detail: experimentId }),
  );
  document.getElementById('web-steps')?.scrollIntoView({ behavior: 'smooth' });
}

function scrollToBackendStep() {
  document
    .getElementById('backend-step')
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function LearningDashboard() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border bg-card p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          LỘ TRÌNH LÀM WEB · TỪ NGOÀI VÀO TRONG
        </p>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          Học làm một trang web hoàn chỉnh, từng bước một
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
          Bắt đầu từ khung trang (Header, Sidebar, Body, Footer), gắn nút và
          form, gọi API, rồi kết nối backend. Chọn từng bước bên dưới để xem ví
          dụ và thử ngay.
        </p>
      </section>

      <section aria-label="Tổng quan 4 bước làm web">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {interactiveSteps.map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={() => selectStep(step.id)}
              className="rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              <span className="block font-semibold text-foreground">
                {step.title}
              </span>
              <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={scrollToBackendStep}
            className="rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <span className="block font-semibold text-foreground">
              Bước 4 · Backend &amp; DB
            </span>
            <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground">
              Tạo API NestJS, xuất type Swagger và lưu PostgreSQL.
            </span>
          </button>
        </div>
      </section>

      <div id="web-steps" className="scroll-mt-6">
        <LibraryPlayground />
      </div>

      <LibraryDirectory />

      <details id="knowledge-map" className="rounded-xl border bg-card p-5">
        <summary className="cursor-pointer font-semibold text-foreground">
          Mục lục 52 bài học chi tiết
        </summary>
        <p className="mb-5 mt-3 text-sm text-muted-foreground">
          Đây là thư viện tra cứu đầy đủ, không phải checklist bắt buộc phải
          học hết.
        </p>
        <Curriculum />
      </details>
    </div>
  );
}
