// src/admin/KitchenDisplay.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { AdminLayout } from './AdminDashboard';
import Loading from '../components/Loading';
import { ChefHat, Check, Play, Truck, ClipboardList } from 'lucide-react';

const KitchenDisplay = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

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
    // Set up auto-poll simulation every 10 seconds to make it feel alive
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleProgressStatus = async (id, currentStatus, orderType) => {
    let nextStatus = '';
    if (currentStatus === 'NEW') {
      nextStatus = 'PREPARING';
    } else if (currentStatus === 'PREPARING') {
      nextStatus = 'READY';
    } else if (currentStatus === 'READY') {
      if (orderType === 'Delivery') {
        nextStatus = 'OUT_FOR_DELIVERY';
      } else if (orderType === 'Dine-in') {
        nextStatus = 'SERVED';
      } else {
        nextStatus = 'DELIVERED';
      }
    }

    if (nextStatus) {
      const updated = await orderService.updateStatus(id, nextStatus);
      if (updated) {
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status: nextStatus } : o));
      }
    }
  };

  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Group orders for kitchen columns
  const newOrders = orders.filter(o => o.status === 'NEW');
  const preparingOrders = orders.filter(o => o.status === 'PREPARING' || o.status === 'ACCEPTED');
  const readyOrders = orders.filter(o => o.status === 'READY');
  const completedOrders = orders.filter(o => 
    o.status === 'DELIVERED' || 
    o.status === 'COMPLETED' ||
    o.status === 'OUT_FOR_DELIVERY' || 
    o.status === 'CANCELLED' ||
    o.status === 'SERVED' ||
    o.status === 'BILL_REQUESTED' ||
    o.status === 'BILL_GENERATED'
  );

  const handleRecallOrder = async (id) => {
    const nextStatus = 'READY'; 
    const updated = await orderService.updateStatus(id, nextStatus);
    if (updated) {
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: nextStatus } : o));
    }
  };

  return (
    <AdminLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Kitchen Display System (KDS)</h2>
            <p style={styles.subtitle}>Real-time order tickets for the chefs. Monitor and update food preparation status.</p>
          </div>
          <button 
            onClick={() => setShowHistoryModal(true)}
            className="btn btn-outline"
            style={styles.historyBtn}
          >
            <ClipboardList size={16} style={{ marginRight: '6px' }} />
            Previous Orders ({completedOrders.length})
          </button>
        </div>

        {loading ? (
          <Loading message="Loading kitchen monitor..." />
        ) : (
          <div style={styles.kdsGrid}>
            
            {/* Column 1: NEW */}
            <div style={styles.kdsColumn}>
              <div style={{ ...styles.columnHeader, backgroundColor: '#cff4fc', color: '#055160' }}>
                <span>NEW TICKETS ({newOrders.length})</span>
              </div>
              <div style={styles.columnBody}>
                {newOrders.map(o => (
                  <div key={o.id} style={styles.ticketCard}>
                    <div style={styles.ticketHeader}>
                      <strong style={styles.ticketId}>#{o.id}</strong>
                      <span style={o.orderType === 'Dine-in' ? styles.tableBadge : styles.typeBadge}>
                        {o.orderType === 'Dine-in' ? `TABLE ${o.tableNumber}` : o.orderType}
                      </span>
                    </div>

                    <div style={styles.ticketTime}>
                      Placed: {new Date(o.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      {o.tableNumber && ` | Table: ${o.tableNumber}`}
                      {o.customerName && ` | ${o.customerName}`}
                    </div>

                    <div style={styles.itemsList}>
                      {o.items.map((item, idx) => (
                        <div key={idx} style={styles.itemRow}>
                          <span style={styles.itemQty}>{item.quantity}x</span>
                          <span style={styles.itemName}>{item.name}</span>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={() => handleProgressStatus(o.id, o.status, o.orderType)}
                      style={styles.progressBtnAccept}
                    >
                      <Play size={14} fill="currentColor" /> Accept Order
                    </button>
                  </div>
                ))}
                {newOrders.length === 0 && <div style={styles.emptyColText}>No new tickets</div>}
              </div>
            </div>

            {/* Column 2: PREPARING */}
            <div style={styles.kdsColumn}>
              <div style={{ ...styles.columnHeader, backgroundColor: '#fff3cd', color: '#664d03' }}>
                <span>IN PREPARATION ({preparingOrders.length})</span>
              </div>
              <div style={styles.columnBody}>
                {preparingOrders.map(o => (
                  <div key={o.id} style={{ ...styles.ticketCard, borderLeft: '4px solid #d4af37' }}>
                    <div style={styles.ticketHeader}>
                      <strong style={styles.ticketId}>#{o.id}</strong>
                      <span style={o.orderType === 'Dine-in' ? styles.tableBadge : styles.typeBadge}>
                        {o.orderType === 'Dine-in' ? `TABLE ${o.tableNumber}` : o.orderType}
                      </span>
                    </div>

                    <div style={styles.ticketTime}>
                      Cooking: {Math.round((Date.now() - new Date(o.time)) / 60000)} mins elapsed
                      {o.tableNumber && ` | Table: ${o.tableNumber}`}
                      {o.customerName && ` | ${o.customerName}`}
                    </div>

                    <div style={styles.itemsList}>
                      {o.items.map((item, idx) => (
                        <div key={idx} style={styles.itemRow}>
                          <span style={{ ...styles.itemQty, color: '#9e2a2b' }}>{item.quantity}x</span>
                          <span style={styles.itemName}>{item.name}</span>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={() => handleProgressStatus(o.id, o.status, o.orderType)}
                      style={styles.progressBtnReady}
                    >
                      <Check size={14} strokeWidth={3} /> Mark Ready
                    </button>
                  </div>
                ))}
                {preparingOrders.length === 0 && <div style={styles.emptyColText}>No tickets cooking</div>}
              </div>
            </div>

            {/* Column 3: READY */}
            <div style={styles.kdsColumn}>
              <div style={{ ...styles.columnHeader, backgroundColor: '#d1e7dd', color: '#0f5132' }}>
                <span>READY FOR PICKUP ({readyOrders.length})</span>
              </div>
              <div style={styles.columnBody}>
                {readyOrders.map(o => (
                  <div key={o.id} style={{ ...styles.ticketCard, borderLeft: '4px solid #2d6a4f' }}>
                    <div style={styles.ticketHeader}>
                      <strong style={styles.ticketId}>#{o.id}</strong>
                      <span style={o.orderType === 'Dine-in' ? styles.tableBadge : styles.typeBadge}>
                        {o.orderType === 'Dine-in' ? `TABLE ${o.tableNumber}` : o.orderType}
                      </span>
                    </div>

                    <div style={styles.ticketTime}>
                      Ready since: {new Date(o.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      {o.tableNumber && ` | Table: ${o.tableNumber}`}
                      {o.customerName && ` | ${o.customerName}`}
                    </div>

                    <div style={styles.itemsList}>
                      {o.items.map((item, idx) => (
                        <div key={idx} style={styles.itemRow}>
                          <span style={{ ...styles.itemQty, color: '#2d6a4f' }}>{item.quantity}x</span>
                          <span style={{ ...styles.itemName, textDecoration: 'line-through', color: '#a89c9a' }}>{item.name}</span>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={() => handleProgressStatus(o.id, o.status, o.orderType)}
                      style={styles.progressBtnServe}
                    >
                      {o.orderType === 'Delivery' ? (
                        <>
                          <Truck size={14} /> Dispatch Rider
                        </>
                      ) : (
                        <>
                          <Check size={14} strokeWidth={3} /> Mark as Read
                        </>
                      )}
                    </button>
                  </div>
                ))}
                {readyOrders.length === 0 && <div style={styles.emptyColText}>No items ready</div>}
              </div>
            </div>

          </div>
        )}

        {/* Previous Orders History Modal */}
        {showHistoryModal && (
          <div style={styles.modalOverlay} onClick={() => setShowHistoryModal(false)}>
            <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <h3 style={styles.modalTitle}>Completed & Previous Orders</h3>
              <button style={styles.modalClose} onClick={() => setShowHistoryModal(false)}>&times;</button>
              
              <div style={{ height: '1px', backgroundColor: '#e8dfd5', margin: '12px 0 20px 0' }}></div>
              
              {completedOrders.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '8px' }}>
                  {completedOrders.map((o) => (
                    <div key={o.id} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '16px', 
                      borderRadius: '8px', 
                      border: '1px solid #e8dfd5',
                      backgroundColor: '#FAF6F0',
                      gap: '16px'
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flexGrow: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <strong style={{ color: '#9e2a2b', fontSize: '15px' }}>#{o.id}</strong>
                          <span style={{ 
                            fontSize: '10px', 
                            fontWeight: '800', 
                            padding: '2px 8px', 
                            borderRadius: '4px',
                            backgroundColor: o.status === 'DELIVERED' ? '#d1e7dd' : o.status === 'CANCELLED' ? '#f8d7da' : '#cff4fc',
                            color: o.status === 'DELIVERED' ? '#0f5132' : o.status === 'CANCELLED' ? '#842029' : '#055160',
                            textTransform: 'uppercase'
                          }}>
                            {o.status.replace(/_/g, ' ')}
                          </span>
                          <span style={{ fontSize: '12px', color: '#6e5e5c', fontWeight: '600' }}>
                            {o.orderType} {o.tableNumber && `(Table ${o.tableNumber})`}
                          </span>
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#2e1e1c', fontWeight: '600' }}>
                          {o.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                        </div>
                        <div style={{ fontSize: '11px', color: '#a89c9a' }}>
                          Customer: {o.customerName} | Time: {new Date(o.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleRecallOrder(o.id)}
                        className="btn btn-outline"
                        style={{ padding: '6px 12px', fontSize: '12px', borderColor: '#9e2a2b', color: '#9e2a2b', fontWeight: '700', whiteSpace: 'nowrap' }}
                      >
                        Recall to KDS
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: '#a89c9a', fontSize: '14px' }}>
                  No completed or previous orders found.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

const styles = {
  container: {
    height: '100%',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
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
  historyBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '8px 16px',
    fontSize: '13.5px',
    fontWeight: '700',
    backgroundColor: '#ffffff',
    border: '1px solid #e8dfd5',
    color: '#9e2a2b',
    borderRadius: '6px',
    cursor: 'pointer',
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
    maxWidth: '750px',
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
  kdsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px',
    height: 'calc(100vh - 200px)',
    alignItems: 'stretch',
  },
  kdsColumn: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 2px 8px rgba(62,39,35,0.03)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  columnHeader: {
    padding: '16px',
    fontWeight: '700',
    fontSize: '14px',
    textAlign: 'center',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #e8dfd5',
  },
  columnBody: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    overflowY: 'auto',
    flexGrow: 1,
    backgroundColor: '#faf6f0',
  },
  ticketCard: {
    backgroundColor: '#ffffff',
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid #e8dfd5',
    borderLeft: '4px solid #0ea5e9',
    boxShadow: '0 2px 4px rgba(62,39,35,0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  ticketHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketId: {
    fontSize: '16px',
    color: '#2e1e1c',
  },
  tableBadge: {
    backgroundColor: '#ffebeb',
    color: '#9e2a2b',
    fontWeight: '700',
    fontSize: '11px',
    padding: '4px 8px',
    borderRadius: '4px',
  },
  typeBadge: {
    backgroundColor: '#faf6f0',
    color: '#2e1e1c',
    fontWeight: '700',
    fontSize: '11px',
    padding: '4px 8px',
    borderRadius: '4px',
    border: '1px solid #e8dfd5',
  },
  ticketTime: {
    fontSize: '12px',
    color: '#a89c9a',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    margin: '8px 0',
  },
  itemRow: {
    display: 'flex',
    gap: '8px',
    fontSize: '15px',
    color: '#2e1e1c',
  },
  itemQty: {
    fontWeight: '800',
    color: '#0ea5e9',
  },
  itemName: {
    fontWeight: '600',
  },
  progressBtnAccept: {
    width: '100%',
    padding: '8px',
    backgroundColor: '#0ea5e9',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  },
  progressBtnReady: {
    width: '100%',
    padding: '8px',
    backgroundColor: '#d4af37',
    color: '#2e1e1c',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '13px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  },
  progressBtnServe: {
    width: '100%',
    padding: '8px',
    backgroundColor: '#2d6a4f',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
  },
  emptyColText: {
    textAlign: 'center',
    color: '#a89c9a',
    fontSize: '13px',
    padding: '24px 0',
  }
};

// Add KDS responsive script updates
const kdsStyleSheet = document.createElement("style");
kdsStyleSheet.innerText = `
  @media (max-width: 900px) {
    div[style*="kdsGrid"] {
      grid-template-columns: 1fr !important;
      height: auto !important;
    }
  }
`;
document.head.appendChild(kdsStyleSheet);

export default KitchenDisplay;
