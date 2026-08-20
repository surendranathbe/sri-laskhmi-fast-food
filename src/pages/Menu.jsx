// src/pages/Menu.jsx
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { menuService } from '../services/menuService';
import FoodCard from '../components/FoodCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { Search, Flame, Leaf, UtensilsCrossed } from 'lucide-react';

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearchQuery(q);
    } else {
      setSearchQuery('');
    }
  }, [searchParams]);
  
  // Filters state
  const selectedCategory = searchParams.get('category') || 'All';
  const [vegOnly, setVegOnly] = useState(false);
  const [nonVegOnly, setNonVegOnly] = useState(false);

  const categories = ['All', 'Breakfast', 'Lunch', 'Fast Food', 'Beverages'];

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      const data = await menuService.getAll();
      setMenuItems(data || []);
      setLoading(false);
    };

    fetchMenu();
  }, []);

  const handleCategoryChange = (category) => {
    if (category === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', category);
    }
    setSearchParams(searchParams);
  };

  // Instant filter logic
  const filteredItems = menuItems.filter((item) => {
    // 1. Category filter
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;

    // 2. Search query filter
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());

    // 3. Diet type filters
    let matchesDiet = true;
    if (vegOnly) matchesDiet = item.veg === true;
    if (nonVegOnly) matchesDiet = item.veg === false;

    return matchesCategory && matchesSearch && matchesDiet;
  });

  return (
    <div style={styles.pageContainer} className="container section-padding">
      <div className="section-header">
        <h1 className="section-title">Explore Our Menu</h1>
        <p className="section-subtitle">Freshly prepared, hot dishes from Kandukur's favorite kitchen.</p>
      </div>

      {/* Search and Filters Bar */}
      <div style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search for dosa, meals, tea, rice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.dietFilters}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={() => {
                setVegOnly(!vegOnly);
                if (nonVegOnly) setNonVegOnly(false);
              }}
              style={styles.checkbox}
            />
            <span className="badge badge-veg" style={styles.filterBadge}><Leaf size={12} /> Veg Only</span>
          </label>

          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={nonVegOnly}
              onChange={() => {
                setNonVegOnly(!nonVegOnly);
                if (vegOnly) setVegOnly(false);
              }}
              style={styles.checkbox}
            />
            <span className="badge badge-nonveg" style={styles.filterBadge}><Flame size={12} /> Non-Veg Only</span>
          </label>
        </div>
      </div>

      {/* Category Tabs */}
      <div style={styles.tabsContainer}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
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

      {/* Menu Grid */}
      {loading ? (
        <Loading />
      ) : filteredItems.length > 0 ? (
        <div className="grid-3">
          {filteredItems.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No food matches"
          message="We couldn't find any items matching your category, search, or diet preferences. Try resetting the filters."
          icon={UtensilsCrossed}
          actionText="Clear Search & Filters"
          onActionClick={() => {
            setSearchQuery('');
            setVegOnly(false);
            setNonVegOnly(false);
            searchParams.delete('category');
            setSearchParams(searchParams);
          }}
        />
      )}
    </div>
  );
};

const styles = {
  pageContainer: {
    minHeight: '80vh',
  },
  filterBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '20px',
    marginBottom: '32px',
    backgroundColor: '#ffffff',
    padding: '16px 24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(62,39,35,0.05)',
    border: '1px solid #e8dfd5',
  },
  searchWrapper: {
    position: 'relative',
    flexGrow: 1,
    maxWidth: '500px',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    color: '#a89c9a',
  },
  searchInput: {
    width: '100%',
    padding: '12px 12px 12px 42px',
    borderRadius: '8px',
    border: '1px solid #e8dfd5',
    fontSize: '14px',
    color: '#2e1e1c',
    outline: 'none',
  },
  dietFilters: {
    display: 'flex',
    gap: '16px',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  checkbox: {
    cursor: 'pointer',
    width: '16px',
    height: '16px',
    accentColor: '#9e2a2b',
  },
  filterBadge: {
    fontSize: '12px',
    padding: '6px 12px',
    cursor: 'pointer',
  },
  tabsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    justifyContent: 'center',
    marginBottom: '40px',
  },
  tabButton: {
    padding: '10px 24px',
    borderRadius: '100px',
    border: '1px solid',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 4px rgba(62,39,35,0.02)',
  }
};

// Add responsive stylesheet adjustments for filters
const menuStyles = document.createElement("style");
menuStyles.innerText = `
  @media (max-width: 768px) {
    div[style*="filterBar"] {
      flex-direction: column !important;
      align-items: stretch !important;
      padding: 16px !important;
    }
    div[style*="searchWrapper"] {
      max-width: 100% !important;
    }
    div[style*="dietFilters"] {
      justify-content: space-around !important;
    }
  }
`;
document.head.appendChild(menuStyles);

export default Menu;
