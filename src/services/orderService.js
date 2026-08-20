// src/services/orderService.js
import api from './api';

const defaultOrders = [
  {
    id: 'SL1045',
    customerName: 'Suresh Kumar',
    mobileNumber: '9948853089',
    address: 'Kovuru Rd, Kandukur',
    landmark: 'Balaramaiah Thota',
    orderType: 'Delivery',
    tableNumber: null,
    items: [
      { id: 'm1', name: 'Masala Dosa', price: 50, quantity: 2 },
      { id: 'm4', name: 'Andhra Veg Meals', price: 100, quantity: 1 },
      { id: 'm10', name: 'Cardamom Ginger Tea', price: 15, quantity: 2 }
    ],
    subtotal: 230,
    deliveryCharge: 40,
    total: 270,
    status: 'PREPARING', // NEW, ACCEPTED, PREPARING, READY, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
    time: new Date(Date.now() - 20 * 60 * 1000).toISOString(), // 20 mins ago
    paymentOption: 'Cash on Delivery',
    paymentStatus: 'Pending'
  },
  {
    id: 'SL1046',
    customerName: 'Lakshmi Prasanna',
    mobileNumber: '9848022334',
    address: null,
    landmark: null,
    orderType: 'Dine-in',
    tableNumber: '04',
    items: [
      { id: 'm1', name: 'Masala Dosa', price: 50, quantity: 1 },
      { id: 'm9', name: 'South Indian Filter Coffee', price: 20, quantity: 1 }
    ],
    subtotal: 70,
    deliveryCharge: 0,
    total: 70,
    status: 'NEW',
    time: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 mins ago
    paymentOption: 'Online Payment',
    paymentStatus: 'Completed'
  }
];

const getMockOrders = () => {
  const localOrders = localStorage.getItem('sli_orders');
  if (!localOrders) {
    localStorage.setItem('sli_orders', JSON.stringify(defaultOrders));
    return defaultOrders;
  }
  return JSON.parse(localOrders);
};

const saveMockOrders = (orders) => {
  localStorage.setItem('sli_orders', JSON.stringify(orders));
};

export const orderService = {
  create: async (orderData) => {
    try {
      // Future API Call:
      // const response = await api.post('/orders', orderData);
      // return response.data;
      const orders = getMockOrders();
      const newId = 'SL' + (1000 + orders.length + 7);
      const newOrder = {
        ...orderData,
        id: newId,
        status: 'NEW',
        time: new Date().toISOString(),
        paymentStatus: orderData.paymentOption === 'Online Payment' ? 'Completed' : 'Pending'
      };
      const updatedOrders = [newOrder, ...orders];
      saveMockOrders(updatedOrders);
      return newOrder;
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  getAll: async () => {
    try {
      // Future API Call:
      // const response = await api.get('/admin/orders');
      // return response.data;
      return getMockOrders();
    } catch (error) {
      console.warn('API error, using local data', error);
      return getMockOrders();
    }
  },

  getById: async (id) => {
    try {
      // Future API Call:
      // const response = await api.get(`/orders/${id}`);
      // return response.data;
      const orders = getMockOrders();
      return orders.find((o) => o.id === id) || null;
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  updateStatus: async (id, status) => {
    try {
      // Future API Call:
      // const response = await api.put(`/admin/orders/${id}/status`, { status });
      // return response.data;
      const orders = getMockOrders();
      const updated = orders.map((o) => (o.id === id ? { ...o, status } : o));
      saveMockOrders(updated);
      return updated.find((o) => o.id === id) || null;
    } catch (error) {
      console.error(error);
      return null;
    }
  }
};
