'use client';

import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { LearningInfo } from '@/components/learning/learning-info';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const schema = z.object({
  name: z.string().trim().min(2, 'Nhập ít nhất 2 ký tự.').max(80, 'Tối đa 80 ký tự.'),
  email: z.email('Email chưa đúng định dạng.'),
  note: z.string().trim().max(300, 'Ghi chú tối đa 300 ký tự.'),
});
type FormValues = z.infer<typeof schema>;
const defaultValues: FormValues = { name: '', email: '', note: '' };

export function FormsDemo() {
  const id = useId();
  const [submitted, setSubmitted] = useState<FormValues | null>(null);
  // RHF quản lý value, touched, lỗi và pending; resolver dùng cùng một schema Zod.
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema), defaultValues,
  });

  async function onSubmit(values: FormValues) {
    // Chờ giả lập để quan sát isSubmitting; đây là bản xem trước, chưa gửi API.
    await new Promise<void>((resolve) => window.setTimeout(resolve, 600));
    setSubmitted(values);
  }

  return (
    <section aria-label="Demo React Hook Form và Zod" className="space-y-4">
      <form noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-border bg-card p-4">
        <fieldset disabled={isSubmitting} className="space-y-4">
          <legend className="mb-4 font-semibold">Form hồ sơ học tập</legend>
          <Field id={`${id}-name`} label="Tên (bắt buộc)" error={errors.name?.message}>
            <Input id={`${id}-name`} autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? `${id}-name-error` : undefined} {...register('name')} />
          </Field>
          <Field id={`${id}-email`} label="Email (bắt buộc)" error={errors.email?.message}>
            <Input id={`${id}-email`} type="email" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-email-error` : undefined} {...register('email')} />
          </Field>
          <Field id={`${id}-note`} label="Ghi chú" hint="Không bắt buộc, tối đa 300 ký tự." error={errors.note?.message}>
            <Textarea id={`${id}-note`} aria-invalid={!!errors.note} aria-describedby={`${id}-note-hint${errors.note ? ` ${id}-note-error` : ''}`} {...register('note')} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Đang gửi…' : 'Gửi bản demo'}</Button>
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => { reset(); setSubmitted(null); }}>Đặt lại form</Button>
          </div>
        </fieldset>
      </form>
      <div role="status" className="space-y-2 rounded-xl border border-border bg-background p-4">
        {isSubmitting ? <p>Đang xử lý bản demo…</p> : submitted ? <><h3 className="font-semibold">Dữ liệu đã gửi (xem trước)</h3><dl className="space-y-1 break-words"><dt>Tên</dt><dd>{submitted.name}</dd><dt>Email</dt><dd>{submitted.email}</dd><dt>Ghi chú</dt><dd className="whitespace-pre-wrap">{submitted.note || 'Không có'}</dd></dl></> : <p>Chưa gửi dữ liệu.</p>}
      </div>
      <LearningInfo title="React Hook Form, register và Controller" source="apps/web/src/components/lab/forms-demo.tsx">
        <p>register nối ref, name và sự kiện của input/textarea HTML với React Hook Form; các trường native này không cần Controller. Controller phù hợp với widget có value/onChange riêng như combobox được điều khiển.</p>
        <p>zodResolver kiểm tra schema trước khi gọi onSubmit. formState cung cấp lỗi và isSubmitting; reset khôi phục giá trị mặc định và xóa trạng thái lỗi. useState chỉ giữ bản dữ liệu đã gửi để hiển thị.</p>
      </LearningInfo>
    </section>
  );
}
