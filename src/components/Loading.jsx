// src/components/Loading.jsx
import React from 'react';

const Loading = ({ message = 'Loading deliciousness...' }) => {
  return (
    <div style={styles.container}>
      <div style={styles.spinner}></div>
      <p style={styles.text}>{message}</p>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '250px',
    padding: '40px',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #fbebeb',
    borderTop: '4px solid #9e2a2b',
    borderRight: '4px solid #d4af37',
    borderRadius: '50%',
    animation: 'sli-spin 1s linear infinite',
  },
  text: {
    marginTop: '16px',
    fontWeight: '600',
    color: '#6e5e5c',
    fontSize: '15px',
  }
};

// Add standard keyframes to head
const style = document.createElement('style');
style.innerText = `
  @keyframes sli-spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

export default Loading;
