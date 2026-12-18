const ProductCard = ({
  product,
  qtyInCart = 0,
  onAddToCart,
  onIncreaseQty,
  onDecreaseQty,
}) => {
  const originalPrice = product.price;
  const discountRate = product.discountPercentage ?? 0;
  const discountedPrice = originalPrice * (1 - discountRate / 100);
  const roundedBadge = Math.round(discountRate);

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {roundedBadge > 0 && (
          <span className="discount-badge">-{roundedBadge}%</span>
        )}
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
        />
      </div>

      <div className="product-body">
        <p className="product-category">{product.category}</p>
        <h2 className="product-title" title={product.title}>
          {product.title}
        </h2>

        <div className="price-row">
          <strong className="sale-price">${discountedPrice.toFixed(2)}</strong>
          {roundedBadge > 0 && (
            <span className="original-price">${originalPrice.toFixed(2)}</span>
          )}
        </div>

        <p className="stock-note">
          {product.stock > 0 ? `${product.stock} left in stock` : 'Out of stock'}
        </p>

        {qtyInCart === 0 ? (
          <button
            type="button"
            className="add-btn"
            disabled={product.stock === 0}
            onClick={() => onAddToCart?.(product)}
          >
            {product.stock > 0 ? 'Add to Cart' : 'Sold Out'}
          </button>
        ) : (
          <div className="qty-stepper" aria-label={`Quantity for ${product.title}`}>
            <button
              type="button"
              onClick={onDecreaseQty}
              aria-label="Decrease quantity"
            >
              -
            </button>
            <span>{qtyInCart}</span>
            <button
              type="button"
              onClick={onIncreaseQty}
              disabled={qtyInCart >= product.stock}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default ProductCard;