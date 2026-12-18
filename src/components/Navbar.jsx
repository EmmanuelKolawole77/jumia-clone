function Navbar({
  brandName = 'Blex Storefront',
  productCount = 0,
  totalCartItems = 0,
  searchQuery = '',
  onSearchChange,
  onOpenCart,
}) {
  return (
    <header className="store-header">
      <div className="brand-group">
        <h1>{brandName}</h1>
        <span className="product-count">{productCount} deals</span>
      </div>

      <label className="search-box">
        <span className="sr-only">Search products</span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder="Search phones, skincare, home deals..."
        />
      </label>

      <button
        type="button"
        className="cart-trigger"
        onClick={onOpenCart}
        aria-label={`Open cart with ${totalCartItems} items`}
      >
        <span>Cart</span>
        <span className="cart-badge">{totalCartItems}</span>
      </button>
    </header>
  );
}

export default Navbar;