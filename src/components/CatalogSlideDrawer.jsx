import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Heart, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import "../styles/CatalogSlideDrawer.css";

const getProductImage = (item) => {
  const product = item.product ?? item;
  if (item.pose?.url) return item.pose.url;
  if (item.color?.image) return item.color.image;
  if (Array.isArray(product.images) && product.images.length > 0) {
    const first = product.images[0];
    return typeof first === "string" ? first : (first?.url ?? first?.src ?? "");
  }
  return product.image ?? "";
};

const getItemKey = (item) => {
  const id = item.product?.id ?? item.id;
  const color = item.selectedColor ?? item.color?.name ?? "default";
  const size = item.selectedSize ?? "default";
  return `${id}__${color}__${size}`;
};

const CartItemRow = ({ item, onUpdateQty, onRemove }) => {
  const product = item.product ?? item;
  const key = getItemKey(item);
  const qty = Number(item.quantity ?? item.qty ?? 1);
  const title = product.name ?? product.title ?? "Product";
  const colorName = item.selectedColor ?? item.color?.name;
  const sizeName = item.selectedSize;
  const imgSrc = getProductImage(item);

  return (
    <li className="drawer-item">
      <img src={imgSrc} alt={title} className="drawer-item-img" />

      <div className="drawer-item-meta">
        <p className="drawer-item-title">{title}</p>
        {(colorName || sizeName) && (
          <p className="drawer-item-variants">
            {[colorName, sizeName ? `Size ${sizeName}` : "One Size"]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
        <p className="drawer-item-price">
          ₹{(Number(product.price ?? 0) * qty).toLocaleString("en-IN")}
        </p>

        <div className="drawer-item-controls">
          <div className="drawer-qty">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onUpdateQty?.(key, qty - 1)}
            >
              <Minus size={14} />
            </button>
            <span>{qty}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => onUpdateQty?.(key, qty + 1)}
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            type="button"
            className="drawer-remove-btn"
            aria-label={`Remove ${title}`}
            onClick={() => onRemove?.(key)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </li>
  );
};

const WishlistItemRow = ({ product, onMoveToCart, onRemove }) => {
  const title = product.name ?? product.title ?? "Product";
  const imgSrc = getProductImage({ product });

  return (
    <li className="drawer-item">
      <img src={imgSrc} alt={title} className="drawer-item-img" />

      <div className="drawer-item-meta">
        <p className="drawer-item-title">{title}</p>
        <p className="drawer-item-price">
          ₹{Number(product.price ?? 0).toLocaleString("en-IN")}
        </p>

        <div className="drawer-item-controls">
          <button
            type="button"
            className="drawer-move-btn"
            onClick={() => onMoveToCart?.(product)}
          >
            Move to Cart
          </button>

          <button
            type="button"
            className="drawer-remove-btn"
            aria-label={`Remove ${title} from wishlist`}
            onClick={() => onRemove?.(product.id)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </li>
  );
};

const CatalogSlideDrawer = ({
  mode, // "cart" | "wishlist" | null
  onClose,
  onSwitchMode,
  cartItems = [],
  onUpdateCartQty,
  onRemoveCartItem,
  onClearCart,
  onCheckout,
  wishlistProducts = [],
  onRemoveWishlist,
  onMoveWishlistToCart,
}) => {
  const isOpen = mode === "cart" || mode === "wishlist";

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

  const subtotal = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        const product = item.product ?? item;
        const price = Number(product.price ?? 0);
        const qty = Number(item.quantity ?? item.qty ?? 1);
        return sum + price * qty;
      }, 0),
    [cartItems],
  );

  const cartCount = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + Number(item.quantity ?? item.qty ?? 1),
        0,
      ),
    [cartItems],
  );

  if (!isOpen) return null;

  return createPortal(
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label={mode === "cart" ? "Shopping Cart" : "Wishlist"}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-header">
          <div className="drawer-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "cart"}
              className={`drawer-tab ${mode === "cart" ? "active" : ""}`}
              onClick={() => onSwitchMode?.("cart")}
            >
              <ShoppingBag size={16} />
              <span>Cart ({cartCount})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === "wishlist"}
              className={`drawer-tab ${mode === "wishlist" ? "active" : ""}`}
              onClick={() => onSwitchMode?.("wishlist")}
            >
              <Heart size={16} />
              <span>Wishlist ({wishlistProducts.length})</span>
            </button>
          </div>

          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <div className="drawer-body">
          {mode === "cart" ? (
            cartItems.length === 0 ? (
              <div className="drawer-empty">
                <ShoppingBag size={32} strokeWidth={1.4} />
                <p>Your bag is currently empty.</p>
                <button
                  type="button"
                  className="drawer-ghost-btn"
                  onClick={() => onSwitchMode?.("wishlist")}
                >
                  View Wishlist ({wishlistProducts.length})
                </button>
              </div>
            ) : (
              <ul className="drawer-list">
                {cartItems.map((item) => (
                  <CartItemRow
                    key={getItemKey(item)}
                    item={item}
                    onUpdateQty={onUpdateCartQty}
                    onRemove={onRemoveCartItem}
                  />
                ))}
              </ul>
            )
          ) : wishlistProducts.length === 0 ? (
            <div className="drawer-empty">
              <Heart size={32} strokeWidth={1.4} />
              <p>No saved items yet.</p>
              <button
                type="button"
                className="drawer-ghost-btn"
                onClick={onClose}
              >
                Continue browsing
              </button>
            </div>
          ) : (
            <ul className="drawer-list">
              {wishlistProducts.map((product) => (
                <WishlistItemRow
                  key={product.id}
                  product={product}
                  onMoveToCart={onMoveWishlistToCart}
                  onRemove={onRemoveWishlist}
                />
              ))}
            </ul>
          )}
        </div>

        {mode === "cart" && cartItems.length > 0 && (
          <div className="drawer-footer">
            <div className="drawer-subtotal-row">
              <span>Subtotal</span>
              <strong>₹{subtotal.toLocaleString("en-IN")}</strong>
            </div>

            <div className="drawer-footer-actions">
              <button
                type="button"
                className="drawer-clear-btn"
                onClick={onClearCart}
              >
                Clear
              </button>
              <button
                type="button"
                className="drawer-checkout-btn"
                onClick={() => {
                  onClose?.();
                  onCheckout?.({ items: cartItems, subtotal });
                }}
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
};

export default CatalogSlideDrawer;