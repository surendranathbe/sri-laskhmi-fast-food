// src/services/reservationService.js
import api from './api';

const defaultReservations = [
  {
    id: 'RES101',
    customerName: 'Anil Kumar',
    mobileNumber: '9948853089',
    date: '2026-08-21',
    time: '19:30',
    guests: 4,
    specialRequest: 'Window seat if possible',
    status: 'Pending', // Pending, Confirmed, Completed, Cancelled
    timeCreated: new Date(Date.now() - 60 * 60 * 1000).toISOString()
  },
  {
    id: 'RES102',
    customerName: 'Kalyan Chakravarthy',
    mobileNumber: '8885544321',
    date: '2026-08-21',
    time: '20:00',
    guests: 2,
    specialRequest: 'Celebrating anniversary',
    status: 'Confirmed',
    timeCreated: new Date(Date.now() - 120 * 60 * 1000).toISOString()
  }
];

const getMockReservations = () => {
  const localRes = localStorage.getItem('sli_reservations');
  if (!localRes) {
    localStorage.setItem('sli_reservations', JSON.stringify(defaultReservations));
    return defaultReservations;
  }
  return JSON.parse(localRes);
};

const saveMockReservations = (res) => {
  localStorage.setItem('sli_reservations', JSON.stringify(res));
};

export const reservationService = {
  create: async (resData) => {
    try {
      // Future API Call:
      // const response = await api.post('/reservations', resData);
      // return response.data;
      const reservations = getMockReservations();
      const newId = 'RES' + (100 + reservations.length + 1);
      const newRes = {
        ...resData,
        id: newId,
        status: 'Pending',
        timeCreated: new Date().toISOString()
      };
      const updated = [newRes, ...reservations];
      saveMockReservations(updated);
      return newRes;
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  getAll: async () => {
    try {
      // Future API Call:
      // const response = await api.get('/admin/reservations');
      // return response.data;
      return getMockReservations();
    } catch (error) {
      console.warn('API error, using local data', error);
      return getMockReservations();
    }
  },

  updateStatus: async (id, status) => {
    try {
      // Future API Call:
      // const response = await api.put(`/admin/reservations/${id}/status`, { status });
      // return response.data;
      const reservations = getMockReservations();
      const updated = reservations.map((r) => (r.id === id ? { ...r, status } : r));
      saveMockReservations(updated);
      return updated.find((r) => r.id === id) || null;
    } catch (error) {
      console.error(error);
      return null;
    }
  }
};
