// src/pages/Cart.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';
import EmptyState from '../components/EmptyState';
import { ShoppingBag, ChevronRight, Trash2, ArrowLeft, Info } from 'lucide-react';

const Cart = () => {
  const { 
    cartItems, 
    subtotal, 
    deliveryCharge, 
    total, 
    orderType, 
    setOrderType, 
    clearCart,
    tableNumber
  } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="container section-padding">
        <EmptyState
          title="Your Cart is Empty"
          message="You haven't added any delicious food to your cart yet. Check out our menu to select your favorites!"
          icon={ShoppingBag}
          actionText="Browse Menu"
          onActionClick={() => navigate('/menu')}
        />
      </div>
    );
  }

  return (
    <div className="container section-padding" style={styles.pageContainer}>
      <h1 className="section-title" style={{ textAlign: 'left', marginBottom: '32px' }}>Shopping Cart</h1>
      
      <div style={styles.contentFlex}>
        {/* Cart Items List */}
        <div style={styles.itemsListContainer}>
          <div style={styles.headerRow}>
            <span>Item Details</span>
            <span style={{ marginLeft: 'auto', marginRight: '68px' }}>Quantity</span>
            <span>Total</span>
          </div>

          <div style={styles.itemsWrapper}>
            {cartItems.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          <div style={styles.actionButtons}>
            <Link to="/menu" style={styles.backBtn}>
              <ArrowLeft size={16} /> Continue Adding Food
            </Link>
            <button onClick={clearCart} style={styles.clearBtn}>
              <Trash2 size={16} /> Clear Shopping Cart
            </button>
          </div>
        </div>

        {/* Order Details & Summary Card */}
        <div style={styles.summaryCard}>
          <h3 style={styles.summaryTitle}>Order Summary</h3>

          {/* Order Type Selection */}
          <div style={styles.section}>
            <label className="form-label">Choose Order Type</label>
            <div style={styles.typeButtons}>
              {['Delivery', 'Takeaway', 'Dine-in'].map((type) => (
                <button
                  key={type}
                  onClick={() => setOrderType(type)}
                  style={{
                    ...styles.typeBtn,
                    backgroundColor: orderType === type ? '#9e2a2b' : '#ffffff',
                    color: orderType === type ? '#ffffff' : '#2e1e1c',
                    borderColor: orderType === type ? '#9e2a2b' : '#e8dfd5',
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
            {orderType === 'Dine-in' && (
              <div style={styles.infoAlert}>
                <Info size={16} style={{ flexShrink: 0 }} />
                <span>
                  {tableNumber ? (
                    <>Ordering for <strong>Table {tableNumber}</strong> via QR Scan.</>
                  ) : (
                    <>You will select your table number during checkout.</>
                  )}
                </span>
              </div>
            )}
          </div>

          {/* Calculation Details */}
          <div style={styles.calcSection}>
            <div style={styles.calcRow}>
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            
            {orderType === 'Delivery' ? (
              <div style={styles.calcRow}>
                <span>Delivery Charge</span>
                <span>₹{deliveryCharge}</span>
              </div>
            ) : (
              <div style={styles.calcRow}>
                <span style={{ color: '#2d6a4f' }}>Dine-in/Takeaway Discount</span>
                <span style={{ color: '#2d6a4f' }}>No Delivery Fee</span>
              </div>
            )}
            
            <div style={styles.divider}></div>
            
            <div style={styles.totalRow}>
              <span>Grand Total</span>
              <span>₹{total}</span>
            </div>
          </div>

          <button 
            onClick={() => navigate('/checkout')} 
            className="btn btn-primary" 
            style={styles.checkoutBtn}
          >
            Proceed to Checkout <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  pageContainer: {
    minHeight: '80vh',
  },
  contentFlex: {
    display: 'flex',
    gap: '32px',
    alignItems: 'flex-start',
  },
  itemsListContainer: {
    flexGrow: 2,
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(62,39,35,0.05)',
    border: '1px solid #e8dfd5',
  },
  headerRow: {
    display: 'flex',
    fontSize: '13px',
    fontWeight: '700',
    color: '#6e5e5c',
    textTransform: 'uppercase',
    paddingBottom: '12px',
    borderBottom: '2px solid #e8dfd5',
    marginBottom: '8px',
  },
  itemsWrapper: {
    marginBottom: '24px',
  },
  actionButtons: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#9e2a2b',
  },
  clearBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '600',
    color: '#a89c9a',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    transition: 'color 0.2s',
  },
  summaryCard: {
    flexGrow: 1,
    minWidth: '320px',
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(62,39,35,0.05)',
    border: '1px solid #e8dfd5',
    position: 'sticky',
    top: '100px',
  },
  summaryTitle: {
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '20px',
    color: '#2e1e1c',
    fontFamily: '"Playfair Display", serif',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '12px',
  },
  section: {
    marginBottom: '24px',
  },
  typeButtons: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
    marginTop: '8px',
  },
  typeBtn: {
    padding: '8px 4px',
    fontSize: '12px',
    fontWeight: '600',
    borderRadius: '6px',
    border: '1px solid',
    cursor: 'pointer',
    textAlign: 'center',
  },
  infoAlert: {
    display: 'flex',
    gap: '8px',
    backgroundColor: '#fefcf3',
    color: '#664d03',
    padding: '10px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    border: '1px solid rgba(212, 175, 55, 0.2)',
    marginTop: '12px',
    lineHeight: '1.4',
  },
  calcSection: {
    backgroundColor: '#FAF6F0',
    padding: '16px',
    borderRadius: '8px',
    marginBottom: '24px',
  },
  calcRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#6e5e5c',
    marginBottom: '10px',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e8dfd5',
    margin: '12px 0',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '18px',
    fontWeight: '800',
    color: '#9e2a2b',
  },
  checkoutBtn: {
    width: '100%',
    padding: '14px 20px',
  }
};

// Add responsive adjustments for cart layout
const cartStyles = document.createElement("style");
cartStyles.innerText = `
  @media (max-width: 900px) {
    div[style*="contentFlex"] {
      flex-direction: column !important;
      align-items: stretch !important;
    }
    div[style*="summaryCard"] {
      position: static !important;
      min-width: 100% !important;
    }
  }
  @media (max-width: 480px) {
    div[style*="headerRow"] {
      display: none !important;
    }
  }
`;
document.head.appendChild(cartStyles);

export default Cart;
