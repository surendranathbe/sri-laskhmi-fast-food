// src/admin/TableManagement.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminLayout } from './AdminDashboard';
import TableCard from '../components/TableCard';
import Loading from '../components/Loading';

const defaultTables = [
  { id: '01', capacity: 2, status: 'Available', currentOrderId: null },
  { id: '02', capacity: 4, status: 'Occupied', currentOrderId: null },
  { id: '03', capacity: 4, status: 'Available', currentOrderId: null },
  { id: '04', capacity: 4, status: 'Ordering', currentOrderId: 'SL1046' },
  { id: '05', capacity: 6, status: 'Occupied', currentOrderId: null }
];

const TableManagement = () => {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const getTables = () => {
    const localTables = localStorage.getItem('sli_tables');
    if (!localTables) {
      localStorage.setItem('sli_tables', JSON.stringify(defaultTables));
      return defaultTables;
    }
    return JSON.parse(localTables);
  };

  useEffect(() => {
    setLoading(true);
    setTables(getTables());
    setLoading(false);
  }, []);

  const handleStatusChange = (tableId, newStatus) => {
    const currentTables = getTables();
    const updated = currentTables.map(t => t.id === tableId ? { ...t, status: newStatus } : t);
    localStorage.setItem('sli_tables', JSON.stringify(updated));
    setTables(updated);
  };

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
                onStatusChange={handleStatusChange} 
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
