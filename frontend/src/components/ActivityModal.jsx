import { useEffect, useId, useMemo, useState } from 'react';
import { LuX } from 'react-icons/lu';
import {
  createActivity,
  getEntities,
  getSalesUsers,
  updateActivityStatus,
} from '../api';
import Button from './Button';
import DatePicker from './DatePicker';
import Select from './Select';
import { useToast } from './Toast';

const SEGMENT_OPTIONS = [
  { value: 'B2G', label: 'B2G' },
  { value: 'B2B', label: 'B2B' },
];

/**
 * Modal untuk membuat rencana kunjungan baru (Create) atau memperbarui catatan (Edit Notes).
 * User dengan permission `activities.assign-sales` wajib memilih sales; selain itu otomatis memakai akunnya sendiri.
 */
export default function ActivityModal({
  activity = null,
  currentUser = null,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(activity);
  const canAssignSales = Boolean(
    currentUser?.permissions?.includes('activities.assign-sales'),
  );
  const toast = useToast();
  const salesInputId = useId();
  const notesInputId = useId();

  const [segment, setSegment] = useState(activity?.segment || 'B2G');
  const [entityKey, setEntityKey] = useState('');
  const [salesId, setSalesId] = useState('');
  const [visitDate, setVisitDate] = useState(
    activity?.date || new Date().toISOString().slice(0, 10),
  );
  const [notes, setNotes] = useState(activity?.notes || '');

  const [entitiesState, setEntitiesState] = useState({
    segment: '',
    list: [],
  });
  const [salesUsersState, setSalesUsersState] = useState({
    loaded: false,
    list: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  const loadingEntities = !isEdit && entitiesState.segment !== segment;
  const loadingSalesUsers = !isEdit && canAssignSales && !salesUsersState.loaded;
  const entities = useMemo(
    () => (entitiesState.segment === segment ? entitiesState.list : []),
    [entitiesState, segment],
  );

  useEffect(() => {
    if (isEdit || !canAssignSales) return;

    let active = true;

    getSalesUsers()
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response.data?.data)
          ? response.data.data
          : [];
        setSalesUsersState({ loaded: true, list });
      })
      .catch(() => {
        if (active) {
          setSalesUsersState({ loaded: true, list: [] });
        }
      });

    return () => {
      active = false;
    };
  }, [isEdit, canAssignSales]);

  useEffect(() => {
    if (isEdit) return;

    let active = true;

    getEntities({ segment })
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response.data?.data)
          ? response.data.data
          : [];
        setEntitiesState({ segment, list });
      })
      .catch(() => {
        if (active) {
          setEntitiesState({ segment, list: [] });
        }
      });

    return () => {
      active = false;
    };
  }, [isEdit, segment]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [submitting, onClose]);

  const entityOptions = useMemo(
    () =>
      entities.map((item) => ({
        value: item.id,
        label: `${item.name} (${item.type} - ${item.region})`,
      })),
    [entities],
  );

  const selectedEntity = useMemo(
    () => entities.find((item) => item.id === entityKey) || null,
    [entities, entityKey],
  );

  const salesOptions = useMemo(
    () =>
      salesUsersState.list.map((user) => ({
        value: String(user.id),
        label: user.name,
      })),
    [salesUsersState.list],
  );

  const handleSegmentChange = (newSegment) => {
    setSegment(newSegment);
    setEntityKey('');
    if (errors.segment) setErrors((prev) => ({ ...prev, segment: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneralError('');

    if (!isEdit) {
      const clientErrors = {};
      if (canAssignSales && !salesId)
        clientErrors.sales = 'Please select a sales representative.';
      if (!segment) clientErrors.segment = 'Please select a segment.';
      if (!selectedEntity) clientErrors.entity_id = 'Please select an entity.';
      if (!visitDate) clientErrors.visit_date = 'Visit date is required.';

      if (Object.keys(clientErrors).length > 0) {
        setErrors(clientErrors);
        return;
      }
    }

    setSubmitting(true);

    try {
      if (isEdit) {
        await updateActivityStatus(activity.id, {
          status: activity.status,
          notes: notes.trim() || null,
        });
        toast.success('Visit notes updated successfully.');
      } else {
        const payload =
          selectedEntity.source === 'master'
            ? {
                entityId: selectedEntity.id,
                segment,
                visitDate,
                ...(canAssignSales ? { sales: Number(salesId) } : {}),
                notes: notes.trim() || null,
              }
            : {
                entity_name: selectedEntity.name,
                entity_type: selectedEntity.type,
                entity_region: selectedEntity.region,
                segment,
                visitDate,
                ...(canAssignSales ? { sales: Number(salesId) } : {}),
                notes: notes.trim() || null,
              };

        await createActivity(payload);
        toast.success('Visit plan created successfully.');
      }

      onSaved();
      onClose();
    } catch (error) {
      const responseData = error.response?.data;
      if (responseData?.errors) {
        setErrors({
          sales: responseData.errors.sales?.[0] || '',
          segment: responseData.errors.segment?.[0] || '',
          entity_id: responseData.errors.entity_id?.[0] || '',
          visit_date: responseData.errors.visit_date?.[0] || '',
          notes: responseData.errors.notes?.[0] || '',
        });
        toast.error('Please check the highlighted form fields.');
      } else {
        const msg = responseData?.message || 'Failed to save visit plan.';
        setGeneralError(msg);
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
    >
      <div
        className={`animate-modal-enter w-full rounded-3xl border border-neutral-200 bg-white p-6 shadow-2xl sm:p-8 ${
          isEdit ? 'max-w-lg' : 'max-w-2xl'
        }`}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h3
              id="activity-modal-title"
              className="text-lg font-bold tracking-tight text-neutral-950"
            >
              {isEdit ? 'Edit Visit Notes' : 'Create Visit Plan'}
            </h3>
            <p className="mt-1 text-sm text-neutral-500">
              {isEdit
                ? 'Update visit notes for this activity.'
                : 'Select the segment, entity, and scheduled visit date.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-xl p-2 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 disabled:cursor-not-allowed"
          >
            <LuX className="h-5 w-5" />
          </button>
        </div>

        {generalError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
          >
            {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {isEdit ? (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 text-sm">
              <p className="font-semibold text-neutral-950">
                {activity.entity}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                {activity.entity_type} - {activity.region} - {activity.segment}{' '}
                - {activity.date}
              </p>
              {activity.sales && (
                <p className="mt-1 text-xs text-neutral-500">
                  Sales: {activity.sales}
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {canAssignSales ? (
                <Select
                  label="Sales"
                  placeholder={
                    loadingSalesUsers ? 'Loading sales...' : 'Select sales user'
                  }
                  searchPlaceholder="Search sales name..."
                  options={salesOptions}
                  value={salesId}
                  onChange={(val) => {
                    setSalesId(val);
                    if (errors.sales) {
                      setErrors((prev) => ({ ...prev, sales: '' }));
                    }
                  }}
                  error={errors.sales}
                  required
                  disabled={submitting || loadingSalesUsers}
                />
              ) : (
                <div className="group relative">
                  <input
                    id={salesInputId}
                    type="text"
                    value={currentUser?.name || ''}
                    disabled
                    readOnly
                    className="h-12 w-full cursor-not-allowed rounded-2xl border border-neutral-300 bg-neutral-100 px-4 text-sm text-neutral-600 focus:outline-none"
                  />
                  <label
                    htmlFor={salesInputId}
                    className="pointer-events-none absolute -top-2.5 left-3 z-10 bg-white px-1.5 text-xs font-medium text-neutral-500"
                  >
                    Sales
                  </label>
                </div>
              )}

              <Select
                label="Segment"
                options={SEGMENT_OPTIONS}
                value={segment}
                onChange={handleSegmentChange}
                searchable={false}
                error={errors.segment}
                required
                disabled={submitting}
              />

              <Select
                label="Entity"
                placeholder={
                  loadingEntities ? 'Loading entities...' : 'Select an entity'
                }
                searchPlaceholder="Search entity name..."
                options={entityOptions}
                value={entityKey}
                onChange={(val) => {
                  setEntityKey(val);
                  if (errors.entity_id) {
                    setErrors((prev) => ({ ...prev, entity_id: '' }));
                  }
                }}
                error={errors.entity_id}
                required
                disabled={submitting || loadingEntities}
              />

              <DatePicker
                mode="single"
                label="Visit Date"
                placeholder="Select visit date"
                value={visitDate}
                onChange={(val) => {
                  setVisitDate(val);
                  if (errors.visit_date) {
                    setErrors((prev) => ({ ...prev, visit_date: '' }));
                  }
                }}
                error={errors.visit_date}
                required
                disabled={submitting}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <div className="group relative">
              <textarea
                id={notesInputId}
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional visit notes..."
                disabled={submitting}
                className="peer w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-950 placeholder:text-neutral-400 transition focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500"
              />
              <label
                htmlFor={notesInputId}
                className="pointer-events-none absolute -top-2.5 left-3 z-10 bg-white px-1.5 text-xs font-medium text-neutral-600 transition-colors peer-focus:text-neutral-950"
              >
                Notes
              </label>
            </div>
            {errors.notes && (
              <p className="text-xs text-rose-600">{errors.notes}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {submitting
                ? 'Saving...'
                : isEdit
                  ? 'Save Notes'
                  : 'Create Plan'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
