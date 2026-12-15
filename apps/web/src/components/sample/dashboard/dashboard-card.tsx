type DashboardCardProps = {
  label: string;
  title: string;
  description: string;
  color: 'blue' | 'slate' | 'rose';
};

// Card nhận dữ liệu qua props để một component có thể hiển thị nhiều nội dung.
const colorStyles = {
  blue: 'border-[#b6cbd5] bg-[#dae5eb]',
  slate: 'border-border bg-card',
  rose: 'border-[#cebfc7] bg-[#e6dde2]',
};

export function DashboardCard({ label, title, description, color }: DashboardCardProps) {
  return (
    <article className={`rounded-xl border p-5 shadow-sm ${colorStyles[color]}`}>
      <p className="text-sm font-semibold text-primary">{label}</p>
      <h2 className="mt-2 text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </article>
  );
}
