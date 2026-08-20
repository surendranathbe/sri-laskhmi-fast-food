// src/pages/Orders.jsx
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { orderService } from '../services/orderService';
import OrderStatus from '../components/OrderStatus';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { Search, ShoppingBag, Clock, Receipt, User, Phone, CheckCircle, RefreshCw } from 'lucide-react';

const Orders = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const orderIdParam = searchParams.get('id');
  const wasPlaced = searchParams.get('placed') === 'true';

  const [orderId, setOrderId] = useState(orderIdParam || '');
  const [activeOrder, setActiveOrder] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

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

  const fetchOrder = async (id) => {
    setLoading(true);
    setNotFound(false);
    const order = await orderService.getById(id.toUpperCase().trim());
    if (order) {
      setActiveOrder(order);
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
        <h1 className="section-title">Track Your Order</h1>
        <p className="section-subtitle">Real-time status updates on your delivery, takeaway, or table orders.</p>
      </div>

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
            <OrderStatus status={activeOrder.status} orderType={activeOrder.orderType} />
          </div>

          {/* Details Card */}
          <div style={styles.detailsCol}>
            <div style={styles.detailsCard}>
              <h3 style={styles.detailsTitle}>
                <Receipt size={18} /> Order Details
              </h3>
              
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
