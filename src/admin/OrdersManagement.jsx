// src/admin/OrdersManagement.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { AdminLayout } from './AdminDashboard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { ShoppingBag, Eye, Edit2, AlertCircle } from 'lucide-react';

const OrdersManagement = () => {
  const { user } = useAuth();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null); // Modal details view

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const fetchOrders = async () => {
    setLoading(true);
    const data = await orderService.getAll();
    setOrders(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    const updated = await orderService.updateStatus(id, newStatus);
    if (updated) {
      // Re-fetch or locally modify the array
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
    }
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
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Time</th>
                  <th style={styles.th}>Actions</th>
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
                    <td style={styles.td}>
                      <span className={`badge ${getStatusBadgeClass(o.status)}`}>
                        {o.status.replace(/_/g, ' ')}
                      </span>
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
                        
                        <select
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          style={styles.statusSelect}
                        >
                          <option value="NEW">New</option>
                          <option value="ACCEPTED">Accept</option>
                          <option value="PREPARING">Preparing</option>
                          <option value="READY">Ready</option>
                          <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                          <option value="DELIVERED">Delivered</option>
                          <option value="CANCELLED">Cancel</option>
                        </select>
                      </div>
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
                  <h4 style={styles.sectionTitle}>Payment Summary</h4>
                  <p><strong>Method:</strong> {selectedOrder.paymentOption}</p>
                  <p><strong>Payment Status:</strong> {selectedOrder.paymentStatus}</p>
                  <p><strong>Placed:</strong> {new Date(selectedOrder.time).toLocaleString()}</p>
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
