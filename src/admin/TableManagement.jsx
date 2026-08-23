// src/admin/TableManagement.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminLayout } from './AdminDashboard';
import TableCard from '../components/TableCard';
import Loading from '../components/Loading';
import { reservationService } from '../services/reservationService';
import { orderService } from '../services/orderService';

const hotelTables = [
  { id: '01', capacity: 2 },
  { id: '02', capacity: 2 },
  { id: '03', capacity: 4 },
  { id: '04', capacity: 4 },
  { id: '05', capacity: 4 },
  { id: '06', capacity: 6 },
  { id: '07', capacity: 6 },
  { id: '08', capacity: 8 },
  { id: '09', capacity: 8 },
  { id: '10', capacity: 10 }
];

const TableManagement = () => {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const updateTableStatuses = (bookingsList, ordersList) => {
    const now = Date.now();
    
    // Load active QR sessions
    const activeTablesJson = localStorage.getItem('sli_active_tables');
    const activeTables = activeTablesJson ? JSON.parse(activeTablesJson) : {};

    const updated = hotelTables.map((table) => {
      // 1. Check if there is an active reservation right now
      const activeBooking = bookingsList.find((b) => {
        if (String(b.tableNumber) !== String(table.id)) {
          return false;
        }
        
        // Active bookings must be Confirmed or Pending
        if (b.status !== 'Pending' && b.status !== 'Confirmed') {
          return false;
        }

        // Parse booking date and time
        const [hours, minutes] = b.time.split(':').map(Number);
        const [year, month, day] = b.date.split('-').map(Number);
        const bookingStart = new Date(year, month - 1, day, hours, minutes, 0);

        // A dining slot is valid for 1 hour
        const durationMs = 60 * 60 * 1000;
        const bookingEnd = new Date(bookingStart.getTime() + durationMs);

        return Date.now() >= bookingStart.getTime() && Date.now() < bookingEnd.getTime();
      });

      // 2. Check if there is an active QR session (active in last 30 minutes)
      const session = activeTables[table.id];
      const isSessionActive = session && (now - session.lastActive < 30 * 60 * 1000);

      // 3. Check if there is an active kitchen order for this table
      const activeOrder = (ordersList || []).find((o) => 
        String(o.tableNumber) === String(table.id) &&
        o.orderType === 'Dine-in' &&
        o.status !== 'DELIVERED' &&
        o.status !== 'COMPLETED' &&
        o.status !== 'CANCELLED'
      );

      const isOccupied = activeBooking || isSessionActive || activeOrder;

      return {
        ...table,
        status: isOccupied ? 'Occupied' : 'Available',
        activeBooking: activeBooking || null,
        activeSession: isSessionActive ? session : null,
        activeOrder: activeOrder || null
      };
    });

    setTables(updated);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchBookings = async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const [bookingsList, ordersList] = await Promise.all([
          reservationService.getAll(),
          orderService.getAll()
        ]);
        if (isMounted) {
          updateTableStatuses(bookingsList || [], ordersList || []);
        }
      } catch (err) {
        console.error('Error fetching table data:', err);
      } finally {
        if (isMounted && !silent) setLoading(false);
      }
    };

    fetchBookings();

    // Sync across tabs instantly
    const handleStorageChange = (e) => {
      if (e.key === 'sli_reservations' || e.key === 'sli_active_tables' || e.key === 'sli_orders') {
        fetchBookings(true);
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Poll every 3 seconds for updates
    const interval = setInterval(() => {
      fetchBookings(true);
    }, 3000);

    return () => {
      isMounted = false;
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <AdminLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Table Management</h2>
          <p style={styles.subtitle}>Monitor table bookings, occupancy states, and active digital QR sessions.</p>
        </div>

        {loading ? (
          <Loading message="Loading tables..." />
        ) : (
          <div className="grid-3">
            {tables.map((table) => (
              <TableCard 
                key={table.id} 
                table={table} 
              />
            ))}
          </div>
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
  }
};

export default TableManagement;
