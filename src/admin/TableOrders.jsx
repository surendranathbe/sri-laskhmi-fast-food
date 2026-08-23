// src/admin/TableOrders.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminLayout } from './AdminDashboard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { orderService } from '../services/orderService';
import { 
  ClipboardList, Coffee, Check, Receipt, CreditCard, 
  DollarSign, AlertCircle, ShoppingBag, Trash2 
} from 'lucide-react';

const TableOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTableBill, setSelectedTableBill] = useState(null); // Table number for viewing combined bill

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await orderService.getAll();
    // Filter only Dine-in orders
    const dineInOrders = (data || []).filter(o => o.orderType === 'Dine-in');
    setOrders(dineInOrders);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => fetchOrders(true), 3000);
    return () => clearInterval(interval);
  }, []);

  // Calculate combined total bill for a given table
  const calculateTotalTableBill = (tableNum) => {
    const activeOrdersForTable = orders.filter(o => 
      o.tableNumber === tableNum && 
      o.status !== 'COMPLETED' && 
      o.status !== 'DELIVERED' && 
      o.status !== 'CANCELLED'
    );
    
    let subtotal = 0;
    activeOrdersForTable.forEach(o => {
      o.items.forEach(i => {
        subtotal += i.price * i.quantity;
      });
    });
    
    const gst = Math.round(subtotal * 0.05);
    return subtotal + gst;
  };

  const handleAction = async (order, nextStatus) => {
    if (nextStatus === 'BILL_GENERATED') {
      await orderService.generateTableBill(order.tableNumber);
    } else if (nextStatus === 'COMPLETED') {
      await orderService.completeTableOrders(order.tableNumber);
    } else {
      await orderService.updateStatus(order.id, nextStatus);
    }
    fetchOrders(true);
  };

  const getStatusLabelAndStyle = (status) => {
    switch (status) {
      case 'NEW': return { text: 'New Order', bg: '#cff4fc', color: '#055160' };
      case 'ACCEPTED': return { text: 'Accepted', bg: '#ffe5d9', color: '#9e2a2b' };
      case 'PREPARING': return { text: 'Preparing', bg: '#fff3cd', color: '#664d03' };
      case 'READY': return { text: 'Ready', bg: '#e8f5e9', color: '#2e7d32' };
      case 'SERVED': return { text: 'Served', bg: '#d1e7dd', color: '#0f5132' };
      case 'BILL_REQUESTED': return { text: 'Bill Requested', bg: '#f8d7da', color: '#842029', pulse: true };
      case 'BILL_GENERATED': return { text: 'Bill Generated', bg: '#e2e3e5', color: '#383d41' };
      case 'COMPLETED':
      case 'DELIVERED': return { text: 'Completed', bg: '#d1e7dd', color: '#0f5132' };
      case 'CANCELLED': return { text: 'Cancelled', bg: '#f8d7da', color: '#842029' };
      default: return { text: status, bg: '#f8f9fa', color: '#212529' };
    }
  };

  const renderActionButtons = (order) => {
    const status = order.status;
    const commonStyle = {
      padding: '6px 12px',
      fontSize: '12px',
      fontWeight: '700',
      borderRadius: '4px',
      border: 'none',
      cursor: 'pointer',
      whiteSpace: 'nowrap'
    };

    switch (status) {
      case 'NEW':
        return (
          <button 
            onClick={() => handleAction(order, 'ACCEPTED')} 
            style={{ ...commonStyle, backgroundColor: '#9e2a2b', color: '#ffffff' }}
          >
            Accept
          </button>
        );
      case 'ACCEPTED':
        return (
          <button 
            onClick={() => handleAction(order, 'PREPARING')} 
            style={{ ...commonStyle, backgroundColor: '#fff3cd', color: '#664d03', border: '1px solid #ffe69c' }}
          >
            Start Preparing
          </button>
        );
      case 'PREPARING':
        return (
          <button 
            onClick={() => handleAction(order, 'READY')} 
            style={{ ...commonStyle, backgroundColor: '#d4af37', color: '#2e1e1c' }}
          >
            Mark Ready
          </button>
        );
      case 'READY':
        return (
          <button 
            onClick={() => handleAction(order, 'SERVED')} 
            style={{ ...commonStyle, backgroundColor: '#2d6a4f', color: '#ffffff' }}
          >
            Mark Served
          </button>
        );
      case 'SERVED':
        return (
          <button 
            onClick={() => handleAction(order, 'BILL_GENERATED')} 
            style={{ ...commonStyle, backgroundColor: '#6c757d', color: '#ffffff' }}
          >
            Generate Bill
          </button>
        );
      case 'BILL_REQUESTED':
        return (
          <button 
            onClick={() => handleAction(order, 'BILL_GENERATED')} 
            style={{ ...commonStyle, backgroundColor: '#dc3545', color: '#ffffff', animation: 'pulse-bg 1.5s infinite' }}
          >
            Generate Bill 🔔
          </button>
        );
      case 'BILL_GENERATED':
        return (
          <button 
            onClick={() => handleAction(order, 'COMPLETED')} 
            style={{ ...commonStyle, backgroundColor: '#28a745', color: '#ffffff' }}
          >
            Receive Payment & Complete
          </button>
        );
      default:
        return <span style={{ fontSize: '12px', color: '#a89c9a', fontStyle: 'italic' }}>No actions pending</span>;
    }
  };

  return (
    <AdminLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Dine-in Table Orders</h2>
            <p style={styles.subtitle}>Track active tables, combine multi-orders billing, and progress cooking states.</p>
          </div>
        </div>

        {loading ? (
          <Loading message="Loading table orders..." />
        ) : orders.length > 0 ? (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>Table</th>
                  <th style={styles.th}>Order ID</th>
                  <th style={styles.th}>Customer</th>
                  <th style={styles.th}>Ordered Items</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Placed Time</th>
                  <th style={styles.th}>Order Status</th>
                  <th style={styles.th}>Payment Status</th>
                  <th style={styles.th}>Total Table Bill</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const stat = getStatusLabelAndStyle(o.status);
                  const isClosed = o.status === 'COMPLETED' || o.status === 'DELIVERED' || o.status === 'CANCELLED';
                  
                  return (
                    <tr key={o.id} style={styles.tbodyRow}>
                      <td style={{ ...styles.td, fontWeight: '800', color: '#9e2a2b', fontSize: '15px' }}>
                        T{o.tableNumber}
                      </td>
                      <td style={{ ...styles.td, fontWeight: '700' }}>#{o.id}</td>
                      <td style={styles.td}>
                        <div>{o.customerName}</div>
                        <div style={{ fontSize: '11px', color: '#a89c9a' }}>{o.mobileNumber}</div>
                      </td>
                      <td style={{ ...styles.td, maxWidth: '200px' }}>
                        <div style={{ fontSize: '13px', fontWeight: '600' }}>
                          {o.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                        </div>
                      </td>
                      <td style={{ ...styles.td, fontWeight: '700' }}>₹{o.total}</td>
                      <td style={{ ...styles.td, fontSize: '12.5px', color: '#6e5e5c' }}>
                        <div>{new Date(o.time).toLocaleDateString([], { month: 'short', day: 'numeric' })}</div>
                        <div style={{ fontWeight: '600' }}>{new Date(o.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td style={styles.td}>
                        <span style={{
                          display: 'inline-block',
                          fontSize: '11px',
                          fontWeight: '800',
                          textTransform: 'uppercase',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          backgroundColor: stat.bg,
                          color: stat.color,
                        }}>
                          {stat.text}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <span style={{
                          display: 'inline-block',
                          fontSize: '11px',
                          fontWeight: '800',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          backgroundColor: o.paymentStatus === 'Completed' ? '#d1e7dd' : '#fff3cd',
                          color: o.paymentStatus === 'Completed' ? '#0f5132' : '#664d03',
                        }}>
                          {o.paymentStatus || 'Pending'}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {!isClosed ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <strong style={{ color: '#9e2a2b', fontSize: '14px' }}>
                              ₹{calculateTotalTableBill(o.tableNumber)}
                            </strong>
                            <button
                              onClick={() => setSelectedTableBill(o.tableNumber)}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#9e2a2b',
                                fontSize: '11px',
                                textDecoration: 'underline',
                                fontWeight: '700',
                                cursor: 'pointer',
                                padding: 0,
                                textAlign: 'left'
                              }}
                            >
                              View Combined Bill
                            </button>
                          </div>
                        ) : (
                          <span style={{ color: '#a89c9a', fontSize: '12px', fontStyle: 'italic' }}>Table Settled</span>
                        )}
                      </td>
                      <td style={styles.td}>
                        {renderActionButtons(o)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No Table Orders"
            message="There are no active or previous dine-in table orders registered in the system."
            icon={ClipboardList}
          />
        )}

        {/* Combined Table Bill Preview Modal */}
        {selectedTableBill && (() => {
          const activeTableOrders = orders.filter(o => 
            o.tableNumber === selectedTableBill && 
            o.status !== 'COMPLETED' && 
            o.status !== 'DELIVERED' && 
            o.status !== 'CANCELLED'
          );

          const combinedItems = {};
          activeTableOrders.forEach(order => {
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
          const gst = Math.round(subtotal * 0.05);
          const grandTotal = subtotal + gst;

          return (
            <div style={styles.modalOverlay} onClick={() => setSelectedTableBill(null)}>
              <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <h3 style={styles.modalTitle}>Combined Table Bill — T{selectedTableBill}</h3>
                <button style={styles.modalClose} onClick={() => setSelectedTableBill(null)}>&times;</button>
                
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
                      {items.map((item, idx) => (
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
                    <span>₹{subtotal}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#6e5e5c' }}>
                    <span>Applicable GST (5%):</span>
                    <span>₹{gst}</span>
                  </div>
                  <div style={{ height: '1px', backgroundColor: '#e8dfd5', margin: '4px 0' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: '800', color: '#9e2a2b' }}>
                    <span>Grand Total:</span>
                    <span>₹{grandTotal}</span>
                  </div>
                </div>

                <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={async () => {
                      await orderService.completeTableOrders(selectedTableBill);
                      setSelectedTableBill(null);
                      fetchOrders(true);
                    }}
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '14px', fontSize: '14px', fontWeight: '700' }}
                  >
                    Receive Cash & Settle Bill (₹{grandTotal})
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </AdminLayout>
  );
};

const styles = {
  container: {},
  header: {
    marginBottom: '28px',
  },
  title: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '26px',
    fontWeight: '700',
  },
  subtitle: {
    fontSize: '14px',
    color: '#6e5e5c',
  },
  tableContainer: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 2px 8px rgba(62,39,35,0.03)',
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  theadRow: {
    borderBottom: '2px solid #e8dfd5',
    backgroundColor: '#FAF6F0',
  },
  th: {
    padding: '16px 20px',
    fontWeight: '700',
    fontSize: '13px',
    color: '#6e5e5c',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  tbodyRow: {
    borderBottom: '1px solid #e8dfd5',
    backgroundColor: '#ffffff',
  },
  td: {
    padding: '16px 20px',
    fontSize: '14px',
    color: '#2e1e1c',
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

// Inject heartbeat style animation keyframe in the DOM
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes pulse-bg {
    0% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.05); opacity: 0.9; }
    100% { transform: scale(1); opacity: 1; }
  }
`;
document.head.appendChild(styleSheet);

export default TableOrders;
