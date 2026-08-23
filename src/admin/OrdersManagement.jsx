// src/admin/OrdersManagement.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { AdminLayout } from './AdminDashboard';
import { getPaymentIcon } from '../pages/Checkout';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { ShoppingBag, Eye, AlertCircle, User } from 'lucide-react';

const deliveryPartners = ['Ramesh', 'Suresh', 'Naresh', 'Mahesh', 'Kiran'];

const OrdersManagement = () => {
  const { user } = useAuth();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null); // Modal details view
  const [tick, setTick] = useState(0);

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const fetchOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    const data = await orderService.getAll();
    setOrders(data || []);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchOrders();

    // Poll orders every 3 seconds
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Tick every second to update countdowns
  useEffect(() => {
    const timer = setInterval(() => {
      setTick(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getPrepCountdownText = (order) => {
    if (!order.acceptedTime) return null;
    const elapsedSec = (Date.now() - new Date(order.acceptedTime).getTime()) / 1000;
    
    if (order.status === 'ACCEPTED') {
      const remaining = Math.max(0, 120 - elapsedSec);
      if (remaining <= 0) return null;
      const mins = Math.floor(remaining / 60);
      const secs = Math.floor(remaining % 60);
      return `Prep in ${mins}m ${secs}s`;
    } else if (order.status === 'PREPARING') {
      const remaining = Math.max(0, 300 - elapsedSec);
      if (remaining <= 0) return null;
      const mins = Math.floor(remaining / 60);
      const secs = Math.floor(remaining % 60);
      return `Ready in ${mins}m ${secs}s`;
    }
    return null;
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

  const handleStatusChange = async (id, newStatus) => {
    const updated = await orderService.updateStatus(id, newStatus);
    if (updated) {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
    }
  };

  const handleDeliveryPartnerChange = async (id, partnerName) => {
    const updated = await orderService.updateDeliveryPartner(id, partnerName);
    if (updated) {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, deliveryPartner: partnerName } : o));
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(prev => ({ ...prev, deliveryPartner: partnerName }));
      }
    }
  };

  // Helper to calculate a partner's active delivery count
  const getActiveDeliveryCount = (partnerName, currentOrderId, allOrders) => {
    if (!partnerName) return 0;
    return allOrders.filter(o => 
      o.id !== currentOrderId && 
      o.deliveryPartner === partnerName && 
      o.orderType === 'Delivery' && 
      o.status !== 'DELIVERED' && 
      o.status !== 'CANCELLED'
    ).length;
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'NEW': return 'badge-info';
      case 'ACCEPTED': return 'badge-success';
      case 'PREPARING': return 'badge-warning';
      case 'READY': return 'badge-success';
      case 'OUT_FOR_DELIVERY': return 'badge-info';
      case 'DELIVERED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      default: return '';
    }
  };

  const filteredOrders = filterStatus === 'All' 
    ? orders 
    : orders.filter(o => o.status === filterStatus);

  return (
    <AdminLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Orders Management</h2>
            <p style={styles.subtitle}>Review active deliveries, takeaways, and table orders.</p>
          </div>

          <div style={styles.filterGroup}>
            <label style={{ fontSize: '13px', fontWeight: '700', color: '#6e5e5c' }}>Filter Status:</label>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-select"
              style={{ width: '160px', padding: '8px 12px' }}
            >
              <option value="All">All Statuses</option>
              <option value="NEW">New</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="PREPARING">Preparing</option>
              <option value="READY">Ready</option>
              <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <Loading />
        ) : filteredOrders.length > 0 ? (
          <div style={styles.tableWrapper} className="responsive-table">
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>Order ID</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Customer</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Payment</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Time</th>
                  <th style={styles.th}>Actions</th>
                  <th style={styles.th}>Delivery Partner</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={o.id} style={styles.tbodyRow}>
                    <td style={{ ...styles.td, fontWeight: '700', color: '#9e2a2b' }}>#{o.id}</td>
                    <td style={styles.td}>
                      <span style={{ fontSize: '13px', fontWeight: '600' }}>{o.orderType}</span>
                      {o.tableNumber && <div style={{ fontSize: '11px', color: '#6e5e5c' }}>Table {o.tableNumber}</div>}
                    </td>
                    <td style={styles.td}>
                      <div>{o.customerName}</div>
                      <div style={{ fontSize: '12px', color: '#a89c9a' }}>{o.mobileNumber}</div>
                    </td>
                    <td style={{ ...styles.td, fontWeight: '700' }}>₹{o.total}</td>
                    <td style={{ ...styles.td, minWidth: '165px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                        {getPaymentIcon(o.paymentOption, 14)}
                        <span style={{ fontWeight: '700', fontSize: '13px', color: '#2e1e1c' }}>
                          {o.paymentOption}
                        </span>
                      </div>
                      <div style={{ marginTop: '4px' }}>
                        {(() => {
                          const info = getPaymentStatusInfo(o.paymentOption, o.paymentStatus, o.status);
                          return (
                            <span style={{
                              display: 'inline-block',
                              fontSize: '10px',
                              fontWeight: '800',
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              backgroundColor: info.type === 'success' ? '#d1e7dd' : info.type === 'danger' ? '#f8d7da' : '#fff3cd',
                              color: info.type === 'success' ? '#0f5132' : info.type === 'danger' ? '#842029' : '#664d03',
                            }}>
                              {info.text}
                            </span>
                          );
                        })()}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span className={`badge ${getStatusBadgeClass(o.status)}`}>
                          {o.status.replace(/_/g, ' ')}
                        </span>
                        {getPrepCountdownText(o) && (
                          <span style={{ fontSize: '11px', color: '#be292b', fontWeight: '600', fontStyle: 'italic' }}>
                            {getPrepCountdownText(o)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ ...styles.td, fontSize: '13px', color: '#6e5e5c' }}>
                      {new Date(o.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actionButtons}>
                        <button 
                          onClick={() => setSelectedOrder(o)}
                          className="btn btn-outline" 
                          style={styles.actionBtn}
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        
                        {o.status === 'NEW' && (
                          <select
                            value={o.status}
                            onChange={(e) => handleStatusChange(o.id, e.target.value)}
                            style={styles.statusSelect}
                          >
                            <option value="NEW">New</option>
                            <option value="ACCEPTED">Accept</option>
                            <option value="CANCELLED">Cancel</option>
                          </select>
                        )}

                        {o.status === 'READY' && o.orderType !== 'Delivery' && (
                          <button
                            onClick={() => handleStatusChange(o.id, 'DELIVERED')}
                            className="btn btn-primary"
                            style={{ ...styles.actionBtn, padding: '4px 8px', fontSize: '11px', whiteSpace: 'nowrap' }}
                          >
                            Serve Dine-in
                          </button>
                        )}

                        {o.status === 'OUT_FOR_DELIVERY' && (
                          <button
                            onClick={() => handleStatusChange(o.id, 'DELIVERED')}
                            className="btn btn-primary"
                            style={{ ...styles.actionBtn, padding: '4px 8px', fontSize: '11px', whiteSpace: 'nowrap' }}
                          >
                            Mark Delivered
                          </button>
                        )}
                      </div>
                    </td>
                    <td style={styles.td}>
                      {o.orderType === 'Delivery' ? (
                        (o.status === 'NEW' || o.status === 'ACCEPTED' || o.status === 'PREPARING') ? (
                          <select
                            disabled
                            value=""
                            style={{ ...styles.partnerSelect, color: '#a89c9a', borderColor: '#e8dfd5' }}
                          >
                            <option value="">-- Wait for Ready --</option>
                          </select>
                        ) : o.status === 'READY' ? (
                          <select
                            value={o.deliveryPartner || ''}
                            onChange={(e) => handleDeliveryPartnerChange(o.id, e.target.value)}
                            style={{
                              ...styles.partnerSelect,
                              color: o.deliveryPartner 
                                ? (getActiveDeliveryCount(o.deliveryPartner, o.id, orders) > 0 ? '#be292b' : '#2d6a4f')
                                : '#a89c9a',
                              fontWeight: o.deliveryPartner ? '700' : 'normal',
                              borderColor: '#e8dfd5'
                            }}
                          >
                            <option value="">-- Assign Partner --</option>
                            {deliveryPartners.map(p => {
                              const isBusy = getActiveDeliveryCount(p, o.id, orders) > 0;
                              const isCurrentlyAssignedHere = o.deliveryPartner === p;
                              
                              return (
                                <option 
                                  key={p} 
                                  value={p}
                                  disabled={isBusy && !isCurrentlyAssignedHere}
                                  style={{ 
                                    color: isBusy && !isCurrentlyAssignedHere ? '#be292b' : '#2d6a4f',
                                    fontWeight: '600'
                                  }}
                                >
                                  {isBusy && !isCurrentlyAssignedHere 
                                    ? `🔴 ${p} — On Delivery` 
                                    : `🟢 ${p} — Available`}
                                </option>
                              );
                            })}
                          </select>
                        ) : (
                          o.deliveryPartner ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <User size={13} style={{ color: '#6e5e5c' }} />
                                <span style={{ fontWeight: '700', fontSize: '13px', color: '#2e1e1c' }}>
                                  {o.deliveryPartner}
                                </span>
                              </div>
                              <div>
                                <span style={{
                                  display: 'inline-block',
                                  fontSize: '10px',
                                  fontWeight: '800',
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.5px',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  backgroundColor: o.status === 'DELIVERED' ? '#e2f0d9' : '#fbebeb',
                                  color: o.status === 'DELIVERED' ? '#2d6a4f' : '#be292b',
                                }}>
                                  {o.status === 'DELIVERED' ? '🟢 Completed' : '🔴 On Delivery'}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <span style={{ color: '#a89c9a', fontSize: '13px' }}>Unassigned</span>
                          )
                        )
                      ) : (
                        <span style={{ color: '#a89c9a', fontSize: '13px' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No orders found"
            message={`No orders found matching the status filter "${filterStatus}".`}
            icon={ShoppingBag}
          />
        )}

        {/* Modal View Details */}
        {selectedOrder && (
          <div style={styles.modalOverlay} onClick={() => setSelectedOrder(null)}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <h3 style={styles.modalTitle}>Order Details #{selectedOrder.id}</h3>
              <button style={styles.modalClose} onClick={() => setSelectedOrder(null)}>&times;</button>
              
              <div style={styles.divider}></div>
              
              <div style={styles.modalGrid}>
                <div>
                  <h4 style={styles.sectionTitle}>Customer Information</h4>
                  <p><strong>Name:</strong> {selectedOrder.customerName}</p>
                  <p><strong>Mobile:</strong> {selectedOrder.mobileNumber}</p>
                  <p><strong>Type:</strong> {selectedOrder.orderType}</p>
                  {selectedOrder.tableNumber && <p><strong>Table:</strong> Table {selectedOrder.tableNumber}</p>}
                  {selectedOrder.address && (
                    <p><strong>Address:</strong> {selectedOrder.address} {selectedOrder.landmark && `(Landmark: ${selectedOrder.landmark})`}</p>
                  )}
                </div>
                <div>
                  <h4 style={styles.sectionTitle}>Payment & Delivery</h4>
                  <p>
                    <strong>Method: </strong>
                    <span style={{ display: 'inline-flex', alignItems: 'center', fontWeight: 'bold' }}>
                      {getPaymentIcon(selectedOrder.paymentOption, 14)}
                      <span style={{ marginLeft: '4px' }}>{selectedOrder.paymentOption}</span>
                    </span>
                  </p>
                  <p>
                    <strong>Payment Status: </strong>
                    {(() => {
                      const info = getPaymentStatusInfo(selectedOrder.paymentOption, selectedOrder.paymentStatus, selectedOrder.status);
                      return (
                        <span className={`badge ${info.type === 'success' ? 'badge-success' : info.type === 'danger' ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '11px', textTransform: 'capitalize', padding: '3px 8px', borderRadius: '4px' }}>
                          {info.text}
                        </span>
                      );
                    })()}
                  </p>
                  <p><strong>Placed:</strong> {new Date(selectedOrder.time).toLocaleString()}</p>
                  {selectedOrder.gatewayOrderId && <p><strong>Gateway Order ID:</strong> <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{selectedOrder.gatewayOrderId}</span></p>}
                  {selectedOrder.transactionId && <p><strong>Transaction ID:</strong> <span style={{ fontFamily: 'monospace', fontSize: '12px' }}>{selectedOrder.transactionId}</span></p>}
                  {selectedOrder.orderType === 'Delivery' && (
                    <p>
                      <strong>Delivery Partner: </strong> 
                      <span style={{ 
                        color: selectedOrder.deliveryPartner 
                          ? (getActiveDeliveryCount(selectedOrder.deliveryPartner, selectedOrder.id, orders) > 0 ? '#be292b' : '#2d6a4f')
                          : '#a89c9a',
                        fontWeight: '700'
                      }}>
                        {selectedOrder.deliveryPartner 
                          ? `${selectedOrder.deliveryPartner} (${getActiveDeliveryCount(selectedOrder.deliveryPartner, selectedOrder.id, orders) > 0 ? 'On Delivery' : 'Available'})`
                          : 'Not Assigned'}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div style={styles.divider}></div>

              <h4 style={styles.sectionTitle}>Food Items</h4>
              <div style={styles.itemsList}>
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} style={styles.itemRow}>
                    <span>{item.name} <strong>x{item.quantity}</strong></span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div style={styles.divider}></div>

              <div style={styles.modalCalc}>
                <div>Subtotal: ₹{selectedOrder.subtotal}</div>
                <div>Delivery Charge: ₹{selectedOrder.deliveryCharge}</div>
                <div style={{ fontSize: '18px', fontWeight: '800', color: '#9e2a2b', marginTop: '6px' }}>
                  Total: ₹{selectedOrder.total}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

const styles = {
  container: {},
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
    flexWrap: 'wrap',
    gap: '16px',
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
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  tableWrapper: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 2px 8px rgba(62,39,35,0.03)',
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
    padding: '16px',
    fontSize: '13px',
    fontWeight: '700',
    color: '#6e5e5c',
    textTransform: 'uppercase',
  },
  tbodyRow: {
    borderBottom: '1px solid #e8dfd5',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: '#FAF6F0',
    }
  },
  td: {
    padding: '16px',
    fontSize: '14px',
    verticalAlign: 'middle',
  },
  actionButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  actionBtn: {
    padding: '6px 10px',
    fontSize: '12px',
    display: 'inline-flex',
  },
  statusSelect: {
    padding: '6px 10px',
    borderRadius: '6px',
    border: '1px solid #e8dfd5',
    fontSize: '12px',
    fontWeight: '600',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    color: '#2e1e1c',
  },
  partnerSelect: {
    padding: '6px 10px',
    borderRadius: '6px',
    border: '1px solid #e8dfd5',
    fontSize: '12px',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    outline: 'none',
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
    padding: '32px',
    maxWidth: '600px',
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
  divider: {
    height: '1px',
    backgroundColor: '#e8dfd5',
    margin: '16px 0',
  },
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    fontSize: '14px',
    lineHeight: '1.6',
  },
  sectionTitle: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#6e5e5c',
    textTransform: 'uppercase',
    marginBottom: '8px',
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
  modalCalc: {
    textAlign: 'right',
    fontSize: '14px',
    color: '#6e5e5c',
  }
};

export default OrdersManagement;
