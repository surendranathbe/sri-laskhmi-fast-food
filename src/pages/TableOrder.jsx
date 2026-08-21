// src/pages/TableOrder.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { menuService } from '../services/menuService';
import FoodCard from '../components/FoodCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import QrScannerModal from '../components/QrScannerModal';
import { QrCode, ShoppingBag, Search, Leaf, Flame, ArrowRight } from 'lucide-react';

const TableOrder = () => {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const { setTableNumber, setOrderType, totalQuantity, total } = useCart();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [vegOnly, setVegOnly] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const categories = ['All', 'Breakfast', 'Lunch', 'Fast Food', 'Beverages'];

  // Initialize table number and orderType in Context
  useEffect(() => {
    if (tableId) {
      setTableNumber(tableId);
      setOrderType('Dine-in');
    }
  }, [tableId, setTableNumber, setOrderType]);

  // Fetch Menu
  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      const data = await menuService.getAll();
      setMenuItems(data || []);
      setLoading(false);
    };
    fetchMenu();
  }, []);

  // Filter items
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVeg = !vegOnly || item.veg === true;

    return matchesCategory && matchesSearch && matchesVeg;
  });

  // If tableId is not present, render table selector picker
  if (!tableId) {
    return (
      <div style={styles.pageContainer} className="container section-padding">
        <div style={{ ...styles.welcomeBanner, textAlign: 'center', padding: '40px' }}>
          <QrCode size={48} style={{ color: '#d4af37', marginBottom: '16px' }} />
          <h1 style={styles.bannerTitle}>Dine-in Table Ordering</h1>
          <p style={{ ...styles.bannerDesc, maxWidth: '600px', margin: '0 auto 24px auto' }}>
            To place an order directly from your table, please scan the QR code located on your table, or select your table number below to try the digital dining demo.
          </p>

          <button
            onClick={() => setIsScannerOpen(true)}
            className="btn btn-secondary"
            style={{
              marginBottom: '32px',
              padding: '12px 28px',
              borderRadius: '50px',
              fontSize: '16px',
              boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)',
              cursor: 'pointer',
              border: 'none',
            }}
          >
            <QrCode size={18} /> Open Camera QR Scanner
          </button>

          <div style={{ borderTop: '1px dashed rgba(255,255,255,0.2)', margin: '24px 0', padding: '24px 0 0 0' }}>
            <p style={{ ...styles.bannerDesc, fontSize: '13px', marginBottom: '16px' }}>OR CHOOSE A DEMO TABLE NUMBER:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
              {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'].map((num) => (
                <button
                  key={num}
                  onClick={() => navigate(`/table/${num}`)}
                  className="btn"
                  style={{
                    backgroundColor: '#9e2a2b',
                    color: '#ffffff',
                    fontWeight: '600',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Table {num}
                </button>
              ))}
            </div>
          </div>
        </div>
        <QrScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
      </div>
    );
  }

  return (
    <div style={styles.pageContainer} className="container section-padding">
      
      {/* Table Welcome Banner */}
      <div style={styles.welcomeBanner}>
        <div style={styles.bannerFlex}>
          <div style={styles.qrIconBox}>
            <QrCode size={32} />
          </div>
          <div>
            <div style={styles.bannerSubtitle}>Dine-in Digital Ordering</div>
            <h1 style={styles.bannerTitle}>Welcome to Table {tableId}</h1>
            <p style={styles.bannerDesc}>
              Browse our menu, add food items to your cart, and place your order directly. No login required.
            </p>
          </div>
        </div>
      </div>

      {/* Menu Filters */}
      <div style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search items for Table..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        
        <div>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={() => setVegOnly(!vegOnly)}
              style={styles.checkbox}
            />
            <span className="badge badge-veg" style={{ fontSize: '12px' }}><Leaf size={12} /> Veg Only</span>
          </label>
        </div>
      </div>

      {/* Category Tabs */}
      <div style={styles.tabsContainer}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              ...styles.tabButton,
              backgroundColor: selectedCategory === cat ? '#9e2a2b' : '#ffffff',
              color: selectedCategory === cat ? '#ffffff' : '#2e1e1c',
              borderColor: selectedCategory === cat ? '#9e2a2b' : '#e8dfd5',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Food Grid */}
      {loading ? (
        <Loading />
      ) : filteredItems.length > 0 ? (
        <div className="grid-3" style={{ marginBottom: '80px' }}>
          {filteredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No items found"
          message="No menu items matched your category filter or search term."
          icon={Search}
        />
      )}

      {/* Floating Bottom Cart Bar */}
      {totalQuantity > 0 && (
        <div style={styles.floatingCart}>
          <div className="container" style={styles.floatFlex}>
            <div style={styles.cartInfo}>
              <div style={styles.itemCountText}>{totalQuantity} item(s) selected for Table {tableId}</div>
              <div style={styles.priceText}>Subtotal: <strong>₹{total}</strong></div>
            </div>
            <Link to="/cart" style={styles.viewCartBtn} className="btn btn-secondary">
              View Table Cart <ShoppingBag size={16} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  pageContainer: {
    minHeight: '85vh',
    position: 'relative',
  },
  welcomeBanner: {
    backgroundColor: '#9e2a2b',
    color: '#ffffff',
    padding: '32px',
    borderRadius: '16px',
    border: '3px solid #d4af37',
    boxShadow: '0 8px 24px rgba(158, 42, 43, 0.15)',
    marginBottom: '40px',
  },
  bannerFlex: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  qrIconBox: {
    width: '64px',
    height: '64px',
    borderRadius: '12px',
    backgroundColor: 'rgba(255,255,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#d4af37',
    border: '1px solid rgba(255,255,255,0.15)',
  },
  bannerSubtitle: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#d4af37',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  bannerTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '32px',
    color: '#ffffff',
    fontWeight: '800',
    margin: '4px 0',
  },
  bannerDesc: {
    fontSize: '14px',
    color: '#f1e6e4',
  },
  filterBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '20px',
    marginBottom: '24px',
    backgroundColor: '#ffffff',
    padding: '16px 20px',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
  },
  searchWrapper: {
    position: 'relative',
    flexGrow: 1,
    maxWidth: '400px',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: '#a89c9a',
  },
  searchInput: {
    width: '100%',
    padding: '10px 10px 10px 38px',
    borderRadius: '6px',
    border: '1px solid #e8dfd5',
    fontSize: '14px',
    outline: 'none',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  checkbox: {
    cursor: 'pointer',
    width: '15px',
    height: '15px',
    accentColor: '#9e2a2b',
  },
  tabsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    justifyContent: 'center',
    marginBottom: '32px',
  },
  tabButton: {
    padding: '8px 20px',
    borderRadius: '100px',
    border: '1px solid',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  floatingCart: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    width: '100%',
    backgroundColor: '#FAF6F0',
    borderTop: '3px solid #d4af37',
    padding: '16px 0',
    boxShadow: '0 -8px 24px rgba(62,39,35,0.1)',
    zIndex: 900,
  },
  floatFlex: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartInfo: {
    color: '#2e1e1c',
  },
  itemCountText: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#6e5e5c',
  },
  priceText: {
    fontSize: '18px',
    color: '#9e2a2b',
  },
  viewCartBtn: {
    padding: '10px 20px',
    fontSize: '14px',
  }
};

// Add responsive script updates
const tableStyles = document.createElement("style");
tableStyles.innerText = `
  @media (max-width: 768px) {
    div[style*="bannerFlex"] {
      flex-direction: column !important;
      align-items: flex-start !important;
      gap: 16px !important;
    }
    div[style*="filterBar"] {
      flex-direction: column !important;
      align-items: stretch !important;
    }
    div[style*="searchWrapper"] {
      max-width: 100% !important;
    }
  }
`;
document.head.appendChild(tableStyles);

export default TableOrder;
