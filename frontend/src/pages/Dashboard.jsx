import { useEffect, useMemo, useState } from 'react';
import {
  LuCircleCheck,
  LuClipboardList,
  LuClock,
  LuLogOut,
  LuPlus,
  LuSearch,
} from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';
import { getDashboard, logout } from '../api';
import { Button, Card, DatePicker, Select, StatCard } from '../components';
import { ROUTES } from '../routes/paths';

const SEGMENT_OPTIONS = [
  { value: 'retail', label: 'Retail' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'government', label: 'Government' },
  { value: 'education', label: 'Education' },
];

const STATUS_OPTIONS = [
  { value: 'visited', label: 'Visited' },
  { value: 'not_visited', label: 'Not Visited' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [stats, setStats] = useState({
    total_plans: 0,
    visited: 0,
    not_visited: 0,
  });

  const [visitPlans, setVisitPlans] = useState([]);
  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        const response = await getDashboard();
        if (active && response.data?.stats) {
          setStats(response.data.stats);
        }
        if (active && Array.isArray(response.data?.plans)) {
          setVisitPlans(response.data.plans);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          navigate(ROUTES.LOGIN, { replace: true });
        }
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [navigate]);

  const filteredPlans = useMemo(() => {
    const query = search.trim().toLowerCase();

    return visitPlans.filter((plan) => {
      if (query) {
        const searchableText = [
          plan.entity,
          plan.segment,
          plan.region,
          plan.sales,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!searchableText.includes(query)) return false;
      }

      if (segmentFilter && plan.segment !== segmentFilter) return false;
      if (statusFilter && plan.status !== statusFilter) return false;

      if (dateRange.start && plan.date < dateRange.start) return false;
      if (dateRange.end && plan.date > dateRange.end) return false;

      return true;
    });
  }, [visitPlans, search, segmentFilter, statusFilter, dateRange]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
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

      <header className="relative z-10 flex w-full items-center justify-between border-b border-neutral-200/80 bg-white/80 px-6 py-4 backdrop-blur-sm">
        <div className="text-xl font-bold tracking-tight text-neutral-950">
          Visit <span className="bg-black px-2 text-white">Flow</span>
        </div>

        <Button
          variant="secondary"
          onClick={handleLogout}
          loading={loggingOut}
          className="h-10 rounded-xl px-4"
        >
          <LuLogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </Button>
      </header>

      <main className="relative z-10 w-full flex-1 space-y-6 px-6 py-6">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Plans"
            value={stats.total_plans}
            subtitle="All scheduled visit plans"
            icon={LuClipboardList}
          />
          <StatCard
            title="Visited"
            value={stats.visited}
            subtitle="Completed visits"
            icon={LuCircleCheck}
          />
          <StatCard
            title="Not Visited"
            value={stats.not_visited}
            subtitle="Pending visits"
            icon={LuClock}
          />
        </section>

        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold tracking-tight text-neutral-950">
              Visit Plans
            </h2>

            <Button type="button" className="h-11 rounded-2xl px-5">
              <LuPlus className="h-4 w-4" aria-hidden="true" />
              Create
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <LuSearch
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                aria-label="Search visit plans"
                className="h-12 w-full rounded-2xl border border-neutral-300 bg-white pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 transition focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-neutral-950/15"
              />
            </div>

            <Select
              label="Segment"
              placeholder="All Segments"
              options={SEGMENT_OPTIONS}
              value={segmentFilter}
              onChange={setSegmentFilter}
              clearable
            />

            <Select
              label="Status"
              placeholder="All Statuses"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={setStatusFilter}
              clearable
            />

            <DatePicker
              label="Date"
              placeholder="Select date range"
              value={dateRange}
              onChange={setDateRange}
              clearable
            />
          </div>

          <Card className="overflow-hidden !p-0">
            <div className="no-scrollbar overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/80 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    <th className="px-5 py-3.5">Entity</th>
                    <th className="px-5 py-3.5">Segment</th>
                    <th className="px-5 py-3.5">Region</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5">Sales</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200/80">
                  {filteredPlans.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-8 text-center text-sm text-neutral-400"
                      >
                        No visit plans found.
                      </td>
                    </tr>
                  ) : (
                    filteredPlans.map((plan) => (
                      <tr
                        key={plan.id}
                        className="transition hover:bg-neutral-50/70"
                      >
                        <td className="px-6 py-4 font-medium text-neutral-950">
                          {plan.entity}
                        </td>
                        <td className="px-6 py-4 text-neutral-600">
                          {plan.segment}
                        </td>
                        <td className="px-6 py-4 text-neutral-600">
                          {plan.region}
                        </td>
                        <td className="px-6 py-4 text-neutral-600">
                          {plan.date}
                        </td>
                        <td className="px-6 py-4 text-neutral-600">
                          {plan.sales}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                              plan.status === 'visited'
                                ? 'bg-neutral-950 text-white'
                                : 'border border-neutral-300 bg-white text-neutral-700'
                            }`}
                          >
                            {plan.status === 'visited'
                              ? 'Visited'
                              : 'Not Visited'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-neutral-500">
                          -
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}
