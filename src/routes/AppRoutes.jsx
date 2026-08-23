// src/routes/AppRoutes.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Customer Pages
import Home from '../pages/Home';
import Menu from '../pages/Menu';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import Orders from '../pages/Orders';
import BookTable from '../pages/BookTable';
import TableOrder from '../pages/TableOrder';
import Contact from '../pages/Contact';
import About from '../pages/About';
import NotFound from '../pages/NotFound';

// Admin Pages
import AdminDashboard from '../admin/AdminDashboard';
import OrdersManagement from '../admin/OrdersManagement';
import TableOrders from '../admin/TableOrders';
import KitchenDisplay from '../admin/KitchenDisplay';
import TableManagement from '../admin/TableManagement';
import MenuManagement from '../admin/MenuManagement';
import CustomerManagement from '../admin/CustomerManagement';
import BookedTables from '../admin/BookedTables';
import Reports from '../admin/Reports';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Customer Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/orders" element={<Orders />} />
      <Route path="/book-table" element={<BookTable />} />
      <Route path="/table" element={<TableOrder />} />
      <Route path="/table/:tableId" element={<TableOrder />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />

      {/* Admin Panel Routes */}
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/orders" element={<OrdersManagement />} />
      <Route path="/admin/table-orders" element={<TableOrders />} />
      <Route path="/admin/kitchen" element={<KitchenDisplay />} />
      <Route path="/admin/tables" element={<TableManagement />} />
      <Route path="/admin/menu" element={<MenuManagement />} />
      <Route path="/admin/customers" element={<CustomerManagement />} />
      <Route path="/admin/booked-tables" element={<BookedTables />} />
      <Route path="/admin/reports" element={<Reports />} />

      {/* 404 Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
