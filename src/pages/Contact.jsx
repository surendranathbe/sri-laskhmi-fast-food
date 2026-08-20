// src/pages/Contact.jsx
import React, { useState } from 'react';
import { Phone, MapPin, Navigation, Send, CheckCircle2, Clock } from 'lucide-react';

const Contact = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !phone.trim() || !message.trim()) {
      return setError('Please fill in all details.');
    }

    setSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="container section-padding" style={styles.pageContainer}>
      <div className="section-header">
        <h1 className="section-title">Contact Us</h1>
        <p className="section-subtitle">
          Sri Laxmi Fastfoods & Meals • శ్రీ లక్ష్మీ ఫాస్ట్ ఫుడ్స్ & మీల్స్
        </p>
      </div>

      <div style={styles.grid}>
        {/* Contact Info column */}
        <div style={styles.infoCol}>
          <h3 style={styles.sectionHeading}>Our Details</h3>

          <div style={styles.card}>
            <div style={styles.infoItem}>
              <Phone size={24} style={styles.icon} />
              <div>
                <h4 style={styles.infoTitle}>Phone Number</h4>
                <a href="tel:09948853089" style={styles.infoTextLink}>099488 53089</a>
              </div>
            </div>

            <div style={styles.infoItem}>
              <MapPin size={24} style={styles.icon} />
              <div>
                <h4 style={styles.infoTitle}>Restaurant Address</h4>
                <p style={styles.infoText}>
                  2/72, Kovuru Rd, Balaramaiah Thota, Santhosh Nagar, Kandukur, Andhra Pradesh 523105
                </p>
              </div>
            </div>

            <div style={styles.infoItem}>
              <Navigation size={24} style={styles.icon} />
              <div>
                <h4 style={styles.infoTitle}>Google Maps Plus Code</h4>
                <p style={styles.infoTextHighlight}>6V9X+WJ Kandukur, Andhra Pradesh</p>
              </div>
            </div>

            <div style={styles.infoItem}>
              <Clock size={24} style={styles.icon} />
              <div>
                <h4 style={styles.infoTitle}>Service Options</h4>
                <p style={styles.infoText}>Dine-in • Drive-through • Delivery</p>
              </div>
            </div>
          </div>
          
          {/* Styled Mock Google Map */}
          <div style={styles.mapContainer}>
            <div style={styles.mapPlacard}>
              <MapPin size={32} color="#9e2a2b" fill="#d4af37" />
              <div>
                <strong style={{ display: 'block', color: '#2e1e1c' }}>Sri Laxmi Fastfoods</strong>
                <span style={{ fontSize: '11px', color: '#6e5e5c' }}>Kovuru Road, Kandukur</span>
              </div>
            </div>
            <div style={styles.mapBg}></div>
          </div>
        </div>

        {/* Feedback form column */}
        <div style={styles.formCol}>
          <h3 style={styles.sectionHeading}>Send Feedback or Query</h3>

          {submitted ? (
            <div style={styles.successBox}>
              <CheckCircle2 size={40} style={{ color: '#2d6a4f', marginBottom: '12px' }} />
              <h4 style={{ color: '#2d6a4f', fontWeight: '700' }}>Message Sent Successfully!</h4>
              <p style={{ color: '#6e5e5c', fontSize: '14px', marginTop: '4px' }}>
                Thank you for reaching out. We appreciate your valuable suggestions.
              </p>
              <button onClick={() => setSubmitted(false)} className="btn btn-outline" style={{ marginTop: '20px' }}>
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={styles.formCard}>
              {error && <div style={styles.errorText}>{error}</div>}
              
              <div className="form-group">
                <label className="form-label" htmlFor="cntName">Your Name</label>
                <input
                  id="cntName"
                  type="text"
                  className="form-input"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cntMob">Phone Number</label>
                <input
                  id="cntMob"
                  type="tel"
                  className="form-input"
                  placeholder="Your 10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cntMsg">Message / Suggestion</label>
                <textarea
                  id="cntMsg"
                  className="form-input"
                  rows="5"
                  placeholder="Type your review, order query, or suggestion here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary" style={styles.submitBtn}>
                <Send size={16} /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  pageContainer: {
    minHeight: '80vh',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr',
    gap: '40px',
    alignItems: 'flex-start',
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  sectionHeading: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '22px',
    fontWeight: '700',
    marginBottom: '16px',
    color: '#2e1e1c',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 2px 8px rgba(62,39,35,0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  infoItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
  },
  icon: {
    color: '#d4af37',
    marginTop: '4px',
  },
  infoTitle: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#6e5e5c',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '2px',
  },
  infoText: {
    fontSize: '15px',
    color: '#2e1e1c',
    lineHeight: '1.5',
  },
  infoTextLink: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#9e2a2b',
  },
  infoTextHighlight: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#2d6a4f',
  },
  mapContainer: {
    height: '220px',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    overflow: 'hidden',
    position: 'relative',
    boxShadow: '0 2px 8px rgba(62,39,35,0.04)',
  },
  mapBg: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e8dfd5',
    backgroundImage: 'radial-gradient(#d4af37 1px, transparent 0), radial-gradient(#9e2a2b 1.5px, transparent 0)',
    backgroundSize: '30px 30px',
    backgroundPosition: '0 0, 15px 15px',
    opacity: 0.15,
  },
  mapPlacard: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    backgroundColor: '#ffffff',
    padding: '12px 20px',
    borderRadius: '8px',
    border: '1px solid #d4af37',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    zIndex: 10,
  },
  formCol: {},
  formCard: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 2px 8px rgba(62,39,35,0.04)',
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '15px',
    marginTop: '12px',
  },
  successBox: {
    backgroundColor: '#ffffff',
    border: '2px solid #2d6a4f',
    padding: '40px 24px',
    borderRadius: '12px',
    textAlign: 'center',
  },
  errorText: {
    backgroundColor: '#f8d7da',
    color: '#842029',
    padding: '10px 12px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '14px',
    fontWeight: '600',
  }
};

// Add responsive script updates
const contactStyles = document.createElement("style");
contactStyles.innerText = `
  @media (max-width: 768px) {
    div[style*="grid"] {
      grid-template-columns: 1fr !important;
      gap: 30px !important;
    }
  }
`;
document.head.appendChild(contactStyles);

export default Contact;
