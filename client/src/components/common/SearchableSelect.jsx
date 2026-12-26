import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Plus, Check } from 'lucide-react';

/**
 * Reusable searchable single-select dropdown with optional inline "+ Add New" creation.
 */
export default function SearchableSelect({
  options = [],
  value,
  onChange,
  onCreateNew,
  placeholder = 'Search or select...',
  createLabel = 'Add New',
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = useMemo(
    () => options.find((opt) => String(opt.value) === String(value)),
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel && opt.sublabel.toLowerCase().includes(q))
    );
  }, [options, query]);

  const trimmedQuery = query.trim();
  const exactMatch = options.some(
    (opt) => opt.label.toLowerCase() === trimmedQuery.toLowerCase()
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-sm text-[#0F172A] shadow-sm transition-colors hover:border-teal-300 focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-teal-100 disabled:bg-slate-50 disabled:text-slate-400"
      >
        <span className={selectedOption ? 'truncate font-medium' : 'truncate text-slate-400'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute z-40 mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type to search..."
                className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-1.5 pl-8 pr-3 text-xs text-[#0F172A] focus:border-[#0F766E] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <ul className="max-h-56 overflow-y-auto py-1">
            {filtered.length === 0 && (
              <li className="px-3.5 py-3 text-center text-xs text-slate-400">
                No matches found.
              </li>
            )}
            {filtered.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value, opt);
                      setIsOpen(false);
                      setQuery('');
                    }}
                    className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-teal-50 font-semibold text-[#0F766E]'
                        : 'text-[#0F172A] hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate">{opt.label}</p>
                      {opt.sublabel && (
                        <p className="truncate text-[11px] text-[#475569]">{opt.sublabel}</p>
                      )}
                    </div>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />}
                  </button>
                </li>
              );
            })}
          </ul>

          {onCreateNew && trimmedQuery && !exactMatch && (
            <div className="border-t border-slate-100 bg-slate-50 p-1.5">
              <button
                type="button"
                onClick={() => {
                  onCreateNew(trimmedQuery);
                  setIsOpen(false);
                  setQuery('');
                }}
                className="flex w-full items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#0F766E] ring-1 ring-inset ring-teal-200 hover:bg-teal-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>
                  {createLabel} &ldquo;{trimmedQuery}&rdquo;
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
