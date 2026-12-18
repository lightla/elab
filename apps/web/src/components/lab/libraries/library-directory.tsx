import Link from 'next/link';
import { JumpToExperimentButton } from '@/components/lab/libraries/library-playground';
import { libraryExamples } from '@/lib/library-examples';

type StackItem = {
  name: string;
  role: string;
  href: string;
  lesson: string;
  lessonLabel: string;
  experimentId?: string;
};

const frontendLibs: readonly StackItem[] = [
  {
    name: 'Base UI + shadcn/ui',
    role: 'Xử lý sẵn phím Tab, Enter, Escape cho nút bấm, dialog và menu.',
    href: 'https://ui.shadcn.com/docs/forms/react-hook-form',
    lesson: 'web-accessibility',
    lessonLabel: 'Bài: Bàn phím & Accessibility',
    experimentId: 'baseui',
  },
  {
    name: 'Tailwind + cva + cn',
    role: 'Quản lý các biến thể giao diện (variant, size) và gộp class không bị trùng.',
    href: 'https://tailwindcss.com/docs/theme',
    lesson: 'css-layout',
    lessonLabel: 'Bài: Box model, Flex & Grid',
    experimentId: 'cva',
  },
  {
    name: 'Lucide + tw-animate-css',
    role: 'Cung cấp icon SVG gọn nhẹ và hiệu ứng xuất hiện bằng CSS.',
    href: 'https://lucide.dev/guide/packages/lucide-react',
    lesson: 'responsive-css',
    lessonLabel: 'Bài: CSS & Responsive',
    experimentId: 'lucide',
  },
  {
    name: 'React Hook Form',
    role: 'Quản lý form mượt, không render lại cả form mỗi lần người dùng gõ phím.',
    href: 'https://react-hook-form.com/get-started',
    lesson: 'forms',
    lessonLabel: 'Bài: Form & Validation',
    experimentId: 'rhf',
  },
  {
    name: 'Zod + resolvers',
    role: 'Kiểm tra dữ liệu thật lúc chạy (form, API) mà TypeScript không bắt được.',
    href: 'https://zod.dev/basics',
    lesson: 'typescript',
    lessonLabel: 'Bài: TypeScript & Runtime',
    experimentId: 'zod',
  },
  {
    name: 'TanStack Query',
    role: 'Gọi API, tự cache và tránh gọi trùng lặp khi chuyển màn hình.',
    href: 'https://tanstack.com/query/latest/docs/framework/react/overview',
    lesson: 'api',
    lessonLabel: 'Bài: HTTP & CRUD',
    experimentId: 'query',
  },
  {
    name: 'nuqs',
    role: 'Lưu bộ lọc lên thanh địa chỉ URL để reload hoặc gửi link không bị mất.',
    href: 'https://nuqs.dev/docs/basic-usage',
    lesson: 'url-state',
    lessonLabel: 'Bài: URL State với nuqs',
    experimentId: 'nuqs',
  },
  {
    name: 'Sonner',
    role: 'Hiện thông báo trạng thái (đang lưu, thành công, lỗi) tự động.',
    href: 'https://sonner.emilkowal.ski/',
    lesson: 'notifications',
    lessonLabel: 'Bài: Thông báo với Sonner',
    experimentId: 'sonner',
  },
];

const nonBrowserStack: readonly StackItem[] = [
  {
    name: 'React + Next.js',
    role: 'Dựng khung trang, chia route theo thư mục và render giao diện.',
    href: 'https://nextjs.org/docs/app',
    lesson: 'routing',
    lessonLabel: 'Bài: Routing & Layout',
  },
  {
    name: 'Feature-first & queryOptions',
    role: 'Chia code theo từng tính năng để dễ tìm và dễ sửa khi app lớn lên.',
    href: 'https://tanstack.com/query/latest/docs/framework/react/guides/query-options',
    lesson: 'architecture',
    lessonLabel: 'Bài: Feature-first & Adapter',
  },
  {
    name: 'NestJS + Express',
    role: 'Tạo API backend nhận request, xử lý nghiệp vụ và trả JSON.',
    href: 'https://docs.nestjs.com/',
    lesson: 'nestjs',
    lessonLabel: 'Bài: NestJS & DI',
  },
  {
    name: 'Swagger + openapi-typescript',
    role: 'Xuất mô tả API thành TypeScript type để frontend gọi đúng kiểu dữ liệu.',
    href: 'https://openapi-ts.dev/introduction',
    lesson: 'openapi',
    lessonLabel: 'Bài: Swagger & Type Generation',
    experimentId: 'openapi-contract',
  },
  {
    name: 'Prisma + PostgreSQL',
    role: 'Đọc và ghi dữ liệu vào database an toàn theo schema.',
    href: 'https://www.prisma.io/docs',
    lesson: 'structure',
    lessonLabel: 'Bài: Cấu trúc Next.js + NestJS',
  },
  {
    name: 'TypeScript, ESLint, Vitest & Oxlint',
    role: 'Bắt lỗi kiểu dữ liệu, lỗi cú pháp và chạy test trước khi deploy.',
    href: 'https://vitest.dev/guide/',
    lesson: 'testing',
    lessonLabel: 'Bài: Testing & Assertions',
  },
];

const cloudAwsStack: readonly StackItem[] = [
  {
    name: 'S3 Presigned Upload',
    role: 'Cấp URL tạm có chữ ký để trình duyệt PUT file thẳng lên Object Storage, không qua RAM API.',
    href: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html',
    lesson: 'api',
    lessonLabel: 'Bài: HTTP & CRUD',
    experimentId: 's3-upload',
  },
  {
    name: 'Middleware + Guard (Auth & Tenant)',
    role: 'Bảo vệ request 3 lớp từ Edge Middleware, Interceptor gắn token đến NestJS Guard kiểm tra tenant và IP.',
    href: 'https://docs.nestjs.com/guards',
    lesson: 'auth',
    lessonLabel: 'Bài: Auth, Cookie & Guard',
    experimentId: 'auth-guard',
  },
  {
    name: 'CQRS + Queue + Realtime',
    role: 'Tách luồng Ghi/Đọc qua hàng đợi SQS, đồng bộ Read Model và đẩy cập nhật realtime về UI.',
    href: 'https://docs.nestjs.com/recipes/cqrs',
    lesson: 'architecture',
    lessonLabel: 'Bài: Feature-first & Adapter',
    experimentId: 'cqrs-realtime',
  },
  {
    name: 'Async Batch Job (202)',
    role: 'Trả về 202 Job ID cho file lớn, chia nhỏ chunk chạy nền và báo lỗi chi tiết từng dòng.',
    href: 'https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html',
    lesson: 'async-await',
    lessonLabel: 'Bài: Async / Await & Parallel Work',
    experimentId: 'async-job',
  },
  {
    name: 'AWS CDK + LocalStack (IaC)',
    role: 'Khai báo API Gateway, S3, SQS, Cognito bằng TypeScript và chạy giả lập local qua Docker.',
    href: 'https://docs.aws.amazon.com/cdk/v2/guide/home.html',
    lesson: 'structure',
    lessonLabel: 'Bài: Cấu trúc Next.js + NestJS',
  },
  {
    name: 'Healthcheck, Log & WAF',
    role: 'Giám sát tình trạng service bằng /health, ghi JSON log có cấu trúc và chặn spam với WAF/Throttle.',
    href: 'https://docs.nestjs.com/recipes/terminus',
    lesson: 'http-status',
    lessonLabel: 'Bài: HTTP Status & Response Body',
  },
  {
    name: 'Public Token & HMAC Rotation',
    role: 'Bảo vệ link công khai bằng POST body + no-store, ký HMAC với timingSafeEqual và xoay vòng key có grace window.',
    href: 'https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b',
    lesson: 'frontend-security',
    lessonLabel: 'Bài: Frontend Security Basics',
  },
  {
    name: 'Raw-Body Webhook & Origin Hardening',
    role: 'Xác thực webhook bằng raw bytes, chống xử lý trùng eventId và khóa API bằng X-Origin-Verify từ CloudFront.',
    href: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/add-origin-custom-headers.html',
    lesson: 'http-status',
    lessonLabel: 'Bài: HTTP Status & Response Body',
  },
  {
    name: 'JIT Auth Migration & Identity Lifecycle',
    role: 'Chuyển user từ hệ thống cũ sang Cognito ngay lúc đăng nhập bằng timingSafeEqual và rollback an toàn nếu lỗi.',
    href: 'https://docs.aws.amazon.com/cognito-user-identity-pools/latest/APIReference/API_AdminCreateUser.html',
    lesson: 'auth',
    lessonLabel: 'Bài: Auth, Cookie & Guard',
  },
  {
    name: 'Edge Routing & Cookie Cleanup',
    role: 'Phân luồng theo x-forwarded-host sau proxy, tách route group có AuthGuard và xóa sạch cookie khi đăng xuất.',
    href: 'https://nextjs.org/docs/app/building-your-application/routing/middleware',
    lesson: 'routing',
    lessonLabel: 'Bài: Routing & Layout',
  },
  {
    name: 'CI/CD OIDC & Architecture Gate',
    role: 'Deploy qua OIDC không lưu secret cứng, kết hợp Trivy/npm audit và depcruise/ast-grep chặn lỗi trước khi merge.',
    href: 'https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services',
    lesson: 'testing',
    lessonLabel: 'Bài: Testing & Assertions',
  },
];

function LibraryCard({ item }: { item: StackItem }) {
  const example = libraryExamples[item.name];

  return (
    <article className="flex min-w-0 flex-col justify-between rounded-xl border bg-card p-4">
      <div>
        <h3 className="font-semibold text-foreground">{item.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {item.role}
        </p>

        {example ? (
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-medium text-primary">
              Xem code mẫu
            </summary>
            <pre
              tabIndex={0}
              aria-label={`Ví dụ ${item.name}`}
              className="mt-2 overflow-x-auto rounded-lg bg-background p-3 text-xs leading-relaxed text-foreground"
            >
              <code>{example}</code>
            </pre>
          </details>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 border-t pt-3 text-sm">
        {item.experimentId ? (
          <JumpToExperimentButton
            experimentId={item.experimentId}
            label="Thử ngay ở trên ↑"
          />
        ) : null}
        <Link
          className="text-primary underline underline-offset-4 hover:text-primary/80"
          href={`/learn/${item.lesson}`}
        >
          {item.lessonLabel}
        </Link>
        <a
          href={item.href}
          target="_blank"
          rel="noreferrer"
          className="text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Tài liệu ↗
        </a>
      </div>
    </article>
  );
}

export function LibraryDirectory() {
  return (
    <div className="space-y-8">
      <section
        id="frontend-libs"
        aria-labelledby="frontend-libs-heading"
        className="scroll-mt-6 space-y-4"
      >
        <h2
          id="frontend-libs-heading"
          className="text-lg font-semibold text-foreground"
        >
          Danh sách thư viện Frontend (8 thư viện có mẫu thử trực tiếp)
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {frontendLibs.map((item) => (
            <LibraryCard key={item.name} item={item} />
          ))}
        </div>
      </section>

      <section
        id="backend-step"
        aria-labelledby="non-browser-stack-heading"
        className="scroll-mt-6 space-y-4"
      >
        <h2
          id="non-browser-stack-heading"
          className="text-lg font-semibold text-foreground"
        >
          Danh sách Backend, Kiến trúc &amp; Kiểm thử (6 mục)
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {nonBrowserStack.map((item) => (
            <LibraryCard key={item.name} item={item} />
          ))}
        </div>
      </section>

      <section
        id="cloud-aws-step"
        aria-labelledby="cloud-aws-stack-heading"
        className="scroll-mt-6 space-y-4"
      >
        <h2
          id="cloud-aws-stack-heading"
          className="text-lg font-semibold text-foreground"
        >
          Danh sách Cloud, AWS &amp; Production Core (11 năng lực cốt lõi)
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {cloudAwsStack.map((item) => (
            <LibraryCard key={item.name} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
