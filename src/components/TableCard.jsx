// src/components/TableCard.jsx
import React, { useState } from 'react';
import { QrCode, Users, User, Phone, Clock, MessageSquare, ClipboardList } from 'lucide-react';

const TableCard = ({ table }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return <span className="badge badge-success">Available</span>;
      case 'Occupied':
        return <span className="badge badge-danger">Occupied</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  const booking = table.activeBooking;
  const session = table.activeSession;
  const [showStatusModal, setShowStatusModal] = useState(false);

  const STEPS = [
    { key: 'NEW', label: 'Order Placed', desc: 'Received in system' },
    { key: 'ACCEPTED', label: 'Accepted', desc: 'Confirmed by kitchen' },
    { key: 'PREPARING', label: 'Preparing', desc: 'Food is being cooked' },
    { key: 'READY', label: 'Ready', desc: 'Ready to be served' },
    { key: 'DELIVERED', label: 'Served', desc: 'Completed' }
  ];

  const getStepStatus = (stepKey, currentStatus) => {
    const statusOrder = ['NEW', 'ACCEPTED', 'PREPARING', 'READY', 'DELIVERED'];
    const currentIdx = statusOrder.indexOf(currentStatus);
    const stepIdx = statusOrder.indexOf(stepKey);
    
    if (stepIdx < currentIdx) return 'completed';
    if (stepIdx === currentIdx) return 'active';
    return 'pending';
  };

  return (
    <div className="card" style={styles.card}>
      <div style={styles.header}>
        <div style={styles.tableName}>Table {table.id}</div>
        <div>{getStatusBadge(table.status)}</div>
      </div>
      
      <div style={styles.body}>
        <div style={styles.infoRow}>
          <Users size={16} style={styles.icon} />
          <span>Capacity: {table.capacity} Guests</span>
        </div>
        
        {table.status === 'Occupied' && booking && (
          <div style={styles.bookingDetails}>
            <div style={styles.divider}></div>
            <h4 style={styles.bookingHeading}>Current Booking Info</h4>
            <div style={styles.infoRow}>
              <User size={14} style={styles.bookingIcon} />
              <span><strong>{booking.customerName}</strong></span>
            </div>
            <div style={styles.infoRow}>
              <Phone size={14} style={styles.bookingIcon} />
              <span>{booking.mobileNumber}</span>
            </div>
            <div style={styles.infoRow}>
              <Clock size={14} style={styles.bookingIcon} />
              <span>Slot: {booking.time} ({booking.date})</span>
            </div>
            <div style={styles.infoRow}>
              <Users size={14} style={styles.bookingIcon} />
              <span>Guests: {booking.guests}</span>
            </div>
            {booking.specialRequest && (
              <div style={styles.infoRow}>
                <MessageSquare size={14} style={styles.bookingIcon} />
                <span style={styles.specialRequest}>"{booking.specialRequest}"</span>
              </div>
            )}
          </div>
        )}
      </div>

      {table.status === 'Occupied' && (
        <div style={{ ...styles.actions, borderTop: 'none', paddingTop: 0 }}>
          {session && session.cartItems && session.cartItems.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', textAlign: 'left' }}>
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#be292b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Dine-in Cart Items:</span>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#2e1e1c', lineHeight: '1.4' }}>
                {session.cartItems.map(item => `${item.quantity}x ${item.name}`).join(', ')}
              </div>
            </div>
          ) : table.activeOrder && table.activeOrder.items && table.activeOrder.items.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%', textAlign: 'left' }}>
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#2d6a4f', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Active Order Items:</span>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#2e1e1c', lineHeight: '1.4' }}>
                {table.activeOrder.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
              </div>
            </div>
          ) : null}
        </div>
      )}

      <div style={styles.actions}>
        <button 
          onClick={() => setShowStatusModal(true)} 
          style={styles.statusBtn}
          title="View preparation status and food details"
        >
          <ClipboardList size={15} />
          <span>Status of the Food Items</span>
        </button>
      </div>

      {/* Table Status Modal (Left side: status of food, Right side: ordered items) */}
      {showStatusModal && (
        <div style={styles.modalOverlay} onClick={() => setShowStatusModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Table {table.id} — Food Items Status</h3>
            <button style={styles.modalClose} onClick={() => setShowStatusModal(false)}>&times;</button>
            
            <div style={styles.divider}></div>
            
            {table.activeOrder ? (
              <div style={styles.modalGrid}>
                {/* Left side: status of food */}
                <div style={styles.leftCol}>
                  <h4 style={styles.sectionTitle}>Preparation Status</h4>
                  <div style={styles.stepper}>
                    {STEPS.map((step, idx) => {
                      const stepStatus = getStepStatus(step.key, table.activeOrder.status);
                      return (
                        <div key={step.key} style={styles.stepRow}>
                          {idx < STEPS.length - 1 && (
                            <div style={{
                              ...styles.connector,
                              backgroundColor: stepStatus === 'completed' ? '#2d6a4f' : '#e8dfd5'
                            }}></div>
                          )}
                          <div style={{
                            ...styles.circle,
                            backgroundColor: stepStatus === 'completed' ? '#2d6a4f' : stepStatus === 'active' ? '#9e2a2b' : '#ffffff',
                            borderColor: stepStatus === 'completed' ? '#2d6a4f' : stepStatus === 'active' ? '#9e2a2b' : '#e8dfd5',
                            color: stepStatus === 'completed' || stepStatus === 'active' ? '#ffffff' : '#a89c9a'
                          }}>
                            {stepStatus === 'completed' ? '✓' : idx + 1}
                          </div>
                          <div style={styles.stepInfo}>
                            <div style={{
                              ...styles.stepLabel,
                              color: stepStatus === 'active' ? '#9e2a2b' : '#2e1e1c',
                              fontWeight: stepStatus === 'active' || stepStatus === 'completed' ? '700' : '500'
                            }}>
                              {step.label}
                            </div>
                            <div style={styles.stepDesc}>{step.desc}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* Vertical Divider */}
                <div style={styles.vDivider}></div>
                
                {/* Right side: ordered items */}
                <div style={styles.rightCol}>
                  <h4 style={styles.sectionTitle}>Ordered Items</h4>
                  <div style={styles.itemsList}>
                    {table.activeOrder.items.map((item, idx) => (
                      <div key={idx} style={styles.itemRow}>
                        <span>{item.name} <strong style={{ color: '#9e2a2b' }}>x{item.quantity}</strong></span>
                        <span>₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div style={{ height: '1px', backgroundColor: '#e8dfd5', margin: '16px 0' }}></div>
                  
                  <div style={styles.totalRow}>
                    <span>Total Amount:</span>
                    <strong style={{ color: '#9e2a2b', fontSize: '18px' }}>₹{table.activeOrder.total}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: '32px 0', textAlign: 'center', color: '#6e5e5c' }}>
                <p style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>No Active Order</p>
                <p style={{ fontSize: '14px', color: '#a89c9a' }}>There are no active dine-in orders currently running for Table {table.id}.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 20px',
    borderBottom: '1px solid #e8dfd5',
  },
  tableName: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '20px',
    fontWeight: '700',
    color: '#2e1e1c',
  },
  body: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    flexGrow: 1,
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#6e5e5c',
  },
  icon: {
    color: '#d4af37',
  },
  bookingIcon: {
    color: '#9e2a2b',
  },
  bookingDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '4px',
    textAlign: 'left',
  },
  bookingHeading: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#9e2a2b',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    margin: '0 0 4px 0',
  },
  divider: {
    height: '1px',
    backgroundColor: '#e8dfd5',
    margin: '8px 0',
  },
  specialRequest: {
    fontStyle: 'italic',
    fontSize: '13px',
    color: '#8c7b78',
  },
  actions: {
    padding: '16px 20px',
    borderTop: '1px solid #e8dfd5',
    backgroundColor: '#FAF6F0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
  },
  statusBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    width: '100%',
    padding: '10px',
    fontSize: '13px',
    fontWeight: '700',
    color: '#9e2a2b',
    backgroundColor: '#ffffff',
    border: '1px solid #9e2a2b',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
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
    padding: '24px 32px 32px 32px',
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
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 2px 1.2fr',
    gap: '24px',
    alignItems: 'stretch',
    marginTop: '16px',
  },
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
  },
  rightCol: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
  },
  vDivider: {
    backgroundColor: '#e8dfd5',
    width: '100%',
  },
  sectionTitle: {
    fontSize: '14px',
    fontWeight: '800',
    color: '#6e5e5c',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '16px',
  },
  stepper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'relative',
  },
  stepRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    position: 'relative',
  },
  connector: {
    position: 'absolute',
    left: '13px',
    top: '28px',
    width: '2px',
    height: 'calc(100% - 10px)',
    zIndex: 1,
  },
  circle: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    border: '2px solid #e8dfd5',
    fontWeight: '600',
    fontSize: '12px',
  },
  stepInfo: {
    paddingTop: '2px',
  },
  stepLabel: {
    fontSize: '13.5px',
  },
  stepDesc: {
    fontSize: '11px',
    color: '#a89c9a',
    marginTop: '1px',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  itemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
    color: '#2e1e1c',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '15px',
    fontWeight: '700',
    color: '#6e5e5c',
  }
};

export default TableCard;
