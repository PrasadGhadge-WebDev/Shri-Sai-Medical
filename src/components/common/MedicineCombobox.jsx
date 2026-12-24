import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Check, Plus, X } from 'lucide-react';
import { MEDICINE_CATALOG } from '../../data/storeData';

/**
 * Category-wise searchable multi-select combobox with inline custom medicine creation.
 *
 * @param {Object} props
 * @param {Array<{ id: string, name: string, category: string, isCustom?: boolean }>} props.selectedItems
 * @param {Function} props.onChange
 * @param {boolean} [props.hasError]
 */
export default function MedicineCombobox({ selectedItems, onChange, hasError = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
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

  const selectedNamesLower = useMemo(
    () => new Set(selectedItems.map((item) => item.name.toLowerCase())),
    [selectedItems]
  );

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();

  // Filter categories and items by medicine name or category title
  const filteredGroups = useMemo(() => {
    if (!normalizedQuery) return MEDICINE_CATALOG;

    return MEDICINE_CATALOG.map((group) => {
      const categoryMatches = group.categoryTitle.toLowerCase().includes(normalizedQuery);
      const matchingItems = categoryMatches
        ? group.items
        : group.items.filter((item) => item.toLowerCase().includes(normalizedQuery));

      return {
        ...group,
        items: matchingItems,
      };
    }).filter((group) => group.items.length > 0);
  }, [normalizedQuery]);

  // Check if the exact typed medicine already exists in the catalog or selected list
  const exactCatalogMatch = useMemo(() => {
    if (!normalizedQuery) return false;
    return MEDICINE_CATALOG.some((group) =>
      group.items.some((item) => item.toLowerCase() === normalizedQuery)
    );
  }, [normalizedQuery]);

  const canAddCustom =
    trimmedQuery.length > 0 &&
    !exactCatalogMatch &&
    !selectedNamesLower.has(normalizedQuery);

  const toggleCatalogItem = (itemName, categoryTitle) => {
    const exists = selectedNamesLower.has(itemName.toLowerCase());
    if (exists) {
      onChange(
        selectedItems.filter(
          (item) => item.name.toLowerCase() !== itemName.toLowerCase()
        )
      );
    } else {
      onChange([
        ...selectedItems,
        {
          id: `${categoryTitle}-${itemName}`.toLowerCase().replace(/\s+/g, '-'),
          name: itemName,
          category: categoryTitle,
          isCustom: false,
        },
      ]);
    }
    setQuery('');
    inputRef.current?.focus();
  };

  const handleAddCustom = () => {
    if (!canAddCustom) return;
    onChange([
      ...selectedItems,
      {
        id: `custom-${Date.now()}-${trimmedQuery.toLowerCase().replace(/\s+/g, '-')}`,
        name: trimmedQuery,
        category: 'Custom',
        isCustom: true,
      },
    ]);
    setQuery('');
    inputRef.current?.focus();
  };

  const handleRemoveItem = (id) => {
    onChange(selectedItems.filter((item) => item.id !== id));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (canAddCustom) {
        handleAddCustom();
      } else if (filteredGroups.length > 0 && filteredGroups[0].items.length > 0) {
        const firstGroup = filteredGroups[0];
        toggleCatalogItem(firstGroup.items[0], firstGroup.categoryTitle);
      }
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Selected Chips */}
      {selectedItems.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-2" aria-label="Selected medicines">
          {selectedItems.map((item) => (
            <span
              key={item.id}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm ring-1 ring-inset ${
                item.isCustom
                  ? 'bg-amber-50 text-[#D97706] ring-amber-200'
                  : 'bg-teal-50 text-[#0F766E] ring-teal-200'
              }`}
            >
              <span>{item.name}</span>
              <span className="text-[10px] font-medium opacity-75">
                ({item.isCustom ? 'Custom' : item.category.split(' ')[0]})
              </span>
              <button
                type="button"
                onClick={() => handleRemoveItem(item.id)}
                className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-black/10 focus:outline-none"
                aria-label={`Remove ${item.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Search Input Trigger */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          ref={inputRef}
          id="medicine-search"
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls="medicine-dropdown-list"
          aria-autocomplete="list"
          aria-invalid={hasError}
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search medicines by name or category (e.g., Dolo 650, Gas-O-Fast, Enerzal)..."
          className={`w-full rounded-xl border bg-white py-3 pl-10 pr-10 text-sm text-[#0F172A] placeholder-slate-400 shadow-sm transition-colors focus:outline-none focus:ring-2 ${
            hasError
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-200'
              : 'border-slate-200 focus:border-[#0F766E] focus:ring-teal-100'
          }`}
        />
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#0F766E]"
          aria-label="Toggle medicine dropdown"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#0F766E]' : ''
            }`}
          />
        </button>
      </div>

      {/* Category-Wise Dropdown */}
      {isOpen && (
        <div
          id="medicine-dropdown-list"
          role="listbox"
          className="absolute z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/70"
        >
          {filteredGroups.length === 0 && !canAddCustom ? (
            <div className="px-4 py-6 text-center text-sm text-[#475569]">
              No matching medicines found. Type a name to add it as a custom item.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredGroups.map((group) => (
                <div key={group.categoryId}>
                  <div className="sticky top-0 z-10 bg-teal-50/95 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0F766E] backdrop-blur-sm">
                    {group.categoryTitle}
                  </div>
                  <ul className="py-1">
                    {group.items.map((itemName) => {
                      const isSelected = selectedNamesLower.has(itemName.toLowerCase());
                      return (
                        <li key={itemName}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() =>
                              toggleCatalogItem(itemName, group.categoryTitle)
                            }
                            className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                              isSelected
                                ? 'bg-teal-50/70 font-semibold text-[#0F766E]'
                                : 'text-[#0F172A] hover:bg-slate-50'
                            }`}
                          >
                            <span>{itemName}</span>
                            {isSelected && (
                              <Check className="h-4 w-4 shrink-0 text-[#0F766E]" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Inline Custom Medicine Creation */}
          {canAddCustom && (
            <div className="sticky bottom-0 border-t border-slate-200 bg-slate-50/95 p-2 backdrop-blur-sm">
              <button
                type="button"
                onClick={handleAddCustom}
                className="flex w-full items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-left text-sm font-semibold text-[#0F766E] shadow-sm ring-1 ring-inset ring-teal-200 transition-colors hover:bg-teal-50"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>Add &ldquo;{trimmedQuery}&rdquo; as custom medicine</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
