// src/context/CartContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = sessionStorage.getItem('sli_cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  const [orderType, setOrderType] = useState('Delivery'); // Delivery, Takeaway, Dine-in
  const [tableNumber, setTableNumber] = useState(null); // Used if dine-in QR code order

  useEffect(() => {
    sessionStorage.setItem('sli_cart', JSON.stringify(cartItems));
    
    // Sync table session to localStorage
    if (orderType === 'Dine-in' && tableNumber) {
      const activeTablesJson = localStorage.getItem('sli_active_tables');
      let activeTables = activeTablesJson ? JSON.parse(activeTablesJson) : {};
      
      activeTables[tableNumber] = {
        tableId: tableNumber,
        cartItems: cartItems,
        lastActive: Date.now()
      };
      
      localStorage.setItem('sli_active_tables', JSON.stringify(activeTables));
      window.dispatchEvent(new StorageEvent('storage', { key: 'sli_active_tables' }));
    }
  }, [cartItems, orderType, tableNumber]);

  const addToCart = (item) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id);
      if (existingItem) {
        return prevItems.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevItems, { ...item, quantity: 1 }];
    });
  };

  const increaseQuantity = (itemId) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (itemId) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) => {
          if (item.id === itemId) {
            return { ...item, quantity: item.quantity - 1 };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Calculations
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const deliveryCharge = orderType === 'Delivery' && subtotal > 0 ? 40 : 0;
  const total = subtotal + deliveryCharge;
  const totalQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        orderType,
        tableNumber,
        setOrderType,
        setTableNumber,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        deliveryCharge,
        total,
        totalQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
