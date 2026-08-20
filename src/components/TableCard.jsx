// src/components/TableCard.jsx
import React from 'react';
import { QrCode, Users, Utensils, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const TableCard = ({ table, onStatusChange }) => {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return <span className="badge badge-success">Available</span>;
      case 'Occupied':
        return <span className="badge badge-danger">Occupied</span>;
      case 'Ordering':
        return <span className="badge badge-warning">Ordering</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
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
        {table.currentOrderId && (
          <div style={styles.infoRow}>
            <Utensils size={16} style={styles.icon} />
            <span>Active Order: <strong>#{table.currentOrderId}</strong></span>
          </div>
        )}
      </div>

      <div style={styles.actions}>
        <Link to={`/table/${table.id}`} style={styles.qrLink} title="Launch Table ordering page">
          <QrCode size={16} />
          <span>Order QR Code</span>
        </Link>

        <select 
          value={table.status} 
          onChange={(e) => onStatusChange(table.id, e.target.value)}
          style={styles.select}
        >
          <option value="Available">Available</option>
          <option value="Occupied">Occupied</option>
          <option value="Ordering">Ordering</option>
        </select>
      </div>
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
  actions: {
    padding: '16px 20px',
    borderTop: '1px solid #e8dfd5',
    backgroundColor: '#FAF6F0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
  },
  qrLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#9e2a2b',
  },
  select: {
    padding: '6px 10px',
    borderRadius: '6px',
    border: '1px solid #e8dfd5',
    fontSize: '13px',
    fontWeight: '600',
    color: '#2e1e1c',
    cursor: 'pointer',
    backgroundColor: '#ffffff',
  }
};

export default TableCard;
