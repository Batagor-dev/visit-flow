import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { LuCheck, LuChevronDown, LuSearch, LuX } from 'react-icons/lu';

/**
 * Komponen dropdown select custom dengan dukungan pencarian dan clearable.
 */
export default function Select({
  id,
  label = 'Select',
  options = [],
  value = '',
  onChange,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  searchable = true,
  clearable = false,
  error = '',
  required = false,
  disabled = false,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const generatedId = useId();
  const inputId = id || generatedId;

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(query));
  }, [options, search]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSearch('');
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setSearch('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && searchable) {
      searchInputRef.current?.focus();
    }
  }, [isOpen, searchable]);

  const handleToggle = () => {
    if (disabled) return;
    setIsOpen((prev) => {
      if (prev) setSearch('');
      return !prev;
    });
  };

  const handleSelect = (optionValue) => {
    onChange?.(optionValue);
    setIsOpen(false);
    setSearch('');
  };

  const handleClear = (event) => {
    event.stopPropagation();
    onChange?.('');
    setSearch('');
  };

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
              selectedOption ? 'text-neutral-950' : 'text-neutral-400'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>

          <span className="ml-2 flex items-center gap-1.5 text-neutral-400">
            {clearable && selectedOption && !disabled && (
              <span
                role="button"
                tabIndex={-1}
                onClick={handleClear}
                aria-label="Clear selection"
                className="rounded-full p-0.5 transition hover:bg-neutral-100 hover:text-neutral-800"
              >
                <LuX className="h-4 w-4" aria-hidden="true" />
              </span>
            )}
            <LuChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-neutral-950' : ''
              }`}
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
          <div className="absolute left-0 right-0 z-30 mt-2 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-lg shadow-black/[0.06]">
            {searchable && (
              <div className="border-b border-neutral-100 p-2">
                <div className="relative">
                  <LuSearch
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="h-9 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-9 pr-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <ul
              role="listbox"
              className="max-h-56 overflow-y-auto p-1.5 text-sm"
            >
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-2.5 text-center text-xs text-neutral-400">
                  No options found
                </li>
              ) : (
                filteredOptions.map((option) => {
                  const isSelected = option.value === value;
                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(option.value)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                          isSelected
                            ? 'bg-neutral-950 font-medium text-white'
                            : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
                        }`}
                      >
                        <span className="truncate">{option.label}</span>
                        {isSelected && (
                          <LuCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
