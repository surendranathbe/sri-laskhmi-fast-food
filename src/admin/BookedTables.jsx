import React, { useState, useEffect, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { reservationService } from '../services/reservationService';
import { AdminLayout } from './AdminDashboard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { CalendarDays, Check, X, CheckSquare, Phone, Clock, Users, MessageSquare } from 'lucide-react';

const BookedTables = () => {
  const { user } = useAuth();
  
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  
  const [isInitialMount, setIsInitialMount] = useState(true);
  const bookingsRef = useRef([]);

  // Sync ref to avoid stale closures in polling interval
  useEffect(() => {
    bookingsRef.current = bookings;
  }, [bookings]);

  // Guard routing - block non-admins
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  // Synthesize new booking notification sound (pleasant rising chime)
  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;

      const playTone = (freq, start, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };

      playTone(587.33, now, 0.15);        // D5
      playTone(659.25, now + 0.08, 0.15); // E5
      playTone(880.00, now + 0.16, 0.35); // A5
    } catch (e) {
      console.warn('Audio play block failed:', e);
    }
  };

  const fetchBookings = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await reservationService.getAll();
      const newBookings = data || [];
      const currentBookings = bookingsRef.current;

      // Detect if new table bookings have arrived (if this is not first load)
      if (!isInitialMount && newBookings.length > currentBookings.length) {
        const currentIds = currentBookings.map(b => b.id);
        const hasNew = newBookings.some(b => !currentIds.includes(b.id));
        if (hasNew) {
          playNotificationSound();
        }
      }

      setBookings(newBookings);
      setIsInitialMount(false);
    } catch (err) {
      console.error('Error fetching table bookings:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Cross-tab instant update + 2-second synchronization polling loop
  useEffect(() => {
    fetchBookings(); // Initial fetch

    const handleStorageChange = (e) => {
      if (e.key === 'sli_reservations') {
        fetchBookings(true); // Instant sync across tabs
      }
    };

    window.addEventListener('storage', handleStorageChange);
    const interval = setInterval(() => {
      fetchBookings(true); // Poll every 2 seconds for backend changes
    }, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [isInitialMount]);

  const handleStatusChange = async (id, status) => {
    try {
      const updated = await reservationService.updateStatus(id, status);
      if (updated) {
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
      }
    } catch (err) {
      console.error(`Failed to update booking status for ID ${id}:`, err);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return <span className="badge badge-warning" style={styles.badge}>Pending</span>;
      case 'Confirmed':
        return <span className="badge badge-success" style={{ ...styles.badge, backgroundColor: '#d1e7dd', color: '#0f5132' }}>Confirmed</span>;
      case 'Completed':
        return <span className="badge" style={{ ...styles.badge, backgroundColor: '#e2e3e5', color: '#383d41' }}>Completed</span>;
      case 'Cancelled':
        return <span className="badge badge-danger" style={styles.badge}>Cancelled</span>;
      default:
        return <span className="badge badge-info" style={styles.badge}>{status}</span>;
    }
  };

  // Filter logic
  const filteredBookings = filterStatus === 'All' 
    ? bookings 
    : bookings.filter(b => b.status === filterStatus);

  return (
    <AdminLayout>
      <div style={styles.container}>
        {/* Header Block */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Booked Tables</h2>
            <p style={styles.subtitle}>Review table bookings, manage occupancy, and update dine-in customer schedules.</p>
          </div>

          {/* Quick Filters */}
          <div style={styles.filterGroup}>
            {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                style={{
                  ...styles.filterBtn,
                  backgroundColor: filterStatus === status ? '#9e2a2b' : '#ffffff',
                  color: filterStatus === status ? '#ffffff' : '#2e1e1c',
                  borderColor: filterStatus === status ? '#9e2a2b' : '#e8dfd5',
                }}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Loading />
        ) : filteredBookings.length > 0 ? (
          <div style={styles.tableWrapper} className="responsive-table">
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Customer</th>
                  <th style={styles.th}>Schedule</th>
                  <th style={styles.th}>Size</th>
                  <th style={styles.th}>Special Request</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map((b) => (
                  <tr key={b.id} style={styles.tbodyRow}>
                    {/* Booking ID */}
                    <td style={styles.tdId}>#{b.id}</td>

                    {/* Customer Details */}
                    <td style={styles.td}>
                      <div style={styles.customerName}>{b.customerName}</div>
                      <div style={styles.customerPhone}>
                        <Phone size={12} style={{ marginRight: '4px' }} /> {b.mobileNumber}
                      </div>
                    </td>

                    {/* Schedule Date & Time */}
                    <td style={styles.td}>
                      <div style={styles.scheduleDate}>{b.date}</div>
                      <div style={styles.scheduleTime}>
                        <Clock size={12} style={{ marginRight: '4px' }} /> {b.time}
                      </div>
                    </td>

                    {/* Size (Guests count) */}
                    <td style={styles.td}>
                      <div style={styles.guestsBadge}>
                        <Users size={14} style={{ marginRight: '6px', color: '#9e2a2b' }} />
                        <span><strong>{b.guests}</strong> Guests</span>
                      </div>
                      {b.tableNumber && (
                        <div style={{ fontSize: '11.5px', color: '#2d6a4f', marginTop: '4px', fontWeight: '700' }}>
                          Table {b.tableNumber}
                        </div>
                      )}
                    </td>

                    {/* Special Request */}
                    <td style={styles.tdRequest}>
                      {b.specialRequest ? (
                        <div style={styles.requestNote}>
                          <MessageSquare size={13} style={{ marginRight: '6px', flexShrink: 0, marginTop: '2px', color: '#a89c9a' }} />
                          <span>{b.specialRequest}</span>
                        </div>
                      ) : (
                        <span style={{ color: '#a89c9a', fontSize: '13px' }}>No requests</span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td style={styles.td}>
                      {getStatusBadge(b.status)}
                    </td>

                    {/* Action Operations */}
                    <td style={styles.td}>
                      <div style={styles.actionRow}>
                        {b.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(b.id, 'Confirmed')}
                              style={styles.confirmBtn}
                              title="Confirm Reservation"
                            >
                              <Check size={14} /> Confirm
                            </button>
                            <button
                              onClick={() => handleStatusChange(b.id, 'Cancelled')}
                              style={styles.cancelBtn}
                              title="Cancel Reservation"
                            >
                              <X size={14} /> Reject
                            </button>
                          </>
                        )}
                        {b.status === 'Confirmed' && (
                          <button
                            onClick={() => handleStatusChange(b.id, 'Completed')}
                            style={styles.completeBtn}
                            title="Complete Diner Meal"
                          >
                            <CheckSquare size={14} /> Finish Dinner
                          </button>
                        )}
                        {(b.status === 'Completed' || b.status === 'Cancelled') && (
                          <span style={styles.closedTicket}>Closed Ticket</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title={`No ${filterStatus === 'All' ? '' : filterStatus.toLowerCase()} bookings`}
            message={`No customer table booking entries matched the status category filters.`}
            icon={CalendarDays}
          />
        )}
      </div>
    </AdminLayout>
  );
};

const styles = {
  container: {
    padding: '4px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '20px',
    marginBottom: '32px',
  },
  title: {
    fontFamily: '"Playfair Display", serif',
    fontSize: '28px',
    fontWeight: '800',
    color: '#2e1e1c',
    margin: 0,
  },
  subtitle: {
    fontSize: '14.5px',
    color: '#6e5e5c',
    marginTop: '4px',
  },
  filterGroup: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  filterBtn: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  tableWrapper: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 4px 12px rgba(62,39,35,0.02)',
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
    fontSize: '13px',
    fontWeight: '700',
    color: '#6e5e5c',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  tbodyRow: {
    borderBottom: '1px solid #e8dfd5',
    transition: 'background-color 0.2s',
    ':hover': {
      backgroundColor: '#fdfbfa',
    }
  },
  td: {
    padding: '16px 20px',
    verticalAlign: 'middle',
    fontSize: '14px',
    color: '#2e1e1c',
  },
  tdId: {
    padding: '16px 20px',
    verticalAlign: 'middle',
    fontSize: '14px',
    fontWeight: '800',
    color: '#9e2a2b',
  },
  customerName: {
    fontWeight: '700',
    fontSize: '14.5px',
    color: '#2e1e1c',
  },
  customerPhone: {
    fontSize: '12px',
    color: '#6e5e5c',
    display: 'inline-flex',
    alignItems: 'center',
    marginTop: '2px',
  },
  scheduleDate: {
    fontWeight: '700',
    color: '#2e1e1c',
  },
  scheduleTime: {
    fontSize: '12.5px',
    color: '#6e5e5c',
    display: 'inline-flex',
    alignItems: 'center',
    marginTop: '2px',
  },
  guestsBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    backgroundColor: 'rgba(158, 42, 43, 0.05)',
    padding: '6px 12px',
    borderRadius: '6px',
    fontSize: '13px',
    border: '1px solid rgba(158, 42, 43, 0.1)',
  },
  tdRequest: {
    padding: '16px 20px',
    verticalAlign: 'middle',
    maxWidth: '240px',
  },
  requestNote: {
    display: 'flex',
    fontSize: '13px',
    lineHeight: '1.45',
    color: '#6e5e5c',
  },
  badge: {
    fontSize: '12px',
    padding: '4px 10px',
    fontWeight: '600',
  },
  actionRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  confirmBtn: {
    padding: '6px 12px',
    backgroundColor: '#2d6a4f',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    transition: 'background-color 0.2s',
    ':hover': {
      backgroundColor: '#1b4332',
    }
  },
  cancelBtn: {
    padding: '6px 12px',
    backgroundColor: '#fbebeb',
    color: '#9e2a2b',
    border: '1px solid rgba(158, 42, 43, 0.2)',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    transition: 'all 0.2s',
    ':hover': {
      backgroundColor: '#be292b',
      color: '#ffffff',
    }
  },
  completeBtn: {
    padding: '6px 12px',
    backgroundColor: '#FAF6F0',
    color: '#2e1e1c',
    border: '1px solid #e8dfd5',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    transition: 'all 0.2s',
    ':hover': {
      backgroundColor: '#e8dfd5',
    }
  },
  closedTicket: {
    fontSize: '12px',
    color: '#a89c9a',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  }
};

export default BookedTables;
