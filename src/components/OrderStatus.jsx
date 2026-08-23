// src/components/OrderStatus.jsx
import React, { useState, useEffect } from 'react';
import { Check, Clock, CheckCircle2, ChevronRight, PackageOpen, HelpCircle } from 'lucide-react';

const ORDER_STEPS = [
  { key: 'NEW', label: 'Order Placed', desc: 'Awaiting restaurant approval' },
  { key: 'ACCEPTED', label: 'Accepted', desc: 'Confirmed by kitchen' },
  { key: 'PREPARING', label: 'Preparing', desc: 'Chef is cooking your meal' },
  { key: 'READY', label: 'Ready', desc: 'Food is prepared' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Rider is on the way' },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Enjoy your food!' }
];

const DINE_IN_STEPS = [
  { key: 'NEW', label: 'Order Placed', desc: 'Sent to kitchen' },
  { key: 'ACCEPTED', label: 'Accepted', desc: 'Confirmed by kitchen' },
  { key: 'PREPARING', label: 'Preparing', desc: 'Chef is cooking' },
  { key: 'READY', label: 'Ready', desc: 'Ready for service' },
  { key: 'SERVED', label: 'Served', desc: 'Enjoy your meal!' },
  { key: 'BILL_REQUESTED', label: 'Bill Requested', desc: 'Bill preparing' },
  { key: 'BILL_GENERATED', label: 'Bill Generated', desc: 'Please settle payment' },
  { key: 'COMPLETED', label: 'Completed', desc: 'Table settled. Thank you!' }
];

const OrderStatus = ({ status, orderType, order }) => {
  const activeStatus = order?.status || status;
  const activeOrderType = order?.orderType || orderType;
  
  const [tick, setTick] = useState(0);
  
  useEffect(() => {
    if (activeStatus !== 'ACCEPTED' && activeStatus !== 'PREPARING') return;
    
    const timer = setInterval(() => {
      setTick(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeStatus]);

  // If cancelled, show cancelled screen rather than steps
  if (activeStatus === 'CANCELLED') {
    return (
      <div style={styles.cancelledBox}>
        <h3 style={styles.cancelledTitle}>Order Cancelled</h3>
        <p style={styles.cancelledText}>This order was cancelled. Please contact support at 099488 53089 if you have any questions.</p>
      </div>
    );
  }

  // If delivered/completed/served for Dine-in or Takeaway, show completed screen rather than steps
  if ((activeStatus === 'DELIVERED' || activeStatus === 'COMPLETED') && activeOrderType !== 'Delivery') {
    return (
      <div style={{
        backgroundColor: '#f6fbf8',
        border: '1px solid rgba(45, 106, 79, 0.2)',
        padding: '24px',
        borderRadius: '12px',
        textAlign: 'center',
        boxShadow: '0 2px 8px rgba(62,39,35,0.02)',
      }}>
        <CheckCircle2 size={40} style={{ color: '#2d6a4f', marginBottom: '12px', display: 'inline-block' }} />
        <h3 style={{ color: '#2d6a4f', fontSize: '20px', fontWeight: '700', marginBottom: '8px', fontFamily: '"Playfair Display", serif' }}>Order Completed & Served</h3>
        <p style={{ color: '#6e5e5c', fontSize: '14px', margin: 0 }}>This dine-in/takeaway order has been completed and settled. Thank you for dining with us!</p>
      </div>
    );
  }

  // Adjust steps for Dine-in/Takeaway (which don't need delivery step)
  const steps = activeOrderType === 'Delivery' 
    ? ORDER_STEPS 
    : activeOrderType === 'Dine-in'
      ? DINE_IN_STEPS
      : ORDER_STEPS.filter(s => s.key !== 'OUT_FOR_DELIVERY');

  const getStepIndex = (currentStatus) => {
    return steps.findIndex(s => s.key === currentStatus);
  };

  const currentStepIndex = getStepIndex(activeStatus);

  // Compute countdown details for accepted / preparing statuses
  let countdownText = '';
  let progressPercent = 0;
  
  if (order && order.acceptedTime) {
    const elapsedSec = (Date.now() - new Date(order.acceptedTime).getTime()) / 1000;
    if (activeStatus === 'ACCEPTED') {
      const remaining = Math.max(0, 120 - elapsedSec);
      if (remaining > 0) {
        const mins = Math.floor(remaining / 60);
        const secs = Math.floor(remaining % 60);
        countdownText = `Cooking starts in ${mins}m ${secs}s`;
        progressPercent = Math.min(100, (elapsedSec / 120) * 100);
      }
    } else if (activeStatus === 'PREPARING') {
      const remaining = Math.max(0, 300 - elapsedSec);
      if (remaining > 0) {
        const mins = Math.floor(remaining / 60);
        const secs = Math.floor(remaining % 60);
        countdownText = `Food ready in ${mins}m ${secs}s`;
        progressPercent = Math.min(100, (elapsedSec / 300) * 100);
      }
    }
  }

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Track Order Status</h3>
      <div style={styles.stepperContainer}>
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStepIndex;
          const isActive = idx === currentStepIndex;
          const isPending = idx > currentStepIndex;

          return (
            <div key={step.key} style={styles.stepRow}>
              {/* Connector Line */}
              {idx < steps.length - 1 && (
                <div style={{
                  ...styles.connector,
                  backgroundColor: isCompleted ? '#2d6a4f' : '#e8dfd5'
                }}></div>
              )}

              {/* Step Circle Icon */}
              <div style={{
                ...styles.circle,
                backgroundColor: isCompleted ? '#2d6a4f' : isActive ? '#9e2a2b' : '#ffffff',
                borderColor: isCompleted ? '#2d6a4f' : isActive ? '#9e2a2b' : '#border-light',
                color: isCompleted || isActive ? '#ffffff' : '#a89c9a'
              }}>
                {isCompleted ? (
                  <Check size={16} strokeWidth={3} />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </div>

              {/* Step Info */}
              <div style={styles.stepInfo}>
                <div style={{
                  ...styles.stepLabel,
                  color: isActive ? '#9e2a2b' : '#2e1e1c',
                  fontWeight: isActive || isCompleted ? '700' : '500'
                }}>
                  {step.label}
                  {isActive && <span style={styles.pulseDot}></span>}
                </div>
                <div style={styles.stepDesc}>{step.desc}</div>
                
                {isActive && countdownText && (
                  <div style={{ marginTop: '10px', maxWidth: '240px' }}>
                    <div style={{ fontSize: '12px', color: '#9e2a2b', fontWeight: '700', marginBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{countdownText}</span>
                      <span>{Math.round(progressPercent)}%</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', backgroundColor: '#FAF6F0', borderRadius: '3px', overflow: 'hidden', border: '1px solid #e8dfd5' }}>
                      <div style={{ height: '100%', width: `${progressPercent}%`, backgroundColor: '#9e2a2b', transition: 'width 1s linear', borderRadius: '3px' }}></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(62,39,35,0.05)',
    border: '1px solid #e8dfd5',
  },
  title: {
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '24px',
    color: '#2e1e1c',
    textAlign: 'center',
    fontFamily: '"Playfair Display", serif',
  },
  stepperContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    position: 'relative',
    paddingLeft: '12px',
  },
  stepRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    position: 'relative',
  },
  connector: {
    position: 'absolute',
    left: '17px',
    top: '36px',
    width: '3px',
    height: 'calc(100% - 12px)',
    zIndex: 1,
  },
  circle: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifycontent: 'center',
    justifyContent: 'center',
    zIndex: 2,
    border: '2px solid #e8dfd5',
    fontWeight: '600',
    fontSize: '14px',
  },
  stepInfo: {
    flexGrow: 1,
    paddingTop: '4px',
  },
  stepLabel: {
    fontSize: '15px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  stepDesc: {
    fontSize: '13px',
    color: '#6e5e5c',
    marginTop: '2px',
  },
  pulseDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#9e2a2b',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'pulse 1.5s infinite',
  },
  cancelledBox: {
    backgroundColor: '#fbebeb',
    border: '1px solid rgba(158, 42, 43, 0.2)',
    padding: '24px',
    borderRadius: '12px',
    textAlign: 'center',
  },
  cancelledTitle: {
    color: '#9e2a2b',
    fontSize: '20px',
    fontWeight: '700',
    marginBottom: '8px',
  },
  cancelledText: {
    color: '#6e5e5c',
    fontSize: '14px',
  }
};

// Inject pulse keyframe
const pulseSheet = document.createElement("style");
pulseSheet.innerText = `
  @keyframes pulse {
    0% { transform: scale(0.9); opacity: 0.8; }
    50% { transform: scale(1.3); opacity: 1; }
    100% { transform: scale(0.9); opacity: 0.8; }
  }
`;
document.head.appendChild(pulseSheet);

export default OrderStatus;
