// src/pages/About.jsx
import React from 'react';
import { Star, MapPin, Phone, Clock, Award, Users, Heart } from 'lucide-react';
import heroImage from '../assets/images/banner-1.png';

const About = () => {
  return (
    <div style={styles.pageContainer}>
      {/* Page Header Banner */}
      <div style={styles.headerBanner}>
        <div className="container" style={styles.headerFlex}>
          <h1 style={styles.headerTitle}>Our Story</h1>
          <p style={styles.headerSubtitle}>Serving Authentic Fastfoods & Meals in Kandukur since years</p>
        </div>
      </div>

      <div className="container section-padding">
        {/* Core Description Grid */}
        <div style={styles.gridSection}>
          <div style={styles.descCol}>
            <div style={styles.badge}>ABOUT SRI LAXMI</div>
            <h2 style={styles.sectionTitle}>శ్రీ లక్ష్మీ ఫాస్ట్ ఫుడ్స్ & మీల్స్</h2>
            <p style={styles.paragraph}>
              Welcome to <strong>Sri Laxmi Fastfoods & Meals</strong>, the culinary heart of Kandukur, Andhra Pradesh. We specialize in bringing you local South Indian favorites cooked with premium ingredients, traditional spice ratios, and unmatched love.
            </p>
            <p style={styles.paragraph}>
              Whether you are stopping by for a crispy morning Masala Dosa, enjoying a heavy South Indian Meals platter for lunch, or grabbing quick street-style noodles and parotta in the evening, we ensure that every single dish leaves you with great memories.
            </p>
            <div style={styles.credentialsGrid}>
              <div style={styles.credCard}>
                <Star size={24} color="#d4af37" fill="#d4af37" />
                <div>
                  <h4 style={styles.credTitle}>4.1 Stars Rated</h4>
                  <p style={styles.credText}>Based on 228 Google Reviews</p>
                </div>
              </div>
              <div style={styles.credCard}>
                <Award size={24} color="#d4af37" />
                <div>
                  <h4 style={styles.credTitle}>Hygiene First</h4>
                  <p style={styles.credText}>Fresh oils & natural spices</p>
                </div>
              </div>
            </div>
          </div>
          
          <div style={styles.imgCol}>
            <img src={heroImage} alt="Restaurant Table Platter" style={styles.aboutImg} />
          </div>
        </div>

        {/* Brand Values */}
        <div style={styles.valuesSection}>
          <h3 style={styles.valuesTitle}>Our Core Pillars</h3>
          <div style={styles.valuesGrid}>
            <div style={styles.valueCard}>
              <Heart size={32} color="#9e2a2b" />
              <h4 style={styles.valueName}>Pure Taste</h4>
              <p style={styles.valueDesc}>We follow grandmother-inspired traditional recipes without artificial taste enhancers.</p>
            </div>
            <div style={styles.valueCard}>
              <Users size={32} color="#2d6a4f" />
              <h4 style={styles.valueName}>Fast & Digital</h4>
              <p style={styles.valueDesc}>From instant table QR menus to lightning-fast home deliveries, we make food tech seamless.</p>
            </div>
            <div style={styles.valueCard}>
              <Clock size={32} color="#d4af37" />
              <h4 style={styles.valueName}>Open All Day</h4>
              <p style={styles.valueDesc}>From 7:00 AM breakfast cravings up to late night fast-food dinners, we are here for you.</p>
            </div>
          </div>
        </div>

        {/* Contact/Info Row */}
        <div style={styles.infoRow}>
          <div style={styles.infoCard}>
            <MapPin size={20} color="#9e2a2b" />
            <div>
              <h5 style={styles.infoTitle}>Address Location</h5>
              <p style={styles.infoText}>2/72, Kovuru Rd, Santhosh Nagar, Kandukur, AP 523105</p>
            </div>
          </div>
          <div style={styles.infoCard}>
            <Phone size={20} color="#9e2a2b" />
            <div>
              <h5 style={styles.infoTitle}>Call for Reservations</h5>
              <p style={styles.infoText}>099488 53089</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  pageContainer: {
    backgroundColor: '#faf6f0',
    minHeight: '80vh',
  },
  headerBanner: {
    backgroundColor: '#2e1e1c',
    backgroundImage: 'radial-gradient(circle at center, #3e2c2a 0%, #2e1e1c 100%)',
    color: '#FAF6F0',
    padding: '60px 0',
    textAlign: 'center',
    borderBottom: '3px solid #d4af37',
  },
  headerTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '38px',
    fontWeight: '800',
    color: '#d4af37',
    marginBottom: '8px',
  },
  headerSubtitle: {
    fontSize: '16px',
    color: '#c4b8b6',
  },
  gridSection: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1fr',
    gap: '48px',
    alignItems: 'center',
    marginBottom: '64px',
    marginTop: '32px',
  },
  descCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(158, 42, 43, 0.1)',
    color: '#9e2a2b',
    padding: '6px 12px',
    borderRadius: '100px',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '1px',
  },
  sectionTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '32px',
    color: '#2e1e1c',
    fontWeight: '800',
  },
  paragraph: {
    fontSize: '15px',
    lineHeight: '1.7',
    color: '#4e3e3c',
  },
  credentialsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginTop: '10px',
  },
  credCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#ffffff',
    padding: '16px',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 4px 12px rgba(62, 39, 35, 0.03)',
  },
  credTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#2e1e1c',
  },
  credText: {
    fontSize: '11px',
    color: '#6e5e5c',
    marginTop: '2px',
  },
  imgCol: {
    display: 'flex',
    justifyContent: 'center',
  },
  aboutImg: {
    width: '100%',
    maxHeight: '380px',
    objectFit: 'cover',
    borderRadius: '20px',
    border: '3px solid #d4af37',
    boxShadow: '0 12px 30px rgba(0,0,0,0.15)',
  },
  valuesSection: {
    borderTop: '1px solid #e8dfd5',
    paddingTop: '48px',
    marginBottom: '48px',
  },
  valuesTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '26px',
    fontWeight: '700',
    color: '#2e1e1c',
    textAlign: 'center',
    marginBottom: '36px',
  },
  valuesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '24px',
  },
  valueCard: {
    backgroundColor: '#ffffff',
    padding: '30px 24px',
    borderRadius: '16px',
    border: '1px solid #e8dfd5',
    textAlign: 'center',
    boxShadow: '0 4px 15px rgba(62,39,35,0.02)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  valueName: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#2e1e1c',
  },
  valueDesc: {
    fontSize: '13px',
    lineHeight: '1.5',
    color: '#6e5e5c',
  },
  infoRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '24px',
    justifyContent: 'center',
    borderTop: '1px solid #e8dfd5',
    paddingTop: '32px',
  },
  infoCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#ffffff',
    padding: '16px 24px',
    borderRadius: '10px',
    border: '1px solid #e8dfd5',
  },
  infoTitle: {
    fontSize: '12px',
    color: '#6e5e5c',
    fontWeight: '600',
  },
  infoText: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#2e1e1c',
    marginTop: '2px',
  },
};

export default About;
