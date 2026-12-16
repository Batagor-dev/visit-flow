import Card from './Card';

export default function StatCard({
  title,
  value = 0,
  subtitle = '',
  icon: Icon,
  className = '',
}) {
  return (
    <Card className={`!px-5 !py-4 sm:!px-6 sm:!py-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-neutral-500">{title}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-neutral-950">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-neutral-400">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className="text-neutral-950">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </Card>
  );
}
