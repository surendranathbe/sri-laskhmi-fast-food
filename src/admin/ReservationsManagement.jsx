// src/admin/ReservationsManagement.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { reservationService } from '../services/reservationService';
import { AdminLayout } from './AdminDashboard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { CalendarDays, Check, X, CheckSquare } from 'lucide-react';

const ReservationsManagement = () => {
  const { user } = useAuth();
  
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const fetchReservations = async () => {
    setLoading(true);
    const data = await reservationService.getAll();
    setReservations(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleStatusChange = async (id, status) => {
    const updated = await reservationService.updateStatus(id, status);
    if (updated) {
      setReservations(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Pending':
        return <span className="badge badge-warning">Pending</span>;
      case 'Confirmed':
        return <span className="badge badge-success">Confirmed</span>;
      case 'Completed':
        return <span className="badge badge-success">Completed</span>;
      case 'Cancelled':
        return <span className="badge badge-danger">Cancelled</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  return (
    <AdminLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Reservations Management</h2>
          <p style={styles.subtitle}>Confirm table reservation requests and manage seat occupancy schedules.</p>
        </div>

        {loading ? (
          <Loading />
        ) : reservations.length > 0 ? (
          <div style={styles.tableWrapper} className="responsive-table">
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Customer Name</th>
                  <th style={styles.th}>Mobile Number</th>
                  <th style={styles.th}>Date & Time</th>
                  <th style={styles.th}>Guests</th>
                  <th style={styles.th}>Request Note</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r.id} style={styles.tbodyRow}>
                    <td style={{ ...styles.td, fontWeight: '700', color: '#9e2a2b' }}>#{r.id}</td>
                    <td style={{ ...styles.td, fontWeight: '700' }}>{r.customerName}</td>
                    <td style={styles.td}>{r.mobileNumber}</td>
                    <td style={styles.td}>
                      <strong>{r.date}</strong>
                      <div style={{ fontSize: '12px', color: '#6e5e5c' }}>at {r.time}</div>
                    </td>
                    <td style={{ ...styles.td, fontWeight: '700' }}>{r.guests} guests</td>
                    <td style={{ ...styles.td, fontSize: '13px', color: '#6e5e5c', maxWidth: '180px' }}>
                      {r.specialRequest || '—'}
                    </td>
                    <td style={styles.td}>{getStatusBadge(r.status)}</td>
                    <td style={styles.td}>
                      <div style={styles.actionButtons}>
                        {r.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(r.id, 'Confirmed')}
                              style={styles.confirmBtn}
                              title="Confirm Booking"
                            >
                              <Check size={14} strokeWidth={3} /> Confirm
                            </button>
                            <button
                              onClick={() => handleStatusChange(r.id, 'Cancelled')}
                              style={styles.cancelBtn}
                              title="Cancel Booking"
                            >
                              <X size={14} strokeWidth={3} /> Reject
                            </button>
                          </>
                        )}
                        {r.status === 'Confirmed' && (
                          <button
                            onClick={() => handleStatusChange(r.id, 'Completed')}
                            style={styles.completeBtn}
                            title="Mark as Completed"
                          >
                            <CheckSquare size={14} /> Finish Dinner
                          </button>
                        )}
                        {(r.status === 'Completed' || r.status === 'Cancelled') && (
                          <span style={{ fontSize: '12px', color: '#a89c9a' }}>Closed ticket</span>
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
            title="No table reservations"
            message="No table reservation requests submitted yet."
            icon={CalendarDays}
          />
        )}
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
  confirmBtn: {
    padding: '6px 12px',
    backgroundColor: '#2d6a4f',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
  },
  cancelBtn: {
    padding: '6px 12px',
    backgroundColor: '#fbebeb',
    color: '#9e2a2b',
    border: '1px solid rgba(158, 42, 43, 0.2)',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
  },
  completeBtn: {
    padding: '6px 12px',
    backgroundColor: '#FAF6F0',
    color: '#2e1e1c',
    border: '1px solid #e8dfd5',
    borderRadius: '6px',
    fontWeight: '600',
    fontSize: '12px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
  }
};

export default ReservationsManagement;
