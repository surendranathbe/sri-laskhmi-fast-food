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

const checkAndProgressOrders = (orders) => {
  if (!Array.isArray(orders)) return [];
  let changed = false;
  const now = Date.now();
  
  try {
    const updatedOrders = orders.map((o) => {
      if (!o || typeof o !== 'object') return o;
      let updatedOrder = { ...o };
      let orderChanged = false;
      
      if (updatedOrder.status === 'ACCEPTED') {
        if (!updatedOrder.acceptedTime) {
          updatedOrder.acceptedTime = new Date().toISOString();
          orderChanged = true;
        }
        
        const elapsedSec = (now - new Date(updatedOrder.acceptedTime).getTime()) / 1000;
        if (elapsedSec >= 120) {
          updatedOrder.status = 'PREPARING';
          updatedOrder.preparingTime = new Date().toISOString();
          orderChanged = true;
        }
      }
      
      if (updatedOrder.status === 'PREPARING') {
        if (updatedOrder.acceptedTime) {
          const elapsedSec = (now - new Date(updatedOrder.acceptedTime).getTime()) / 1000;
          if (elapsedSec >= 300) { // 5 minutes total from accepted
            updatedOrder.status = 'READY';
            orderChanged = true;
          }
        } else {
          if (!updatedOrder.preparingTime) {
            updatedOrder.preparingTime = new Date().toISOString();
            orderChanged = true;
          }
          const elapsedSec = (now - new Date(updatedOrder.preparingTime).getTime()) / 1000;
          if (elapsedSec >= 180) { // 3 minutes from preparing
            updatedOrder.status = 'READY';
            orderChanged = true;
          }
        }
      }
      
      if (orderChanged) {
        changed = true;
        return updatedOrder;
      }
      return o;
    });
    
    if (changed) {
      saveMockOrders(updatedOrders);
    }
    return updatedOrders;
  } catch (error) {
    console.error('Error in checkAndProgressOrders:', error);
    return orders;
  }
};

const getMockOrders = () => {
  const localOrders = localStorage.getItem('sli_orders');
  let parsedOrders = [];
  if (!localOrders) {
    localStorage.setItem('sli_orders', JSON.stringify(defaultOrders));
    parsedOrders = defaultOrders;
  } else {
    try {
      parsedOrders = JSON.parse(localOrders);
      if (!Array.isArray(parsedOrders)) {
        throw new Error('Parsed orders is not an array');
      }
    } catch (e) {
      console.error('Failed to parse sli_orders, resetting to default:', e);
      localStorage.setItem('sli_orders', JSON.stringify(defaultOrders));
      parsedOrders = defaultOrders;
    }
  }
  return checkAndProgressOrders(parsedOrders);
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
        paymentStatus: orderData.paymentStatus || (orderData.paymentOption === 'Cash on Delivery (COD)' ? 'Pending' : 'Successful'),
        gatewayOrderId: orderData.gatewayOrderId || null,
        transactionId: orderData.transactionId || null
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
      console.warn('API error, returning empty array', error);
      return [];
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
      const updated = orders.map((o) => {
        if (o.id === id) {
          const updateObj = { ...o, status };
          if (status === 'ACCEPTED') {
            updateObj.acceptedTime = new Date().toISOString();
          }
          if (status === 'DELIVERED') {
            updateObj.paymentStatus = 'Completed';
          }
          return updateObj;
        }
        return o;
      });
      saveMockOrders(updated);
      return updated.find((o) => o.id === id) || null;
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  updateDeliveryPartner: async (id, deliveryPartner) => {
    try {
      const orders = getMockOrders();
      const updated = orders.map((o) => {
        if (o.id === id) {
          const updateObj = { ...o, deliveryPartner };
          // Auto transition READY to OUT_FOR_DELIVERY when delivery partner is assigned
          if (o.status === 'READY' && deliveryPartner) {
            updateObj.status = 'OUT_FOR_DELIVERY';
          }
          return updateObj;
        }
        return o;
      });
      saveMockOrders(updated);
      return updated.find((o) => o.id === id) || null;
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  requestTableBill: async (tableNumber) => {
    try {
      const orders = getMockOrders();
      const updated = orders.map((o) => {
        if (o.tableNumber === tableNumber && o.orderType === 'Dine-in' && o.status !== 'COMPLETED' && o.status !== 'DELIVERED' && o.status !== 'CANCELLED') {
          return { ...o, status: 'BILL_REQUESTED' };
        }
        return o;
      });
      saveMockOrders(updated);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  },

  generateTableBill: async (tableNumber) => {
    try {
      const orders = getMockOrders();
      const updated = orders.map((o) => {
        if (o.tableNumber === tableNumber && o.orderType === 'Dine-in' && o.status !== 'COMPLETED' && o.status !== 'DELIVERED' && o.status !== 'CANCELLED') {
          return { ...o, status: 'BILL_GENERATED' };
        }
        return o;
      });
      saveMockOrders(updated);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  },

  completeTableOrders: async (tableNumber) => {
    try {
      const orders = getMockOrders();
      const updated = orders.map((o) => {
        if (o.tableNumber === tableNumber && o.orderType === 'Dine-in' && o.status !== 'COMPLETED' && o.status !== 'DELIVERED' && o.status !== 'CANCELLED') {
          return { ...o, status: 'COMPLETED', paymentStatus: 'Completed' };
        }
        return o;
      });
      saveMockOrders(updated);
      
      // Also clear active QR tables session once bill is fully completed/paid!
      const activeTablesJson = localStorage.getItem('sli_active_tables');
      if (activeTablesJson) {
        let activeTables = JSON.parse(activeTablesJson);
        delete activeTables[tableNumber];
        localStorage.setItem('sli_active_tables', JSON.stringify(activeTables));
        window.dispatchEvent(new StorageEvent('storage', { key: 'sli_active_tables' }));
      }
      
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  }
};
