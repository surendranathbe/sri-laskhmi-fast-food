// src/components/CartItem.jsx
import React from 'react';
import { useCart } from '../context/CartContext';
import { Plus, Minus, Trash2 } from 'lucide-react';

const CartItem = ({ item }) => {
  const { increaseQuantity, decreaseQuantity, removeFromCart } = useCart();

  return (
    <div style={styles.itemRow}>
      <img src={item.image} alt={item.name} style={styles.image} />
      
      <div style={styles.details}>
        <h4 style={styles.name}>{item.name}</h4>
        <span style={styles.price}>₹{item.price} each</span>
      </div>

      <div style={styles.quantityControls}>
        <button 
          onClick={() => decreaseQuantity(item.id)} 
          style={styles.controlBtn} 
          aria-label="Decrease quantity"
        >
          <Minus size={14} />
        </button>
        <span style={styles.qty}>{item.quantity}</span>
        <button 
          onClick={() => increaseQuantity(item.id)} 
          style={styles.controlBtn} 
          aria-label="Increase quantity"
        >
          <Plus size={14} />
        </button>
      </div>

      <div style={styles.totalCol}>
        <span style={styles.totalPrice}>₹{item.price * item.quantity}</span>
      </div>

      <button 
        onClick={() => removeFromCart(item.id)} 
        style={styles.deleteBtn}
        aria-label="Remove item"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};

const styles = {
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px 0',
    borderBottom: '1px solid #e8dfd5',
  },
  image: {
    width: '60px',
    height: '60px',
    borderRadius: '8px',
    objectFit: 'cover',
    backgroundColor: '#e8dfd5',
  },
  details: {
    flexGrow: 1,
  },
  name: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#2e1e1c',
    marginBottom: '4px',
  },
  price: {
    fontSize: '13px',
    color: '#6e5e5c',
  },
  quantityControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#FAF6F0',
    padding: '6px 10px',
    borderRadius: '8px',
    border: '1px solid #e8dfd5',
  },
  controlBtn: {
    background: 'none',
    border: 'none',
    color: '#9e2a2b',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2px',
  },
  qty: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#2e1e1c',
    minWidth: '16px',
    textAlign: 'center',
  },
  totalCol: {
    minWidth: '70px',
    textAlign: 'right',
  },
  totalPrice: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#9e2a2b',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    color: '#a89c9a',
    cursor: 'pointer',
    padding: '6px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'color 0.2s',
  }
};

// Add delete button hover styling
const deleteStyleSheet = document.createElement("style");
deleteStyleSheet.innerText = `
  button[style*="deleteBtn"]:hover {
    color: #9e2a2b !important;
    background-color: #fbebeb;
  }
`;
document.head.appendChild(deleteStyleSheet);

export default CartItem;
