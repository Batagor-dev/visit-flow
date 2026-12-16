import Skeleton from 'react-loading-skeleton';
import Card from './Card';

/**
 * Kartu ringkasan statistik dashboard dengan dukungan loading skeleton.
 */
export default function StatCard({
  title,
  value = 0,
  subtitle = '',
  icon: Icon,
  loading = false,
  className = '',
}) {
  return (
    <Card className={`!px-3 !py-3 sm:!px-6 sm:!py-5 ${className}`}>
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0 flex-1">
          {loading ? (
            <>
              <Skeleton width={72} height={12} borderRadius={6} />
              <div className="mt-1.5">
                <Skeleton width={44} height={24} borderRadius={8} />
              </div>
              <div className="mt-1 hidden sm:block">
                <Skeleton width={120} height={14} borderRadius={6} />
              </div>
            </>
          ) : (
            <>
              <p className="truncate text-[11px] font-medium text-neutral-500 sm:text-xs">
                {title}
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-neutral-950 sm:mt-1.5 sm:text-2xl">
                {value}
              </p>
              {subtitle && (
                <p className="mt-1 hidden truncate text-xs text-neutral-400 sm:block">
                  {subtitle}
                </p>
              )}
            </>
          )}
        </div>
        {loading ? (
          <Skeleton width={18} height={18} borderRadius={6} />
        ) : (
          Icon && (
            <div className="text-neutral-950">
              <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </div>
          )
        )}
      </div>
    </Card>
  );
}
