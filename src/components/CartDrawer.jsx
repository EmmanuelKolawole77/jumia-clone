function CartDrawer({
  isOpen,
  items,
  onClose,
  onIncreaseQty,
  onDecreaseQty,
  onClearCart,
}) {
  if (!isOpen) return null;

  const originalSubtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  const discountedTotal = items.reduce((sum, item) => {
    const discountRate = item.product.discountPercentage ?? 0;
    const unitSalePrice = item.product.price * (1 - discountRate / 100);
    return sum + unitSalePrice * item.qty;
  }, 0);

  const totalSavings = Math.max(0, originalSubtotal - discountedTotal);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="cart-drawer"
        aria-label="Shopping cart"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2>Your Cart</h2>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close cart drawer"
          >
            X
          </button>
        </div>

        {items.length === 0 ? (
          <p className="empty-cart">Your cart is empty. Add a deal to start.</p>
        ) : (
          <>
            <ul className="drawer-items">
              {items.map(({ product, qty }) => {
                const discountRate = product.discountPercentage ?? 0;
                const unitSalePrice =
                  product.price * (1 - discountRate / 100);
                const lineTotal = unitSalePrice * qty;

                return (
                  <li key={product.id} className="drawer-item">
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="drawer-thumb"
                    />

                    <div className="drawer-item-info">
                      <p className="drawer-title">{product.title}</p>
                      <p className="drawer-meta">
                        ${unitSalePrice.toFixed(2)} each
                        {discountRate > 0 && (
                          <span className="drawer-save">
                            {' '}
                            (-{Math.round(discountRate)}%)
                          </span>
                        )}
                      </p>

                      <div className="drawer-controls">
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => onDecreaseQty(product.id)}
                            aria-label={`Decrease quantity of ${product.title}`}
                          >
                            -
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onIncreaseQty(product.id, product.stock)
                            }
                            disabled={qty >= product.stock}
                            aria-label={`Increase quantity of ${product.title}`}
                          >
                            +
                          </button>
                        </div>
                        <strong className="line-total">
                          ${lineTotal.toFixed(2)}
                        </strong>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="drawer-summary">
              <div className="summary-row">
                <span>Original Subtotal</span>
                <span>${originalSubtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row savings">
                <span>Discount Savings</span>
                <span>-${totalSavings.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total to Pay</span>
                <strong>${discountedTotal.toFixed(2)}</strong>
              </div>

              <button
                type="button"
                className="checkout-btn"
                onClick={() => {
                  alert(
                    `Order queued for $${discountedTotal.toFixed(2)} (saved $${totalSavings.toFixed(2)}).`
                  );
                  onClearCart();
                  onClose();
                }}
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;