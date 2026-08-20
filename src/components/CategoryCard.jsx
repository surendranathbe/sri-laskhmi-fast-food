// src/components/CategoryCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Pizza, Utensils, Egg } from 'lucide-react';

const categoryIcons = {
  'Breakfast': Egg,
  'Lunch': Utensils,
  'Fast Food': Pizza,
  'Beverages': Coffee
};

const CategoryCard = ({ category }) => {
  const Icon = categoryIcons[category] || Utensils;

  return (
    <Link to={`/menu?category=${category}`} className="card" style={styles.card}>
      <div style={styles.iconContainer}>
        <Icon size={32} style={styles.icon} />
      </div>
      <h3 style={styles.title}>{category}</h3>
      <span style={styles.cta}>Explore Menu &rarr;</span>
    </Link>
  );
};

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '30px 20px',
    textAlign: 'center',
    cursor: 'pointer',
    backgroundColor: '#ffffff',
    textDecoration: 'none',
  },
  iconContainer: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: '#fbebeb',
    color: '#9e2a2b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '16px',
    transition: 'all 0.3s ease',
  },
  icon: {
    transition: 'transform 0.3s ease',
  },
  title: {
    fontSize: '18px',
    fontWeight: '700',
    marginBottom: '8px',
    color: '#2e1e1c',
  },
  cta: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#d4af37',
  }
};

// Add hover effect for icon scale
const catStyleSheet = document.createElement("style");
catStyleSheet.innerText = `
  .card:hover div[style*="iconContainer"] {
    background-color: #9e2a2b !important;
    color: #ffffff !important;
  }
  .card:hover div[style*="iconContainer"] svg {
    transform: scale(1.1);
  }
`;
document.head.appendChild(catStyleSheet);

export default CategoryCard;
