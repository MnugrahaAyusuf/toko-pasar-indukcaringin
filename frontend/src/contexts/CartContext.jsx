import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = (product, qty = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.product_id === product.id);
      if (existing) {
        return prev.map(i =>
          i.product_id === product.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      const useWholesale = product.wholesale_price && qty >= (product.wholesale_qty || 10);
      return [...prev, {
        product_id: product.id,
        name: product.name,
        unit: product.unit,
        price: useWholesale ? product.wholesale_price : product.price,
        normal_price: product.price,
        wholesale_price: product.wholesale_price,
        wholesale_qty: product.wholesale_qty,
        qty,
        image: product.image,
      }];
    });
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      setItems(prev => prev.filter(i => i.product_id !== productId));
      return;
    }
    setItems(prev => prev.map(i => {
      if (i.product_id !== productId) return i;
      const useWholesale = i.wholesale_price && qty >= (i.wholesale_qty || 10);
      return { ...i, qty, price: useWholesale ? i.wholesale_price : i.normal_price };
    }));
  };

  const removeItem = (productId) => {
    setItems(prev => prev.filter(i => i.product_id !== productId));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = items.reduce((sum, i) => sum + (i.price * i.qty), 0);
  const hasWholesale = items.some(i => i.wholesale_price && i.qty >= (i.wholesale_qty || 10));

  return (
    <CartContext.Provider value={{
      items, addItem, updateQty, removeItem, clearCart,
      totalItems, subtotal, hasWholesale
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
