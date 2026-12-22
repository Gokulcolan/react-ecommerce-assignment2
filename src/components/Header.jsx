import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  TrendingUp,
  UserRound,
  X,
} from "lucide-react";
import Logo from "../assets/Logo/technosport_logo.png";

import "../styles/Header.css";

const TRENDING_TERMS = [
  "Trench Coat",
  "Sunglasses",
  "Activewear",
  "Linen Shirt",
  "Seasonal",
];

const NAV_ITEMS = [
  { label: "Home", href: "#top" },
  { label: "Shop", href: "#catalog" },
  { label: "Categories", href: "#collections" },
  { label: "Products", href: "#catalog" },
  { label: "About Us", href: "#promo-banners" },
  { label: "Contact Us", href: "#footer" },
];

const getProductImage = (item) => {
  const first = item?.images?.[0] ?? item?.image;
  if (!first) return "";
  return typeof first === "string" ? first : (first.url ?? first.src ?? "");
};

const Header = ({
  products = [],
  cartCount = 0,
  wishlistCount = 0,
  onSearch,
  onSelectProduct,
  onOpenWishlist,
  onOpenCart,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchBoxRef = useRef(null);

  const trimmedQuery = searchTerm.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!trimmedQuery) return [];
    return products
      .filter((item) => {
        const hay = [item.title, item.name, item.brand, item.category]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(trimmedQuery);
      })
      .slice(0, 5);
  }, [products, trimmedQuery]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target)
      ) {
        setIsSearchOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsSearchOpen(false);
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const applySearchValue = (value) => {
    setSearchTerm(value);
    onSearch?.(value);
  };

  const handleSearchChange = (event) => {
    applySearchValue(event.target.value);
    setIsSearchOpen(true);
  };

  const handlePickProduct = (item) => {
    setIsSearchOpen(false);
    onSelectProduct?.(item);
  };

  return (
    <header className="header">
      <div className="header-main">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <a href="#top" className="logo" aria-label="TechnoSport home">
          <img
            src={Logo}
            alt="TechnoSport Logo"
            className="logo-img"
            decoding="async"
          />
        </a>

        <div className="header-search" ref={searchBoxRef}>
          <input
            type="text"
            placeholder="Search for products..."
            value={searchTerm}
            onFocus={() => setIsSearchOpen(true)}
            onChange={handleSearchChange}
            aria-expanded={isSearchOpen}
            aria-label="Search for products"
          />

          {searchTerm && (
            <button
              type="button"
              className="search-clear-btn"
              aria-label="Clear search"
              onClick={() => applySearchValue("")}
            >
              <X size={15} />
            </button>
          )}

          <button
            type="button"
            aria-label="Search"
            onClick={() => setIsSearchOpen(true)}
          >
            <Search size={19} />
          </button>

          <div
            className={`search-dropdown ${isSearchOpen ? "is-open" : ""}`}
            role="listbox"
            aria-label="Search suggestions"
          >
            <div className="search-dropdown-inner">
              {!trimmedQuery ? (
                <div className="search-section">
                  <div className="search-section-header">
                    <TrendingUp size={13} />
                    <span>Trending Searches</span>
                  </div>
                  <div className="search-chips">
                    {TRENDING_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        className="search-chip"
                        onClick={() => {
                          applySearchValue(term);
                          setIsSearchOpen(true);
                        }}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : matches.length > 0 ? (
                <div className="search-section">
                  <div className="search-section-header">
                    <span>Matching Products</span>
                    <span className="search-count">{matches.length}</span>
                  </div>
                  <ul className="search-results-list">
                    {matches.map((item) => {
                      const title = item.title ?? item.name ?? "Product";
                      const img = getProductImage(item);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            className="search-result-row"
                            onClick={() => handlePickProduct(item)}
                          >
                            <div className="search-result-thumb">
                              {img && <img src={img} alt={title} />}
                            </div>
                            <div className="search-result-meta">
                              <span className="search-result-title">
                                {title}
                              </span>
                              <span className="search-result-cat">
                                {item.category || item.brand || "Catalog"}
                              </span>
                            </div>
                            <span className="search-result-price">
                              ₹{Number(item.price ?? 0).toLocaleString("en-IN")}
                            </span>
                            <ArrowUpRight
                              size={14}
                              className="search-result-arrow"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <div className="search-empty">
                  No products found for &ldquo;{searchTerm.trim()}&rdquo;.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="header-actions">
          <button type="button" className="header-action" aria-label="Account">
            <UserRound />
          </button>

          <button
            type="button"
            className="header-action"
            aria-label="Wishlist"
            onClick={onOpenWishlist}
          >
            <Heart />
            {wishlistCount > 0 && (
              <span className="header-count">{wishlistCount}</span>
            )}
          </button>

          <button
            type="button"
            className="header-action"
            aria-label="Shopping cart"
            onClick={onOpenCart}
          >
            <ShoppingBag />
            {cartCount > 0 && <span className="header-count">{cartCount}</span>}
          </button>
        </div>
      </div>

      <nav className={`header-nav ${menuOpen ? "active" : ""}`}>
        {NAV_ITEMS.map((item) => (
          <a
            href={item.href}
            key={item.label}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
};

export default Header;