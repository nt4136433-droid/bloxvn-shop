'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthUser, CartItem, Order, OrderStatus, Product } from '@/types/shop';
import { INITIAL_PRODUCTS } from '@/data/products';

const CART_STORAGE_KEY = 'bloxvn_cart_v2';

interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface ShopContextValue {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  ordersState: 'guest' | 'loading' | 'error' | 'ready';
  user: AuthUser | null;
  isHydrated: boolean;
  isLoadingData: boolean;
  cartCount: number;
  cartSubtotal: number;
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: number) => void;
  refreshProducts: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  logoutUser: () => Promise<void>;
  addToCart: (product: Product, quantity?: number, note?: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  createOrder: (order: Order) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
}

const ShopContext = createContext<ShopContextValue | undefined>(undefined);

function safeReadCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersState, setOrdersState] = useState<'guest' | 'loading' | 'error' | 'ready'>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3200);
    },
    [dismissToast]
  );

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as Product[];
      if (Array.isArray(data)) setProducts(data);
    } catch {
      // keep existing fallback data
    }
  }, []);

  const refreshOrders = useCallback(async () => {
    setOrdersState('loading');
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.status === 401) {
        setOrders([]);
        setOrdersState('guest');
        return;
      }
      if (!res.ok) {
        setOrders([]);
        setOrdersState('error');
        return;
      }
      const data = (await res.json()) as Order[];
      if (Array.isArray(data)) {
        setOrders(data);
        setOrdersState('ready');
      } else {
        setOrders([]);
        setOrdersState('error');
      }
    } catch {
      setOrders([]);
      setOrdersState('error');
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { user?: AuthUser | null };
      setUser(data.user ?? null);
    } catch {
      // ignore
    }
  }, []);

  const logoutUser = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
      setOrders([]);
      setOrdersState('guest');
      showToast('Đã đăng xuất tài khoản', 'info');
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setCart(safeReadCart());
      setIsHydrated(true);
      Promise.all([refreshProducts(), refreshOrders(), refreshUser()]).finally(() => {
        if (active) setIsLoadingData(false);
      });
    });

    return () => {
      active = false;
    };
  }, [refreshProducts, refreshOrders, refreshUser]);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart, isHydrated]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, note?: string) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? {
                  ...item,
                  quantity: Math.min(item.quantity + quantity, Math.max(1, product.stock)),
                  note: note ?? item.note,
                }
              : item
          );
        }
        return [...prev, { product, quantity, note }];
      });
      showToast(`Đã thêm "${product.name}" vào giỏ hàng`);
    },
    [showToast]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const createOrder = useCallback(
    async (order: Order): Promise<Order | null> => {
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(order),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          showToast(err.error || 'Không thể tạo đơn hàng', 'error');
          return null;
        }
        const saved = (await res.json()) as Order;
        setOrders((prev) => [saved, ...prev]);
        await Promise.all([refreshProducts(), refreshUser()]);
        showToast(`Tạo đơn hàng ${saved.id} thành công!`);
        return saved;
      } catch {
        showToast('Lỗi kết nối máy chủ khi đặt đơn', 'error');
        return null;
      }
    },
    [refreshProducts, refreshUser, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });
        if (!res.ok) {
          showToast('Không thể cập nhật trạng thái đơn', 'error');
          return;
        }
        const updated = (await res.json()) as Order;
        setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
        showToast(`Đã cập nhật trạng thái đơn ${orderId}`, 'info');
      } catch {
        showToast('Lỗi kết nối khi cập nhật đơn', 'error');
      }
    },
    [showToast]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      try {
        const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast('Không thể xóa đơn hàng', 'error');
          return;
        }
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        showToast(`Đã xóa đơn hàng ${orderId}`, 'info');
      } catch {
        showToast('Lỗi kết nối khi xóa đơn', 'error');
      }
    },
    [showToast]
  );

  const addProduct = useCallback(
    async (product: Product) => {
      try {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(product),
        });
        if (!res.ok) {
          showToast('Không thể thêm sản phẩm', 'error');
          return;
        }
        const saved = (await res.json()) as Product;
        setProducts((prev) => [saved, ...prev]);
        showToast(`Đã thêm sản phẩm "${saved.name}" vào DB`);
      } catch {
        showToast('Lỗi kết nối khi thêm sản phẩm', 'error');
      }
    },
    [showToast]
  );

  const updateProduct = useCallback(
    async (product: Product) => {
      try {
        const res = await fetch(`/api/products/${product.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(product),
        });
        if (!res.ok) {
          showToast('Không thể cập nhật sản phẩm', 'error');
          return;
        }
        const updated = (await res.json()) as Product;
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showToast(`Đã cập nhật "${updated.name}"`);
      } catch {
        showToast('Lỗi kết nối khi cập nhật sản phẩm', 'error');
      }
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      try {
        const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
        if (!res.ok) {
          showToast('Không thể xóa sản phẩm', 'error');
          return;
        }
        setProducts((prev) => prev.filter((p) => p.id !== productId));
        setCart((prev) => prev.filter((i) => i.product.id !== productId));
        showToast('Đã xóa sản phẩm khỏi DB', 'info');
      } catch {
        showToast('Lỗi kết nối khi xóa sản phẩm', 'error');
      }
    },
    [showToast]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <ShopContext.Provider
      value={{
        products,
        cart,
        orders,
        ordersState,
        user,
        isHydrated,
        isLoadingData,
        cartCount,
        cartSubtotal,
        toasts,
        showToast,
        dismissToast,
        refreshProducts,
        refreshOrders,
        refreshUser,
        setUser,
        logoutUser,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        createOrder,
        updateOrderStatus,
        deleteOrder,
        addProduct,
        updateProduct,
        deleteProduct,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return ctx;
}
