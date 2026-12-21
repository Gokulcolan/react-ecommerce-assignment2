import { useMemo, useState } from "react";
import "./App.css";
import productsData from "./data/product";
import Banner from "./components/Banner";
import ExploreCollections from "./components/ExploreCollections";
import Header from "./components/Header";
import ProductCatalog from "./components/ProductCatalog";
import ProductQuickViewModal from "./components/ProductQuickViewModal";
import PromoBanners from "./components/PromoBanners";
import PromoTicker from "./components/PromoTicker";
import Topbar from "./components/Topbar";
import CatalogSlideDrawer from "./components/CatalogSlideDrawer";
import SpecialOfferSection from "./components/SpecialOfferSection";
import CustomerSay from "./components/CustomerSay";
import Footer from "./components/Footer";
import ScrollToTopButton from "./components/ScrollToTopButton";

const getItemKey = (item) => {
  const product = item.product ?? item;
  const color = item.selectedColor ?? item.color?.name ?? "default";
  const size = item.selectedSize ?? "default";
  return `${product.id}__${color}__${size}`;
};

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [wishlistIds, setWishlistIds] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [drawerMode, setDrawerMode] = useState(null); // "cart" | "wishlist" | null
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const scrollToCatalog = () => {
    document
      .querySelector(".catalog-toolbar")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleOpenProduct = (item) => {
    if (!item) return;
    scrollToCatalog();
    setQuickViewProduct(item);
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return productsData;
    return productsData.filter((item) => {
      const title = (item.title ?? item.name ?? "").toLowerCase();
      const brand = (item.brand ?? "").toLowerCase();
      const category = (item.category ?? "").toLowerCase();
      return title.includes(q) || brand.includes(q) || category.includes(q);
    });
  }, [searchTerm]);

  const wishlistProducts = useMemo(
    () => productsData.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds],
  );

  const cartCount = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + Number(item.quantity ?? item.qty ?? 1),
        0,
      ),
    [cartItems],
  );

  const handleToggleWishlist = (item) => {
    setWishlistIds((prev) =>
      prev.includes(item.id)
        ? prev.filter((id) => id !== item.id)
        : [...prev, item.id],
    );
  };

  const handleAddToCart = (payload, { openDrawer = true } = {}) => {
    const product = payload.product ?? payload;
    const qtyToAdd = Number(payload.quantity ?? payload.qty ?? 1);

    const firstSize = product.sizes?.[0];
    const fallbackSize =
      typeof firstSize === "string" ? firstSize : (firstSize?.label ?? null);

    const entry = {
      product,
      quantity: qtyToAdd,
      selectedColor: payload.selectedColor ?? payload.color?.name ?? null,
      selectedSize: payload.selectedSize ?? fallbackSize,
      color: payload.color ?? null,
      pose: payload.pose ?? null,
    };
    const targetKey = getItemKey(entry);

    setCartItems((prev) => {
      const idx = prev.findIndex((i) => getItemKey(i) === targetKey);
      if (idx === -1) return [...prev, entry];
      return prev.map((item, i) =>
        i === idx
          ? { ...item, quantity: Number(item.quantity ?? 1) + qtyToAdd }
          : item,
      );
    });

    if (openDrawer) setDrawerMode("cart");
  };

  const handleUpdateCartQty = (key, nextQty) => {
    if (nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => getItemKey(item) !== key));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        getItemKey(item) === key ? { ...item, quantity: nextQty } : item,
      ),
    );
  };

  const handleRemoveCartItem = (key) => {
    setCartItems((prev) => prev.filter((item) => getItemKey(item) !== key));
  };

  const handleMoveWishlistToCart = (product) => {
    handleAddToCart({ product, quantity: 1 }, { openDrawer: true });
    setWishlistIds((prev) => prev.filter((id) => id !== product.id));
  };

  return (
    <>
      <Topbar />

      <Header
        products={productsData}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onSearch={(value) => {
          setSearchTerm(value);
          if (value.trim()) scrollToCatalog();
        }}
        onSelectProduct={handleOpenProduct}
        onOpenWishlist={() => setDrawerMode("wishlist")}
        onOpenCart={() => setDrawerMode("cart")}
      />

      <Banner onShopClick={scrollToCatalog} />
      <PromoTicker />
      <br />
      
      <PromoBanners onSelect={scrollToCatalog} />
      <ExploreCollections onNavigate={scrollToCatalog} />

      <ProductCatalog
        products={filteredProducts}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={(payload) => handleAddToCart(payload)}
      />

      <CatalogSlideDrawer
        mode={drawerMode}
        onClose={() => setDrawerMode(null)}
        onSwitchMode={setDrawerMode}
        cartItems={cartItems}
        onUpdateCartQty={handleUpdateCartQty}
        onRemoveCartItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        wishlistProducts={wishlistProducts}
        onRemoveWishlist={(id) =>
          setWishlistIds((prev) => prev.filter((savedId) => savedId !== id))
        }
        onMoveWishlistToCart={handleMoveWishlistToCart}
      />

      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={(payload) => handleAddToCart(payload)}
        />
      )}

      <SpecialOfferSection onExplore={scrollToCatalog} />

      <CustomerSay products={productsData} onProductClick={handleOpenProduct} />

      <Footer />
      <ScrollToTopButton />
    </>
  );
}

export default App;
