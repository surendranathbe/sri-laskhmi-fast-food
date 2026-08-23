import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { menuService } from '../services/menuService';
import { orderService } from '../services/orderService';
import FoodCard from '../components/FoodCard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import QrScannerModal from '../components/QrScannerModal';
import { QrCode, ShoppingBag, Search, Leaf, Flame, ArrowRight, ClipboardList } from 'lucide-react';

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

const TableOrder = () => {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const { setTableNumber, setOrderType, totalQuantity, total } = useCart();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [vegOnly, setVegOnly] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const categories = ['All', 'Breakfast', 'Lunch', 'Fast Food', 'Beverages'];

  const [activeOrders, setActiveOrders] = useState([]);
  const [showBillModal, setShowBillModal] = useState(false);

  const [tableCart, setTableCart] = useState({});
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [customerNameInput, setCustomerNameInput] = useState(localStorage.getItem('sli_customer_name') || '');
  const [customerMobileInput, setCustomerMobileInput] = useState(localStorage.getItem('sli_customer_mobile') || '');
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState('Google Pay');
  const [isPaying, setIsPaying] = useState(false);
  const [payError, setPayError] = useState('');

  const updateQuantity = (itemId, change) => {
    setTableCart(prev => {
      const currentQty = prev[itemId] || 0;
      const newQty = Math.max(0, currentQty + change);
      if (newQty === 0) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: newQty };
    });
  };

  const selectedCount = Object.values(tableCart).reduce((acc, qty) => acc + qty, 0);

  const getTableCartDetails = () => {
    const items = [];
    let subtotal = 0;
    Object.entries(tableCart).forEach(([itemId, qty]) => {
      const item = menuItems.find(mi => mi.id === itemId);
      if (item) {
        items.push({ ...item, quantity: qty });
        subtotal += item.price * qty;
      }
    });
    return { items, subtotal };
  };

  const handlePlaceOrder = async (name, mobile) => {
    const { items, subtotal } = getTableCartDetails();
    if (items.length === 0) return;
    
    const orderData = {
      customerName: name,
      mobileNumber: mobile,
      orderType: 'Dine-in',
      tableNumber: tableId,
      address: null,
      landmark: null,
      items: items,
      subtotal: subtotal,
      deliveryCharge: 0,
      total: subtotal,
      paymentOption: 'Pay Later (Dine-in)',
      paymentStatus: 'Pending'
    };
    
    setLoadingOrder(true);
    const newOrder = await orderService.create(orderData);
    setLoadingOrder(false);
    
    if (newOrder) {
      setTableCart({});
      setShowOrderDetailsModal(false);
      
      const allOrders = await orderService.getAll();
      const tableOrders = (allOrders || []).filter(o => 
        String(o.tableNumber) === String(tableId) &&
        o.orderType === 'Dine-in' &&
        o.status !== 'COMPLETED' &&
        o.status !== 'DELIVERED' &&
        o.status !== 'CANCELLED'
      );
      setActiveOrders(tableOrders);
      navigate(`/orders?id=${newOrder.id}&placed=true`);
    } else {
      alert('Could not place order. Please try again.');
    }
  };

  // Initialize table number and orderType in Context
  useEffect(() => {
    if (tableId) {
      setTableNumber(tableId);
      setOrderType('Dine-in');
      
      const touchTableSession = () => {
        const activeTablesJson = localStorage.getItem('sli_active_tables');
        let activeTables = activeTablesJson ? JSON.parse(activeTablesJson) : {};
        
        const existingSession = activeTables[tableId] || { cartItems: [] };
        activeTables[tableId] = {
          tableId,
          cartItems: existingSession.cartItems || [],
          lastActive: Date.now()
        };
        
        localStorage.setItem('sli_active_tables', JSON.stringify(activeTables));
        window.dispatchEvent(new StorageEvent('storage', { key: 'sli_active_tables' }));
      };
      
      touchTableSession();
      const interval = setInterval(touchTableSession, 10000);
      return () => clearInterval(interval);
    }
  }, [tableId, setTableNumber, setOrderType]);

  useEffect(() => {
    if (!tableId) return;
    const fetchActiveOrders = async () => {
      const allOrders = await orderService.getAll();
      const tableOrders = (allOrders || []).filter(o => 
        String(o.tableNumber) === String(tableId) &&
        o.orderType === 'Dine-in' &&
        o.status !== 'COMPLETED' &&
        o.status !== 'DELIVERED' &&
        o.status !== 'CANCELLED'
      );
      setActiveOrders(tableOrders);
    };
    fetchActiveOrders();
    const interval = setInterval(fetchActiveOrders, 4000);
    return () => clearInterval(interval);
  }, [tableId]);

  // Fetch Menu
  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      const data = await menuService.getAll();
      setMenuItems(data || []);
      setLoading(false);
    };
    fetchMenu();
  }, []);

  // Filter items
  const filteredItems = menuItems.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVeg = !vegOnly || item.veg === true;

    return matchesCategory && matchesSearch && matchesVeg;
  });

  // If tableId is not present, render table selector picker
  if (!tableId) {
    return (
      <div style={styles.pageContainer} className="container section-padding">
        <div style={{ ...styles.welcomeBanner, textAlign: 'center', padding: '40px' }}>
          <QrCode size={48} style={{ color: '#d4af37', marginBottom: '16px' }} />
          <h1 style={styles.bannerTitle}>Dine-in Table Ordering</h1>
          <p style={{ ...styles.bannerDesc, maxWidth: '600px', margin: '0 auto 24px auto' }}>
            To place an order directly from your table, please scan the QR code located on your table, or select your table number below to try the digital dining demo.
          </p>

          <button
            onClick={() => setIsScannerOpen(true)}
            className="btn btn-secondary"
            style={{
              marginBottom: '32px',
              padding: '12px 28px',
              borderRadius: '50px',
              fontSize: '16px',
              boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)',
              cursor: 'pointer',
              border: 'none',
            }}
          >
            <QrCode size={18} /> Open Camera QR Scanner
          </button>

          <div style={{ borderTop: '1px dashed rgba(255,255,255,0.2)', margin: '24px 0', padding: '24px 0 0 0' }}>
            <p style={{ ...styles.bannerDesc, fontSize: '13px', marginBottom: '16px' }}>OR CHOOSE A DEMO TABLE NUMBER:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
              {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'].map((num) => (
                <button
                  key={num}
                  onClick={() => navigate(`/table/${num}`)}
                  className="btn"
                  style={{
                    backgroundColor: '#9e2a2b',
                    color: '#ffffff',
                    fontWeight: '600',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Table {num}
                </button>
              ))}
            </div>
          </div>
        </div>
        <QrScannerModal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
      </div>
    );
  }

  return (
    <div style={styles.pageContainer} className="container section-padding">
      
      {/* Table Welcome Banner */}
      <div style={styles.welcomeBanner}>
        <div style={styles.bannerFlex}>
          <div style={styles.qrIconBox}>
            <QrCode size={32} />
          </div>
          <div style={{ flexGrow: 1, textAlign: 'left' }}>
            <div style={styles.bannerSubtitle}>Dine-in Digital Ordering</div>
            <h1 style={styles.bannerTitle}>Welcome to Table {tableId}</h1>
            <p style={styles.bannerDesc}>
              Browse our menu, add food items to your cart, and place your order directly. No login required.
            </p>
          </div>
          {activeOrders.length > 0 && (
            <button
              onClick={() => setShowBillModal(true)}
              className="btn btn-secondary"
              style={{
                alignSelf: 'center',
                padding: '12px 24px',
                borderRadius: '8px',
                backgroundColor: '#ffffff',
                color: '#9e2a2b',
                fontWeight: '700',
                border: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ClipboardList size={16} /> Get Total Bill
            </button>
          )}
        </div>
      </div>

      {/* Menu Filters */}
      <div style={styles.filterBar}>
        <div style={styles.searchWrapper}>
          <Search size={18} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search items for Table..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        
        <div>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={() => setVegOnly(!vegOnly)}
              style={styles.checkbox}
            />
            <span className="badge badge-veg" style={{ fontSize: '12px' }}><Leaf size={12} /> Veg Only</span>
          </label>
        </div>
      </div>

      {/* Category Tabs */}
      <div id="menu-categories" style={styles.tabsContainer}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              ...styles.tabButton,
              backgroundColor: selectedCategory === cat ? '#9e2a2b' : '#ffffff',
              color: selectedCategory === cat ? '#ffffff' : '#2e1e1c',
              borderColor: selectedCategory === cat ? '#9e2a2b' : '#e8dfd5',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Food Grid */}
      {loading ? (
        <Loading />
      ) : filteredItems.length > 0 ? (
        <div className="grid-3" style={{ marginBottom: '180px' }}>
          {filteredItems.map((item) => {
            const qty = tableCart[item.id] || 0;
            return (
              <div key={item.id} style={styles.customCard}>
                {item.image && (
                  <div style={styles.cardImageContainer}>
                    <img src={item.image} alt={item.name} style={styles.cardImage} />
                    <div style={styles.categoryBadge}>{item.category}</div>
                  </div>
                )}
                <div style={styles.cardBody}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h3 style={styles.cardName}>{item.name}</h3>
                    <span style={{ 
                      display: 'inline-flex',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '700',
                      backgroundColor: item.veg ? '#eaf5eb' : '#fbebeb',
                      color: item.veg ? '#2d6a4f' : '#9e2a2b'
                    }}>
                      {item.veg ? 'VEG' : 'NON-VEG'}
                    </span>
                  </div>
                  <p style={styles.cardDesc}>{item.description}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <span style={styles.cardPrice}>₹{item.price}</span>
                    
                    {qty > 0 ? (
                      <div style={styles.quantityContainer}>
                        <button onClick={() => updateQuantity(item.id, -1)} style={styles.qtyBtn}>-</button>
                        <span style={styles.qtyText}>{qty}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} style={styles.qtyBtn}>+</button>
                      </div>
                    ) : (
                      <button onClick={() => updateQuantity(item.id, 1)} style={styles.addBtn}>
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No items found"
          message="No menu items matched your category filter or search term."
          icon={Search}
        />
      )}

      {/* Sticky Bottom Dine-in Ordering Panel */}
      {selectedCount > 0 && (
        <div style={styles.stickySummaryPanel}>
          <div className="container" style={styles.summaryFlex}>
            <div style={styles.summaryItemsCol}>
              <h3 style={styles.summaryTitle}>Selected Food Items ({selectedCount})</h3>
              <div style={styles.summaryItemsList}>
                {getTableCartDetails().items.map(item => (
                  <div key={item.id} style={styles.summaryItemRow}>
                    <span>
                      <strong style={{ color: '#9e2a2b' }}>{item.quantity}x</strong> {item.name}
                    </span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div style={styles.summaryActionsCol}>
              <div style={styles.summaryTotalText}>
                Subtotal: <strong>₹{getTableCartDetails().subtotal}</strong>
              </div>
              
              <div style={styles.summaryBtnsGroup}>
                <button 
                  onClick={() => setShowOrderDetailsModal(true)} 
                  style={{ ...styles.actionBtn, backgroundColor: '#2d6a4f', color: '#ffffff' }}
                >
                  Order
                </button>
                <button 
                  onClick={() => setTableCart({})} 
                  style={{ ...styles.actionBtn, backgroundColor: '#9e2a2b', color: '#ffffff' }}
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    document.getElementById('menu-categories')?.scrollIntoView({ behavior: 'smooth' });
                  }} 
                  style={{ ...styles.actionBtn, backgroundColor: '#6c757d', color: '#ffffff' }}
                >
                  Add More Items
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dine-in Confirm Order Details Modal */}
      {showOrderDetailsModal && (
        <div style={styles.modalOverlay} onClick={() => setShowOrderDetailsModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Confirm Table {tableId} Order</h3>
            <button style={styles.modalClose} onClick={() => setShowOrderDetailsModal(false)}>&times;</button>
            
            <div style={{ height: '1px', backgroundColor: '#e8dfd5', margin: '12px 0 20px 0' }}></div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              localStorage.setItem('sli_customer_name', customerNameInput);
              localStorage.setItem('sli_customer_mobile', customerMobileInput);
              handlePlaceOrder(customerNameInput, customerMobileInput);
            }}>
              <div className="form-group" style={{ textAlign: 'left', marginBottom: '16px' }}>
                <label className="form-label">Your Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter your name"
                  value={customerNameInput}
                  onChange={(e) => setCustomerNameInput(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ textAlign: 'left', marginBottom: '20px' }}>
                <label className="form-label">Mobile Number *</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="Enter 10-digit mobile number"
                  value={customerMobileInput}
                  onChange={(e) => setCustomerMobileInput(e.target.value)}
                  required
                />
              </div>

              <div style={{ backgroundColor: '#FAF6F0', padding: '14px', borderRadius: '8px', marginBottom: '24px', textAlign: 'left' }}>
                <div style={{ fontSize: '13px', color: '#6e5e5c', marginBottom: '8px' }}>Table Number: <strong>T{tableId}</strong></div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#9e2a2b' }}>Total Order Amount: ₹{getTableCartDetails().subtotal}</div>
              </div>

              <button 
                type="submit" 
                disabled={loadingOrder}
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px', fontSize: '14px' }}
              >
                {loadingOrder ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Total Bill Modal */}
      {showBillModal && (() => {
        const getCombinedBillDetails = (ordersList) => {
          const combinedItems = {};
          ordersList.forEach(order => {
            order.items.forEach(item => {
              if (combinedItems[item.name]) {
                combinedItems[item.name].quantity += item.quantity;
              } else {
                combinedItems[item.name] = { ...item };
              }
            });
          });
          
          const items = Object.values(combinedItems);
          const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
          const gst = Math.round(subtotal * 0.05); // 5% GST
          const grandTotal = subtotal + gst;
          
          return { items, subtotal, gst, grandTotal };
        };

        const bill = getCombinedBillDetails(activeOrders);
        const isRequested = activeOrders.some(o => o.status === 'BILL_REQUESTED');
        const isGenerated = activeOrders.some(o => o.status === 'BILL_GENERATED');
        
        const handleRequestBillClick = async () => {
          const res = await orderService.requestTableBill(tableId);
          if (res) {
            const allOrders = await orderService.getAll();
            const tableOrders = (allOrders || []).filter(o => 
              String(o.tableNumber) === String(tableId) &&
              o.orderType === 'Dine-in' &&
              o.status !== 'COMPLETED' &&
              o.status !== 'DELIVERED' &&
              o.status !== 'CANCELLED'
            );
            setActiveOrders(tableOrders);
          }
        };

        return (
          <div style={styles.modalOverlay} onClick={() => setShowBillModal(false)}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <h3 style={styles.modalTitle}>Combined Bill — Table {tableId}</h3>
              <button style={styles.modalClose} onClick={() => setShowBillModal(false)}>&times;</button>
              
              <div style={{ height: '1px', backgroundColor: '#e8dfd5', margin: '12px 0 20px 0' }}></div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '45vh', overflowY: 'auto', paddingRight: '8px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e8dfd5' }}>
                      <th style={{ padding: '8px 0', fontSize: '13px', color: '#6e5e5c' }}>Food Item</th>
                      <th style={{ padding: '8px 0', fontSize: '13px', color: '#6e5e5c', textAlign: 'center' }}>Qty</th>
                      <th style={{ padding: '8px 0', fontSize: '13px', color: '#6e5e5c', textAlign: 'right' }}>Price</th>
                      <th style={{ padding: '8px 0', fontSize: '13px', color: '#6e5e5c', textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bill.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #FAF6F0' }}>
                        <td style={{ padding: '10px 0', fontSize: '13.5px', fontWeight: '600', color: '#2e1e1c' }}>{item.name}</td>
                        <td style={{ padding: '10px 0', fontSize: '13.5px', textAlign: 'center', fontWeight: '700', color: '#9e2a2b' }}>{item.quantity}</td>
                        <td style={{ padding: '10px 0', fontSize: '13.5px', textAlign: 'right', color: '#6e5e5c' }}>₹{item.price}</td>
                        <td style={{ padding: '10px 0', fontSize: '13.5px', textAlign: 'right', fontWeight: '700', color: '#2e1e1c' }}>₹{item.price * item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              <div style={{ height: '1px', backgroundColor: '#e8dfd5', margin: '16px 0' }}></div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '14px', backgroundColor: '#FAF6F0', borderRadius: '8px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#6e5e5c' }}>
                  <span>Subtotal:</span>
                  <span>₹{bill.subtotal}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#6e5e5c' }}>
                  <span>Applicable GST (5%):</span>
                  <span>₹{bill.gst}</span>
                </div>
                <div style={{ height: '1px', backgroundColor: '#e8dfd5', margin: '4px 0' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '800', color: '#9e2a2b' }}>
                  <span>Grand Total:</span>
                  <span>₹{bill.grandTotal}</span>
                </div>
              </div>
              
              <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                {isGenerated ? (
                  <div style={{ width: '100%', textAlign: 'left' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: '700', marginBottom: '12px', color: '#2e1e1c' }}>Select Payment Option:</h4>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                      {['Google Pay', 'PhonePe', 'Paytm', 'Cash at Counter'].map(opt => (
                        <label 
                          key={opt}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '10px 12px',
                            borderRadius: '6px',
                            border: selectedPayment === opt ? '2px solid #9e2a2b' : '1px solid #e8dfd5',
                            backgroundColor: selectedPayment === opt ? '#fbebeb' : '#ffffff',
                            cursor: 'pointer',
                            fontSize: '12.5px',
                            fontWeight: '600'
                          }}
                        >
                          <input
                            type="radio"
                            name="bill-payment"
                            value={opt}
                            checked={selectedPayment === opt}
                            onChange={() => {
                              setSelectedPayment(opt);
                              setPayError('');
                            }}
                            style={{ accentColor: '#9e2a2b' }}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                    
                    {payError && <div style={{ color: '#dc3545', fontSize: '12px', marginBottom: '10px', fontWeight: '600' }}>{payError}</div>}

                    {selectedPayment === 'Cash at Counter' ? (
                      <div style={{ padding: '14px', textAlign: 'center', backgroundColor: '#eaf5eb', color: '#2d6a4f', borderRadius: '6px', fontWeight: '700', fontSize: '13px', border: '1px solid rgba(45, 106, 79, 0.2)' }}>
                        👉 Please pay ₹{bill.grandTotal} in Cash at the counter. The cashier will settle your table.
                      </div>
                    ) : (
                      <button 
                        onClick={async () => {
                          setIsPaying(true);
                          setPayError('');
                          
                          try {
                            const isScriptLoaded = await loadRazorpayScript();
                            if (!isScriptLoaded) throw new Error('Script failed');
                            
                            const orderResponse = await fetch('/api/payment/order', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ amount: bill.grandTotal })
                            });
                            
                            if (!orderResponse.ok) throw new Error('API failed');
                            const orderData = await orderResponse.json();
                            if (!orderData.success) throw new Error('Init failed');
                            
                            const options = {
                              key: orderData.key_id,
                              amount: orderData.amount,
                              currency: orderData.currency,
                              name: 'Sri Lakshmi Fast Foods',
                              description: `Table Bill T${tableId}`,
                              order_id: orderData.id,
                              handler: async function (response) {
                                try {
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
                                    await orderService.completeTableOrders(tableId);
                                    window.dispatchEvent(new StorageEvent('storage', { key: 'sli_orders' }));
                                    setShowBillModal(false);
                                    alert('Payment completed successfully! Table settled.');
                                    navigate('/');
                                  } else {
                                    setPayError('Signature verification failed.');
                                  }
                                } catch (e) {
                                  setPayError('Verification failed.');
                                } finally {
                                  setIsPaying(false);
                                }
                              },
                              prefill: {
                                name: customerNameInput || 'Guest',
                                contact: customerMobileInput || '9999999999'
                              },
                              theme: { color: '#9e2a2b' }
                            };
                            
                            const rzp = new window.Razorpay(options);
                            rzp.open();
                          } catch (err) {
                            console.warn('Razorpay error, fallback to simulation:', err);
                            setTimeout(async () => {
                              await orderService.completeTableOrders(tableId);
                              window.dispatchEvent(new StorageEvent('storage', { key: 'sli_orders' }));
                              setIsPaying(false);
                              setShowBillModal(false);
                              alert(`[DEMO SIMULATION] Payment of ₹${bill.grandTotal} received successfully via ${selectedPayment}! Table completed.`);
                              navigate('/');
                            }, 2000);
                          }
                        }}
                        disabled={isPaying}
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '14px', fontSize: '14px', fontWeight: '700' }}
                      >
                        {isPaying ? 'Processing Payment...' : `Pay ₹${bill.grandTotal} via ${selectedPayment}`}
                      </button>
                    )}
                  </div>
                ) : isRequested ? (
                  <button disabled style={{ width: '100%', padding: '14px', border: 'none', backgroundColor: '#fff3cd', color: '#664d03', borderRadius: '6px', fontWeight: '700', fontSize: '14px', cursor: 'not-allowed' }}>
                    ⌛ Bill Requested... Preparing your bill
                  </button>
                ) : (
                  <button 
                    onClick={handleRequestBillClick}
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '14px', fontSize: '14px', fontWeight: '700' }}
                  >
                    Request Total Bill
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

const styles = {
  pageContainer: {
    minHeight: '85vh',
    position: 'relative',
  },
  welcomeBanner: {
    backgroundColor: '#9e2a2b',
    color: '#ffffff',
    padding: '32px',
    borderRadius: '16px',
    border: '3px solid #d4af37',
    boxShadow: '0 8px 24px rgba(158, 42, 43, 0.15)',
    marginBottom: '40px',
  },
  bannerFlex: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  qrIconBox: {
    width: '64px',
    height: '64px',
    borderRadius: '12px',
    backgroundColor: 'rgba(255,255,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#d4af37',
    border: '1px solid rgba(255,255,255,0.15)',
  },
  bannerSubtitle: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#d4af37',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  bannerTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '32px',
    color: '#ffffff',
    fontWeight: '800',
    margin: '4px 0',
  },
  bannerDesc: {
    fontSize: '14px',
    color: '#f1e6e4',
  },
  filterBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '20px',
    marginBottom: '24px',
    backgroundColor: '#ffffff',
    padding: '16px 20px',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
  },
  searchWrapper: {
    position: 'relative',
    flexGrow: 1,
    maxWidth: '400px',
    display: 'flex',
    alignItems: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: '#a89c9a',
  },
  searchInput: {
    width: '100%',
    padding: '10px 10px 10px 38px',
    borderRadius: '6px',
    border: '1px solid #e8dfd5',
    fontSize: '14px',
    outline: 'none',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
  },
  checkbox: {
    cursor: 'pointer',
    width: '15px',
    height: '15px',
    accentColor: '#9e2a2b',
  },
  tabsContainer: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    justifyContent: 'center',
    marginBottom: '32px',
  },
  tabButton: {
    padding: '8px 20px',
    borderRadius: '100px',
    border: '1px solid',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
  },
  floatingCart: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    width: '100%',
    backgroundColor: '#FAF6F0',
    borderTop: '3px solid #d4af37',
    padding: '16px 0',
    boxShadow: '0 -8px 24px rgba(62,39,35,0.1)',
    zIndex: 900,
  },
  floatFlex: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartInfo: {
    color: '#2e1e1c',
  },
  itemCountText: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#6e5e5c',
  },
  priceText: {
    fontSize: '18px',
    color: '#9e2a2b',
  },
  viewCartBtn: {
    padding: '10px 20px',
    fontSize: '14px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1100,
    padding: '16px',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '28px 32px 32px 32px',
    maxWidth: '550px',
    width: '100%',
    position: 'relative',
    boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
  },
  modalClose: {
    position: 'absolute',
    top: '20px',
    right: '24px',
    background: 'none',
    border: 'none',
    fontSize: '28px',
    cursor: 'pointer',
    color: '#a89c9a',
  },
  modalTitle: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '22px',
    fontWeight: '700',
    color: '#2e1e1c',
  },
  customCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(62,39,35,0.03)',
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  cardImageContainer: {
    height: '180px',
    width: '100%',
    position: 'relative',
    backgroundColor: '#f5efe6',
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  categoryBadge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    backgroundColor: 'rgba(255,255,255,0.9)',
    color: '#2e1e1c',
    fontSize: '11px',
    fontWeight: '700',
    padding: '4px 8px',
    borderRadius: '4px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  cardBody: {
    padding: '16px',
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  cardName: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '17px',
    fontWeight: '700',
    color: '#2e1e1c',
    margin: 0,
  },
  cardDesc: {
    fontSize: '13px',
    color: '#6e5e5c',
    margin: '8px 0 16px 0',
    lineHeight: '1.4',
    flexGrow: 1,
  },
  cardPrice: {
    fontSize: '18px',
    fontWeight: '800',
    color: '#9e2a2b',
  },
  quantityContainer: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#fbebeb',
    borderRadius: '6px',
    border: '1px solid #f5c2c7',
    overflow: 'hidden',
  },
  qtyBtn: {
    border: 'none',
    backgroundColor: 'transparent',
    color: '#9e2a2b',
    fontSize: '16px',
    fontWeight: '700',
    width: '32px',
    height: '32px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.2s',
  },
  qtyText: {
    padding: '0 8px',
    fontSize: '14px',
    fontWeight: '700',
    color: '#2e1e1c',
    minWidth: '20px',
    textAlign: 'center',
  },
  addBtn: {
    backgroundColor: '#ffffff',
    color: '#9e2a2b',
    border: '1px solid #9e2a2b',
    padding: '6px 20px',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  stickySummaryPanel: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    width: '100%',
    backgroundColor: '#ffffff',
    borderTop: '3px solid #d4af37',
    padding: '20px 0',
    boxShadow: '0 -8px 30px rgba(62,39,35,0.15)',
    zIndex: 900,
  },
  summaryFlex: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '24px',
  },
  summaryItemsCol: {
    flexGrow: 1,
    textAlign: 'left',
    maxWidth: '60%',
  },
  summaryTitle: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#2e1e1c',
    margin: '0 0 8px 0',
  },
  summaryItemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    maxHeight: '80px',
    overflowY: 'auto',
  },
  summaryItemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: '#6e5e5c',
  },
  summaryActionsCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '10px',
    minWidth: '280px',
  },
  summaryTotalText: {
    fontSize: '16px',
    color: '#2e1e1c',
  },
  summaryBtnsGroup: {
    display: 'flex',
    gap: '8px',
    width: '100%',
  },
  actionBtn: {
    flex: 1,
    padding: '10px 12px',
    fontSize: '12px',
    fontWeight: '800',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    textAlign: 'center',
  }
};

// Add responsive script updates
const tableStyles = document.createElement("style");
tableStyles.innerText = `
  @media (max-width: 768px) {
    div[style*="bannerFlex"] {
      flex-direction: column !important;
      align-items: flex-start !important;
      gap: 16px !important;
    }
    div[style*="filterBar"] {
      flex-direction: column !important;
      align-items: stretch !important;
    }
    div[style*="searchWrapper"] {
      max-width: 100% !important;
    }
  }
`;
document.head.appendChild(tableStyles);

export default TableOrder;
