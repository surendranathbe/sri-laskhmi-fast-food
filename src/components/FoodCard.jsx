// src/components/FoodCard.jsx
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '../context/CartContext';
import { Leaf, Flame, Plus, Check, User, Phone, MapPin, Landmark, Clock, X } from 'lucide-react';
import { orderService } from '../services/orderService';
import { getPaymentIcon } from '../pages/Checkout';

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

const FoodCard = ({ item }) => {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [orderType, setOrderType] = useState('Delivery');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [paymentOption, setPaymentOption] = useState('Cash on Delivery (COD)');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleAdd = () => {
    addToCart(item);
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
    }, 1500);
  };

  const handlePlaceOrderClick = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) return alert('Please enter your name.');
    if (!mobile.trim() || mobile.length < 10) return alert('Please enter a valid 10-digit mobile number.');
    if (orderType === 'Delivery' && !address.trim()) return alert('Please enter your delivery address.');

    const totalPayable = item.price * quantity + (orderType === 'Delivery' ? 40 : 0);

    // If Cash on Delivery, place order directly
    if (paymentOption === 'Cash on Delivery (COD)') {
      triggerOrderSubmit('Pending');
    } else {
      // Real Razorpay online checkout flow
      setSubmitting(true);
      try {
        const isScriptLoaded = await loadRazorpayScript();
        if (!isScriptLoaded) {
          setSubmitting(false);
          return setError('Failed to load payment gateway. Please check your internet connection.');
        }

        // Call backend server to create Razorpay Order securely
        const orderResponse = await fetch('/api/payment/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: totalPayable })
        });

        const orderData = await orderResponse.json();
        if (!orderData.success) {
          setSubmitting(false);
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
          description: `Direct Order - ${item.name} x${quantity}`,
          order_id: orderData.id,
          handler: async function (response) {
            setSubmitting(true);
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
                setSubmitting(false);
                setError('Payment signature verification failed. Secure check failed.');
              }
            } catch (err) {
              console.error('Verification error:', err);
              setSubmitting(false);
              setError('An error occurred while verifying payment. Please retry.');
            }
          },
          prefill: {
            name: name,
            contact: mobile
          },
          theme: {
            color: '#9e2a2b'
          },
          modal: {
            ondismiss: function () {
              setSubmitting(false);
              setError('Payment cancelled by customer.');
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err) {
        console.error('Payment gateway error:', err);
        setSubmitting(false);
        setError('Error initiating payment gateway. Make sure backend payment server is running.');
      }
    }
  };

  const triggerOrderSubmit = async (pStatus, gatewayOrderId = null, transactionId = null) => {
    setSubmitting(true);

    const deliveryCharge = orderType === 'Delivery' ? 40 : 0;
    const subtotal = item.price * quantity;
    const total = subtotal + deliveryCharge;

    const orderData = {
      customerName: name,
      mobileNumber: mobile,
      orderType,
      tableNumber: orderType === 'Dine-in' ? tableNumber : null,
      address: orderType === 'Delivery' ? address : null,
      landmark: orderType === 'Delivery' ? landmark : null,
      items: [
        {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: parseInt(quantity)
        }
      ],
      subtotal,
      deliveryCharge,
      total,
      paymentOption,
      paymentStatus: pStatus,
      gatewayOrderId,
      transactionId
    };

    const newOrder = await orderService.create(orderData);
    setSubmitting(false);

    if (newOrder) {
      alert(`Order placed successfully!\nOrder ID: #${newOrder.id}\nStatus: ${pStatus === 'Successful' ? 'Paid Online' : 'Cash on Delivery'}`);
      setIsModalOpen(false);
      
      // Trigger a storage update event so that the admin sidebar and dashboard sync in real-time
      window.dispatchEvent(new StorageEvent('storage', { key: 'sli_orders' }));
      
      // Reset form fields
      setName('');
      setMobile('');
      setAddress('');
      setLandmark('');
      setTableNumber('');
      setQuantity(1);
      setPaymentOption('Cash on Delivery (COD)');
    } else {
      setError('Could not process order. Please try again.');
    }
  };

  const paymentMethodsList = [
    'PhonePe',
    'Google Pay',
    'Paytm',
    'UPI',
    'Credit/Debit Card',
    'Cash on Delivery (COD)'
  ];

  const totalPayable = item.price * quantity + (orderType === 'Delivery' ? 40 : 0);

  return (
    <div className="card" style={styles.card}>
      {/* Food Image and Badges */}
      <div style={styles.imageContainer}>
        <img src={item.image} alt={item.name} style={styles.image} />
        <div style={styles.badgeOverlay}>
          {item.veg ? (
            <span className="badge badge-veg" style={styles.badge}>
              <Leaf size={12} fill="currentColor" /> Veg
            </span>
          ) : (
            <span className="badge badge-nonveg" style={styles.badge}>
              <Leaf size={12} fill="currentColor" /> Non-Veg
            </span>
          )}
          {item.spicy && (
            <span className="badge badge-danger" style={styles.badgeSpicy} title="Spicy">
              <Flame size={12} fill="currentColor" /> Spicy
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div style={styles.content}>
        <div style={styles.metaRow}>
          <span style={styles.category}>{item.category}</span>
          <span style={styles.price}>₹{item.price}</span>
        </div>
        <h3 style={styles.name}>{item.name}</h3>
        <p style={styles.description}>{item.description}</p>

        {/* Add Actions */}
        <div style={styles.actionRow}>
          {item.availability ? (
            <div style={styles.buttonGroup}>
              <button
                onClick={handleAdd}
                disabled={justAdded}
                className="btn btn-primary"
                style={justAdded ? styles.addButtonSuccess : styles.addButton}
              >
                {justAdded ? (
                  <>
                    <Check size={16} /> Added
                  </>
                ) : (
                  <>
                    <Plus size={16} /> Add to Cart
                  </>
                )}
              </button>

              <button
                onClick={() => setIsModalOpen(true)}
                className="btn btn-outline"
                style={styles.orderNowButton}
              >
                Order
              </button>
            </div>
          ) : (
            <button className="btn" disabled style={styles.outOfStockButton}>
              Out of Stock
            </button>
          )}
        </div>
      </div>

      {/* Direct Order Form Modal */}
      {isModalOpen && createPortal(
        <div style={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button style={styles.modalClose} onClick={() => setIsModalOpen(false)}>
              <X size={20} />
            </button>
            <h3 style={styles.modalTitle}>Order: {item.name}</h3>
            <p style={styles.modalSubtitle}>Please enter your details to place the order.</p>

            {error && (
              <div style={{
                backgroundColor: '#f8d7da',
                color: '#842029',
                padding: '10px 12px',
                borderRadius: '6px',
                marginBottom: '16px',
                fontSize: '13px',
                fontWeight: '600',
                border: '1px solid #f5c2c7'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handlePlaceOrderClick}>
              <div style={styles.formSectionHeading}>1. Contact Details</div>
              
              <div className="form-group">
                <label className="form-label" htmlFor="ordName">Full Name *</label>
                <div style={styles.inputWrapper}>
                  <User size={14} style={styles.inputIcon} />
                  <input
                    id="ordName"
                    type="text"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    style={{ paddingLeft: '36px' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ordMob">Mobile Number *</label>
                <div style={styles.inputWrapper}>
                  <Phone size={14} style={styles.inputIcon} />
                  <input
                    id="ordMob"
                    type="tel"
                    className="form-input"
                    placeholder="10-digit mobile number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    required
                    style={{ paddingLeft: '36px' }}
                  />
                </div>
              </div>

              <div style={styles.formSectionHeading}>2. Delivery Details</div>
              <div className="form-group">
                <label className="form-label" htmlFor="ordAddr">Delivery Address *</label>
                <textarea
                  id="ordAddr"
                  className="form-input"
                  rows="2"
                  placeholder="Street address in Kandukur"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ordLnd">Landmark (Optional)</label>
                <input
                  id="ordLnd"
                  type="text"
                  className="form-input"
                  placeholder="Near school, shop, temple"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ordQty">Quantity *</label>
                <div style={styles.quantityRow}>
                  <button 
                    type="button" 
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    style={styles.qtyBtn}
                  >-</button>
                  <span style={styles.qtyVal}>{quantity}</span>
                  <button 
                    type="button" 
                    onClick={() => setQuantity(q => q + 1)}
                    style={styles.qtyBtn}
                  >+</button>
                  <span style={styles.priceCalc}>₹{item.price * quantity}</span>
                </div>
              </div>

              <div style={styles.formSectionHeading}>3. Payment Method</div>
              <div style={styles.paymentOptionsList}>
                {paymentMethodsList.map((opt) => (
                  <label 
                    key={opt}
                    style={paymentOption === opt ? styles.paymentRadioLabelActive : styles.paymentRadioLabel}
                  >
                    <input
                      type="radio"
                      name="directPayment"
                      value={opt}
                      checked={paymentOption === opt}
                      onChange={(e) => setPaymentOption(e.target.value)}
                      style={styles.radio}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {getPaymentIcon(opt, 14)}
                      <span>{opt}</span>
                    </div>
                  </label>
                ))}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary"
                style={styles.orderFormSubmitBtn}
              >
                {submitting ? 'Processing Secure Payment...' : paymentOption === 'Cash on Delivery (COD)' ? `Place Order (Total: ₹${totalPayable})` : `Pay Now (Total: ₹${totalPayable})`}
              </button>

              <button
                type="button"
                onClick={() => {
                  // Add item to cart with selected quantity
                  for (let i = 0; i < quantity; i++) {
                    addToCart(item);
                  }
                  alert(`${item.name} x${quantity} added to cart! You can now add more items.`);
                  setIsModalOpen(false);
                }}
                className="btn btn-outline"
                style={{ width: '100%', marginTop: '12px', borderColor: '#2d6a4f', color: '#2d6a4f', fontWeight: 'bold' }}
              >
                Add more items (Add to Cart)
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  imageContainer: {
    position: 'relative',
    height: '200px',
    backgroundColor: '#e8dfd5',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'transform 0.5s ease',
  },
  badgeOverlay: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  badge: {
    fontSize: '11px',
    padding: '4px 8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  badgeSpicy: {
    fontSize: '11px',
    padding: '4px 8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  content: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  category: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#d4af37',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  price: {
    fontSize: '18px',
    fontWeight: '800',
    color: '#9e2a2b',
    marginLeft: 'auto',
  },
  name: {
    fontSize: '18px',
    fontWeight: '700',
    marginBottom: '8px',
    color: '#2e1e1c',
  },
  description: {
    fontSize: '13px',
    color: '#6e5e5c',
    lineHeight: '1.5',
    marginBottom: '20px',
    display: '-webkit-box',
    WebkitLineClamp: '2',
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    flexGrow: 1,
  },
  actionRow: {
    marginTop: 'auto',
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
    width: '100%'
  },
  addButton: {
    flex: 1,
    padding: '10px 12px',
    fontSize: '13px',
  },
  addButtonSuccess: {
    flex: 1,
    padding: '10px 12px',
    fontSize: '13px',
    backgroundColor: '#2d6a4f',
    color: '#ffffff',
    borderColor: '#2d6a4f',
    cursor: 'default',
  },
  orderNowButton: {
    flex: 1,
    padding: '10px 12px',
    fontSize: '13px',
    borderColor: '#9e2a2b',
    color: '#9e2a2b',
    fontWeight: '700',
    backgroundColor: 'transparent',
    transition: 'all 0.2s',
  },
  outOfStockButton: {
    width: '100%',
    padding: '10px 16px',
    fontSize: '14px',
    backgroundColor: '#e8dfd5',
    color: '#6e5e5c',
    cursor: 'not-allowed',
    border: 'none',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    padding: '20px',
    boxSizing: 'border-box'
  },
  modalContent: {
    backgroundColor: '#ffffff',
    padding: '24px 32px',
    borderRadius: '12px',
    width: '100%',
    maxWidth: '480px',
    maxHeight: '90vh',
    overflowY: 'auto',
    position: 'relative',
    boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
    border: '1px solid #e8dfd5',
    textAlign: 'left',
    boxSizing: 'border-box'
  },
  modalClose: {
    position: 'absolute',
    top: '16px',
    right: '20px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#a89c9a',
  },
  modalTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '20px',
    fontWeight: '700',
    color: '#2e1e1c',
    marginBottom: '4px'
  },
  modalSubtitle: {
    fontSize: '13px',
    color: '#6e5e5c',
    marginBottom: '16px'
  },
  formSectionHeading: {
    fontSize: '13px',
    fontWeight: '700',
    color: '#9e2a2b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '4px',
    margin: '16px 0 12px 0'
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
  quantityRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: '6px'
  },
  qtyBtn: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    border: '1px solid #e8dfd5',
    backgroundColor: '#FAF6F0',
    color: '#2e1e1c',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  qtyVal: {
    fontSize: '15px',
    fontWeight: '700',
    minWidth: '18px',
    textAlign: 'center'
  },
  priceCalc: {
    fontSize: '16px',
    fontWeight: '800',
    color: '#9e2a2b',
    marginLeft: 'auto'
  },
  paymentOptionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '20px'
  },
  paymentRadioLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '13px',
    color: '#2e1e1c',
    cursor: 'pointer',
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #e8dfd5',
    backgroundColor: '#FAF6F0',
    transition: 'all 0.2s'
  },
  paymentRadioLabelActive: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '13px',
    color: '#9e2a2b',
    cursor: 'pointer',
    padding: '8px 12px',
    borderRadius: '6px',
    border: '2px solid #9e2a2b',
    backgroundColor: '#fbebeb',
    fontWeight: '700'
  },
  radio: {
    accentColor: '#9e2a2b',
  },
  orderFormSubmitBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '15px',
    marginTop: '16px'
  }
};

export default FoodCard;
