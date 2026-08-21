// src/components/Navbar.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import QrScannerModal from './QrScannerModal';
import { reservationService } from '../services/reservationService';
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
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [smsAlert, setSmsAlert] = useState(null);
  const [userBookings, setUserBookings] = useState([]);
  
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

  const [bookingAlert, setBookingAlert] = useState(null);

  // Time slot mapping helper
  const formatTimeSlot = (timeValue) => {
    const slots = {
      "11:30": "11:30 AM (Lunch)",
      "12:00": "12:00 PM (Lunch)",
      "12:30": "12:30 PM (Lunch)",
      "13:00": "01:00 PM (Lunch)",
      "13:30": "01:30 PM (Lunch)",
      "19:00": "07:00 PM (Dinner)",
      "19:30": "07:30 PM (Dinner)",
      "20:00": "08:00 PM (Dinner)",
      "20:30": "08:30 PM (Dinner)",
      "21:00": "09:00 PM (Dinner)"
    };
    return slots[timeValue] || timeValue;
  };

  // Sound chime synthesizer using Web Audio API
  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5
      gain1.gain.setValueAtTime(0.12, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.45);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(659.25, now + 0.12); // E5
      osc2.frequency.exponentialRampToValueAtTime(1046.5, now + 0.22); // C6
      gain2.gain.setValueAtTime(0.12, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.55);
    } catch (e) {
      console.warn('Audio play chimes block', e);
    }
  };

  // Sound synthesizer for SMS notification (classic phone alert)
  const playSMSAlert = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now); // 880 Hz
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } catch (e) {
      console.warn('SMS alert sound issue', e);
    }
  };

  // Auto-dismiss SMS notification banner after 7 seconds
  useEffect(() => {
    if (smsAlert) {
      const timer = setTimeout(() => {
        setSmsAlert(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [smsAlert]);

  // Fetch user bookings for profile menu history from database
  const fetchUserBookings = async () => {
    try {
      const allBookings = await reservationService.getAll();
      if (allBookings && allBookings.length > 0) {
        if (user && user.role !== 'admin') {
          // Filter by user if logged in (for standard customers)
          const filtered = allBookings.filter(
            b => b.customerName.toLowerCase().includes(user.username.toLowerCase()) || 
                 b.username?.toLowerCase() === user.username.toLowerCase()
          );
          setUserBookings(filtered);
        } else {
          // Show recent 3 bookings for guests or admin preview
          setUserBookings(allBookings.slice(0, 3));
        }
      } else {
        setUserBookings([]);
      }
    } catch (error) {
      console.warn('Error fetching profile bookings from database:', error);
      setUserBookings([]);
    }
  };

  // Poll booking history changes and load on dropdown show
  useEffect(() => {
    if (showProfile) {
      fetchUserBookings();
    }
  }, [showProfile, user]);

  // Keep history updated if booking turns confirmed in background
  useEffect(() => {
    fetchUserBookings();
  }, [bookingAlert]);

  // Poll reservations to find if any booking has been confirmed in the Supabase database
  useEffect(() => {
    if (location.pathname.startsWith('/admin')) return;

    const interval = setInterval(async () => {
      const lastBookingId = localStorage.getItem('sli_last_booking_id');
      if (lastBookingId) {
        const alertShownKey = `sli_booking_alert_shown_${lastBookingId}`;
        const alertShown = localStorage.getItem(alertShownKey);
        
        if (alertShown === 'false') {
          try {
            const bookings = await reservationService.getAll();
            if (bookings) {
              const booking = bookings.find(b => String(b.id) === String(lastBookingId));
              
              if (booking && booking.status === 'Confirmed') {
                localStorage.setItem(alertShownKey, 'true');
                setBookingAlert(booking);
                setSmsAlert(booking);
                playChime();
                setTimeout(() => {
                  playSMSAlert();
                }, 800); // Play SMS alert sound slightly after chime sound
              }
            }
          } catch (err) {
            console.warn('Error polling for database booking confirmation:', err);
          }
        }
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [location.pathname]);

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
            <div className="logo-circle-premium logo-pulsing-ring" style={styles.logoCircle}>SF</div>
            <div style={styles.logoTextWrapper}>
              <div style={styles.brandTitle}>Sai</div>
              <div style={styles.brandSubtitle}>Fastfoods & Meals</div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="desktop-links" style={styles.desktopLinks}>
            <NavLink to="/" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>Home</NavLink>
            <NavLink to="/menu" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>Menu</NavLink>
            <NavLink to="/menu?type=online" className="nav-link-item" style={({ isActive }) => isActive ? styles.activeLink : styles.link}>Order Online</NavLink>
            <button 
              onClick={() => setIsScannerOpen(true)}
              className="nav-link-item" 
              style={{ ...styles.link, background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <Utensils size={14} /> Table Ordering
            </button>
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
                      
                      {/* Booking History in Dropdown */}
                      <div style={styles.dropdownHistorySection}>
                        <Link to="/orders?tab=bookings" onClick={() => setShowProfile(false)} className="dropdown-history-title-link" style={styles.dropdownHistoryTitle}>
                          My Table Bookings &rarr;
                        </Link>
                        {userBookings.length > 0 ? (
                          <div style={styles.dropdownHistoryList}>
                            {userBookings.map(b => (
                              <div key={b.id} style={styles.dropdownHistoryItem}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: '700', color: '#9e2a2b', fontSize: '11px' }}>#{b.id}</span>
                                  <span className="badge" style={{
                                    fontSize: '9px',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    backgroundColor: b.status === 'Confirmed' ? '#d1e7dd' : b.status === 'Pending' ? '#fff3cd' : b.status === 'Cancelled' ? '#f8d7da' : '#e2e3e5',
                                    color: b.status === 'Confirmed' ? '#0f5132' : b.status === 'Pending' ? '#664d03' : b.status === 'Cancelled' ? '#842029' : '#383d41',
                                    fontWeight: '600'
                                  }}>{b.status}</span>
                                </div>
                                <div style={{ fontSize: '11px', color: '#6e5e5c', marginTop: '2px' }}>
                                  📅 {b.date} • ⏰ {formatTimeSlot(b.time)}
                                </div>
                                <div style={{ fontSize: '10px', color: '#a89c9a' }}>👥 {b.guests} Guests</div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={styles.dropdownHistoryEmpty}>No table bookings found</div>
                        )}
                      </div>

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

                      {/* Booking History for Guest */}
                      <div style={styles.dropdownHistorySection}>
                        <Link to="/orders?tab=bookings" onClick={() => setShowProfile(false)} className="dropdown-history-title-link" style={styles.dropdownHistoryTitle}>
                          Recent Table Bookings &rarr;
                        </Link>
                        {userBookings.length > 0 ? (
                          <div style={styles.dropdownHistoryList}>
                            {userBookings.map(b => (
                              <div key={b.id} style={styles.dropdownHistoryItem}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: '700', color: '#9e2a2b', fontSize: '11px' }}>#{b.id}</span>
                                  <span className="badge" style={{
                                    fontSize: '9px',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    backgroundColor: b.status === 'Confirmed' ? '#d1e7dd' : b.status === 'Pending' ? '#fff3cd' : b.status === 'Cancelled' ? '#f8d7da' : '#e2e3e5',
                                    color: b.status === 'Confirmed' ? '#0f5132' : b.status === 'Pending' ? '#664d03' : b.status === 'Cancelled' ? '#842029' : '#383d41',
                                    fontWeight: '600'
                                  }}>{b.status}</span>
                                </div>
                                <div style={{ fontSize: '11px', color: '#6e5e5c', marginTop: '2px' }}>
                                  📅 {b.date} • ⏰ {formatTimeSlot(b.time)}
                                </div>
                                <div style={{ fontSize: '10px', color: '#a89c9a' }}>👥 {b.guests} Guests</div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={styles.dropdownHistoryEmpty}>No bookings on this device</div>
                        )}
                      </div>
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
            <button 
              onClick={() => {
                closeMenu();
                setIsScannerOpen(true);
              }}
              style={{ ...styles.mobileLink, background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Utensils size={15} /> Table Ordering
            </button>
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

      {/* Floating Booking Confirmation Alert Toast */}
      {bookingAlert && (
        <div style={styles.toastContainer} className="booking-toast-fade-in">
          <div style={styles.toastCard}>
            <div style={styles.toastHeader}>
              <div style={styles.toastPulsingIcon}>🎉</div>
              <div style={{ flexGrow: 1 }}>
                <h4 style={styles.toastTitle}>Table Booking Confirmed!</h4>
                <p style={styles.toastSubtitle}>Booking ID: #{bookingAlert.id}</p>
              </div>
              <button onClick={() => setBookingAlert(null)} style={styles.toastCloseBtn} aria-label="Close Notification">
                <X size={16} />
              </button>
            </div>
            
            <div style={styles.toastBody}>
              Hello <strong>{bookingAlert.customerName}</strong>, your table has been booked successfully for:
              <div style={styles.toastDetails}>
                <div>📅 Date: <strong>{bookingAlert.date}</strong></div>
                <div>⏰ Time Slot: <strong>{formatTimeSlot(bookingAlert.time)}</strong></div>
                {bookingAlert.tableNumber && <div>🍽️ Table: <strong>Table {bookingAlert.tableNumber}</strong></div>}
                <div>👥 Size: <strong>{bookingAlert.guests} Guests</strong></div>
              </div>
              We look forward to serving you!
            </div>
            
            <div style={styles.toastActions}>
              <button onClick={() => setBookingAlert(null)} style={styles.toastDismissBtn}>
                Great, Thank You!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Simulated Phone SMS Alert Banner */}
      {smsAlert && (
        <div style={styles.smsAlertContainer} className="sms-banner-slide-down">
          <div style={styles.smsCard}>
            <div style={styles.smsHeader}>
              <span style={{ fontSize: '14px' }}>💬</span>
              <span style={styles.smsSender}>MESSAGES • NOW</span>
              <button onClick={() => setSmsAlert(null)} style={styles.smsCloseBtn} aria-label="Dismiss SMS">✕</button>
            </div>
            <div style={styles.smsTitle}>SAI-FAST-FOODS</div>
            <div style={styles.smsBody}>
              YOU TABLE HAS BOOKED FROM TIME SLOT {formatTimeSlot(smsAlert.time).toUpperCase()} ON TABLE {smsAlert.tableNumber}! DELICIOUS FOOD, GREAT MOMENTS!
            </div>
            <div style={styles.smsIndicatorLine}></div>
          </div>
        </div>
      )}

      {/* QR Code camera scanner modal */}
      <QrScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />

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
  },
  toastContainer: {
    position: 'fixed',
    top: '95px',
    right: '24px',
    width: '380px',
    zIndex: 5000,
  },
  toastCard: {
    backgroundColor: '#1c1514',
    border: '2px solid #d4af37',
    borderRadius: '12px',
    boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
    padding: '20px',
    color: '#faf6f0',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  toastHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    paddingBottom: '10px',
  },
  toastPulsingIcon: {
    fontSize: '24px',
    animation: 'icon-pulse 1.5s infinite',
  },
  toastTitle: {
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '700',
    margin: 0,
    fontFamily: '"Playfair Display", serif',
  },
  toastSubtitle: {
    color: '#d4af37',
    fontSize: '11px',
    fontWeight: '600',
    margin: '2px 0 0 0',
  },
  toastCloseBtn: {
    background: 'none',
    border: 'none',
    color: '#c4b8b6',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  toastBody: {
    fontSize: '13.5px',
    color: '#dfd5d3',
    lineHeight: '1.5',
    textAlign: 'left',
  },
  toastDetails: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    padding: '10px 14px',
    borderRadius: '8px',
    margin: '8px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    fontSize: '12.5px',
  },
  toastActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '6px',
  },
  toastDismissBtn: {
    width: '100%',
    backgroundColor: '#9e2a2b',
    color: '#ffffff',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '12.5px',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.2s',
  },
  dropdownHistorySection: {
    padding: '10px 4px 6px 4px',
    borderTop: '1px solid #e8dfd5',
    borderBottom: '1px solid #e8dfd5',
    margin: '8px 0',
    textAlign: 'left',
  },
  dropdownHistoryTitle: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#6e5e5c',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '8px',
    display: 'block',
  },
  dropdownHistoryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    maxHeight: '150px',
    overflowY: 'auto',
    paddingRight: '4px',
  },
  dropdownHistoryItem: {
    padding: '8px',
    backgroundColor: '#faf6f0',
    borderRadius: '6px',
    border: '1px solid #e8dfd5',
    marginBottom: '2px',
  },
  dropdownHistoryEmpty: {
    fontSize: '12px',
    color: '#a89c9a',
    textAlign: 'center',
    padding: '8px 0',
    fontStyle: 'italic',
  },
  smsAlertContainer: {
    position: 'fixed',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '90%',
    maxWidth: '400px',
    zIndex: 6000,
  },
  smsCard: {
    backgroundColor: 'rgba(15, 15, 16, 0.96)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1.5px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '16px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
    padding: '12px 16px',
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  smsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  smsSender: {
    fontSize: '10px',
    fontWeight: '700',
    color: '#a89c9a',
    letterSpacing: '1px',
    marginRight: 'auto',
    marginLeft: '6px',
  },
  smsCloseBtn: {
    background: 'none',
    border: 'none',
    color: '#6e5e5c',
    fontSize: '12px',
    cursor: 'pointer',
  },
  smsTitle: {
    fontSize: '14.5px',
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'left',
    margin: 0,
  },
  smsBody: {
    fontSize: '13px',
    color: '#dfd5d3',
    lineHeight: '1.4',
    textAlign: 'left',
  },
  smsIndicatorLine: {
    width: '40px',
    height: '4px',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: '2px',
    alignSelf: 'center',
    marginTop: '6px',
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

  /* Booking Alert Toast Slide-in Animation */
  .booking-toast-fade-in {
    animation: toast-slide-in 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards !important;
  }
  @keyframes toast-slide-in {
    from {
      transform: translateX(120%) scale(0.9);
      opacity: 0;
    }
    to {
      transform: translateX(0) scale(1);
      opacity: 1;
    }
  }

  /* SMS Banner slide down animation */
  .sms-banner-slide-down {
    animation: sms-slide-down 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  @keyframes sms-slide-down {
    from {
      transform: translate(-50%, -150%) scale(0.9);
      opacity: 0;
    }
    to {
      transform: translate(-50%, 0) scale(1);
      opacity: 1;
    }
  }

  .dropdown-history-title-link {
    text-decoration: none !important;
    transition: color 0.2s ease !important;
  }
  .dropdown-history-title-link:hover {
    color: #9e2a2b !important;
    text-decoration: underline !important;
  }
`;

const styleSheet = document.createElement("style");
styleSheet.innerText = rawStyles;
document.head.appendChild(styleSheet);

export default Navbar;
