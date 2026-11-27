import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getApiError } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const PENDING_CART_KEY = 'papercraft_pending_cart_item';

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const applyCartState = (data) => {
    setItems(data.items || []);
    setSubtotal(Number(data.subtotal || 0));
    setTotalCount(Number(data.totalCount || 0));
  };

  const fetchCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      setSubtotal(0);
      setTotalCount(0);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/cart');
      applyCartState(data);
    } catch (err) {
      console.error('Failed to load cart', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const syncOnAuth = async () => {
      if (!user) {
        setItems([]);
        setSubtotal(0);
        setTotalCount(0);
        return;
      }

      // If guest clicked "Add to Cart" right before signing in, commit it to server cart now
      const pendingRaw = sessionStorage.getItem(PENDING_CART_KEY);
      if (pendingRaw) {
        sessionStorage.removeItem(PENDING_CART_KEY);
        try {
          const pending = JSON.parse(pendingRaw);
          const { data } = await api.post('/cart', pending);
          applyCartState(data);
          showToast('Item added to your saved cart!');
          return;
        } catch {
          // Fall back to regular fetch
        }
      }

      await fetchCart();
    };
    syncOnAuth();
  }, [user, fetchCart, showToast]);

  const queuePendingItem = (payload) => {
    sessionStorage.setItem(PENDING_CART_KEY, JSON.stringify(payload));
  };

  const addItem = async ({ product_id, quantity = 1, custom_message = '' }) => {
    if (!user) {
      queuePendingItem({ product_id, quantity, custom_message });
      return { requiresAuth: true };
    }
    try {
      const { data } = await api.post('/cart', {
        product_id,
        quantity,
        custom_message: custom_message || null
      });
      applyCartState(data);
      return { ok: true };
    } catch (err) {
      showToast(getApiError(err, 'Could not add item to cart'), 'error');
      return { ok: false };
    }
  };

  const updateItemQuantity = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      applyCartState(data);
    } catch (err) {
      showToast(getApiError(err, 'Could not update quantity'), 'error');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`);
      applyCartState(data);
      showToast('Removed from cart');
    } catch (err) {
      showToast(getApiError(err, 'Could not remove item'), 'error');
    }
  };

  const clearAll = async () => {
    try {
      const { data } = await api.delete('/cart');
      applyCartState(data);
    } catch (err) {
      showToast(getApiError(err, 'Could not clear cart'), 'error');
    }
  };

  return (
    <CartContext.Provider
      value={{
        items,
        subtotal,
        totalCount,
        loading,
        fetchCart,
        addItem,
        updateItemQuantity,
        removeItem,
        clearAll
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
