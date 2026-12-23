import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartApi } from '../api/cart.js';
import { useAuth } from './AuthContext.jsx';

const EMPTY_CART = { items: [], total_items: 0, subtotal: 0 };
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }
    setLoading(true);
    try {
      const data = await cartApi.get();
      setCart(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      refreshCart().catch(() => {});
    } else {
      setCart(EMPTY_CART);
    }
  }, [user, refreshCart]);

  const addItem = useCallback(async (variant_id, quantity = 1) => {
    const data = await cartApi.addItem({ variant_id, quantity });
    setCart(data);
    return data;
  }, []);

  const updateQuantity = useCallback(async (variantId, quantity) => {
    const data = await cartApi.updateItem(variantId, { quantity });
    setCart(data);
    return data;
  }, []);

  const removeItem = useCallback(async (variantId) => {
    const data = await cartApi.removeItem(variantId);
    setCart(data);
    return data;
  }, []);

  const clearCart = useCallback(async () => {
    const data = await cartApi.clear();
    setCart(data);
    return data;
  }, []);

  return (
    <CartContext.Provider value={{ cart, loading, refreshCart, addItem, updateQuantity, removeItem, clearCart, setCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart phải nằm trong <CartProvider>');
  return ctx;
}
