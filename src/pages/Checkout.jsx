// src/pages/Checkout.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { ShieldCheck, Truck, ShoppingBag, Landmark, User, Phone, CheckCircle2 } from 'lucide-react';

const Checkout = () => {
  const { cartItems, orderType, tableNumber, subtotal, deliveryCharge, total, clearCart } = useCart();
  const navigate = useNavigate();

  // Form Fields
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [paymentOption, setPaymentOption] = useState('Cash on Delivery');
  
  // Dine-in table fallback if not ordering from QR code scan
  const [manualTableNumber, setManualTableNumber] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const activeTable = tableNumber || manualTableNumber;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!customerName.trim()) return setError('Please enter your name.');
    if (!mobileNumber.trim() || mobileNumber.length < 10) return setError('Please enter a valid 10-digit mobile number.');
    
    if (orderType === 'Delivery' && !address.trim()) {
      return setError('Please enter your delivery address.');
    }

    if (orderType === 'Dine-in' && !activeTable) {
      return setError('Please specify your Table Number.');
    }

    setLoading(true);

    const orderData = {
      customerName,
      mobileNumber,
      orderType,
      tableNumber: orderType === 'Dine-in' ? activeTable : null,
      address: orderType === 'Delivery' ? address : null,
      landmark: orderType === 'Delivery' ? landmark : null,
      items: cartItems,
      subtotal,
      deliveryCharge,
      total,
      paymentOption
    };

    const newOrder = await orderService.create(orderData);

    if (newOrder) {
      clearCart();
      // Redirect to orders tracking page with new order ID
      navigate(`/orders?id=${newOrder.id}&placed=true`);
    } else {
      setError('Could not process order. Please try again.');
    }
    setLoading(false);
  };

  if (cartItems.length === 0) {
    return (
      <div className="container section-padding" style={{ textAlign: 'center' }}>
        <CheckCircle2 size={48} style={{ color: '#2d6a4f', marginBottom: '16px' }} />
        <h2>Your Cart is Empty</h2>
        <p style={{ color: '#6e5e5c', margin: '8px 0 24px 0' }}>Add items from the menu before checking out.</p>
        <button onClick={() => navigate('/menu')} className="btn btn-primary">Go to Menu</button>
      </div>
    );
  }

  return (
    <div className="container section-padding" style={styles.pageContainer}>
      <h1 className="section-title" style={{ textAlign: 'left', marginBottom: '32px' }}>Checkout</h1>

      {error && <div style={styles.errorBox}>{error}</div>}

      <div style={styles.grid}>
        {/* Checkout Form */}
        <form onSubmit={handleSubmit} style={styles.formContainer}>
          <h3 style={styles.sectionHeading}>Contact Details</h3>
          
          <div className="form-group">
            <label className="form-label" htmlFor="custName">Customer Name *</label>
            <div style={styles.inputWrapper}>
              <User size={16} style={styles.inputIcon} />
              <input
                id="custName"
                type="text"
                className="form-input"
                placeholder="Enter your full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="mobNum">Mobile Number *</label>
            <div style={styles.inputWrapper}>
              <Phone size={16} style={styles.inputIcon} />
              <input
                id="mobNum"
                type="tel"
                className="form-input"
                placeholder="10-digit mobile number"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                required
                style={{ paddingLeft: '40px' }}
              />
            </div>
          </div>

          {/* Conditional Delivery Address */}
          {orderType === 'Delivery' && (
            <>
              <h3 style={styles.sectionHeading}>Delivery Address</h3>
              
              <div className="form-group">
                <label className="form-label" htmlFor="addr">Street Address / House No *</label>
                <textarea
                  id="addr"
                  className="form-input"
                  rows="3"
                  placeholder="Complete door address in Kandukur"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="landmark">Landmark (Optional)</label>
                <div style={styles.inputWrapper}>
                  <Landmark size={16} style={styles.inputIcon} />
                  <input
                    id="landmark"
                    type="text"
                    className="form-input"
                    placeholder="Near school, temple, or shop"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    style={{ paddingLeft: '40px' }}
                  />
                </div>
              </div>
            </>
          )}

          {/* Conditional Table Number (for Dine-in fallback) */}
          {orderType === 'Dine-in' && !tableNumber && (
            <>
              <h3 style={styles.sectionHeading}>Table Information</h3>
              <div className="form-group">
                <label className="form-label" htmlFor="tableNo">Specify Table Number *</label>
                <select
                  id="tableNo"
                  value={manualTableNumber}
                  onChange={(e) => setManualTableNumber(e.target.value)}
                  className="form-select"
                  required
                >
                  <option value="">-- Select Table --</option>
                  <option value="01">Table 01</option>
                  <option value="02">Table 02</option>
                  <option value="03">Table 03</option>
                  <option value="04">Table 04</option>
                  <option value="05">Table 05</option>
                </select>
              </div>
            </>
          )}

          {orderType === 'Dine-in' && tableNumber && (
            <div style={styles.qrTableAlert}>
              Ordering for table <strong>{tableNumber}</strong> detected from QR code scan.
            </div>
          )}

          {/* Payment Method */}
          <h3 style={styles.sectionHeading}>Payment Option</h3>
          <div style={styles.paymentContainer}>
            <label style={paymentOption === 'Cash on Delivery' ? styles.paymentLabelActive : styles.paymentLabel}>
              <input
                type="radio"
                name="payment"
                value="Cash on Delivery"
                checked={paymentOption === 'Cash on Delivery'}
                onChange={(e) => setPaymentOption(e.target.value)}
                style={styles.radio}
              />
              <div>
                <strong style={{ display: 'block' }}>
                  {orderType === 'Dine-in' ? 'Pay at Cashier' : 'Cash on Delivery'}
                </strong>
                <span style={{ fontSize: '12px', color: '#6e5e5c' }}>
                  {orderType === 'Dine-in' ? 'Pay at counter after dining.' : 'Pay cash when rider arrives.'}
                </span>
              </div>
            </label>

            <label style={paymentOption === 'Online Payment' ? styles.paymentLabelActive : styles.paymentLabel}>
              <input
                type="radio"
                name="payment"
                value="Online Payment"
                checked={paymentOption === 'Online Payment'}
                onChange={(e) => setPaymentOption(e.target.value)}
                style={styles.radio}
              />
              <div>
                <strong style={{ display: 'block' }}>UPI / Netbanking (Simulation)</strong>
                <span style={{ fontSize: '12px', color: '#6e5e5c' }}>
                  Test online checkouts instantly (simulated).
                </span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={styles.submitBtn}
          >
            {loading ? 'Processing Order...' : `Place Order (Total: ₹${total})`}
          </button>
        </form>

        {/* Order Items Review */}
        <div style={styles.reviewContainer}>
          <h3 style={styles.reviewTitle}>Review Your Order</h3>
          
          <div style={styles.itemsList}>
            {cartItems.map((item) => (
              <div key={item.id} style={styles.itemRow}>
                <span>{item.name} <strong style={{ color: '#6e5e5c' }}>x{item.quantity}</strong></span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div style={styles.calcBox}>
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
              <span>Total Amount</span>
              <span>₹{total}</span>
            </div>
          </div>

          <div style={styles.securityNote}>
            <ShieldCheck size={18} style={{ color: '#2d6a4f', flexShrink: 0 }} />
            <span>Sri Laxmi Digital Checkout. UPI details are fully simulated.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  pageContainer: {
    minHeight: '80vh',
  },
  errorBox: {
    backgroundColor: '#f8d7da',
    color: '#842029',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '24px',
    border: '1px solid #f5c2c7',
    fontWeight: '600',
    fontSize: '14px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr',
    gap: '32px',
    alignItems: 'flex-start',
  },
  formContainer: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(62,39,35,0.05)',
    border: '1px solid #e8dfd5',
  },
  sectionHeading: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '18px',
    fontWeight: '700',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '8px',
    marginBottom: '16px',
    color: '#2e1e1c',
    marginTop: '20px',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    color: '#a89c9a',
  },
  qrTableAlert: {
    backgroundColor: '#eaf5eb',
    color: '#2d6a4f',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '20px',
    border: '1px solid rgba(45, 106, 79, 0.2)',
  },
  paymentContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '24px',
  },
  paymentLabel: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '14px',
    borderRadius: '8px',
    border: '1px solid #e8dfd5',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  paymentLabelActive: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '14px',
    borderRadius: '8px',
    border: '2px solid #9e2a2b',
    backgroundColor: '#fbebeb',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  radio: {
    accentColor: '#9e2a2b',
    marginTop: '4px',
  },
  submitBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
    marginTop: '12px',
  },
  reviewContainer: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(62,39,35,0.05)',
    border: '1px solid #e8dfd5',
  },
  reviewTitle: {
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '20px',
    color: '#2e1e1c',
    fontFamily: '"Playfair Display", serif',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '12px',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '24px',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#2e1e1c',
  },
  calcBox: {
    backgroundColor: '#FAF6F0',
    padding: '16px',
    borderRadius: '8px',
    marginBottom: '20px',
  },
  calcRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: '#6e5e5c',
    marginBottom: '8px',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e8dfd5',
    margin: '12px 0',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '16px',
    fontWeight: '800',
    color: '#9e2a2b',
  },
  securityNote: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#6e5e5c',
    backgroundColor: '#eaf5eb',
    padding: '10px 12px',
    borderRadius: '8px',
  }
};

// Add responsive stylesheet adjustments for checkout layout
const checkoutStyles = document.createElement("style");
checkoutStyles.innerText = `
  @media (max-width: 900px) {
    div[style*="grid"] {
      grid-template-columns: 1fr !important;
    }
  }
`;
document.head.appendChild(checkoutStyles);

export default Checkout;
