// src/components/FoodCard.jsx
import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Leaf, Flame, Plus, Check } from 'lucide-react';

const FoodCard = ({ item }) => {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    addToCart(item);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  return (
    <div className="card" style={styles.card}>
      {/* Food Image and Badges */}
      <div style={styles.imageContainer}>
        <img src={item.image} alt={item.name} style={styles.image} />
        <div style={styles.badgeOverlay}>
          {item.veg ? (
            <span className="badge badge-veg" style={styles.badge}>
              <Leaf size={12} fill="currentColor" /> Veg
            </span>
          ) : (
            <span className="badge badge-nonveg" style={styles.badge}>
              <Leaf size={12} fill="currentColor" /> Non-Veg
            </span>
          )}
          {item.spicy && (
            <span className="badge badge-danger" style={styles.badgeSpicy} title="Spicy">
              <Flame size={12} fill="currentColor" /> Spicy
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div style={styles.content}>
        <div style={styles.metaRow}>
          <span style={styles.category}>{item.category}</span>
          <span style={styles.price}>₹{item.price}</span>
        </div>
        <h3 style={styles.name}>{item.name}</h3>
        <p style={styles.description}>{item.description}</p>

        {/* Add Actions */}
        <div style={styles.actionRow}>
          {item.availability ? (
            <button
              onClick={handleAdd}
              disabled={justAdded}
              className="btn btn-primary"
              style={justAdded ? styles.addButtonSuccess : styles.addButton}
            >
              {justAdded ? (
                <>
                  <Check size={16} /> Added
                </>
              ) : (
                <>
                  <Plus size={16} /> Add to Cart
                </>
              )}
            </button>
          ) : (
            <button className="btn" disabled style={styles.outOfStockButton}>
              Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  imageContainer: {
    position: 'relative',
    height: '200px',
    backgroundColor: '#e8dfd5',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.5s ease',
  },
  badgeOverlay: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  badge: {
    fontSize: '11px',
    padding: '4px 8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  badgeSpicy: {
    fontSize: '11px',
    padding: '4px 8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  content: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  category: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#d4af37',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  price: {
    fontSize: '18px',
    fontWeight: '800',
    color: '#9e2a2b',
    marginLeft: 'auto',
  },
  name: {
    fontSize: '18px',
    fontWeight: '700',
    marginBottom: '8px',
    color: '#2e1e1c',
  },
  description: {
    fontSize: '13px',
    color: '#6e5e5c',
    lineHeight: '1.5',
    marginBottom: '20px',
    display: '-webkit-box',
    WebkitLineClamp: '2',
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    flexGrow: 1,
  },
  actionRow: {
    marginTop: 'auto',
  },
  addButton: {
    width: '100%',
    padding: '10px 16px',
    fontSize: '14px',
  },
  addButtonSuccess: {
    width: '100%',
    padding: '10px 16px',
    fontSize: '14px',
    backgroundColor: '#2d6a4f',
    color: '#ffffff',
    borderColor: '#2d6a4f',
    cursor: 'default',
  },
  outOfStockButton: {
    width: '100%',
    padding: '10px 16px',
    fontSize: '14px',
    backgroundColor: '#e8dfd5',
    color: '#6e5e5c',
    cursor: 'not-allowed',
    border: 'none',
  }
};

export default FoodCard;
