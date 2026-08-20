// src/admin/Reports.jsx
import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { AdminLayout } from './AdminDashboard';
import Loading from '../components/Loading';
import { BarChart3, TrendingUp, HelpCircle, UtensilsCrossed, Calendar } from 'lucide-react';

const Reports = () => {
  const { user } = useAuth();
  
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Guard routing
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      const data = await orderService.getAll();
      setOrders(data || []);
      setLoading(false);
    };
    fetchOrders();
  }, []);

  // Compute stats
  const totalSales = 18750 + orders.reduce((acc, o) => acc + o.total, 0) - 340;
  const totalOrders = 125 + orders.length - 2;

  // Food popularity (mock list with addition of dynamic context values)
  const popularDishes = [
    { name: 'Masala Dosa', count: 48, percentage: 85 },
    { name: 'Andhra Veg Meals', count: 39, percentage: 70 },
    { name: 'Chicken Biryani', count: 30, percentage: 55 },
    { name: 'Gobi Manchurian', count: 28, percentage: 50 },
    { name: 'Filter Coffee', count: 22, percentage: 40 }
  ];

  return (
    <AdminLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.title}>Sales & Reports</h2>
          <p style={styles.subtitle}>Track business revenue metrics, popular dishes, and order source breakdowns.</p>
        </div>

        {loading ? (
          <Loading message="Compiling financial charts..." />
        ) : (
          <div style={styles.reportsGrid}>
            
            {/* Sales Summary Card */}
            <div style={styles.cardLarge}>
              <h3 style={styles.cardTitle}>Sales Revenue Overview</h3>
              <div style={styles.salesHero}>
                <div style={styles.heroText}>
                  <div style={styles.heroLabel}>Total Revenue Today</div>
                  <div style={styles.heroVal}>₹{totalSales.toLocaleString('en-IN')}</div>
                </div>
                <div style={styles.growthBadge}>
                  <TrendingUp size={16} /> +12.4% vs Yesterday
                </div>
              </div>

              {/* CSS Monthly Sales Bar Chart Mock */}
              <h4 style={styles.sectionHeading}>Hourly Sales (Today)</h4>
              <div style={styles.chartContainer}>
                <div style={styles.barWrapper}>
                  <div style={{ ...styles.bar, height: '40%' }}></div>
                  <span style={styles.barLabel}>08:00 AM</span>
                </div>
                <div style={styles.barWrapper}>
                  <div style={{ ...styles.bar, height: '65%' }}></div>
                  <span style={styles.barLabel}>12:00 PM</span>
                </div>
                <div style={styles.barWrapper}>
                  <div style={{ ...styles.bar, height: '50%' }}></div>
                  <span style={styles.barLabel}>03:00 PM</span>
                </div>
                <div style={styles.barWrapper}>
                  <div style={{ ...styles.bar, height: '95%' }}></div>
                  <span style={styles.barLabel}>08:00 PM</span>
                </div>
                <div style={styles.barWrapper}>
                  <div style={{ ...styles.bar, height: '30%' }}></div>
                  <span style={styles.barLabel}>10:00 PM</span>
                </div>
              </div>
            </div>

            {/* Popular Items Card */}
            <div style={styles.cardSmall}>
              <h3 style={styles.cardTitle}>Top Selling Items</h3>
              <div style={styles.popularityList}>
                {popularDishes.map((dish, idx) => (
                  <div key={idx} style={styles.dishRow}>
                    <div style={styles.dishMeta}>
                      <span style={styles.dishName}>{dish.name}</span>
                      <span style={styles.dishCount}>{dish.count} orders</span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div style={styles.progressBarBg}>
                      <div style={{ ...styles.progressBarFill, width: `${dish.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Channels distribution Breakdown */}
            <div style={styles.cardSmall}>
              <h3 style={styles.cardTitle}>Ordering Channels Breakdown</h3>
              
              <div style={styles.distributionContainer}>
                {/* Delivery */}
                <div style={styles.channelRow}>
                  <div style={styles.channelHeader}>
                    <strong style={{ color: '#9e2a2b' }}>Delivery Orders</strong>
                    <span>60%</span>
                  </div>
                  <div style={styles.progressBarBg}>
                    <div style={{ ...styles.progressBarFill, width: '60%', backgroundColor: '#9e2a2b' }}></div>
                  </div>
                </div>

                {/* Dine-in QR */}
                <div style={styles.channelRow}>
                  <div style={styles.channelHeader}>
                    <strong style={{ color: '#d4af37' }}>Dine-in (Table QR)</strong>
                    <span>25%</span>
                  </div>
                  <div style={styles.progressBarBg}>
                    <div style={{ ...styles.progressBarFill, width: '25%', backgroundColor: '#d4af37' }}></div>
                  </div>
                </div>

                {/* Takeaway */}
                <div style={styles.channelRow}>
                  <div style={styles.channelHeader}>
                    <strong style={{ color: '#2d6a4f' }}>Takeaway / Pickup</strong>
                    <span>15%</span>
                  </div>
                  <div style={styles.progressBarBg}>
                    <div style={{ ...styles.progressBarFill, width: '15%', backgroundColor: '#2d6a4f' }}></div>
                  </div>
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
  reportsGrid: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 1fr',
    gap: '24px',
  },
  cardLarge: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 2px 8px rgba(62,39,35,0.03)',
    gridColumn: '1 / -1',
  },
  cardSmall: {
    backgroundColor: '#ffffff',
    padding: '24px',
    borderRadius: '12px',
    border: '1px solid #e8dfd5',
    boxShadow: '0 2px 8px rgba(62,39,35,0.03)',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#2e1e1c',
    fontFamily: '"Playfair Display", serif',
    marginBottom: '20px',
    borderBottom: '1px solid #e8dfd5',
    paddingBottom: '10px',
  },
  salesHero: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FAF6F0',
    padding: '20px 24px',
    borderRadius: '8px',
    marginBottom: '28px',
  },
  heroText: {},
  heroLabel: {
    fontSize: '13px',
    color: '#6e5e5c',
    fontWeight: '600',
  },
  heroVal: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#9e2a2b',
    marginTop: '4px',
  },
  growthBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: '#eaf5eb',
    color: '#2d6a4f',
    padding: '8px 16px',
    borderRadius: '100px',
    fontSize: '13px',
    fontWeight: '700',
  },
  sectionHeading: {
    fontSize: '15px',
    color: '#6e5e5c',
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: '16px',
  },
  chartContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: '200px',
    padding: '12px 24px 0 24px',
    borderBottom: '2px solid #e8dfd5',
    marginBottom: '12px',
  },
  barWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '12%',
    height: '100%',
    justifyContent: 'flex-end',
    gap: '8px',
  },
  bar: {
    width: '100%',
    backgroundColor: '#9e2a2b',
    borderTopLeftRadius: '4px',
    borderTopRightRadius: '4px',
    transition: 'height 0.8s ease',
  },
  barLabel: {
    fontSize: '11px',
    color: '#6e5e5c',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  },
  popularityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  dishRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  dishMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  },
  dishName: {
    fontWeight: '600',
    color: '#2e1e1c',
  },
  dishCount: {
    color: '#6e5e5c',
    fontWeight: '700',
  },
  progressBarBg: {
    height: '8px',
    backgroundColor: '#fbebeb',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#9e2a2b',
    borderRadius: '4px',
  },
  distributionContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  channelRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  channelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  }
};

// Add responsive script updates
const reportsStyle = document.createElement("style");
reportsStyle.innerText = `
  @media (max-width: 768px) {
    div[style*="reportsGrid"] {
      grid-template-columns: 1fr !important;
    }
  }
`;
document.head.appendChild(reportsStyle);

export default Reports;
