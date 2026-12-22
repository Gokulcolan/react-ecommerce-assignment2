import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import productsData from "../data/product";
import "../styles/ProductCatalog.css";
import CatalogFilterSidebar from "./CatalogFilterSidebar";
import ProductQuickViewModal from "./ProductQuickViewModal";

const GRID_PRESETS = [2, 3, 4, 5, 6];
const PAGE_SIZE = 15;

const INITIAL_FILTERS = {
  categories: [],
  minPrice: 0,
  maxPrice: 7000,
  brands: [],
  colors: [],
  sizes: [],
  availability: [], // "in-stock" | "out-of-stock"
};

const getImageUrl = (entry) => {
  if (!entry) return "";
  if (typeof entry === "string") return entry;
  return entry.url ?? entry.src ?? "";
};

const getProductThumbnail = (item, fallbackImage = "") =>
  fallbackImage ||
  getImageUrl(item?.images?.[0]) ||
  getImageUrl(item?.image) ||
  item?.posterUrl ||
  "";

const isActivewearProduct = (item) => {
  const haystack = [
    item.category,
    item.subCategory,
    item.collection,
    item.title,
    item.name,
    ...(Array.isArray(item.tags) ? item.tags : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return (
    haystack.includes("activewear") ||
    haystack.includes("active wear") ||
    haystack.includes("athleisure") ||
    haystack.includes("sport")
  );
};

const ActiveFilterChips = ({
  filters,
  priceBounds,
  onRemoveValue,
  onSetFilters,
  onResetAll,
}) => {
  const chips = [
    ...filters.categories.map((cat) => ({
      key: `cat-${cat}`,
      label: `Category: ${cat}`,
      onClick: () => onRemoveValue("categories", cat),
    })),
    ...filters.brands.map((brand) => ({
      key: `brand-${brand}`,
      label: `Brand: ${brand}`,
      onClick: () => onRemoveValue("brands", brand),
    })),
    ...filters.colors.map((color) => ({
      key: `color-${color}`,
      label: `Color: ${color}`,
      onClick: () => onRemoveValue("colors", color),
    })),
    ...filters.sizes.map((size) => ({
      key: `size-${size}`,
      label: `Size: ${size}`,
      onClick: () => onRemoveValue("sizes", size),
    })),
    ...filters.availability.map((avail) => ({
      key: `avail-${avail}`,
      label: avail === "in-stock" ? "In stock" : "Out of stock",
      onClick: () => onRemoveValue("availability", avail),
    })),
  ];

  if ((filters.minPrice ?? priceBounds.min) > priceBounds.min) {
    chips.push({
      key: "min-price",
      label: `Min ₹${Number(filters.minPrice).toLocaleString("en-IN")}`,
      onClick: () =>
        onSetFilters((prev) => ({ ...prev, minPrice: priceBounds.min })),
    });
  }

  if ((filters.maxPrice ?? priceBounds.max) < priceBounds.max) {
    chips.push({
      key: "max-price",
      label: `Max ₹${Number(filters.maxPrice).toLocaleString("en-IN")}`,
      onClick: () =>
        onSetFilters((prev) => ({ ...prev, maxPrice: priceBounds.max })),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="active-filters-bar">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          className="active-filter-pill"
          onClick={chip.onClick}
        >
          <span>{chip.label}</span>
          <X size={13} />
        </button>
      ))}
      <button type="button" className="clear-filters-link" onClick={onResetAll}>
        Clear all
      </button>
    </div>
  );
};

const ProductCatalog = ({
  products = productsData,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}) => {
  const [columns, setColumns] = useState(4);
  const [sortBy, setSortBy] = useState("best-selling");
  const [selectedColor, setSelectedColor] = useState({});
  const [cardImageIdx, setCardImageIdx] = useState({});
  const [localWishlist, setLocalWishlist] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [currentPage, setCurrentPage] = useState(1);

  const savedIds = wishlistIds ?? localWishlist;

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, sortBy, products]);

  const catalogImagePool = useMemo(() => {
    const urls = [];
    const seen = new Set();

    for (const prod of products) {
      const entries = [
        ...(Array.isArray(prod.images) ? prod.images : []),
        prod.image,
      ];
      for (const entry of entries) {
        const url = getImageUrl(entry);
        if (url && !seen.has(url)) {
          seen.add(url);
          urls.push(url);
        }
      }
    }
    return urls;
  }, [products]);

  const getCardImages = (item) => {
    if (!item) return [];
    const ownImages = (item.images ?? []).map(getImageUrl).filter(Boolean);
    const fallbackImage = getImageUrl(item.image) || "";
    const baseImages =
      ownImages.length > 0 ? ownImages : fallbackImage ? [fallbackImage] : [];

    const poolWithoutOwn = catalogImagePool.filter(
      (url) => !baseImages.includes(url),
    );
    const targetLen = Math.max(baseImages.length, item.colors?.length ?? 1, 1);

    return baseImages.length >= targetLen
      ? baseImages
      : [...baseImages, ...poolWithoutOwn].slice(0, targetLen);
  };

  const quickViewGalleryImages = useMemo(
    () => getCardImages(quickViewProduct),
    [quickViewProduct, catalogImagePool],
  );

  const priceBounds = useMemo(() => {
    let min = Infinity;
    let max = 0;
    for (const item of products) {
      const price = Number(item.price ?? 0);
      if (price < min) min = price;
      if (price > max) max = price;
    }
    return {
      min: Number.isFinite(min) ? Math.floor(min) : 0,
      max: max > 0 ? Math.ceil(max) : 7000,
    };
  }, [products]);

  const activeFilterCount = useMemo(() => {
    let count =
      filters.categories.length +
      filters.brands.length +
      filters.colors.length +
      filters.sizes.length +
      filters.availability.length;
    if ((filters.minPrice ?? priceBounds.min) > priceBounds.min) count += 1;
    if ((filters.maxPrice ?? priceBounds.max) < priceBounds.max) count += 1;
    return count;
  }, [filters, priceBounds]);

  const displayedProducts = useMemo(() => {
    const filtered = products.filter((item) => {
      if (
        filters.categories.length &&
        !filters.categories.includes(item.category)
      ) {
        return false;
      }
      if (filters.brands.length && !filters.brands.includes(item.brand)) {
        return false;
      }
      if (filters.colors.length) {
        const itemColors = (item.colors ?? []).map((c) => c.name);
        if (!filters.colors.some((c) => itemColors.includes(c))) return false;
      }
      if (filters.sizes.length) {
        const itemSizes = item.sizes ?? [];
        if (!filters.sizes.some((s) => itemSizes.includes(s))) return false;
      }
      if (filters.availability.length) {
        const inStock = (item.stock ?? 0) > 0;
        const wantIn = filters.availability.includes("in-stock");
        const wantOut = filters.availability.includes("out-of-stock");
        if (wantIn && !wantOut && !inStock) return false;
        if (wantOut && !wantIn && inStock) return false;
      }
      const price = Number(item.price ?? 0);
      return (
        price >= (filters.minPrice ?? 0) &&
        price <= (filters.maxPrice ?? Infinity)
      );
    });

    return [...filtered].sort((a, b) => {
      const nameA = a.title ?? a.name ?? "";
      const nameB = b.title ?? b.name ?? "";

      if (sortBy === "best-selling") {
        const activeDiff =
          (isActivewearProduct(b) ? 1 : 0) - (isActivewearProduct(a) ? 1 : 0);
        if (activeDiff !== 0) return activeDiff;

        const salesDiff =
          Number(b.sold ?? b.reviewCount ?? 0) -
          Number(a.sold ?? a.reviewCount ?? 0);
        if (salesDiff !== 0) return salesDiff;

        return nameA.localeCompare(nameB);
      }
      if (sortBy === "alpha-asc") return nameA.localeCompare(nameB);
      if (sortBy === "alpha-desc") return nameB.localeCompare(nameA);
      if (sortBy === "price-asc") return Number(a.price) - Number(b.price);
      if (sortBy === "price-desc") return Number(b.price) - Number(a.price);
      return 0;
    });
  }, [products, filters, sortBy]);

  const removeFilterValue = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: (prev[key] ?? []).filter((v) => v !== value),
    }));
  };

  const resetAllFilters = () => {
    setFilters({
      ...INITIAL_FILTERS,
      minPrice: priceBounds.min,
      maxPrice: priceBounds.max,
    });
  };

  const handleWishlistClick = (item, thumbnail = "") => {
    const normalizedItem = {
      ...item,
      image: getProductThumbnail(item, thumbnail),
    };

    if (onToggleWishlist) {
      onToggleWishlist(normalizedItem);
      return;
    }
    setLocalWishlist((prev) =>
      prev.includes(item.id)
        ? prev.filter((id) => id !== item.id)
        : [...prev, item.id],
    );
  };

  const handleColorChange = (productId, hex, colorIndex = 0) => {
    setSelectedColor((prev) => ({ ...prev, [productId]: hex }));
    setCardImageIdx((prev) => ({ ...prev, [productId]: colorIndex }));
  };

  const totalPages = Math.max(
    1,
    Math.ceil(displayedProducts.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return displayedProducts.slice(start, start + PAGE_SIZE);
  }, [displayedProducts, safePage]);

  const goToPage = (page) => {
    const next = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(next);
    document
      .querySelector(".catalog-toolbar")
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <section className="catalog-section" id="catalog">
      <div className="catalog-toolbar">
        <div className="toolbar-left">
          <button
            type="button"
            className={`filter-trigger-button ${
              activeFilterCount > 0 ? "has-active" : ""
            }`}
            onClick={() => setIsFilterOpen(true)}
            aria-expanded={isFilterOpen}
          >
            <SlidersHorizontal size={16} />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="filter-trigger-count">{activeFilterCount}</span>
            )}
          </button>
        </div>

        <div className="grid-switcher" aria-label="Grid columns">
          {GRID_PRESETS.map((cols) => (
            <button
              type="button"
              key={cols}
              className={`grid-btn ${columns === cols ? "active" : ""}`}
              onClick={() => setColumns(cols)}
              aria-label={`${cols} columns`}
              aria-pressed={columns === cols}
            >
              {Array.from({ length: cols }, (_, i) => (
                <span key={i} />
              ))}
            </button>
          ))}
        </div>

        <label className="sort-control">
          <span>Sort by:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="best-selling">Best Selling</option>
            <option value="alpha-asc">Alphabetically, A-Z</option>
            <option value="alpha-desc">Alphabetically, Z-A</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
          </select>
        </label>
      </div>

      <ActiveFilterChips
        filters={filters}
        priceBounds={priceBounds}
        onRemoveValue={removeFilterValue}
        onSetFilters={setFilters}
        onResetAll={resetAllFilters}
      />

      {displayedProducts.length === 0 ? (
        <div className="catalog-empty-state">
          <p>No products match your current filters.</p>
          <button
            type="button"
            className="filter-trigger-button"
            onClick={resetAllFilters}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="catalog-grid" style={{ "--cols": columns }}>
          {paginatedProducts.map((item, productIndex) => {
            const colors = item.colors ?? [];
            const activeHex = selectedColor[item.id] ?? colors[0]?.hex;
            const activeColorObj =
              colors.find((c) => c.hex === activeHex) ?? colors[0];

            const cardImages = getCardImages(item);
            const activeSwatchIdx = cardImageIdx[item.id] ?? 0;
            const resolvedIdx =
              cardImages.length > 0
                ? (activeSwatchIdx +
                    (activeSwatchIdx === 0 ? 0 : productIndex)) %
                  cardImages.length
                : 0;

            const coverImage =
              cardImages[resolvedIdx] || getImageUrl(item.image) || "";
            const title = item.title ?? item.name ?? "Product";
            const compareAt = item.compareAt ?? item.originalPrice;
            const discountBadge =
              item.discount ??
              (item.discountPercentage ? `-${item.discountPercentage}%` : null);
            const isWishlisted = savedIds.includes(item.id);

            return (
              <article
                key={item.id}
                className="product-card"
                onClick={() => setQuickViewProduct(item)}
              >
                <div
                  className={`product-media ${item.banner ? "has-strip" : ""}`}
                >
                  {discountBadge && (
                    <span className="badge-discount">{discountBadge}</span>
                  )}

                  {item.video ? (
                    <video
                      src={item.video}
                      poster={coverImage || undefined}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      aria-label={title}
                    />
                  ) : coverImage ? (
                    <img src={coverImage} alt={title} draggable={false} />
                  ) : (
                    <div className="image-placeholder">No image</div>
                  )}

                  {item.banner && (
                    <div className="sale-strip">{item.banner}</div>
                  )}

                  <div
                    className="card-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="card-action-btn is-primary"
                      data-tooltip="Add to cart"
                      aria-label={`Add ${title} to cart`}
                      onClick={() =>
                        onAddToCart?.({
                          product: { ...item, image: coverImage },
                          image: coverImage,
                          color: activeColorObj,
                          qty: 1,
                        })
                      }
                    >
                      <ShoppingBag size={17} strokeWidth={1.8} />
                    </button>

                    <button
                      type="button"
                      className={`card-action-btn ${
                        isWishlisted ? "is-active" : ""
                      }`}
                      data-tooltip={isWishlisted ? "Saved" : "Wishlist"}
                      aria-label={`Wishlist ${title}`}
                      aria-pressed={isWishlisted}
                      onClick={() => handleWishlistClick(item, coverImage)}
                    >
                      <Heart
                        size={17}
                        strokeWidth={1.8}
                        fill={isWishlisted ? "currentColor" : "none"}
                      />
                    </button>

                    <button
                      type="button"
                      className="card-action-btn"
                      data-tooltip="Quick view"
                      aria-label={`Quick view ${title}`}
                      onClick={() => setQuickViewProduct(item)}
                    >
                      <Eye size={17} strokeWidth={1.8} />
                    </button>
                  </div>
                </div>

                <h3 className="product-title">{title}</h3>

                <div className="product-price">
                  {compareAt != null && (
                    <span className="price-compare">
                      ₹{Number(compareAt).toFixed(2)}
                    </span>
                  )}
                  <span>₹{Number(item.price).toFixed(2)}</span>
                </div>

                {colors.length > 0 && (
                  <div className="swatch-row">
                    {colors.map((c, colorIndex) => (
                      <button
                        type="button"
                        key={`${c.name}-${c.hex}-${colorIndex}`}
                        className={`swatch ${activeHex === c.hex ? "active" : ""}`}
                        style={{ background: c.hex }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleColorChange(item.id, c.hex, colorIndex);
                        }}
                        aria-label={c.name}
                        aria-pressed={activeHex === c.hex}
                      />
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <CatalogFilterSidebar
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        products={products}
        filters={filters}
        onChangeFilters={setFilters}
        onResetFilters={resetAllFilters}
        resultCount={displayedProducts.length}
      />

      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          galleryImages={quickViewGalleryImages}
          initialColorHex={selectedColor[quickViewProduct.id]}
          initialImageIdx={cardImageIdx[quickViewProduct.id] ?? 0}
          isWishlisted={savedIds.includes(quickViewProduct.id)}
          onToggleWishlist={(item) =>
            handleWishlistClick(item, getProductThumbnail(item))
          }
          onClose={() => setQuickViewProduct(null)}
          onColorChange={handleColorChange}
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
        />
      )}

      {totalPages > 1 && (
        <nav className="catalog-pagination" aria-label="Catalog pagination">
          <button
            type="button"
            className="pagination-btn"
            disabled={safePage === 1}
            onClick={() => goToPage(safePage - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>

          <div className="pagination-pages">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                className={`pagination-page ${safePage === page ? "active" : ""}`}
                aria-current={safePage === page ? "page" : undefined}
                onClick={() => goToPage(page)}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="pagination-btn"
            disabled={safePage === totalPages}
            onClick={() => goToPage(safePage + 1)}
            aria-label="Next page"
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </section>
  );
};

export default ProductCatalog;
