import { useMemo, useState } from "react";
import { Check, Star } from "lucide-react";
import productsData from "../data/product";
import LeftImage from "../assets/Customer/tes-1.avif";
import RightImage from "../assets/Customer/tes-2.avif";
import "../styles/CustomerSay.css";

const PER_PAGE = 2;

const REVIEWS = [
  {
    id: "r1",
    rating: 5,
    quote:
      "Fantastic shop! Great selection, fair prices, and friendly staff. Highly recommended. The quality of the products is exceptional, and the prices are very reasonable!",
    author: "Sybil Sharp",
    portrait: LeftImage,
    productId: productsData[0]?.id,
    fallbackTitle: "Double-button trench coat",
    fallbackPrice: 29.99,
  },
  {
    id: "r2",
    rating: 5,
    quote:
      "I absolutely love this shop! The products are high-quality and the customer service is excellent. I always leave with exactly what I need and a smile on my face.",
    author: "Mark G.",
    portrait: RightImage,
    productId: productsData[1]?.id,
    fallbackTitle: "Polarized sunglasses",
    fallbackPrice: 79.99,
  },
  {
    id: "r3",
    rating: 5,
    quote:
      "Clean tailoring, fast delivery, and zero hassle with sizing. Easily one of my favorite online stores this year.",
    author: "Elena R.",
    portrait: LeftImage,
    productId: productsData[2]?.id,
    fallbackTitle: "Linen utility jacket",
    fallbackPrice: 54.99,
  },
  {
    id: "r4",
    rating: 5,
    quote:
      "Everything arrived neatly packed and looks just like the editorial photos. Will definitely reorder.",
    author: "Arjun K.",
    portrait: RightImage,
    productId: productsData[3]?.id,
    fallbackTitle: "Minimalist leather tote",
    fallbackPrice: 64.99,
  },
];

const getProductImage = (product) => {
  if (!product) return "";
  const first = product.images?.[0] ?? product.image;
  if (!first) return "";
  return typeof first === "string" ? first : (first.url ?? first.src ?? "");
};

function CustomerSay({ products = productsData, onProductClick }) {
  const [page, setPage] = useState(0);

  const productById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const totalPages = Math.ceil(REVIEWS.length / PER_PAGE);
  const visibleReviews = REVIEWS.slice(
    page * PER_PAGE,
    page * PER_PAGE + PER_PAGE,
  );

  return (
    <section className="customer-say-section" aria-label="Customer reviews">
      <div className="customer-say-inner">
        <header className="customer-say-header">
          <h2>Customer Say!</h2>
          <p>
            Our customers adore our products, and we constantly aim to delight
            them.
          </p>
        </header>

        <div className="customer-say-grid">
          {visibleReviews.map((review) => {
            const linked = productById.get(review.productId);
            const title = linked?.title ?? linked?.name ?? review.fallbackTitle;
            const price = linked?.price ?? review.fallbackPrice;
            const thumb = getProductImage(linked);

            return (
              <article key={review.id} className="review-split-card">
                <div className="review-portrait">
                  <img src={review.portrait} alt={review.author} />
                </div>

                <div className="review-body">
                  <div
                    className="review-stars"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        size={14}
                        fill={index < review.rating ? "#f59e0b" : "none"}
                        stroke="#f59e0b"
                      />
                    ))}
                  </div>

                  <p className="review-quote">&ldquo;{review.quote}&rdquo;</p>

                  <div className="review-author">
                    <span>{review.author}</span>
                    <span
                      className="review-verified"
                      aria-label="Verified buyer"
                    >
                      <Check size={10} strokeWidth={3} />
                    </span>
                  </div>

                  <div className="review-divider" />

                  <button
                    type="button"
                    className="review-product"
                    onClick={() => linked && onProductClick?.(linked)}
                  >
                    <div className="review-product-avatar">
                      {thumb && <img src={thumb} alt={title} />}
                    </div>
                    <div className="review-product-meta">
                      <span className="review-product-name">{title}</span>
                      <span className="review-product-price">
                        ₹{Number(price).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {totalPages > 1 && (
          <div className="review-dots" role="tablist" aria-label="Review pages">
            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={page === index}
                className={`review-dot ${page === index ? "active" : ""}`}
                onClick={() => setPage(index)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default CustomerSay;
