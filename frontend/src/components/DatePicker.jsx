import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  LuCalendar,
  LuChevronLeft,
  LuChevronRight,
  LuX,
} from 'react-icons/lu';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseIsoDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(iso) {
  const date = parseIsoDate(iso);
  if (!date) return '';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Komponen kalender DatePicker dengan dukungan mode 'range' (filter) dan 'single' (form).
 */
export default function DatePicker({
  id,
  mode = 'range',
  placement = 'bottom',
  label = 'Date Range',
  value = { start: '', end: '' },
  onChange,
  placeholder = 'Select date range',
  minDate = '',
  maxDate = '',
  clearable = false,
  error = '',
  required = false,
  disabled = false,
  className = '',
}) {
  const isSingle = mode === 'single';
  const start = isSingle
    ? typeof value === 'string'
      ? value
      : ''
    : value?.start || '';
  const end = isSingle ? '' : value?.end || '';

  const [isOpen, setIsOpen] = useState(false);
  const initialDate = parseIsoDate(start) || new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const containerRef = useRef(null);
  const generatedId = useId();
  const inputId = id || generatedId;

  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfMonth; i += 1) {
      cells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(viewYear, viewMonth, day);
      const iso = toIsoDate(dateObj);
      const isDisabled =
        (minDate && iso < minDate) || (maxDate && iso > maxDate);
      const isStart = Boolean(start && iso === start);
      const isEnd = Boolean(end && iso === end);
      const isInRange = Boolean(start && end && iso > start && iso < end);

      cells.push({
        day,
        iso,
        isDisabled,
        isStart,
        isEnd,
        isInRange,
        isToday: iso === todayIso,
      });
    }

    return cells;
  }, [viewYear, viewMonth, start, end, minDate, maxDate, todayIso]);

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen) {
      const target = parseIsoDate(start) || new Date();
      setViewYear(target.getFullYear());
      setViewMonth(target.getMonth());
    }
    setIsOpen((prev) => !prev);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectDate = (iso) => {
    if (isSingle) {
      onChange?.(iso);
      setIsOpen(false);
      return;
    }

    if (!start || (start && end)) {
      onChange?.({ start: iso, end: '' });
      return;
    }

    if (iso < start) {
      onChange?.({ start: iso, end: start });
    } else {
      onChange?.({ start, end: iso });
    }
    setIsOpen(false);
  };

  const handleClear = (event) => {
    event.stopPropagation();
    onChange?.(isSingle ? '' : { start: '', end: '' });
  };

  const displayValue = useMemo(() => {
    if (isSingle) {
      return start ? formatDisplayDate(start) : '';
    }
    if (start && end) {
      return `${formatDisplayDate(start)} - ${formatDisplayDate(end)}`;
    }
    if (start) {
      return `${formatDisplayDate(start)} - ...`;
    }
    return '';
  }, [isSingle, start, end]);

  return (
    <div ref={containerRef} className={`space-y-1.5 ${className}`}>
      <div className="relative">
        <button
          id={inputId}
          type="button"
          onClick={handleToggle}
          disabled={disabled}
          aria-expanded={isOpen}
          aria-invalid={Boolean(error)}
          className={`flex h-12 w-full items-center justify-between rounded-2xl border bg-white px-4 text-left text-sm transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500 ${
            error
              ? 'border-red-500 focus:border-red-600 focus:ring-red-500/15'
              : isOpen
                ? 'border-neutral-950 ring-2 ring-neutral-950/15'
                : 'border-neutral-300 focus:border-neutral-950 focus:ring-neutral-950/15'
          }`}
        >
          <span
            className={`truncate ${
              displayValue ? 'text-neutral-950' : 'text-neutral-400'
            }`}
          >
            {displayValue || placeholder}
          </span>

          <span className="ml-2 flex items-center gap-1.5 text-neutral-400">
            {clearable && displayValue && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                onClick={handleClear}
                aria-label="Clear date range"
                className="rounded-full p-0.5 transition hover:bg-neutral-100 hover:text-neutral-800"
              >
                <LuX className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <LuCalendar
              className={`h-4 w-4 shrink-0 ${isOpen ? 'text-neutral-950' : ''}`}
              aria-hidden="true"
            />
          </span>
        </button>

        {label && (
          <label
            htmlFor={inputId}
            className={`pointer-events-none absolute -top-2.5 left-3 z-10 bg-white px-1.5 text-xs font-medium transition-colors ${
              error
                ? 'text-red-600'
                : isOpen
                  ? 'text-neutral-950'
                  : 'text-neutral-600'
            }`}
          >
            {label}
            {required && <span className="ml-0.5 text-rose-500">*</span>}
          </label>
        )}

        {isOpen && (
          <div
            className={`absolute right-0 z-30 w-72 rounded-2xl border border-neutral-200 bg-white p-4 shadow-lg shadow-black/[0.06] sm:left-0 sm:right-auto ${
              placement === 'top' ? 'bottom-full mb-2' : 'mt-2'
            }`}
          >
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950"
              >
                <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="text-sm font-semibold text-neutral-950">
                {MONTHS[viewMonth]} {viewYear}
              </span>

              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950"
              >
                <LuChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mb-1.5 grid grid-cols-7 text-center text-xs font-medium text-neutral-400">
              {WEEKDAYS.map((day) => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center text-sm">
              {calendarDays.map((cell, index) => {
                if (!cell) {
                  return <div key={`empty-${index}`} />;
                }

                const isEdge = cell.isStart || cell.isEnd;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={cell.isDisabled}
                    onClick={() => handleSelectDate(cell.iso)}
                    className={`flex h-8 w-full items-center justify-center text-xs transition ${
                      isEdge
                        ? 'rounded-xl bg-neutral-950 font-semibold text-white'
                        : cell.isInRange
                          ? 'bg-neutral-100 font-medium text-neutral-950'
                          : cell.isToday
                            ? 'rounded-xl border border-neutral-300 font-semibold text-neutral-950 hover:bg-neutral-100'
                            : 'rounded-xl text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                    } disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-2.5">
              <button
                type="button"
                onClick={() =>
                  onChange?.(isSingle ? '' : { start: '', end: '' })
                }
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange?.(
                    isSingle ? todayIso : { start: todayIso, end: todayIso },
                  );
                  setIsOpen(false);
                }}
                disabled={
                  (minDate && todayIso < minDate) ||
                  (maxDate && todayIso > maxDate)
                }
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Today
              </button>
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
