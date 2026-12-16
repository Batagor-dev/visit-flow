import Button from './Button';

/**
 * Modal konfirmasi penghapusan rencana kunjungan (khusus admin).
 */
export default function DeleteConfirmModal({
  plan,
  loading = false,
  onCancel,
  onConfirm,
}) {
  if (!plan) return null;

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="animate-modal-enter w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl">
        <h3
          id="delete-modal-title"
          className="text-lg font-bold tracking-tight text-neutral-950"
        >
          Delete Visit Plan
        </h3>
        <p className="mt-2 text-sm text-neutral-600">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-neutral-950">{plan.entity}</span>{' '}
          scheduled on{' '}
          <span className="font-semibold text-neutral-950">{plan.date}</span>?
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={onConfirm}
            loading={loading}
          >
            {loading ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
}
