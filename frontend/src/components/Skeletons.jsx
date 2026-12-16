import Skeleton from 'react-loading-skeleton';

/**
 * Skeleton baris tabel Visit Plans yang menyesuaikan jumlah kolom responsif.
 */
export function VisitPlanTableSkeleton({ rows = 5 }) {
  return Array.from({ length: rows }).map((_, index) => (
    <tr key={index} aria-hidden="true">
      <td className="px-3 py-3 sm:px-5 sm:py-4">
        <Skeleton width={20} height={16} borderRadius={6} />
      </td>
      <td className="px-3 py-3 sm:px-6 sm:py-4">
        <Skeleton width="75%" height={18} borderRadius={6} />
      </td>
      <td className="hidden px-6 py-4 lg:table-cell">
        <Skeleton width={72} height={16} borderRadius={6} />
      </td>
      <td className="hidden px-6 py-4 lg:table-cell">
        <Skeleton width={96} height={16} borderRadius={6} />
      </td>
      <td className="hidden px-6 py-4 lg:table-cell">
        <Skeleton width={88} height={16} borderRadius={6} />
      </td>
      <td className="hidden px-6 py-4 lg:table-cell">
        <Skeleton width={104} height={16} borderRadius={6} />
      </td>
      <td className="px-3 py-3 sm:px-6 sm:py-4">
        <Skeleton width={78} height={24} borderRadius={9999} />
      </td>
      <td className="hidden px-6 py-4 lg:table-cell">
        <Skeleton width={112} height={16} borderRadius={6} />
      </td>
      <td className="hidden px-6 py-4 text-right lg:table-cell">
        <Skeleton width={20} height={16} borderRadius={6} />
      </td>
    </tr>
  ));
}

/**
 * Skeleton form autentikasi saat pengecekan sesi awal di halaman Login.
 */
export function AuthFormSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-8 flex flex-col items-center">
        <Skeleton width={112} height={28} borderRadius={8} />
        <div className="mt-2">
          <Skeleton width={196} height={16} borderRadius={6} />
        </div>
      </div>

      <div className="space-y-6">
        <Skeleton height={48} borderRadius={16} />
        <Skeleton height={48} borderRadius={16} />
        <div className="pt-2">
          <Skeleton height={48} borderRadius={16} />
        </div>
      </div>
    </div>
  );
}
