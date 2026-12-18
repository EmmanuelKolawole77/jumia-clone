import { useState, useEffect, useMemo } from 'react';
import ProductCard from './components/ProductCard';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import './App.css';

const CART_STORAGE_KEY = 'blex_storefront_cart_v1';

const getDiscountedUnitPrice = (product) => {
  const discountRate = product.discountPercentage ?? 0;
  return product.price * (1 - discountRate / 100);
};

const App = () => {
  // 1. All state grouped at the top
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [isCartOpen, setIsCartOpen] = useState(false);

  // 2. Fetch live products once on mount
  useEffect(() => {
    let ignore = false;

    const fetchApi = async () => {
      try {
        setLoading(true);
        const res = await fetch('https://dummyjson.com/products');

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();

        if (!ignore) {
          setProducts(data.products ?? []);
          setError(null);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchApi();

    return () => {
      ignore = true;
    };
  }, []);

  // Sync cart updates to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [cart]);

  // 3. Derived values (calculated from state, never stored separately)
  const productById = useMemo(() => {
    const map = new Map();
    for (const product of products) {
      map.set(product.id, product);
    }
    return map;
  }, [products]);

  const cartQtyById = useMemo(() => {
    const map = new Map();
    for (const entry of cart) {
      map.set(entry.id, entry.qty);
    }
    return map;
  }, [cart]);

  const totalCartItems = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.qty, 0),
    [cart]
  );

  const cartItems = useMemo(
    () =>
      cart
        .map((entry) => {
          const product = productById.get(entry.id);
          return product ? { product, qty: entry.qty } : null;
        })
        .filter(Boolean),
    [cart, productById]
  );

  const categories = useMemo(() => {
    const unique = new Set(
      products.map((product) => product.category).filter(Boolean)
    );
    return ['all', ...Array.from(unique)];
  }, [products]);

  const visibleProducts = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!normalized) return true;

      const title = product.title?.toLowerCase() ?? '';
      const category = product.category?.toLowerCase() ?? '';
      return title.includes(normalized) || category.includes(normalized);
    });

    const sorted = [...matched];

    if (sortBy === 'discount-desc') {
      sorted.sort(
        (a, b) => (b.discountPercentage ?? 0) - (a.discountPercentage ?? 0)
      );
    } else if (sortBy === 'price-asc') {
      sorted.sort(
        (a, b) => getDiscountedUnitPrice(a) - getDiscountedUnitPrice(b)
      );
    } else if (sortBy === 'price-desc') {
      sorted.sort(
        (a, b) => getDiscountedUnitPrice(b) - getDiscountedUnitPrice(a)
      );
    }

    return sorted;
  }, [products, searchQuery, selectedCategory, sortBy]);

  // 4. Cart update handlers
  const handleAddToCart = (product) => {
    if (product.stock <= 0) return;

    setCart((prevCart) => {
      const existing = prevCart.find((entry) => entry.id === product.id);
      if (existing) {
        return prevCart.map((entry) =>
          entry.id === product.id
            ? { ...entry, qty: Math.min(entry.qty + 1, product.stock) }
            : entry
        );
      }
      return [...prevCart, { id: product.id, qty: 1 }];
    });
  };

  const handleIncreaseQty = (productId, maxStock) => {
    setCart((prevCart) =>
      prevCart.map((entry) =>
        entry.id === productId
          ? { ...entry, qty: Math.min(entry.qty + 1, maxStock) }
          : entry
      )
    );
  };

  const handleDecreaseQty = (productId) => {
    setCart((prevCart) =>
      prevCart
        .map((entry) =>
          entry.id === productId ? { ...entry, qty: entry.qty - 1 } : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  };

  const handleClearCart = () => setCart([]);

  // 5. Render
  return (
    <div className="app-container">
      <Navbar
        brandName="Blex Storefront"
        productCount={visibleProducts.length}
        totalCartItems={totalCartItems}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {loading && <p className="status-msg">Loading deals...</p>}
      {error && <p className="status-msg">Could not load products: {error}</p>}

      {!loading && !error && (
        <div className="toolbar">
          <div
            className="category-pills"
            role="tablist"
            aria-label="Product categories"
          >
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={selectedCategory === category ? 'pill active' : 'pill'}
                onClick={() => setSelectedCategory(category)}
              >
                {category === 'all'
                  ? 'All Deals'
                  : category.replaceAll('-', ' ')}
              </button>
            ))}
          </div>

          <label className="sort-control">
            <span>Sort:</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="featured">Featured</option>
              <option value="discount-desc">Biggest % Discount</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      )}

      {!loading && !error && visibleProducts.length === 0 && (
        <p className="status-msg">
          No deals match{searchQuery ? ` "${searchQuery}"` : ''} in this
          category.
        </p>
      )}

      {!loading && !error && visibleProducts.length > 0 && (
        <section className="product-grid">
          {visibleProducts.map((product) => {
            const qtyInCart = cartQtyById.get(product.id) ?? 0;

            return (
              <ProductCard
                key={product.id}
                product={product}
                qtyInCart={qtyInCart}
                onAddToCart={handleAddToCart}
                onIncreaseQty={() =>
                  handleIncreaseQty(product.id, product.stock)
                }
                onDecreaseQty={() => handleDecreaseQty(product.id)}
              />
            );
          })}
        </section>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onIncreaseQty={handleIncreaseQty}
        onDecreaseQty={handleDecreaseQty}
        onClearCart={handleClearCart}
      />
    </div>
  );
};

export default App;