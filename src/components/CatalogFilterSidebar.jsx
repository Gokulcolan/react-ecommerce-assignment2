import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import "../styles/CatalogFilterSidebar.css";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

const INITIAL_SECTIONS = {
  categories: true,
  price: true,
  brand: true,
  color: true,
  size: true,
  availability: true,
};

const AccordionSection = ({ title, isOpen, onToggle, children }) => (
  <div className="qv-filter-section">
    <button
      type="button"
      className="qv-filter-accordion-btn"
      onClick={onToggle}
      aria-expanded={isOpen}
    >
      <span>{title}</span>
      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
    </button>
    {isOpen && <div className="qv-filter-accordion-body">{children}</div>}
  </div>
);

const FacetCheckboxRow = ({ checked, label, count, onChange, extraClass = "" }) => (
  <label className={`qv-check-row ${checked ? "is-checked" : ""} ${extraClass}`.trim()}>
    <input type="checkbox" checked={checked} onChange={onChange} />
    <span className="qv-check-label">{label}</span>
    <span className="qv-count">({count})</span>
  </label>
);

const CatalogFilterSidebar = ({
  isOpen,
  onClose,
  products = [],
  filters,
  onChangeFilters,
  onResetFilters,
  resultCount = 0,
}) => {
  const [openSections, setOpenSections] = useState(INITIAL_SECTIONS);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const facets = useMemo(() => {
    const categoryCounts = new Map();
    const brandCounts = new Map();
    const colorMap = new Map();
    const sizeSet = new Set();

    let minPrice = Infinity;
    let maxPrice = 0;
    let inStockCount = 0;
    let outOfStockCount = 0;

    for (const item of products) {
      const category = item.category || "Uncategorized";
      categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);

      if (item.brand) {
        brandCounts.set(item.brand, (brandCounts.get(item.brand) ?? 0) + 1);
      }

      const price = Number(item.price ?? 0);
      if (price < minPrice) minPrice = price;
      if (price > maxPrice) maxPrice = price;

      if ((item.stock ?? 0) > 0) inStockCount += 1;
      else outOfStockCount += 1;

      for (const color of item.colors ?? []) {
        if (!color?.name) continue;
        const existing = colorMap.get(color.name) ?? {
          name: color.name,
          hex: color.hex,
          count: 0,
        };
        existing.count += 1;
        colorMap.set(color.name, existing);
      }

      for (const size of item.sizes ?? []) {
        sizeSet.add(size);
      }
    }

    const sizes = Array.from(sizeSet).sort((a, b) => {
      const ia = SIZE_ORDER.indexOf(a);
      const ib = SIZE_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });

    return {
      categories: Array.from(categoryCounts.entries()).sort((a, b) =>
        a[0].localeCompare(b[0]),
      ),
      brands: Array.from(brandCounts.entries()).sort((a, b) =>
        a[0].localeCompare(b[0]),
      ),
      colors: Array.from(colorMap.values()).sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
      sizes,
      minBound: Number.isFinite(minPrice) ? Math.floor(minPrice) : 0,
      maxBound: maxPrice > 0 ? Math.ceil(maxPrice) : 6000,
      inStockCount,
      outOfStockCount,
    };
  }, [products]);

  if (!isOpen) return null;

  const toggleSection = (key) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleArrayValue = (key, value) => {
    const next = new Set(filters[key] ?? []);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    onChangeFilters?.({ ...filters, [key]: Array.from(next) });
  };

  const minVal = filters.minPrice ?? facets.minBound;
  const maxVal = filters.maxPrice ?? facets.maxBound;
  const span = Math.max(1, facets.maxBound - facets.minBound);
  const clampPct = (val) => Math.max(0, Math.min(100, val));
  const rawMin = Math.min(minVal, maxVal);
  const rawMax = Math.max(minVal, maxVal);
  const leftPct = clampPct(((rawMin - facets.minBound) / span) * 100);
  const rightPct = clampPct(((rawMax - facets.minBound) / span) * 100);
  const rangeWidthPct = Math.max(0, rightPct - leftPct);

  return createPortal(
    <div className="qv-filter-backdrop" onClick={onClose}>
      <aside
        className="qv-filter-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="qv-filter-header">
          <h2>Filters</h2>
          <button
            type="button"
            className="qv-filter-close"
            onClick={onClose}
            aria-label="Close filters"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <div className="qv-filter-scroll">
          <AccordionSection
            title="Product Categories"
            isOpen={openSections.categories}
            onToggle={() => toggleSection("categories")}
          >
            <div className="qv-check-list qv-category-checklist">
              {facets.categories.map(([cat, count]) => (
                <FacetCheckboxRow
                  key={cat}
                  checked={filters.categories?.includes(cat) ?? false}
                  label={cat}
                  count={count}
                  onChange={() => toggleArrayValue("categories", cat)}
                />
              ))}
            </div>
          </AccordionSection>

          <AccordionSection
            title="Price"
            isOpen={openSections.price}
            onToggle={() => toggleSection("price")}
          >
            <div className="qv-dual-slider">
              <div className="qv-slider-track" />
              <div
                className="qv-slider-range"
                style={{
                  left: `calc(var(--thumb-radius) + (100% - var(--thumb-size)) * ${
                    leftPct / 100
                  })`,
                  width: `calc((100% - var(--thumb-size)) * ${
                    rangeWidthPct / 100
                  })`,
                }}
              />
              <input
                type="range"
                min={facets.minBound}
                max={facets.maxBound}
                step={50}
                value={minVal}
                onChange={(event) => {
                  const next = Math.min(Number(event.target.value), maxVal);
                  onChangeFilters?.({ ...filters, minPrice: next });
                }}
                aria-label="Minimum price"
              />
              <input
                type="range"
                min={facets.minBound}
                max={facets.maxBound}
                step={50}
                value={maxVal}
                onChange={(event) => {
                  const next = Math.max(Number(event.target.value), minVal);
                  onChangeFilters?.({ ...filters, maxPrice: next });
                }}
                aria-label="Maximum price"
              />
            </div>

            <div className="qv-price-inputs">
              <label className="qv-price-field">
                <span>Min price</span>
                <div className="qv-price-box">
                  <input
                    type="number"
                    min={facets.minBound}
                    max={maxVal}
                    value={minVal}
                    onChange={(event) =>
                      onChangeFilters?.({
                        ...filters,
                        minPrice: Number(event.target.value || 0),
                      })
                    }
                  />
                  <span>₹</span>
                </div>
              </label>

              <label className="qv-price-field">
                <span>Max price</span>
                <div className="qv-price-box">
                  <input
                    type="number"
                    min={minVal}
                    max={facets.maxBound}
                    value={maxVal}
                    onChange={(event) =>
                      onChangeFilters?.({
                        ...filters,
                        maxPrice: Number(event.target.value || facets.maxBound),
                      })
                    }
                  />
                  <span>₹</span>
                </div>
              </label>
            </div>
          </AccordionSection>

          <AccordionSection
            title="Brand"
            isOpen={openSections.brand}
            onToggle={() => toggleSection("brand")}
          >
            <div className="qv-check-list">
              {facets.brands.map(([brand, count]) => (
                <FacetCheckboxRow
                  key={brand}
                  checked={filters.brands?.includes(brand) ?? false}
                  label={brand}
                  count={count}
                  onChange={() => toggleArrayValue("brands", brand)}
                />
              ))}
            </div>
          </AccordionSection>

          <AccordionSection
            title="Color"
            isOpen={openSections.color}
            onToggle={() => toggleSection("color")}
          >
            <div className="qv-color-pills">
              {facets.colors.map((color) => {
                const active = filters.colors?.includes(color.name) ?? false;
                return (
                  <button
                    key={color.name}
                    type="button"
                    className={`qv-color-pill ${active ? "active" : ""}`}
                    onClick={() => toggleArrayValue("colors", color.name)}
                  >
                    <span
                      className="qv-color-dot"
                      style={{ backgroundColor: color.hex || "#111827" }}
                    />
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </AccordionSection>

          {facets.sizes.length > 0 && (
            <AccordionSection
              title="Size"
              isOpen={openSections.size}
              onToggle={() => toggleSection("size")}
            >
              <div className="qv-size-pills">
                {facets.sizes.map((size) => {
                  const active = filters.sizes?.includes(size) ?? false;
                  return (
                    <button
                      key={size}
                      type="button"
                      className={`qv-size-pill ${active ? "active" : ""}`}
                      onClick={() => toggleArrayValue("sizes", size)}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </AccordionSection>
          )}

          <AccordionSection
            title="Availability"
            isOpen={openSections.availability}
            onToggle={() => toggleSection("availability")}
          >
            <div className="qv-check-list">
              <FacetCheckboxRow
                checked={filters.availability?.includes("in-stock") ?? false}
                label="In stock"
                count={facets.inStockCount}
                onChange={() => toggleArrayValue("availability", "in-stock")}
              />
              <FacetCheckboxRow
                checked={filters.availability?.includes("out-of-stock") ?? false}
                label="Out of stock"
                count={facets.outOfStockCount}
                onChange={() => toggleArrayValue("availability", "out-of-stock")}
              />
            </div>
          </AccordionSection>
        </div>

        <div className="qv-filter-footer">
          <button
            type="button"
            className="qv-reset-filters-btn"
            onClick={onResetFilters}
          >
            RESET FILTERS
          </button>
          <button
            type="button"
            className="qv-apply-filters-btn"
            onClick={onClose}
          >
            SHOW ({resultCount})
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
};

export default CatalogFilterSidebar;
