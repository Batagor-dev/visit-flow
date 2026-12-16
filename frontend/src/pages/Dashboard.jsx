import { Fragment, useEffect, useRef, useState } from 'react';
import {
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuChevronUp,
  LuCircleCheck,
  LuClipboardList,
  LuClock,
  LuLogOut,
  LuPlus,
  LuSearch,
} from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import avatarImg from '../assets/avatar/avatar.jpg';
import {
  deleteActivity,
  getActivities,
  getCurrentUser,
  logout,
  updateActivityStatus,
} from '../api';
import {
  ActivityActions,
  ActivityModal,
  Button,
  Card,
  DatePicker,
  DeleteConfirmModal,
  Select,
  StatCard,
  useToast,
  VisitPlanTableSkeleton,
} from '../components';
import { ROUTES } from '../routes/paths';

const SEGMENT_OPTIONS = [
  { value: 'B2G', label: 'B2G' },
  { value: 'B2B', label: 'B2B' },
];

const STATUS_OPTIONS = [
  { value: 'VISITED', label: 'Visited' },
  { value: 'NOT_VISITED', label: 'Not Visited' },
];

/**
 * Memformat timestamp ISO menjadi YYYY-MM-DD agar seragam dengan Planned Date.
 */
function formatVisitedAt(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Halaman utama Dashboard VisitFlow: ringkasan statistik, filter backend, tabel responsif, dan aksi kunjungan.
 */
export default function Dashboard() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);
  const [loadedKey, setLoadedKey] = useState('');

  const [stats, setStats] = useState({
    total_plans: 0,
    visited: 0,
    not_visited: 0,
  });
  const [visitPlans, setVisitPlans] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: null,
    to: null,
  });

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [deletingPlan, setDeletingPlan] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((response) => {
        if (active) {
          setCurrentUser(response.data || null);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);

    return () => clearTimeout(timer);
  }, [search]);

  const queryKey = JSON.stringify({
    segmentFilter,
    statusFilter,
    start: dateRange.start,
    end: dateRange.end,
    debouncedSearch,
    page,
    refreshTick,
  });
  const loading = loadedKey !== queryKey;

  useEffect(() => {
    let active = true;

    const params = {
      page,
      per_page: 10,
    };
    if (segmentFilter) params.segment = segmentFilter;
    if (statusFilter) params.status = statusFilter;
    if (dateRange.start) params.from = dateRange.start;
    if (dateRange.end) params.to = dateRange.end;
    if (debouncedSearch) params.search = debouncedSearch;

    getActivities(params)
      .then((response) => {
        if (!active) return;
        setErrorMessage('');
        if (response.data?.stats) {
          setStats(response.data.stats);
        }
        if (response.data?.meta) {
          setMeta(response.data.meta);
        }
        setVisitPlans(
          Array.isArray(response.data?.data) ? response.data.data : [],
        );
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 401) {
          navigate(ROUTES.LOGIN, { replace: true });
          return;
        }
        setErrorMessage(
          err.response?.data?.message ||
            'Failed to load visit plans. Please try again.',
        );
      })
      .finally(() => {
        if (active) {
          setLoadedKey(queryKey);
        }
      });

    return () => {
      active = false;
    };
  }, [
    navigate,
    segmentFilter,
    statusFilter,
    dateRange,
    debouncedSearch,
    page,
    queryKey,
  ]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const userRole =
    currentUser?.roles?.[0]?.name || currentUser?.roles?.[0] || '-';
  const permissions = currentUser?.permissions || [];
  const canDeleteActivity = permissions.includes('activities.delete');
  const handleOpenCreate = () => {
    setEditingActivity(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (plan) => {
    setEditingActivity(plan);
    setModalOpen(true);
  };

  const toggleRow = (id) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleQuickToggleStatus = async (plan) => {
    const nextStatus =
      plan.status === 'VISITED' ? 'NOT_VISITED' : 'VISITED';
    setTogglingId(plan.id);
    setErrorMessage('');

    try {
      await updateActivityStatus(plan.id, { status: nextStatus });
      toast.success(
        nextStatus === 'VISITED'
          ? `${plan.entity} marked as Visited.`
          : `${plan.entity} marked as Not Visited.`,
      );
      setRefreshTick((prev) => prev + 1);
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Failed to update visit status.';
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingPlan) return;
    setDeleting(true);

    try {
      await deleteActivity(deletingPlan.id);
      toast.success(`${deletingPlan.entity} deleted.`);
      setDeletingPlan(null);
      setRefreshTick((prev) => prev + 1);
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to delete visit plan.',
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success('Signed out successfully.');
    } catch {
      // Ignore logout errors and redirect to login
    } finally {
      navigate(ROUTES.LOGIN, { replace: true });
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white text-neutral-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-black/[0.08] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-black/[0.10] blur-3xl"
      />

      <header className="animate-header-enter relative z-20 flex w-full items-center justify-between border-b border-neutral-200/80 bg-white/80 px-3.5 py-3 backdrop-blur-sm sm:px-6 sm:py-4">
        <div className="text-lg font-bold tracking-tight text-neutral-950 sm:text-xl">
          Visit <span className="bg-black px-2 text-white">Flow</span>
        </div>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="User menu"
            className="relative block cursor-pointer rounded-full transition focus:outline-none"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-900 shadow-sm sm:h-11 sm:w-11">
              <img
                src={avatarImg}
                alt={currentUser?.name || 'User avatar'}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <span className="pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 shadow-xs sm:h-3 sm:w-3" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="animate-modal-enter absolute right-0 z-50 mt-2.5 w-56 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-neutral-200/90 bg-white p-3 text-neutral-900 shadow-2xl"
            >
              <div className="flex items-center gap-2.5 border-b border-neutral-100 pb-2.5">
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-neutral-950/15 shadow-xs">
                  <img
                    src={avatarImg}
                    alt={currentUser?.name || 'User avatar'}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-neutral-900">
                    {currentUser?.name || 'Loading...'}
                  </p>
                  <p className="truncate text-[11px] text-neutral-500">
                    {currentUser?.email || 'VisitFlow Account'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 py-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-neutral-500">Role:</span>
                  <span className="font-semibold capitalize text-neutral-800">
                    {userRole}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-medium text-neutral-500">Status:</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                    Online
                  </span>
                </div>
              </div>

              <Button
                type="button"
                variant="danger"
                fullWidth
                onClick={handleLogout}
                loading={loggingOut}
                className="mt-0.5 !h-8 !rounded-lg !px-3 !text-xs"
              >
                <LuLogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 w-full flex-1 space-y-4 px-3.5 py-4 sm:space-y-6 sm:px-6 sm:py-6">
        <section className="animate-stagger-1 grid grid-cols-3 gap-2 sm:gap-4">
          <StatCard
            title="Total Plans"
            value={stats.total_plans}
            subtitle="All scheduled visit plans"
            icon={LuClipboardList}
            loading={loading}
          />
          <StatCard
            title="Visited"
            value={stats.visited}
            subtitle="Completed visits"
            icon={LuCircleCheck}
            loading={loading}
          />
          <StatCard
            title="Not Visited"
            value={stats.not_visited}
            subtitle="Pending visits"
            icon={LuClock}
            loading={loading}
          />
        </section>

        <section className="space-y-3.5 sm:space-y-5">
          <div className="animate-stagger-2 space-y-3.5 sm:space-y-5">
            <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold tracking-tight text-neutral-950 sm:text-xl">
              Visit Plans
            </h2>

            <Button
              type="button"
              onClick={handleOpenCreate}
              className="!h-9 !rounded-xl !px-3.5 !text-xs sm:!h-11 sm:!rounded-2xl sm:!px-5 sm:!text-sm"
            >
              <LuPlus className="h-4 w-4" aria-hidden="true" />
              Create
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4 lg:gap-4">
            <div className="relative">
              <LuSearch
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search entity..."
                aria-label="Search visit plans"
                className="h-12 w-full rounded-2xl border border-neutral-300 bg-white pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 transition focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
              />
            </div>

            <Select
              label="Segment"
              placeholder="All Segments"
              options={SEGMENT_OPTIONS}
              value={segmentFilter}
              onChange={(val) => {
                setSegmentFilter(val);
                setPage(1);
              }}
              searchable={false}
              clearable
            />

            <Select
              label="Status"
              placeholder="All Statuses"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              searchable={false}
              clearable
            />

            <DatePicker
              label="Date"
              placeholder="Select date range"
              value={dateRange}
              onChange={(val) => {
                setDateRange(val);
                setPage(1);
              }}
              clearable
            />
          </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {errorMessage}
            </div>
          )}

          <Card className="animate-stagger-3 !p-0">
            <div className="no-scrollbar overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/80 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 sm:text-xs">
                    <th className="w-16 px-3 py-2.5 sm:w-14 sm:px-5 sm:py-3.5">#</th>
                    <th className="px-3 py-2.5 sm:px-5 sm:py-3.5">Entity</th>
                    <th className="hidden px-5 py-3.5 lg:table-cell">Segment</th>
                    <th className="hidden px-5 py-3.5 lg:table-cell">Region</th>
                    <th className="hidden px-5 py-3.5 lg:table-cell">Planned Date</th>
                    <th className="hidden px-5 py-3.5 lg:table-cell">Sales</th>
                    <th className="px-3 py-2.5 text-right sm:px-5 sm:py-3.5 lg:text-left">Status</th>
                    <th className="hidden px-5 py-3.5 lg:table-cell">Visited At</th>
                    <th className="hidden px-5 py-3.5 text-right lg:table-cell">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200/80">
                  {loading ? (
                    <VisitPlanTableSkeleton rows={5} />
                  ) : visitPlans.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-5 py-10 text-center text-sm text-neutral-400"
                      >
                        No visit plans found.
                      </td>
                    </tr>
                  ) : (
                    visitPlans.map((plan, index) => {
                      const isExpanded = Boolean(expandedRows[plan.id]);
                      const rowNumber = meta.from ? meta.from + index : index + 1;

                      return (
                        <Fragment key={plan.id}>
                          <tr className="transition hover:bg-neutral-50/70">
                            <td className="px-3 py-3 font-medium tabular-nums text-neutral-500 sm:px-5 sm:py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => toggleRow(plan.id)}
                                  aria-expanded={isExpanded}
                                  aria-label={
                                    isExpanded
                                      ? `Collapse details for ${plan.entity}`
                                      : `Expand details for ${plan.entity}`
                                  }
                                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white transition hover:bg-neutral-800 lg:hidden"
                                >
                                  {isExpanded ? (
                                    <LuChevronUp
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <LuChevronDown
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>
                                <span>{rowNumber}</span>
                              </div>
                            </td>
                            <td className="px-3 py-3 sm:px-6 sm:py-4">
                              <div className="font-medium text-neutral-950">
                                {plan.entity}
                              </div>
                              {plan.entity_type && (
                                <div className="text-[11px] text-neutral-400 sm:text-xs">
                                  {plan.entity_type}
                                </div>
                              )}
                            </td>
                            <td className="hidden px-6 py-4 text-neutral-600 lg:table-cell">
                              {plan.segment}
                            </td>
                            <td className="hidden px-6 py-4 text-neutral-600 lg:table-cell">
                              {plan.region}
                            </td>
                            <td className="hidden whitespace-nowrap px-6 py-4 text-neutral-600 lg:table-cell">
                              {plan.date}
                            </td>
                            <td className="hidden whitespace-nowrap px-6 py-4 text-neutral-600 lg:table-cell">
                              {plan.sales}
                            </td>
                            <td className="px-3 py-3 text-right sm:px-6 sm:py-4 lg:text-left">
                              <span
                                className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium sm:px-2.5 sm:py-1 sm:text-xs ${
                                  plan.status === 'VISITED'
                                    ? 'bg-neutral-950 text-white'
                                    : 'border border-neutral-300 bg-white text-neutral-700'
                                }`}
                              >
                                {plan.status === 'VISITED'
                                  ? 'Visited'
                                  : 'Not Visited'}
                              </span>
                            </td>
                            <td className="hidden whitespace-nowrap px-6 py-4 text-neutral-600 lg:table-cell">
                              {plan.status === 'VISITED' && plan.visited_at ? (
                                formatVisitedAt(plan.visited_at)
                              ) : (
                                <span className="text-neutral-400">
                                  Not visited yet
                                </span>
                              )}
                            </td>
                            <td className="hidden px-6 py-4 text-right lg:table-cell">
                              <ActivityActions
                                plan={plan}
                                canDelete={canDeleteActivity}
                                isToggling={togglingId === plan.id}
                                onToggleStatus={handleQuickToggleStatus}
                                onEdit={handleOpenEdit}
                                onDelete={setDeletingPlan}
                              />
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-neutral-50/70 lg:hidden">
                              <td colSpan={3} className="px-4 py-3.5">
                                <div className="grid grid-cols-[100px_1fr] items-center gap-y-2.5 text-xs">
                                  <span className="font-semibold text-neutral-500">
                                    Segment
                                  </span>
                                  <span className="text-neutral-900">
                                    {plan.segment}
                                  </span>

                                  <span className="font-semibold text-neutral-500">
                                    Region
                                  </span>
                                  <span className="text-neutral-900">
                                    {plan.region}
                                  </span>

                                  <span className="font-semibold text-neutral-500">
                                    Planned Date
                                  </span>
                                  <span className="text-neutral-900">
                                    {plan.date}
                                  </span>

                                  <span className="font-semibold text-neutral-500">
                                    Sales
                                  </span>
                                  <span className="text-neutral-900">
                                    {plan.sales}
                                  </span>

                                  <span className="font-semibold text-neutral-500">
                                    Visited At
                                  </span>
                                  <span className="text-neutral-900">
                                    {plan.status === 'VISITED' &&
                                    plan.visited_at ? (
                                      formatVisitedAt(plan.visited_at)
                                    ) : (
                                      <span className="text-neutral-400">
                                        Not visited yet
                                      </span>
                                    )}
                                  </span>

                                  <span className="font-semibold text-neutral-500">
                                    Action
                                  </span>
                                  <ActivityActions
                                    plan={plan}
                                    canDelete={canDeleteActivity}
                                    isToggling={togglingId === plan.id}
                                    compact
                                    onToggleStatus={handleQuickToggleStatus}
                                    onEdit={handleOpenEdit}
                                    onDelete={setDeletingPlan}
                                  />
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {!loading && meta.total > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200/80 px-5 py-3.5 text-xs text-neutral-500">
                <p>
                  Showing{' '}
                  <span className="font-semibold text-neutral-950">
                    {meta.from}–{meta.to}
                  </span>{' '}
                  of{' '}
                  <span className="font-semibold text-neutral-950">
                    {meta.total}
                  </span>{' '}
                  results
                </p>

                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                    disabled={meta.current_page <= 1}
                    aria-label="Previous page"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition hover:border-neutral-950 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {Array.from(
                    { length: meta.last_page },
                    (_, i) => i + 1,
                  ).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setPage(pageNum)}
                      aria-current={
                        pageNum === meta.current_page ? 'page' : undefined
                      }
                      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-xl px-2.5 text-xs font-semibold transition ${
                        pageNum === meta.current_page
                          ? 'bg-neutral-950 text-white'
                          : 'border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-950 hover:text-neutral-950'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setPage((prev) => Math.min(meta.last_page, prev + 1))
                    }
                    disabled={meta.current_page >= meta.last_page}
                    aria-label="Next page"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition hover:border-neutral-950 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <LuChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </Card>
        </section>
      </main>

      {modalOpen && (
        <ActivityModal
          key={editingActivity?.id ?? 'new'}
          activity={editingActivity}
          currentUser={currentUser}
          onClose={() => setModalOpen(false)}
          onSaved={() => setRefreshTick((prev) => prev + 1)}
        />
      )}

      <DeleteConfirmModal
        plan={deletingPlan}
        loading={deleting}
        onCancel={() => setDeletingPlan(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
