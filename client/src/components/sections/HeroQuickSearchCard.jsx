import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, Plus, MessageCircle, FileText } from 'lucide-react';
import { MEDICINE_CATALOG, STORE_CONFIG } from '../../data/storeData';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

/**
 * Floating PharmEasy-style Quick Medicine Search & Order Card overlapping the Hero bottom edge.
 */
export default function HeroQuickSearchCard({ onSelectMedicine }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();

  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return MEDICINE_CATALOG;
    return MEDICINE_CATALOG.map((group) => {
      const catMatch = group.categoryTitle.toLowerCase().includes(normalizedQuery);
      const items = catMatch
        ? group.items
        : group.items.filter((item) => item.toLowerCase().includes(normalizedQuery));
      return { ...group, items };
    }).filter((group) => group.items.length > 0);
  }, [normalizedQuery]);

  const exactMatch = useMemo(() => {
    if (!normalizedQuery) return false;
    return MEDICINE_CATALOG.some((g) =>
      g.items.some((item) => item.toLowerCase() === normalizedQuery)
    );
  }, [normalizedQuery]);

  const handleSelect = (name, category, isCustom = false) => {
    onSelectMedicine({
      id: `${isCustom ? 'custom' : 'hero'}-${Date.now()}`,
      name,
      category: isCustom ? 'Custom' : category,
      isCustom,
    });
    setQuery('');
    setIsOpen(false);
  };

  const whatsappHref = buildWhatsAppUrl(
    `Hello ${STORE_CONFIG.businessName}, I would like to order medicines.`
  );

  const handleScrollToPrescription = (e) => {
    e.preventDefault();
    const el = document.getElementById('prescription-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative z-20 -mt-10 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-100 bg-white p-5 shadow-xl shadow-slate-200/70 sm:p-6">
        {/* Top Row: Live Search Bar */}
        <div ref={containerRef} className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0F766E]" />
          <input
            id="hero-medicine-search"
            name="heroMedicineSearch"
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls="hero-medicine-suggestions"
            aria-label="Search for medicine"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!isOpen) setIsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsOpen(false);
              } else if (e.key === 'Enter' && trimmedQuery) {
                e.preventDefault();
                if (!exactMatch) {
                  handleSelect(trimmedQuery, 'Custom', true);
                } else if (filteredGroups[0]?.items[0]) {
                  handleSelect(filteredGroups[0].items[0], filteredGroups[0].categoryTitle, false);
                }
              }
            }}
            placeholder="Search for Medicine (e.g., Dolo 650, Gas-O-Fast, Enerzal...)"
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-3.5 pl-12 pr-4 text-sm text-[#0F172A] placeholder-slate-400 transition-colors focus:border-[#0F766E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100 sm:text-base"
          />

          {/* Live Suggestions Dropdown */}
          {isOpen && (
            <div
              id="hero-medicine-suggestions"
              role="listbox"
              className="absolute left-0 right-0 z-30 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              {filteredGroups.length === 0 && !trimmedQuery ? (
                <div className="px-4 py-4 text-center text-xs text-[#475569]">
                  Start typing to search running medicines...
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredGroups.map((group) => (
                    <div key={group.categoryId}>
                      <div className="sticky top-0 bg-teal-50/95 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0F766E] backdrop-blur-sm">
                        {group.categoryTitle}
                      </div>
                      <ul className="py-1">
                        {group.items.map((itemName) => (
                          <li key={itemName}>
                            <button
                              type="button"
                              onClick={() => handleSelect(itemName, group.categoryTitle, false)}
                              className="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-[#0F172A] transition-colors hover:bg-teal-50 hover:text-[#0F766E]"
                            >
                              <span>{itemName}</span>
                              <span className="text-xs font-semibold text-[#0F766E]">+ Add</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {trimmedQuery && !exactMatch && (
                <div className="sticky bottom-0 border-t border-slate-200 bg-slate-50/95 p-2 backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={() => handleSelect(trimmedQuery, 'Custom', true)}
                    className="flex w-full items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-left text-sm font-semibold text-[#0F766E] shadow-sm ring-1 ring-inset ring-teal-200 hover:bg-teal-50"
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span>Add &ldquo;{trimmedQuery}&rdquo; as custom medicine</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Divider Text */}
        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-[#475569]">You can also order via</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Bottom Row: Two Equal Action Buttons */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] shadow-sm transition-all hover:border-green-300 hover:bg-green-50/40 focus:outline-none focus:ring-2 focus:ring-green-200"
          >
            <MessageCircle className="h-5 w-5 text-[#16A34A]" />
            <span>WhatsApp</span>
          </a>

          <a
            href="#prescription-card"
            onClick={handleScrollToPrescription}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] shadow-sm transition-all hover:border-teal-300 hover:bg-teal-50/40 focus:outline-none focus:ring-2 focus:ring-teal-200"
          >
            <FileText className="h-5 w-5 text-[#0F766E]" />
            <span>Upload Prescription</span>
          </a>
        </div>
      </div>
    </div>
  );
}
