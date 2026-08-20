// src/components/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div className="container" style={styles.grid}>
        {/* Brand Information */}
        <div style={styles.brandCol}>
          <Link to="/" style={styles.logoContainer}>
            <div style={styles.logoCircle}>SL</div>
            <div>
              <div style={styles.brandTitle}>Sri Laxmi</div>
              <div style={styles.brandSubtitle}>Fastfoods & Meals</div>
            </div>
          </Link>
          <p style={styles.description}>
            Serving authentic Andhra meals, crispy dosas, sizzling fast food, and aromatic filter coffee in Kandukur. Quality taste since inception.
          </p>
          <div style={styles.plusCode}>
            <strong>Plus Code:</strong> 6V9X+WJ Kandukur, AP
          </div>
        </div>

        {/* Quick Links */}
        <div style={styles.linksCol}>
          <h4 style={styles.heading}>Quick Links</h4>
          <ul style={styles.list}>
            <li><Link to="/" style={styles.link}>Home</Link></li>
            <li><Link to="/menu" style={styles.link}>Menu & Pricing</Link></li>
            <li><Link to="/menu?type=online" style={styles.link}>Order Online</Link></li>
            <li><Link to="/book-table" style={styles.link}>Book a Table</Link></li>
            <li><Link to="/orders" style={styles.link}>Track My Order</Link></li>
          </ul>
        </div>

        {/* Operating Hours */}
        <div style={styles.hoursCol}>
          <h4 style={styles.heading}>Operating Hours</h4>
          <div style={styles.item}>
            <Clock size={16} style={styles.icon} />
            <div>
              <div style={styles.detailTitle}>Breakfast & Meals</div>
              <div style={styles.detailText}>07:00 AM - 10:30 PM</div>
            </div>
          </div>
          <div style={styles.item}>
            <Clock size={16} style={styles.icon} />
            <div>
              <div style={styles.detailTitle}>Fast Food Corner</div>
              <div style={styles.detailText}>04:00 PM - 11:00 PM</div>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div style={styles.contactCol}>
          <h4 style={styles.heading}>Get in Touch</h4>
          <a href="tel:09948853089" style={styles.itemLink}>
            <Phone size={18} style={styles.icon} />
            <span>099488 53089</span>
          </a>
          <div style={styles.item}>
            <MapPin size={22} style={styles.icon} />
            <span style={styles.address}>
              2/72, Kovuru Rd, Balaramaiah Thota, Santhosh Nagar, Kandukur, Andhra Pradesh 523105
            </span>
          </div>
        </div>
      </div>

      <div style={styles.divider}></div>

      {/* Bottom Bar */}
      <div className="container" style={styles.bottomBar}>
        <p style={styles.copyright}>
          &copy; {new Date().getFullYear()} Sri Laxmi Fastfoods & Meals. All rights reserved.
        </p>
        <p style={styles.credits}>
          Made with <Heart size={14} fill="#9e2a2b" color="#9e2a2b" style={{ display: 'inline', verticalAlign: 'middle' }} /> in Kandukur
        </p>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    backgroundColor: '#2e1e1c',
    color: '#FAF6F0',
    padding: '60px 0 20px 0',
    borderTop: '4px solid #d4af37',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr 1fr 1.2fr',
    gap: '40px',
    marginBottom: '40px',
  },
  brandCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  logoCircle: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: '#FAF6F0',
    color: '#9e2a2b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '16px',
    border: '2px solid #d4af37',
    fontFamily: '"Playfair Display", serif',
  },
  brandTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '20px',
    fontWeight: '700',
    color: '#FAF6F0',
    lineHeight: '1',
  },
  brandSubtitle: {
    fontSize: '10px',
    fontWeight: '600',
    color: '#d4af37',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginTop: '2px',
  },
  description: {
    fontSize: '14px',
    color: '#a89c9a',
    lineHeight: '1.6',
  },
  plusCode: {
    fontSize: '13px',
    color: '#d4af37',
  },
  linksCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  heading: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '18px',
    fontWeight: '600',
    color: '#d4af37',
    marginBottom: '5px',
  },
  list: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  link: {
    fontSize: '14px',
    color: '#a89c9a',
    transition: 'color 0.2s',
  },
  hoursCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  item: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    fontSize: '14px',
    color: '#a89c9a',
  },
  itemLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '14px',
    color: '#FAF6F0',
    fontWeight: '600',
    transition: 'color 0.2s',
  },
  icon: {
    color: '#d4af37',
    marginTop: '2px',
    flexShrink: 0,
  },
  detailTitle: {
    fontWeight: '600',
    color: '#FAF6F0',
  },
  detailText: {
    fontSize: '13px',
  },
  contactCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  address: {
    fontSize: '14px',
    lineHeight: '1.5',
  },
  divider: {
    height: '1px',
    backgroundColor: '#3e2c2a',
    margin: '30px 0',
  },
  bottomBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: '#8f807e',
  },
  copyright: {},
  credits: {},
};

// Responsive CSS inject for footer
const footerStyleSheet = document.createElement("style");
footerStyleSheet.innerText = `
  @media (max-width: 768px) {
    footer div[style*="grid"] {
      grid-template-columns: 1fr !important;
      gap: 30px !important;
    }
    footer div[style*="bottomBar"] {
      flex-direction: column !important;
      gap: 12px !important;
      text-align: center !important;
    }
  }
`;
document.head.appendChild(footerStyleSheet);

export default Footer;
