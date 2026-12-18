import Link from 'next/link';
import web from '../../../package.json';
import backend from '../../../../../apps/api/package.json';
import { LibraryDirectory } from '@/components/lab/libraries/library-directory';
import { LibraryPlayground } from '@/components/lab/libraries/library-playground';
import { packagePurposes } from '@/lib/package-purposes';

export default function LibrariesPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
          Lộ trình làm web
        </p>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-3xl font-semibold text-foreground">
            Các bước làm một trang web &amp; thư viện tương ứng
          </h1>
          <Link
            href="/stack"
            className="text-sm text-primary underline underline-offset-4 hover:text-primary/80"
          >
            So sánh lựa chọn FE/BE/hạ tầng →
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">
          Để làm một web hoàn chỉnh, bạn đi qua 4 bước: dựng giao diện → nhập
          &amp; kiểm tra dữ liệu → gọi API &amp; phản hồi → kết nối backend.
          Chọn từng thư viện bên dưới để hiểu tác dụng và thử ngay.
        </p>
      </header>

      <LibraryPlayground />

      <LibraryDirectory />

      <section aria-label="Danh sách dependency trực tiếp" className="space-y-3">
        {[
          { title: 'Frontend', manifest: web },
          { title: 'Backend', manifest: backend },
        ].map(({ title, manifest }) => (
          <details key={title} className="rounded-xl border bg-card p-4">
            <summary className="cursor-pointer font-semibold text-foreground">
              Manifest {title}: toàn bộ dependency trực tiếp
            </summary>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="p-2">Package</th>
                    <th className="p-2">Loại</th>
                    <th className="p-2">Mục đích / cách dùng trong Lab</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(manifest.dependencies).map((name) => (
                    <tr key={name} className="border-b">
                      <td className="p-2 font-mono text-xs">{name}</td>
                      <td className="p-2">dependency</td>
                      <td className="p-2 leading-relaxed">
                        {packagePurposes[name]}
                      </td>
                    </tr>
                  ))}
                  {Object.keys(manifest.devDependencies).map((name) => (
                    <tr key={name} className="border-b">
                      <td className="p-2 font-mono text-xs">{name}</td>
                      <td className="p-2">devDependency</td>
                      <td className="p-2 leading-relaxed">
                        {packagePurposes[name]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}
