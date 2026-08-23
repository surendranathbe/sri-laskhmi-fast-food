// src/pages/Checkout.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/orderService';
import { ShieldCheck, Truck, ShoppingBag, Landmark, User, Phone, CheckCircle2 } from 'lucide-react';

// Premium SVG Icons for Payment Gateways
export const getPaymentIcon = (option, size = 18) => {
  switch (option) {
    case 'PhonePe':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ verticalAlign: 'middle', marginRight: '6px', flexShrink: 0 }}>
          <circle cx="12" cy="12" r="12" fill="#5f259f" />
          <path d="M12 5v14M8 9h8M8 13h6" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Google Pay':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ verticalAlign: 'middle', marginRight: '6px', flexShrink: 0 }}>
          <rect width="24" height="24" rx="5" fill="#ffffff" stroke="#e8dfd5" strokeWidth="1" />
          <path d="M4 8h4v8H4z" fill="#4285F4" />
          <path d="M8 8h4v8H8z" fill="#34A853" />
          <path d="M12 8h4v8h-4z" fill="#FBBC05" />
          <path d="M16 8h4v8h-4z" fill="#EA4335" />
        </svg>
      );
    case 'Paytm':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ verticalAlign: 'middle', marginRight: '6px', flexShrink: 0 }}>
          <rect width="24" height="24" rx="5" fill="#00baf2" />
          <text x="3" y="15" fill="#ffffff" fontSize="8" fontWeight="bold" fontFamily="sans-serif">Paytm</text>
        </svg>
      );
    case 'UPI':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ verticalAlign: 'middle', marginRight: '6px', flexShrink: 0 }}>
          <rect width="24" height="24" rx="5" fill="#0ea5e9" />
          <text x="4" y="15" fill="#ffffff" fontSize="9" fontWeight="bold" fontFamily="sans-serif">UPI</text>
        </svg>
      );
    case 'Credit/Debit Card':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ verticalAlign: 'middle', marginRight: '6px', flexShrink: 0 }}>
          <rect width="24" height="24" rx="5" fill="#2b2b2b" />
          <rect x="3" y="6" width="18" height="12" rx="2" fill="#d4af37" />
          <line x1="3" y1="9" x2="21" y2="9" stroke="#2b2b2b" strokeWidth="2" />
        </svg>
      );
    case 'Cash on Delivery (COD)':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ verticalAlign: 'middle', marginRight: '6px', flexShrink: 0 }}>
          <rect width="24" height="24" rx="5" fill="#2d6a4f" />
          <circle cx="12" cy="12" r="5" fill="#ffffff" opacity="0.3" />
          <text x="8" y="16" fill="#ffffff" fontSize="12" fontWeight="bold" fontFamily="sans-serif">₹</text>
        </svg>
      );
    default:
      return null;
  }
};

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const { cartItems, orderType, tableNumber, subtotal, deliveryCharge, total, clearCart } = useCart();
  const navigate = useNavigate();

  // Form Fields
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [paymentOption, setPaymentOption] = useState('Cash on Delivery (COD)');
  const [manualTableNumber, setManualTableNumber] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const activeTable = tableNumber || manualTableNumber;

  const handleCheckoutClick = async (e) => {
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

    // Direct checkout for COD or Dine-in (postpaid table order)
    if (paymentOption === 'Cash on Delivery (COD)' || orderType === 'Dine-in') {
      triggerOrderSubmit('Pending');
    } else {
      // Real Razorpay online checkout flow
      setLoading(true);
      try {
        const isScriptLoaded = await loadRazorpayScript();
        if (!isScriptLoaded) {
          setLoading(false);
          return setError('Failed to load payment gateway. Please check your internet connection.');
        }

        // Call backend server to create Razorpay Order securely
        const orderResponse = await fetch('/api/payment/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: total })
        });

        const orderData = await orderResponse.json();
        if (!orderData.success) {
          setLoading(false);
          const hint = orderData.error === 'Authentication failed'
            ? ' (Razorpay 401: Please check that your RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env are valid keys from razorpay.com).'
            : '';
          return setError(`Failed to initiate order transaction: ${orderData.error || 'Please try again.'}${hint}`);
        }

        const options = {
          key: orderData.key_id,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'Sri Lakshmi Fast Foods',
          description: `Online Food Order - ${customerName}`,
          order_id: orderData.id,
          handler: async function (response) {
            setLoading(true);
            try {
              // Call backend server to verify signature securely
              const verifyResponse = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                })
              });

              const verifyData = await verifyResponse.json();
              if (verifyData.success) {
                // Securely place order with verified status
                await triggerOrderSubmit('Successful', response.razorpay_order_id, response.razorpay_payment_id);
              } else {
                setLoading(false);
                setError('Payment signature verification failed. Secure check failed.');
              }
            } catch (err) {
              console.error('Verification error:', err);
              setLoading(false);
              setError('An error occurred while verifying payment. Please retry.');
            }
          },
          prefill: {
            name: customerName,
            contact: mobileNumber
          },
          theme: {
            color: '#9e2a2b'
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
              setError('Payment cancelled by customer.');
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err) {
        console.error('Payment gateway error:', err);
        setLoading(false);
        setError('Error initiating payment gateway. Make sure backend payment server is running.');
      }
    }
  };

  const triggerOrderSubmit = async (pStatus, gatewayOrderId = null, transactionId = null) => {
    setLoading(true);
    setError('');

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
      paymentOption: orderType === 'Dine-in' ? 'Pay Later (Dine-in)' : paymentOption,
      paymentStatus: pStatus,
      gatewayOrderId,
      transactionId
    };

    const newOrder = await orderService.create(orderData);

    if (newOrder) {
      clearCart();
      // Notify parent layout tabs instantly
      window.dispatchEvent(new StorageEvent('storage', { key: 'sli_orders' }));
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

  const paymentMethodsList = [
    'PhonePe',
    'Google Pay',
    'Paytm',
    'UPI',
    'Credit/Debit Card',
    'Cash on Delivery (COD)'
  ];

  return (
    <div className="container section-padding" style={styles.pageContainer}>
      <h1 className="section-title" style={{ textAlign: 'left', marginBottom: '32px' }}>Checkout</h1>

      {error && <div style={styles.errorBox}>{error}</div>}

      <div style={styles.grid}>
        {/* Checkout Form */}
        <form onSubmit={handleCheckoutClick} style={styles.formContainer}>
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
                  <option value="06">Table 06</option>
                  <option value="07">Table 07</option>
                  <option value="08">Table 08</option>
                  <option value="09">Table 09</option>
                  <option value="10">Table 10</option>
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
          {orderType !== 'Dine-in' ? (
            <>
              <h3 style={styles.sectionHeading}>Payment Option</h3>
              <div style={styles.paymentContainer}>
                {paymentMethodsList.map((opt) => (
                  <label 
                    key={opt}
                    style={paymentOption === opt ? styles.paymentLabelActive : styles.paymentLabel}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={opt}
                      checked={paymentOption === opt}
                      onChange={(e) => setPaymentOption(e.target.value)}
                      style={styles.radio}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {getPaymentIcon(opt)}
                      <strong style={{ display: 'block', fontSize: '14px' }}>{opt}</strong>
                    </div>
                  </label>
                ))}
              </div>
            </>
          ) : (
            <div style={{
              backgroundColor: '#eaf5eb',
              color: '#2d6a4f',
              padding: '16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              marginBottom: '20px',
              border: '1px solid rgba(45, 106, 79, 0.2)',
              marginTop: '20px',
              textAlign: 'left'
            }}>
              🍽️ <strong>Dine-in Billing Rule:</strong> Payment is not required now. You can order multiple times during your meal. Request your combined total bill when you are done dining.
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={styles.submitBtn}
          >
            {loading ? 'Processing...' : orderType === 'Dine-in' ? `Confirm Dine-in Order (Total: ₹${total})` : paymentOption === 'Cash on Delivery (COD)' ? `Place Order (Total: ₹${total})` : `Pay Now (Total: ₹${total})`}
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
            <span>Sri Laxmi Digital Checkout. Payment transactions are secured.</span>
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
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    marginBottom: '24px',
    textAlign: 'left'
  },
  paymentLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #e8dfd5',
    cursor: 'pointer',
    backgroundColor: '#ffffff',
    transition: 'all 0.2s ease',
  },
  paymentLabelActive: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '11px 15px',
    borderRadius: '8px',
    border: '2px solid #9e2a2b',
    backgroundColor: '#fbebeb',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  radio: {
    accentColor: '#9e2a2b',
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
    textAlign: 'left'
  }
};

// Add responsive adjustments and keyframe animations for spinner
const globalStyles = document.createElement("style");
globalStyles.innerText = `
  @media (max-width: 768px) {
    div[style*="paymentContainer"] {
      grid-template-columns: 1fr !important;
    }
  }
`;
document.head.appendChild(globalStyles);

export default Checkout;
