import { LuCheck, LuPencil, LuRotateCcw, LuTrash2 } from 'react-icons/lu';

/**
 * Kumpulan tombol aksi per baris rencana kunjungan (Toggle Status, Edit Notes, dan Delete Admin).
 * Dipakai ulang pada tampilan tabel desktop maupun child row mobile agar tidak ada duplikasi kode.
 */
export default function ActivityActions({
  plan,
  canDelete = false,
  isToggling = false,
  compact = false,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  const isVisited = plan.status === 'VISITED';
  const toggleLabel = isVisited ? 'Mark as Not Visited' : 'Mark as Visited';

  const buttonClass = compact
    ? 'inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-700 transition hover:border-neutral-950 hover:bg-neutral-50 hover:text-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15 disabled:cursor-not-allowed disabled:opacity-50'
    : 'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition hover:border-neutral-950 hover:bg-neutral-50 hover:text-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15 disabled:cursor-not-allowed disabled:opacity-50';

  const iconClass = compact ? 'h-3.5 w-3.5' : 'h-4 w-4';

  const renderTooltip = (text) =>
    !compact && (
      <span
        role="tooltip"
        className="pointer-events-none absolute right-0 bottom-full z-20 mb-2 whitespace-nowrap rounded-lg bg-neutral-950 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-md transition-opacity duration-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
      >
        {text}
      </span>
    );

  return (
    <div
      className={`inline-flex items-center ${
        compact ? 'gap-2' : 'justify-end gap-1.5'
      }`}
    >
      {/* Tombol 1-klik ubah status kunjungan */}
      <div className="group/tip relative inline-flex">
        <button
          type="button"
          onClick={() => onToggleStatus(plan)}
          disabled={isToggling}
          title={compact ? toggleLabel : undefined}
          aria-label={`${toggleLabel} (${plan.entity})`}
          className={buttonClass}
        >
          {isVisited ? (
            <LuRotateCcw className={iconClass} aria-hidden="true" />
          ) : (
            <LuCheck className={iconClass} aria-hidden="true" />
          )}
        </button>
        {renderTooltip(toggleLabel)}
      </div>

      {/* Tombol buka modal edit catatan kunjungan */}
      <div className="group/tip relative inline-flex">
        <button
          type="button"
          onClick={() => onEdit(plan)}
          title={compact ? 'Edit Notes' : undefined}
          aria-label={`Edit ${plan.entity}`}
          className={buttonClass}
        >
          <LuPencil className={iconClass} aria-hidden="true" />
        </button>
        {renderTooltip('Edit Notes')}
      </div>

      {/* Tombol hapus (soft delete) jika user punya permission activities.delete */}
      {canDelete && (
        <div className="group/tip relative inline-flex">
          <button
            type="button"
            onClick={() => onDelete(plan)}
            title={compact ? 'Delete Visit' : undefined}
            aria-label={`Delete ${plan.entity}`}
            className={buttonClass}
          >
            <LuTrash2 className={iconClass} aria-hidden="true" />
          </button>
          {renderTooltip('Delete Visit')}
        </div>
      )}
    </div>
  );
}
