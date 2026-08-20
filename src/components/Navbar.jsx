// src/components/Navbar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { 
  Search, 
  MapPin, 
  ShoppingBag, 
  User, 
  LogOut, 
  X, 
  Menu, 
  ShieldAlert, 
  Utensils, 
  Calendar,
  Lock,
  ArrowRight
} from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showLocation, setShowLocation] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { totalQuantity } = useCart();
  const { user, logout, isAdmin } = useAuth();
  
  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);
  const locationRef = useRef(null);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  // Close dropdowns on route changes
  useEffect(() => {
    closeMenu();
    setShowSearch(false);
    setShowProfile(false);
    setShowLocation(false);
  }, [location.pathname]);

  // Handle Scroll to toggle sticky solid background
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu or search overlay is open
  useEffect(() => {
    if (isOpen || showSearch) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, showSearch]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfile(false);
      }
      if (locationRef.current && !locationRef.current.contains(event.target)) {
        setShowLocation(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/menu?search=${encodeURIComponent(searchQuery.trim())}`);
      setShowSearch(false);
      setSearchQuery('');
    }
  };

  const handleSuggestionClick = (food) => {
    navigate(`/menu?search=${encodeURIComponent(food)}`);
    setShowSearch(false);
  };

  return (
    <>
      <nav className="premium-navbar" style={isScrolled ? styles.navScrolled : styles.navContainer}>
        <div className="container" style={styles.navFlex}>
          
          {/* Logo Area */}
          <Link to="/" className="nav-logo-container" style={styles.logoContainer}>
            <div className="logo-circle-premium logo-pulsing-ring" style={styles.logoCircle}>SL</div>
            <div style={styles.logoTextWrapper}>
              {/* <div style={styles.brandTitle}>Sri Laxmi</div> */}
              <div style={styles.brandSubtitle}>Fastfoods & Meals</div>
  
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="desktop-links" style={styles.desktopLinks}>
            <NavLink to="/" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>Home</NavLink>
            <NavLink to="/menu" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>Menu</NavLink>
            <NavLink to="/menu?type=online" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>Order Online</NavLink>
            <NavLink to="/table" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}><Utensils size={14} /> Table Ordering</span>
            </NavLink>
            <NavLink to="/book-table" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>Book a Table</NavLink>
            <NavLink to="/about" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>About Us</NavLink>
          </div>

          {/* Desktop Action Buttons (Right) */}
          <div className="desktop-actions" style={styles.actionsContainer}>
            
            {/* Search Trigger */}
            <button 
              onClick={() => setShowSearch(true)} 
              style={styles.actionIconBtn} 
              aria-label="Search food items"
              className="navbar-action-hover"
            >
              <Search size={20} />
            </button>

            {/* Location Trigger */}
            <div style={{ position: 'relative' }} ref={locationRef}>
              <button 
                onClick={() => setShowLocation(!showLocation)}
                onMouseEnter={() => setShowLocation(true)}
                style={styles.actionIconBtn} 
                aria-label="Restaurant location details"
                className="navbar-action-hover"
              >
                <MapPin size={20} />
              </button>
              {showLocation && (
                <div style={styles.locationTooltip}>
                  <div style={styles.tooltipArrow}></div>
                  <strong style={{ color: '#d4af37' }}>Kandukur, AP</strong>
                  <div style={{ fontSize: '11px', color: '#a89c9a', marginTop: '2px' }}>2/72, Kovuru Rd, AP 523105</div>
                </div>
              )}
            </div>

            {/* Cart Icon */}
            <Link to="/cart" style={styles.cartIconContainer} className="cart-icon-container-premium" aria-label="Open shopping cart">
              <ShoppingBag size={20} />
              {totalQuantity > 0 && (
                <span className="cart-badge-pulse" style={styles.cartBadge}>{totalQuantity}</span>
              )}
            </Link>

            {/* User Profile dropdown */}
            <div style={{ position: 'relative' }} ref={profileRef}>
              <button 
                onClick={() => setShowProfile(!showProfile)} 
                style={styles.actionIconBtn} 
                aria-label="User Account Menu"
                className="navbar-action-hover"
              >
                <User size={20} />
              </button>
              {showProfile && (
                <div style={styles.profileDropdown}>
                  {user ? (
                    <>
                      <div style={styles.profileHeader}>
                        <div style={styles.userInitial}>{user.username.charAt(0).toUpperCase()}</div>
                        <div>
                          <div style={styles.usernameText}>Hello, {user.username}</div>
                          <div style={styles.userRoleText}>Valued Customer</div>
                        </div>
                      </div>
                      <hr style={styles.divider} />
                      <Link to="/orders" className="dropdown-link-item" style={styles.dropdownLink}>My Orders</Link>
                      <button onClick={handleLogout} className="dropdown-link-item" style={styles.dropdownLogoutBtn}>
                        <LogOut size={14} /> Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <div style={{ padding: '4px 8px', fontSize: '12px', color: '#6e5e5c', marginBottom: '8px' }}>
                        Manage and track your active orders
                      </div>
                      <Link to="/orders" className="dropdown-link-item" style={styles.dropdownLink}>
                        Track My Orders
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Premium CTA Order Now */}
            <Link to="/menu" style={styles.ctaButton} className="order-now-cta-premium">
              ORDER NOW
            </Link>

          </div>

          {/* Mobile Actions Header */}
          <div className="mobile-actions-header" style={styles.mobileActionsContainer}>
            <Link to="/cart" style={styles.cartIconContainer} className="cart-icon-container-premium" aria-label="Open shopping cart">
              <ShoppingBag size={20} />
              {totalQuantity > 0 && (
                <span className="cart-badge-pulse" style={styles.cartBadge}>{totalQuantity}</span>
              )}
            </Link>
            
            <button className="hamburger-btn" style={styles.hamburger} onClick={toggleMenu} aria-label="Toggle Navigation Drawer">
              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>

        </div>

        {/* Mobile Slide-down Drawer */}
        {isOpen && (
          <div className="mobile-nav-drawer" style={styles.mobileDrawer}>
            <NavLink to="/" style={styles.mobileLink} onClick={closeMenu}>Home</NavLink>
            <NavLink to="/menu" style={styles.mobileLink} onClick={closeMenu}>Menu</NavLink>
            <NavLink to="/menu?type=online" style={styles.mobileLink} onClick={closeMenu}>Order Online</NavLink>
            <NavLink to="/table" style={styles.mobileLink} onClick={closeMenu}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Utensils size={15} /> Table Ordering</span>
            </NavLink>
            <NavLink to="/book-table" style={styles.mobileLink} onClick={closeMenu}>Book a Table</NavLink>
            <NavLink to="/about" style={styles.mobileLink} onClick={closeMenu}>About Us</NavLink>
            <NavLink to="/orders" style={styles.mobileLink} onClick={closeMenu}>Track My Orders</NavLink>
            <NavLink to="/contact" style={styles.mobileLink} onClick={closeMenu}>Contact</NavLink>
            
            <div style={{ marginTop: '12px' }}>
              <Link to="/menu" style={styles.ctaButtonMobile} className="order-now-cta-premium" onClick={closeMenu}>
                ORDER NOW <ArrowRight size={16} style={{ marginLeft: '6px' }} />
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Premium Search Overlay Modal */}
      {showSearch && (
        <div style={styles.searchOverlay} className="search-overlay-fade-in">
          <div style={styles.searchContainer}>
            <div style={styles.searchHeader}>
              <h3 style={styles.searchOverlayTitle}>What would you like to eat?</h3>
              <button onClick={() => setShowSearch(false)} style={styles.searchCloseBtn} aria-label="Close search overlay">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} style={styles.searchForm}>
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food (Dosa, Meals, Parota...)"
                style={styles.searchOverlayInput}
                autoFocus
              />
              <button type="submit" style={styles.searchOverlaySubmitBtn}>
                <Search size={22} />
              </button>
            </form>

            <div style={styles.suggestionsWrapper}>
              <span style={styles.suggestionTitle}>Popular Dishes:</span>
              <div style={styles.suggestionsGrid}>
                {['Dosa', 'Idli', 'Meals', 'Chapati', 'Parota', 'Upma', 'Vada', 'Bonda'].map((food) => (
                  <button 
                    key={food}
                    onClick={() => handleSuggestionClick(food)}
                    style={styles.suggestionItem}
                    className="suggestion-item-hover"
                  >
                    {food}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const styles = {
  navContainer: {
    backgroundColor: 'rgba(250, 246, 240, 0.88)',
    backdropFilter: 'blur(15px)',
    WebkitBackdropFilter: 'blur(15px)',
    borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 4px 15px rgba(62, 39, 35, 0.02)',
    height: '80px',
    display: 'flex',
    alignItems: 'center',
    transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
  },
  navScrolled: {
    backgroundColor: 'rgba(250, 246, 240, 0.96)',
    backdropFilter: 'blur(15px)',
    WebkitBackdropFilter: 'blur(15px)',
    borderBottom: '1px solid rgba(212, 175, 55, 0.45)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 8px 30px rgba(62, 39, 35, 0.07)',
    height: '80px',
    display: 'flex',
    alignItems: 'center',
    transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
  },
  navFlex: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textDecoration: 'none',
  },
  logoCircle: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    backgroundColor: '#9e2a2b',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '18px',
    border: '2px solid #d4af37',
    fontFamily: '"Playfair Display", serif',
    transition: 'all 0.3s ease',
  },
  logoTextWrapper: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  brandTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '20px',
    fontWeight: '800',
    color: '#9e2a2b',
    lineHeight: '1.1',
  },
  brandSubtitle: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#2e1e1c',
    textTransform: 'uppercase',
    letterSpacing: '1.2px',
    marginTop: '1px',
  },
  brandTelugu: {
    fontSize: '8px',
    fontWeight: '600',
    color: '#d4af37',
    marginTop: '1px',
  },
  desktopLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  link: {
    fontWeight: '600',
    fontSize: '16.5px',
    color: '#2e1e1c',
    padding: '6px 0',
    borderBottom: '2px solid transparent',
    textDecoration: 'none',
    transition: 'all 0.25s ease',
  },
  activeLink: {
    fontWeight: '700',
    fontSize: '16.5px',
    color: '#d4af37',
    padding: '6px 0',
    borderBottom: '2px solid #d4af37',
    textDecoration: 'none',
    transition: 'all 0.25s ease',
  },
  adminBadgeLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    backgroundColor: 'rgba(158, 42, 43, 0.1)',
    color: '#9e2a2b',
    padding: '6px 12px',
    borderRadius: '100px',
    fontWeight: '700',
    fontSize: '11px',
    border: '1px solid rgba(158, 42, 43, 0.15)',
    textDecoration: 'none',
    transition: 'all 0.25s ease',
  },
  actionsContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  actionIconBtn: {
    background: 'none',
    border: 'none',
    color: '#2e1e1c',
    cursor: 'pointer',
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    transition: 'all 0.25s ease',
  },
  locationTooltip: {
    position: 'absolute',
    top: '50px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#2e1e1c',
    color: '#faf6f0',
    padding: '10px 14px',
    borderRadius: '8px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
    fontSize: '12px',
    width: '180px',
    zIndex: 1060,
    textAlign: 'center',
    border: '1px solid rgba(212, 175, 55, 0.3)',
  },
  tooltipArrow: {
    position: 'absolute',
    top: '-6px',
    left: '50%',
    transform: 'translateX(-50%) rotate(45deg)',
    width: '10px',
    height: '10px',
    backgroundColor: '#2e1e1c',
    borderTop: '1px solid rgba(212, 175, 55, 0.3)',
    borderLeft: '1px solid rgba(212, 175, 55, 0.3)',
  },
  cartIconContainer: {
    position: 'relative',
    color: '#2e1e1c',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    width: '38px',
    height: '38px',
    textDecoration: 'none',
    transition: 'all 0.3s ease',
  },
  cartBadge: {
    position: 'absolute',
    top: '-3px',
    right: '-3px',
    backgroundColor: '#9e2a2b',
    color: '#ffffff',
    fontSize: '9px',
    fontWeight: '800',
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1.5px solid #faf6f0',
  },
  ctaButton: {
    backgroundColor: '#d4af37',
    color: '#140f0e',
    padding: '11px 22px',
    borderRadius: '100px',
    fontWeight: '700',
    fontSize: '14.5px',
    textDecoration: 'none',
    boxShadow: '0 4px 10px rgba(212, 175, 55, 0.15)',
    border: '1.5px solid transparent',
    transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  profileDropdown: {
    position: 'absolute',
    top: '50px',
    right: 0,
    backgroundColor: '#ffffff',
    border: '1px solid #e8dfd5',
    borderRadius: '12px',
    boxShadow: '0 10px 30px rgba(62, 39, 35, 0.1)',
    width: '230px',
    padding: '16px',
    zIndex: 1050,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  profileHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  userInitial: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#9e2a2b',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '15px',
  },
  usernameText: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#2e1e1c',
  },
  userRoleText: {
    fontSize: '10px',
    color: '#6e5e5c',
    marginTop: '1px',
  },
  divider: {
    border: 0,
    borderTop: '1px solid #e8dfd5',
    margin: '4px 0',
  },
  dropdownLink: {
    color: '#2e1e1c',
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: '600',
    padding: '8px 12px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    transition: 'all 0.2s',
  },
  dropdownLogoutBtn: {
    backgroundColor: '#fbebeb',
    color: '#9e2a2b',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '13px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    justifyContent: 'center',
    marginTop: '4px',
    transition: 'all 0.2s',
  },
  mobileActionsContainer: {
    display: 'none',
    alignItems: 'center',
    gap: '12px',
  },
  hamburger: {
    background: 'none',
    border: 'none',
    color: '#2e1e1c',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  mobileDrawer: {
    position: 'absolute',
    top: '80px',
    left: 0,
    width: '100%',
    backgroundColor: '#faf6f0',
    borderBottom: '2px solid rgba(212, 175, 55, 0.3)',
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    boxShadow: '0 10px 25px rgba(62, 39, 35, 0.08)',
  },
  mobileLink: {
    fontWeight: '600',
    fontSize: '15px',
    color: '#2e1e1c',
    textDecoration: 'none',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '10px',
    transition: 'all 0.2s ease',
  },
  mobileLinkAdmin: {
    fontWeight: '700',
    fontSize: '15px',
    color: '#9e2a2b',
    textDecoration: 'none',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '10px',
  },
  ctaButtonMobile: {
    backgroundColor: '#d4af37',
    color: '#140f0e',
    padding: '12px',
    borderRadius: '100px',
    fontWeight: '700',
    fontSize: '14px',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(212, 175, 55, 0.2)',
  },

  /* Search Overlay Styles */
  searchOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(20, 15, 14, 0.95)',
    backdropFilter: 'blur(8px)',
    zIndex: 2000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    width: '90%',
    maxWidth: '650px',
    padding: '24px',
  },
  searchHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  searchOverlayTitle: {
    color: '#faf6f0',
    fontFamily: '"Playfair Display", serif',
    fontSize: '24px',
    fontWeight: '700',
  },
  searchCloseBtn: {
    background: 'none',
    border: 'none',
    color: '#c4b8b6',
    cursor: 'pointer',
    padding: '8px',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '50%',
    transition: 'all 0.2s',
  },
  searchForm: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    marginBottom: '32px',
  },
  searchOverlayInput: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    border: '2.5px solid #d4af37',
    borderRadius: '50px',
    padding: '14px 28px',
    color: '#faf6f0',
    fontSize: '18px',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  searchOverlaySubmitBtn: {
    position: 'absolute',
    right: '20px',
    background: 'none',
    border: 'none',
    color: '#d4af37',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  suggestionsWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  suggestionTitle: {
    color: '#c4b8b6',
    fontSize: '13px',
    fontWeight: '600',
    letterSpacing: '0.5px',
  },
  suggestionsGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
  },
  suggestionItem: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '30px',
    padding: '8px 16px',
    color: '#faf6f0',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  }
};

// Add raw CSS to support media queries and keyframe animations
const rawStyles = `
  @media (max-width: 1024px) {
    .desktop-links {
      display: none !important;
    }
    .desktop-actions {
      display: none !important;
    }
    .mobile-actions-header {
      display: flex !important;
    }
  }

  .nav-link-item {
    transition: color 0.2s ease, border-color 0.2s ease !important;
  }
  .nav-link-item:hover {
    color: #d4af37 !important;
  }
  
  .nav-logo-container:hover div[class*="logo-circle-premium"] {
    transform: rotate(5deg) scale(1.05);
    border-color: #9e2a2b !important;
  }
  
  /* Action Icons hover circle */
  .navbar-action-hover:hover {
    color: #9e2a2b !important;
    background-color: rgba(158, 42, 43, 0.06);
  }

  .dropdown-link-item:hover {
    background-color: rgba(212, 175, 55, 0.08);
    color: #9e2a2b !important;
  }

  .cart-icon-container-premium {
    background-color: rgba(62, 39, 35, 0.03);
    border: 1px solid rgba(62, 39, 35, 0.05);
  }
  .cart-icon-container-premium:hover {
    color: #9e2a2b !important;
    background-color: rgba(158, 42, 43, 0.06);
    border-color: rgba(158, 42, 43, 0.15);
    transform: scale(1.05);
  }

  /* ORDER NOW CTA button animation */
  .order-now-cta-premium:hover {
    transform: translateY(-2.5px);
    box-shadow: 0 8px 20px rgba(212, 175, 55, 0.35);
    background-color: #e5bd3c !important;
  }

  /* Search Modal suggesion tags hover */
  .suggestion-item-hover:hover {
    background-color: #d4af37 !important;
    color: #140f0e !important;
    border-color: #d4af37 !important;
    transform: scale(1.05);
  }
  
  /* Search Overlay fade in animation */
  .search-overlay-fade-in {
    animation: overlay-fade 0.3s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
  }
  @keyframes overlay-fade {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  /* Logo Pulsing Gold Ring */
  .logo-pulsing-ring {
    box-shadow: 0 0 0 0 rgba(212, 175, 55, 0.45);
    animation: logo-pulse 2s infinite;
  }
  @keyframes logo-pulse {
    0% { box-shadow: 0 0 0 0 rgba(212, 175, 55, 0.5); }
    70% { box-shadow: 0 0 0 6px rgba(212, 175, 55, 0); }
    100% { box-shadow: 0 0 0 0 rgba(212, 175, 55, 0); }
  }

  /* Cart Badge Pulsing Glow */
  .cart-badge-pulse {
    animation: badge-pulse 1.8s infinite;
  }
  @keyframes badge-pulse {
    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(158, 42, 43, 0.6); }
    70% { transform: scale(1.15); box-shadow: 0 0 0 5px rgba(158, 42, 43, 0); }
    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(158, 42, 43, 0); }
  }
`;

const styleSheet = document.createElement("style");
styleSheet.innerText = rawStyles;
document.head.appendChild(styleSheet);

export default Navbar;
