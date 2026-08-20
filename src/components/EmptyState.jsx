// src/components/EmptyState.jsx
import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({ 
  title = 'No items found', 
  message = 'We couldn\'t find anything here right now.', 
  icon: Icon = Inbox,
  actionText, 
  onActionClick 
}) => {
  return (
    <div style={styles.container}>
      <div style={styles.iconContainer}>
        <Icon size={48} style={styles.icon} />
      </div>
      <h3 style={styles.title}>{title}</h3>
      <p style={styles.message}>{message}</p>
      {actionText && onActionClick && (
        <button onClick={onActionClick} className="btn btn-primary" style={styles.btn}>
          {actionText}
        </button>
      )}
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    textAlign: 'center',
    maxWidth: '400px',
    margin: '0 auto',
  },
  iconContainer: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: '#FAF6F0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
    border: '2px dashed #e8dfd5',
  },
  icon: {
    color: '#d4af37',
  },
  title: {
    fontSize: '22px',
    fontWeight: '700',
    marginBottom: '8px',
    color: '#2e1e1c',
  },
  message: {
    color: '#6e5e5c',
    fontSize: '14px',
    marginBottom: '24px',
    lineHeight: '1.5',
  },
  btn: {
    padding: '10px 20px',
    fontSize: '14px',
  }
};

export default EmptyState;
