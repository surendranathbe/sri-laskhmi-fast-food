// src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import FoodCard from '../components/FoodCard';
import QrScannerModal from '../components/QrScannerModal';
import { menuService } from '../services/menuService';
import heroImage from '../assets/images/banner-1.png';
import { Star, ShoppingBag, QrCode, Calendar, Search, MapPin, Truck, Car, UtensilsCrossed } from 'lucide-react';

const Home = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      const data = await menuService.getAll();
      setMenuItems(data || []);
      setLoading(false);
    };
    fetchMenu();
  }, []);

  // Group items by category
  const groupedItems = menuItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  const animateText = (text, startDelay = 0) => {
    let charCount = 0;
    return text.split(' ').map((word, wordIndex) => {
      const wordSpans = word.split('').map((char) => {
        const delay = startDelay + charCount * 0.03;
        charCount++;
        return (
          <span
            key={charCount}
            style={{
              display: 'inline-block',
              opacity: 0,
              transform: 'translateY(15px)',
              animation: 'sli-fade-in 0.4s ease forwards',
              animationDelay: `${delay}s`,
            }}
          >
            {char}
          </span>
        );
      });

      return (
        <span key={wordIndex} style={{ display: 'inline-block', whiteSpace: 'nowrap', marginRight: '0.22em' }}>
          {wordSpans}
        </span>
      );
    });
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section" style={styles.heroSection}>
        {/* Cinematic Animated Background Platter Image */}
        <div className="hero-bg-layer" style={styles.heroBgLayer}></div>
        {/* Subtle Gradient Cover Overlay */}
        <div className="hero-overlay-mask" style={styles.heroOverlay}></div>

        <div className="container" style={{ ...styles.heroGrid, position: 'relative', zIndex: 2 }}>
          <div style={styles.heroLeft}>
            <div style={styles.ratingBadge}>
              <Star size={14} fill="#d4af37" color="#d4af37" />
              <span><strong>4.1 ★</strong> 228 Google Reviews</span>
            </div>
            <h1 className="hero-title-responsive" style={styles.heroTitle}>
              <div style={{ display: 'block', marginBottom: '8px' }}>
                {animateText("Delicious Food,", 0)}
              </div>
              <div style={{ display: 'block', color: '#d4af37' }}>
                {animateText("Great Moments!", 0.55)}
              </div>
            </h1>
            <p className="hero-subtitle-responsive" style={styles.heroSubtitle}>
              Breakfast, Lunch, Dinner & Fast Food – All your favorites, now online.
            </p>
            <div style={styles.heroActions}>
              <Link to="/menu" className="btn hero-btn-hover hero-btn-red" style={{ ...styles.heroBtn, backgroundColor: '#a82224', color: '#ffffff' }}>
                <Truck size={16} /> Order Online
              </Link>
              <button onClick={() => setIsScannerOpen(true)} className="btn hero-btn-hover hero-btn-green" style={{ ...styles.heroBtn, backgroundColor: '#235c3b', color: '#ffffff', cursor: 'pointer' }}>
                <QrCode size={16} /> Table Order
              </button>
              <Link to="/book-table" className="btn hero-btn-hover hero-btn-gold" style={{ ...styles.heroBtn, backgroundColor: '#d4af37', color: '#140f0e' }}>
                <Calendar size={16} /> Book a Table
              </Link>
            </div>

            <div className="hero-features-responsive" style={styles.features}>
              <div style={styles.featureItem}><UtensilsCrossed size={16} style={styles.featureIcon} /> Dine-in</div>
              <div style={styles.featureItem}><Car size={16} style={styles.featureIcon} /> Drive-through</div>
              <div style={styles.featureItem}><Truck size={16} style={styles.featureIcon} /> Delivery</div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section-padding" style={styles.servicesSection}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Quick Order Services</h2>
            <p className="section-subtitle">Choose how you would like to experience Sri Laxmi Fastfoods today.</p>
          </div>

          <div className="grid-4">
            {/* Card 1 */}
            <div className="card" style={styles.serviceCard}>
              <div style={styles.serviceIconContainer}>
                <ShoppingBag size={28} />
              </div>
              <h3 style={styles.serviceCardTitle}>Order Online</h3>
              <p style={styles.serviceCardText}>Browse the menu and place a delivery or takeaway order right to your doorstep.</p>
              <Link to="/menu" className="btn btn-outline" style={styles.serviceBtn}>
                Browse & Order
              </Link>
            </div>

            {/* Card 2 */}
            <div className="card" style={styles.serviceCard}>
              <div style={styles.serviceIconContainer}>
                <QrCode size={28} />
              </div>
              <h3 style={styles.serviceCardTitle}>Table QR Order</h3>
              <p style={styles.serviceCardText}>Scanning the table QR code lets you place orders straight to our kitchen during dine-in.</p>
              <button onClick={() => setIsScannerOpen(true)} className="btn btn-outline" style={{ ...styles.serviceBtn, cursor: 'pointer' }}>
                Scan Table QR
              </button>
            </div>

            {/* Card 3 */}
            <div className="card" style={styles.serviceCard}>
              <div style={styles.serviceIconContainer}>
                <Calendar size={28} />
              </div>
              <h3 style={styles.serviceCardTitle}>Book a Table</h3>
              <p style={styles.serviceCardText}>Reserve a table before visiting the restaurant to secure your spot for family and friends.</p>
              <Link to="/book-table" className="btn btn-outline" style={styles.serviceBtn}>
                Reserve Table
              </Link>
            </div>

            {/* Card 4 */}
            <div className="card" style={styles.serviceCard}>
              <div style={styles.serviceIconContainer}>
                <Search size={28} />
              </div>
              <h3 style={styles.serviceCardTitle}>Track Order</h3>
              <p style={styles.serviceCardText}>Keep an eye on preparation, dispatching, and delivery stages for your active meals.</p>
              <Link to="/orders" className="btn btn-outline" style={styles.serviceBtn}>
                Track Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Showcase with food items */}
      <section className="section-padding" style={styles.categoriesSection}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Our Food Specialties</h2>
            <p className="section-subtitle">Handcrafted dishes cooked with rich Indian spices and fresh ingredients.</p>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#6e5e5c', fontWeight: '600' }}>
              Loading Specialties...
            </div>
          ) : (
            <>
              {/* Breakfast Section */}
              {groupedItems['Breakfast']?.length > 0 && (
                <div style={styles.categoryBlock}>
                  <div style={styles.categoryHeader}>
                    <h3 style={styles.categoryTitle}>Breakfast Specials</h3>
                    <p style={styles.categorySub}>Kickstart your day with our fresh & hot breakfast options</p>
                  </div>
                  <div className="grid-3" style={styles.foodGrid}>
                    {groupedItems['Breakfast'].map((item) => (
                      <FoodCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}

              {/* Lunch Section */}
              {groupedItems['Lunch']?.length > 0 && (
                <div style={styles.categoryBlock}>
                  <div style={styles.categoryHeader}>
                    <h3 style={styles.categoryTitle}>Lunch Meals</h3>
                    <p style={styles.categorySub}>Authentic Andhra style meals and premium dum biryanis</p>
                  </div>
                  <div className="grid-3" style={styles.foodGrid}>
                    {groupedItems['Lunch'].map((item) => (
                      <FoodCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}

              {/* Night Dinner Meals (Fast Food) */}
              {groupedItems['Fast Food']?.length > 0 && (
                <div style={styles.categoryBlock}>
                  <div style={styles.categoryHeader}>
                    <h3 style={styles.categoryTitle}>Night Dinner Meals</h3>
                    <p style={styles.categorySub}>Delicious noodles, fried rice, and starters for the perfect evening</p>
                  </div>
                  <div className="grid-3" style={styles.foodGrid}>
                    {groupedItems['Fast Food'].map((item) => (
                      <FoodCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}

              {/* Beverages Section */}
              {groupedItems['Beverages']?.length > 0 && (
                <div style={styles.categoryBlock}>
                  <div style={styles.categoryHeader}>
                    <h3 style={styles.categoryTitle}>Refreshing Beverages</h3>
                    <p style={styles.categorySub}>Complete your meal with our filtered coffee, teas, and lassis</p>
                  </div>
                  <div className="grid-3" style={styles.foodGrid}>
                    {groupedItems['Beverages'].map((item) => (
                      <FoodCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <QrScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
    </div>
  );
};

const styles = {
  heroSection: {
    backgroundColor: '#140f0e',
    color: '#FAF6F0',
    padding: '100px 0',
    position: 'relative',
    overflow: 'hidden',
    borderBottom: '4px solid #d4af37',
  },
  heroBgLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundImage: `url(${heroImage})`,
    backgroundPosition: 'right center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    zIndex: 0,
    opacity: 0,
    transform: 'scale(1.08)',
    animation: 'sli-banner-reveal 2.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundImage: 'linear-gradient(to right, #140f0e 42%, rgba(20, 15, 14, 0.85) 60%, rgba(20, 15, 14, 0.2) 85%)',
    zIndex: 1,
  },
  heroGrid: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr',
    alignItems: 'center',
    gap: '40px',
    minHeight: '420px',
  },
  heroLeft: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '24px',
    opacity: 0,
    transform: 'translateY(30px)',
    animation: 'sli-left-slide 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
    animationDelay: '0.1s',
  },
  ratingBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    color: '#d4af37',
    padding: '8px 16px',
    borderRadius: '100px',
    border: '1px solid rgba(212, 175, 55, 0.3)',
    fontSize: '13px',
    fontWeight: '600',
  },
  heroTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '52px',
    fontWeight: '800',
    lineHeight: '1.2',
    color: '#ffffff',
    letterSpacing: '-0.5px',
  },
  heroSubtitle: {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#c4b8b6',
    maxWidth: '520px',
  },
  heroActions: {
    display: 'flex',
    gap: '12px',
    width: '100%',
    flexWrap: 'wrap',
  },
  heroBtn: {
    padding: '10px 18px',
    fontSize: '13px',
    fontWeight: '700',
    borderRadius: '6px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    border: 'none',
    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
    opacity: 0,
    transform: 'translateY(15px)',
    animation: 'sli-btn-load 0.5s ease forwards',
    animationDelay: '1.2s',
  },
  features: {
    display: 'flex',
    gap: '24px',
    fontSize: '13px',
    color: '#c4b8b6',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    paddingTop: '20px',
    width: '100%',
  },
  featureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  featureIcon: {
    color: '#d4af37',
  },
  servicesSection: {
    backgroundColor: '#FAF6F0',
  },
  serviceCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: '30px 24px',
    backgroundColor: '#ffffff',
  },
  serviceIconContainer: {
    width: '60px',
    height: '60px',
    borderRadius: '12px',
    backgroundColor: '#fbebeb',
    color: '#9e2a2b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  serviceCardTitle: {
    fontSize: '18px',
    fontWeight: '700',
    marginBottom: '10px',
    color: '#2e1e1c',
  },
  serviceCardText: {
    fontSize: '13px',
    color: '#6e5e5c',
    marginBottom: '24px',
    lineHeight: '1.5',
    flexGrow: 1,
  },
  serviceBtn: {
    width: '100%',
    padding: '8px 16px',
    fontSize: '13px',
  },
  categoriesSection: {
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e8dfd5',
  },
  categoryBlock: {
    marginBottom: '48px',
  },
  categoryHeader: {
    borderLeft: '4px solid #9e2a2b',
    paddingLeft: '16px',
    marginBottom: '24px',
    textAlign: 'left',
  },
  categoryTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#2e1e1c',
    marginBottom: '4px',
  },
  categorySub: {
    fontSize: '14px',
    color: '#6e5e5c',
  },
  foodGrid: {
    marginBottom: '20px',
  }
};

// Add responsive adjustments for home hero
const homeStyleSheet = document.createElement("style");
homeStyleSheet.innerText = `
  @keyframes sli-banner-reveal {
    from {
      opacity: 0;
      transform: scale(1.08);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes sli-left-slide {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes sli-fade-in {
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes sli-btn-load {
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .hero-btn-hover {
    transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
  }
  .hero-btn-hover:hover {
    transform: translateY(-4px) scale(1.03) !important;
  }
  .hero-btn-red:hover {
    box-shadow: 0 8px 22px rgba(168, 34, 36, 0.6) !important;
    background-color: #be292b !important;
  }
  .hero-btn-green:hover {
    box-shadow: 0 8px 22px rgba(35, 92, 59, 0.6) !important;
    background-color: #2b754b !important;
  }
  .hero-btn-gold:hover {
    box-shadow: 0 8px 22px rgba(212, 175, 55, 0.6) !important;
    background-color: #e5bd3c !important;
  }

  @media (max-width: 992px) {
    .hero-section {
      padding: 50px 0 !important;
    }
    div[style*="heroGrid"] {
      grid-template-columns: 1fr !important;
      text-align: center;
      gap: 24px !important;
      min-height: auto !important;
    }
    div[style*="heroLeft"] {
      align-items: center !important;
    }
    div[style*="heroActions"] {
      justify-content: center;
    }
    .hero-bg-layer {
      opacity: 1 !important;
      transform: scale(1) !important;
      animation: none !important;
    }
    .hero-overlay-mask {
      background-image: linear-gradient(to bottom, rgba(20, 15, 14, 0.92) 0%, rgba(20, 15, 14, 0.92) 100%) !important;
    }
    .hero-title-responsive {
      font-size: 32px !important;
      line-height: 1.25 !important;
    }
    .hero-subtitle-responsive {
      font-size: 14px !important;
      line-height: 1.5 !important;
      max-width: 100% !important;
    }
    .hero-features-responsive {
      justify-content: center;
      gap: 16px !important;
      font-size: 12px !important;
      padding-top: 15px !important;
    }
  }

  @media (max-width: 480px) {
    div[style*="heroActions"] {
      flex-direction: column !important;
      align-items: stretch !important;
      width: 100% !important;
      max-width: 320px !important;
      margin: 0 auto !important;
    }
    .hero-btn-hover {
      width: 100% !important;
      justify-content: center !important;
    }
  }
`;
document.head.appendChild(homeStyleSheet);

export default Home;
