// src/admin/CustomerManagement.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AdminLayout } from './AdminDashboard';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { Users, Search, UserCheck } from 'lucide-react';

const mockCustomers = [
  { id: 'c1', name: 'Suresh Kumar', mobile: '9948853089', totalOrders: 12, totalSpent: 3450, lastOrder: '2026-08-20', status: 'Active' },
  { id: 'c2', name: 'Lakshmi Prasanna', mobile: '9848022334', totalOrders: 8, totalSpent: 1800, lastOrder: '2026-08-20', status: 'Active' },
  { id: 'c3', name: 'Kalyan Chakravarthy', mobile: '8885544321', totalOrders: 4, totalSpent: 750, lastOrder: '2026-08-19', status: 'Active' },
  { id: 'c4', name: 'Anil Kumar', mobile: '9701122334', totalOrders: 24, totalSpent: 6200, lastOrder: '2026-08-18', status: 'VIP' },
  { id: 'c5', name: 'Ravi Teja', mobile: '9123456789', totalOrders: 1, totalSpent: 120, lastOrder: '2026-08-10', status: 'Inactive' }
];

const CustomerManagement = () => {
  const { user } = useAuth();
  
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    setLoading(true);
    // Fetch mock customer data
    setCustomers(mockCustomers);
    setLoading(false);
  }, []);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.mobile.includes(search)
  );

  return (
    <AdminLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.title}>Customer Database</h2>
            <p style={styles.subtitle}>View customer loyalty metrics, total spending history, and profile statuses.</p>
          </div>

          <div style={styles.searchWrapper}>
            <Search size={16} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by name or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
          </div>
        </div>

        {loading ? (
          <Loading />
        ) : filteredCustomers.length > 0 ? (
          <div style={styles.tableWrapper} className="responsive-table">
            <table style={styles.table}>
              <thead>
                <tr style={styles.theadRow}>
                  <th style={styles.th}>Customer Name</th>
                  <th style={styles.th}>Mobile Number</th>
                  <th style={styles.th}>Total Orders</th>
                  <th style={styles.th}>Total Spendings</th>
                  <th style={styles.th}>Last Order Date</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((c) => (
                  <tr key={c.id} style={styles.tbodyRow}>
                    <td style={{ ...styles.td, fontWeight: '700' }}>
                      <div style={styles.nameRow}>
                        <div style={styles.userIcon}>
                          <UserCheck size={14} />
                        </div>
                        {c.name}
                      </div>
                    </td>
                    <td style={styles.td}>{c.mobile}</td>
                    <td style={{ ...styles.td, fontWeight: '600' }}>{c.totalOrders} orders</td>
                    <td style={{ ...styles.td, fontWeight: '700', color: '#2e1e1c' }}>₹{c.totalSpent.toLocaleString('en-IN')}</td>
                    <td style={styles.td}>{c.lastOrder}</td>
                    <td style={styles.td}>
                      {c.status === 'VIP' ? (
                        <span className="badge badge-success" style={{ fontWeight: '700', letterSpacing: '0.5px' }}>VIP</span>
                      ) : c.status === 'Active' ? (
                        <span className="badge badge-info" style={{ fontWeight: '700' }}>Active</span>
                      ) : (
                        <span className="badge badge-danger" style={{ fontWeight: '700' }}>Inactive</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No customers found"
            message={`We couldn't find any profile records matching "${search}".`}
            icon={Users}
          />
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
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '260px',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: '#a89c9a',
  },
  searchInput: {
    width: '100%',
    padding: '8px 12px 8px 36px',
    borderRadius: '8px',
    border: '1px solid #e8dfd5',
    fontSize: '13px',
    outline: 'none',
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
  nameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  userIcon: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: '#fbebeb',
    color: '#9e2a2b',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }
};

export default CustomerManagement;
