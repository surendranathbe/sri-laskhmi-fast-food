// src/pages/NotFound.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.iconCircle}>
          <Utensils size={40} style={styles.icon} />
        </div>
        <h1 style={styles.title}>404</h1>
        <h2 style={styles.subtitle}>Delicious Page Not Found!</h2>
        <p style={styles.text}>
          Oops! The digital recipe you are looking for does not exist or has been eaten by someone else. Let's get you back to our main menu.
        </p>
        <button onClick={() => navigate('/')} className="btn btn-primary" style={styles.btn}>
          Back to Home
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '75vh',
    textAlign: 'center',
    padding: '0 24px',
  },
  content: {
    maxWidth: '480px',
    backgroundColor: '#ffffff',
    padding: '40px',
    borderRadius: '16px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 4px 16px rgba(62,39,35,0.06)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  iconCircle: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: '#fbebeb',
    color: '#9e2a2b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '24px',
  },
  icon: {},
  title: {
    fontSize: '72px',
    fontWeight: '800',
    color: '#9e2a2b',
    lineHeight: '1',
    fontFamily: '"Playfair Display", serif',
  },
  subtitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#2e1e1c',
    marginTop: '12px',
    marginBottom: '8px',
  },
  text: {
    color: '#6e5e5c',
    fontSize: '14px',
    lineHeight: '1.6',
    marginBottom: '24px',
  },
  btn: {
    padding: '12px 24px',
  }
};

export default NotFound;
