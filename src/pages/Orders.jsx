// src/pages/Orders.jsx
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { getPaymentIcon } from './Checkout';
import { useAuth } from '../context/AuthContext';
import { reservationService } from '../services/reservationService';
import OrderStatus from '../components/OrderStatus';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { 
  Search, ShoppingBag, Clock, Receipt, User, 
  Phone, CheckCircle, RefreshCw, Calendar, 
  MessageSquare, CalendarCheck, Utensils, ClipboardList, CheckCircle2
} from 'lucide-react';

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

const Orders = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const orderIdParam = searchParams.get('id');
  const wasPlaced = searchParams.get('placed') === 'true';

  const { user } = useAuth();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam === 'bookings' ? 'bookings' : 'orders');
  const [userBookings, setUserBookings] = useState([]);

  useEffect(() => {
    if (tabParam === 'bookings') {
      setActiveTab('bookings');
    } else {
      setActiveTab('orders');
    }
  }, [tabParam]);

  const [orderId, setOrderId] = useState(orderIdParam || '');
  const [activeOrder, setActiveOrder] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [activeTableOrders, setActiveTableOrders] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState('Google Pay');
  const [isPaying, setIsPaying] = useState(false);
  const [payError, setPayError] = useState('');

  // Time slot mapping helper
  const formatTimeSlot = (timeValue) => {
    const slots = {
      "11:30": "11:30 AM (Lunch)",
      "12:00": "12:00 PM (Lunch)",
      "12:30": "12:30 PM (Lunch)",
      "13:00": "01:00 PM (Lunch)",
      "13:30": "01:30 PM (Lunch)",
      "19:00": "07:00 PM (Dinner)",
      "19:30": "07:30 PM (Dinner)",
      "20:00": "08:00 PM (Dinner)",
      "20:30": "08:30 PM (Dinner)",
      "21:00": "09:00 PM (Dinner)"
    };
    return slots[timeValue] || timeValue;
  };

  const getPaymentStatusInfo = (paymentOption, paymentStatus, orderStatus) => {
    const isCOD = paymentOption?.toLowerCase().includes('cash on delivery') || paymentOption?.toLowerCase().includes('cod');
    const isCompleted = paymentStatus === 'Completed' || paymentStatus === 'Successful' || orderStatus === 'DELIVERED';
    
    if (isCOD) {
      if (isCompleted) {
        return { text: 'Completed', type: 'success' };
      }
      return { text: paymentStatus || 'Pending', type: 'warning' };
    } else {
      // online payment
      if (isCompleted) {
        return { text: 'Payment is Done', type: 'success' };
      }
      if (paymentStatus === 'Failed') {
        return { text: 'Failed', type: 'danger' };
      }
      return { text: paymentStatus || 'Pending', type: 'warning' };
    }
  };

  const fetchBookings = async () => {
    try {
      const allBookings = await reservationService.getAll();
      if (allBookings && allBookings.length > 0) {
        if (user && user.role !== 'admin') {
          const filtered = allBookings.filter(
            b => b.customerName.toLowerCase().includes(user.username.toLowerCase()) || 
                 b.username?.toLowerCase() === user.username.toLowerCase()
          );
          setUserBookings(filtered);
        } else {
          setUserBookings(allBookings);
        }
      } else {
        setUserBookings([]);
      }
    } catch (error) {
      console.warn('Error fetching bookings from database:', error);
      setUserBookings([]);
    }
  };

  // Cross-tab zero-delay listener + 2-second synchronization poll fallback
  useEffect(() => {
    fetchBookings();

    const handleStorageChange = (e) => {
      if (e.key === 'sli_reservations') {
        fetchBookings();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(fetchBookings, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [user]);

  // Fetch recent orders from mock database
  useEffect(() => {
    const fetchRecent = async () => {
      const allOrders = await orderService.getAll();
      setRecentOrders(allOrders || []);
    };
    fetchRecent();
  }, []);

  // Fetch target order if parameter is specified
  useEffect(() => {
    if (orderIdParam) {
      fetchOrder(orderIdParam);
    } else {
      setActiveOrder(null);
      setNotFound(false);
    }
  }, [orderIdParam]);

  // Poll active order status every 3 seconds to keep it in sync in real-time
  useEffect(() => {
    if (!orderIdParam) return;
    
    const interval = setInterval(async () => {
      const order = await orderService.getById(orderIdParam.toUpperCase().trim());
      if (order) {
        setActiveOrder(order);
        if (order.orderType === 'Dine-in' && order.tableNumber) {
          const allOrders = await orderService.getAll();
          const tableOrders = (allOrders || []).filter(o => 
            String(o.tableNumber) === String(order.tableNumber) &&
            o.orderType === 'Dine-in' &&
            o.status !== 'COMPLETED' &&
            o.status !== 'DELIVERED' &&
            o.status !== 'CANCELLED'
          );
          setActiveTableOrders(tableOrders);
        }
      }
    }, 3000);
    
    return () => clearInterval(interval);
  }, [orderIdParam]);

  const fetchOrder = async (id) => {
    setLoading(true);
    setNotFound(false);
    const order = await orderService.getById(id.toUpperCase().trim());
    if (order) {
      setActiveOrder(order);
      if (order.orderType === 'Dine-in' && order.tableNumber) {
        const allOrders = await orderService.getAll();
        const tableOrders = (allOrders || []).filter(o => 
          String(o.tableNumber) === String(order.tableNumber) &&
          o.orderType === 'Dine-in' &&
          o.status !== 'COMPLETED' &&
          o.status !== 'DELIVERED' &&
          o.status !== 'CANCELLED'
        );
        setActiveTableOrders(tableOrders);
      }
    } else {
      setActiveOrder(null);
      setNotFound(true);
    }
    setLoading(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (orderId.trim()) {
      setSearchParams({ id: orderId.toUpperCase().trim() });
    }
  };

  const handleRefresh = () => {
    if (activeOrder) {
      fetchOrder(activeOrder.id);
    }
  };

  return (
    <div className="container section-padding" style={styles.pageContainer}>
      <div className="section-header">
        <h1 className="section-title">Track Your Order & Bookings</h1>
        <p className="section-subtitle">Real-time status updates on your food orders and dine-in table reservations.</p>
      </div>

      {/* Tabs Switcher */}
      <div style={styles.tabContainer}>
        <button
          onClick={() => setActiveTab('orders')}
          style={{
            ...styles.tabBtn,
            borderBottom: activeTab === 'orders' ? '3px solid #9e2a2b' : '2px solid #e8dfd5',
            color: activeTab === 'orders' ? '#9e2a2b' : '#6e5e5c',
            fontWeight: activeTab === 'orders' ? '700' : '500',
          }}
        >
          Food Orders
        </button>
        <button
          onClick={() => {
            setActiveTab('bookings');
            setSearchParams({}); // Clear active order search if changing tab
          }}
          style={{
            ...styles.tabBtn,
            borderBottom: activeTab === 'bookings' ? '3px solid #9e2a2b' : '2px solid #e8dfd5',
            color: activeTab === 'bookings' ? '#9e2a2b' : '#6e5e5c',
            fontWeight: activeTab === 'bookings' ? '700' : '500',
          }}
        >
          Dine-in Bookings
        </button>
      </div>

      {activeTab === 'orders' ? (
        <>
          {/* Order Placed Success Banner */}
          {wasPlaced && orderIdParam && (
            <div style={styles.successBanner}>
              <CheckCircle size={32} style={styles.successIcon} />
              <div>
                <h3 style={styles.successTitle}>Order Placed Successfully!</h3>
                <p style={styles.successText}>
                  Thank you for ordering. Your Order ID is <strong>#{orderIdParam}</strong>. Please save this ID to track your order.
                </p>
              </div>
            </div>
          )}

          <div style={styles.searchBarContainer}>
            <form onSubmit={handleSearchSubmit} style={styles.searchForm}>
              <input
                type="text"
                placeholder="Enter Order ID (e.g. SL1045)"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                style={styles.searchInput}
                required
              />
              <button type="submit" className="btn btn-primary" style={styles.searchBtn}>
                Track Order
              </button>
            </form>
          </div>

          {loading ? (
            <Loading />
          ) : activeOrder ? (
            <div style={styles.layoutGrid}>
              {/* Status Stepper */}
              <div style={styles.stepperCol}>
                <div style={styles.refreshBar}>
                  <span>Last updated: {new Date(activeOrder.time).toLocaleTimeString()}</span>
                  <button onClick={handleRefresh} style={styles.refreshBtn}>
                    <RefreshCw size={14} /> Refresh Status
                  </button>
                </div>
                <OrderStatus status={activeOrder.status} orderType={activeOrder.orderType} order={activeOrder} />
              </div>

              {/* Details Card */}
              <div style={styles.detailsCol}>
                <div style={styles.detailsCard}>
                  <h3 style={styles.detailsTitle}>
                    <Receipt size={18} /> Order Details
                  </h3>
                  
                  {activeOrder.orderType === 'Dine-in' && activeTableOrders.length > 0 && (
                    <button
                      onClick={() => setShowBillModal(true)}
                      className="btn btn-secondary"
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '6px',
                        marginBottom: '16px',
                        fontWeight: '700',
                        fontSize: '13.5px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <ClipboardList size={16} /> Get Total Table Bill
                    </button>
                  )}
                  
                  <div style={styles.detailsHeader}>
                    <div>
                      <div style={styles.orderIdText}>Order #{activeOrder.id}</div>
                      <div style={styles.typeBadgeContainer}>
                        <span className="badge badge-info">{activeOrder.orderType}</span>
                        <span className="badge badge-warning" style={{ textTransform: 'capitalize' }}>
                          {activeOrder.status.toLowerCase().replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                    <span style={styles.timeText}>{new Date(activeOrder.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>

                  {/* Customer details info */}
                  <div style={styles.sectionDivider}></div>
                  <div style={styles.infoBlock}>
                    <div style={styles.infoItem}>
                      <User size={15} style={styles.infoIcon} />
                      <span><strong>Customer:</strong> {activeOrder.customerName}</span>
                    </div>
                    <div style={styles.infoItem}>
                      <Phone size={15} style={styles.infoIcon} />
                      <span><strong>Mobile:</strong> {activeOrder.mobileNumber}</span>
                    </div>
                    {activeOrder.orderType === 'Delivery' && (
                      <div style={styles.infoItem}>
                        <span><strong>Address:</strong> {activeOrder.address} {activeOrder.landmark && `(Landmark: ${activeOrder.landmark})`}</span>
                      </div>
                    )}
                    {activeOrder.orderType === 'Dine-in' && (
                      <div style={styles.infoItem}>
                        <span><strong>Table Number:</strong> Table {activeOrder.tableNumber}</span>
                      </div>
                    )}
                    {activeOrder.orderType === 'Delivery' && activeOrder.deliveryPartner && (
                      <div style={{
                        ...styles.infoItem, 
                        marginTop: '8px', 
                        padding: '10px 12px', 
                        backgroundColor: '#f6fbf8', 
                        border: '1px dashed #2d6a4f', 
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <User size={15} style={{ color: '#2d6a4f' }} />
                        <span>
                          <strong>Delivery Partner:</strong> <span style={{ color: '#2d6a4f', fontWeight: 'bold' }}>{activeOrder.deliveryPartner}</span>
                          <span style={{ fontSize: '12px', color: '#6e5e5c', marginLeft: '8px' }}>
                            (Rider Assigned)
                          </span>
                        </span>
                      </div>
                    )}
                    <div style={styles.infoItem}>
                      <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                        <strong style={{ marginRight: '6px' }}>Payment Method:</strong>
                        {getPaymentIcon(activeOrder.paymentOption, 16)}
                        <span style={{ fontWeight: '700', marginLeft: '2px' }}>{activeOrder.paymentOption}</span>
                        {(() => {
                          const info = getPaymentStatusInfo(activeOrder.paymentOption, activeOrder.paymentStatus, activeOrder.status);
                          return (
                            <span className={`badge ${info.type === 'success' ? 'badge-success' : info.type === 'danger' ? 'badge-danger' : 'badge-warning'}`} style={{ marginLeft: '10px', fontSize: '11px', textTransform: 'capitalize', padding: '3px 8px', borderRadius: '4px' }}>
                              {info.text}
                            </span>
                          );
                        })()}
                      </span>
                    </div>
                    {activeOrder.gatewayOrderId && (
                      <div style={styles.infoItem}>
                        <span><strong>Gateway Order ID:</strong> <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{activeOrder.gatewayOrderId}</span></span>
                      </div>
                    )}
                    {activeOrder.transactionId && (
                      <div style={styles.infoItem}>
                        <span><strong>Transaction ID:</strong> <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{activeOrder.transactionId}</span></span>
                      </div>
                    )}
                  </div>

                  {/* Items List */}
                  <div style={styles.sectionDivider}></div>
                  <h4 style={styles.itemsTitle}>Items Ordered</h4>
                  <div style={styles.itemsList}>
                    {activeOrder.items.map((item, index) => (
                      <div key={index} style={styles.itemRow}>
                        <span>{item.name} <strong>x{item.quantity}</strong></span>
                        <span>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div style={styles.sectionDivider}></div>
                  
                  <div style={styles.priceRow}>
                    <span>Subtotal</span>
                    <span>₹{activeOrder.subtotal}</span>
                  </div>
                  <div style={styles.priceRow}>
                    <span>Delivery Charge</span>
                    <span>₹{activeOrder.deliveryCharge}</span>
                  </div>
                  <div style={styles.totalRow}>
                    <span>Grand Total</span>
                    <span>₹{activeOrder.total}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : notFound ? (
            <EmptyState
              title="Order Not Found"
              message={`We couldn't find any active order with ID "${orderIdParam}". Please check your order ID and try again.`}
              icon={Search}
            />
          ) : (
            /* Show Recent Orders list so they can easily click to track */
            <div style={styles.recentContainer}>
              <h3 style={styles.recentHeading}>Recent Orders</h3>
              {recentOrders.length > 0 ? (
                <div style={styles.recentGrid}>
                  {recentOrders.map((o) => (
                    <div key={o.id} className="card" style={styles.recentCard}>
                      <div style={styles.recentHeader}>
                        <strong style={{ color: '#9e2a2b' }}>#{o.id}</strong>
                        <span style={{ fontSize: '12px', color: '#6e5e5c' }}>
                          {new Date(o.time).toLocaleDateString()}
                        </span>
                      </div>
                      <div style={styles.recentBody}>
                        <div style={{ fontSize: '14px', fontWeight: '600' }}>{o.orderType} • {o.items.length} items</div>
                        <div style={{ fontSize: '15px', fontWeight: '700', color: '#2e1e1c', marginTop: '4px' }}>₹{o.total}</div>
                      </div>
                      <Link to={`/orders?id=${o.id}`} className="btn btn-outline" style={styles.trackLink}>
                        Track Progress
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No recent orders"
                  message="No orders have been submitted in this session yet."
                  icon={ShoppingBag}
                />
              )}
            </div>
          )}
        </>
      ) : (
        /* Dine-in Bookings Tab View */
        <div style={styles.recentContainer}>
          <h3 style={styles.recentHeading}>Your Table Bookings</h3>
          {userBookings.length > 0 ? (
            <div style={styles.bookingGrid}>
              {userBookings.map((b) => (
                <div key={b.id} className="card" style={styles.bookingCard}>
                  <div style={styles.bookingHeader}>
                    <strong style={{ color: '#9e2a2b', fontSize: '16px' }}>#{b.id}</strong>
                    <span className="badge" style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '700',
                      backgroundColor: b.status === 'Confirmed' ? '#d1e7dd' : b.status === 'Pending' ? '#fff3cd' : b.status === 'Cancelled' ? '#f8d7da' : '#e2e3e5',
                      color: b.status === 'Confirmed' ? '#0f5132' : b.status === 'Pending' ? '#664d03' : b.status === 'Cancelled' ? '#842029' : '#383d41',
                    }}>
                      {b.status}
                    </span>
                  </div>
                  
                  <div style={styles.bookingBody}>
                    <div style={styles.bookingInfoRow}>
                      <strong>Customer:</strong> <span style={{ fontWeight: '600' }}>{b.customerName}</span>
                    </div>
                    <div style={styles.bookingInfoRow}>
                      <strong>Mobile Number:</strong> <span style={{ fontFamily: 'monospace' }}>{b.mobileNumber}</span>
                    </div>
                    <div style={styles.bookingInfoRow}>
                      <strong>Date:</strong> <span>{b.date}</span>
                    </div>
                    <div style={styles.bookingInfoRow}>
                      <strong>Time Slot:</strong> <span>{formatTimeSlot(b.time)}</span>
                    </div>
                    <div style={styles.bookingInfoRow}>
                      <strong>Guests:</strong> <span>{b.guests} Guests</span>
                    </div>
                    {b.tableNumber && (
                      <div style={styles.bookingInfoRow}>
                        <strong>Assigned Table:</strong> <span style={{ fontWeight: '700', color: '#2d6a4f' }}>Table {b.tableNumber}</span>
                      </div>
                    )}
                    {b.specialRequest && (
                      <div style={styles.bookingInfoRow}>
                        <strong>Special Request:</strong> <span style={{ fontStyle: 'italic', color: '#6e5e5c' }}>"{b.specialRequest}"</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Confirmed details banner as requested */}
                  {b.status === 'Confirmed' ? (
                    <div style={styles.confirmedStatusBanner}>
                      <span style={{ fontSize: '16px', marginRight: '6px' }}>✅</span>
                      <span>
                        <strong>YOU TABLE HAS BOOKED FROM TIME SLOT {formatTimeSlot(b.time).toUpperCase()} ON TABLE {b.tableNumber}!</strong>
                        <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.85)', marginTop: '2px', fontStyle: 'italic' }}>
                          "Delicious Food, Great Moments!"
                        </div>
                      </span>
                    </div>
                  ) : b.status === 'Pending' ? (
                    <div style={{ ...styles.confirmedStatusBanner, backgroundColor: '#fff3cd', color: '#664d03', border: '1px solid #ffe69c' }}>
                      <span style={{ fontSize: '16px', marginRight: '6px' }}>⏳</span>
                      <span>Our team is currently reviewing your table booking request. Please check back shortly.</span>
                    </div>
                  ) : b.status === 'Cancelled' ? (
                    <div style={{ ...styles.confirmedStatusBanner, backgroundColor: '#f8d7da', color: '#842029', border: '1px solid #f5c2c7' }}>
                      <span style={{ fontSize: '16px', marginRight: '6px' }}>❌</span>
                      <span>This reservation request was cancelled or declined. Please feel free to book another slot.</span>
                    </div>
                  ) : (
                    <div style={{ ...styles.confirmedStatusBanner, backgroundColor: '#e2e3e5', color: '#383d41', border: '1px solid #d3d6d8' }}>
                      <span style={{ fontSize: '16px', marginRight: '6px' }}>🍽️</span>
                      <span>Dine-in completed. Thank you for eating with us at Sai Fast Foods!</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No table bookings"
              message="You haven't booked any tables on this device yet."
              icon={Calendar}
            />
          )}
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

        const bill = getCombinedBillDetails(activeTableOrders);
        const isRequested = activeTableOrders.some(o => o.status === 'BILL_REQUESTED');
        const isGenerated = activeTableOrders.some(o => o.status === 'BILL_GENERATED');
        
        const handleRequestBillClick = async () => {
          if (activeOrder && activeOrder.tableNumber) {
            const res = await orderService.requestTableBill(activeOrder.tableNumber);
            if (res) {
              const allOrders = await orderService.getAll();
              const tableOrders = (allOrders || []).filter(o => 
                String(o.tableNumber) === String(activeOrder.tableNumber) &&
                o.orderType === 'Dine-in' &&
                o.status !== 'COMPLETED' &&
                o.status !== 'DELIVERED' &&
                o.status !== 'CANCELLED'
              );
              setActiveTableOrders(tableOrders);
            }
          }
        };

        return (
          <div style={styles.modalOverlay} onClick={() => setShowBillModal(false)}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <h3 style={styles.modalTitle}>Combined Bill — Table {activeOrder.tableNumber}</h3>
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
                              description: `Table Bill T${activeOrder.tableNumber}`,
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
                                    await orderService.completeTableOrders(activeOrder.tableNumber);
                                    window.dispatchEvent(new StorageEvent('storage', { key: 'sli_orders' }));
                                    setShowBillModal(false);
                                    alert('Payment completed successfully! Table settled.');
                                    window.location.href = '/';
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
                                name: activeOrder.customerName || 'Guest',
                                contact: activeOrder.mobileNumber || '9999999999'
                              },
                              theme: { color: '#9e2a2b' }
                            };
                            
                            const rzp = new window.Razorpay(options);
                            rzp.open();
                          } catch (err) {
                            console.warn('Razorpay error, fallback to simulation:', err);
                            setTimeout(async () => {
                              await orderService.completeTableOrders(activeOrder.tableNumber);
                              window.dispatchEvent(new StorageEvent('storage', { key: 'sli_orders' }));
                              setIsPaying(false);
                              setShowBillModal(false);
                              alert(`[DEMO SIMULATION] Payment of ₹${bill.grandTotal} received successfully via ${selectedPayment}! Table completed.`);
                              window.location.href = '/';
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
                  <button disabled style={{ width: '100%', padding: '14px', border: 'none', backgroundColor: '#fff3cd', color: '#664d03', borderRadius: '6px', fontWeight: '700', fontSize: '14px', cursor: 'not-allowed', width: '100%' }}>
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
    minHeight: '80vh',
  },
  successBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    backgroundColor: '#eaf5eb',
    color: '#2d6a4f',
    padding: '20px 24px',
    borderRadius: '12px',
    border: '1px solid rgba(45, 106, 79, 0.2)',
    marginBottom: '32px',
  },
  successIcon: {
    color: '#2d6a4f',
    flexShrink: 0,
  },
  successTitle: {
    fontSize: '18px',
    fontWeight: '700',
    marginBottom: '4px',
  },
  successText: {
    fontSize: '14px',
    lineHeight: '1.5',
  },
  searchBarContainer: {
    maxWidth: '560px',
    margin: '0 auto 48px auto',
  },
  searchForm: {
    display: 'flex',
    gap: '12px',
  },
  searchInput: {
    flexGrow: 1,
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #e8dfd5',
    fontSize: '15px',
    outline: 'none',
  },
  searchBtn: {
    padding: '12px 24px',
  },
  layoutGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.2fr',
    gap: '32px',
    alignItems: 'flex-start',
  },
  stepperCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  refreshBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13px',
    color: '#6e5e5c',
    padding: '0 8px',
  },
  refreshBtn: {
    background: 'none',
    border: 'none',
    color: '#9e2a2b',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontWeight: '600',
  },
  detailsCol: {},
  detailsCard: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(62,39,35,0.05)',
    border: '1px solid #e8dfd5',
  },
  detailsTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: '"Playfair Display", serif',
    fontSize: '18px',
    fontWeight: '700',
    color: '#2e1e1c',
  },
  detailsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: '16px',
  },
  orderIdText: {
    fontSize: '20px',
    fontWeight: '800',
    color: '#2e1e1c',
  },
  typeBadgeContainer: {
    display: 'flex',
    gap: '8px',
    marginTop: '6px',
  },
  timeText: {
    fontSize: '14px',
    color: '#6e5e5c',
    fontWeight: '500',
  },
  sectionDivider: {
    height: '1px',
    backgroundColor: '#e8dfd5',
    margin: '16px 0',
  },
  infoBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    fontSize: '14px',
    color: '#2e1e1c',
  },
  infoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  infoIcon: {
    color: '#d4af37',
  },
  itemsTitle: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#6e5e5c',
    marginBottom: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    color: '#6e5e5c',
    marginBottom: '6px',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '16px',
    fontWeight: '800',
    color: '#9e2a2b',
    marginTop: '8px',
  },
  recentContainer: {
    marginTop: '40px',
    borderTop: '2px solid #e8dfd5',
    paddingTop: '32px',
  },
  recentHeading: {
    fontSize: '22px',
    fontWeight: '700',
    marginBottom: '20px',
    color: '#2e1e1c',
    fontFamily: '"Playfair Display", serif',
  },
  recentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '20px',
  },
  recentCard: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  recentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  },
  recentBody: {
    margin: '12px 0 16px 0',
  },
  trackLink: {
    padding: '8px',
    fontSize: '12px',
    textAlign: 'center',
    width: '100%',
  },
  tabContainer: {
    display: 'flex',
    width: '100%',
    maxWidth: '560px',
    margin: '0 auto 36px auto',
    justifyContent: 'center',
    gap: '24px',
  },
  tabBtn: {
    padding: '10px 24px',
    fontSize: '16px',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    outline: 'none',
    transition: 'all 0.25s ease',
  },
  bookingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
    textAlign: 'left',
  },
  bookingCard: {
    padding: '20px',
    backgroundColor: '#ffffff',
    border: '1px solid #e8dfd5',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(62,39,35,0.03)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '260px',
  },
  bookingHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '12px',
    marginBottom: '14px',
  },
  bookingBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    fontSize: '14px',
    color: '#2e1e1c',
    textAlign: 'left',
    marginBottom: '16px',
  },
  bookingInfoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13.5px',
  },
  confirmedStatusBanner: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#2d6a4f',
    color: '#ffffff',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '12.5px',
    lineHeight: '1.45',
    border: '1px solid rgba(45, 106, 79, 0.2)',
    textAlign: 'left',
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
  }
};

// Add responsive stylesheet adjustments for tracking
const trackingStyles = document.createElement("style");
trackingStyles.innerText = `
  @media (max-width: 900px) {
    div[style*="layoutGrid"] {
      grid-template-columns: 1fr !important;
      gap: 24px !important;
    }
  }
`;
document.head.appendChild(trackingStyles);

export default Orders;
