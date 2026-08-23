// src/services/reservationService.js
import api, { supabaseApi, SUPABASE_ANON_KEY } from './api';

const defaultReservations = [
  {
    id: 'RES101',
    customerName: 'Anil Kumar',
    mobileNumber: '9948853089',
    date: '2026-08-21',
    time: '19:30',
    guests: 4,
    specialRequest: 'Window seat if possible',
    status: 'Pending',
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

const isSupabaseConfigured = () => {
  return SUPABASE_ANON_KEY && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY_HERE';
};

// Map React camelCase properties to database snake_case columns
const mapToDb = (data) => ({
  customer_name: data.customerName,
  mobile_number: data.mobileNumber,
  booking_date: data.date,
  booking_time: data.time,
  guests: parseInt(data.guests),
  special_request: data.specialRequest || '',
  status: data.status || 'Pending',
  table_number: data.tableNumber
});

// Map snake_case database columns back to camelCase frontend properties
const mapToFrontend = (data) => ({
  id: data.id,
  customerName: data.customer_name || data.customerName,
  mobileNumber: data.mobile_number || data.mobileNumber,
  date: data.booking_date || data.date,
  time: data.booking_time || data.time,
  guests: data.guests,
  specialRequest: data.special_request || data.specialRequest,
  status: data.status,
  tableNumber: data.table_number || data.tableNumber,
  timeCreated: data.created_at || data.timeCreated || new Date().toISOString()
});

export const reservationService = {
  create: async (resData) => {
    if (isSupabaseConfigured()) {
      try {
        const dbPayload = mapToDb(resData);
        const response = await supabaseApi.post('/booked_tables', dbPayload);
        if (response && response.data) {
          const inserted = Array.isArray(response.data) ? response.data[0] : response.data;
          return mapToFrontend(inserted);
        }
      } catch (error) {
        console.error('Supabase DB Insert Error:', error.response?.data || error.message);
      }
    } else {
      console.info('Supabase Anon Key not set. Saving reservation to mock local storage.');
    }
    
    // Local Fallback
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
  },

  getAll: async () => {
    if (isSupabaseConfigured()) {
      try {
        // Run migration block: if we have local bookings in localStorage, upload them to Supabase once
        const localRes = localStorage.getItem('sli_reservations');
        if (localRes) {
          const localList = JSON.parse(localRes);
          // Find user-entered bookings (ignore default seed mock IDs)
          const customBookings = localList.filter(
            r => r.id !== 'RES101' && r.id !== 'RES102'
          );
          
          if (customBookings.length > 0) {
            console.log('Found offline bookings. Migrating to Supabase database...', customBookings);
            for (const r of customBookings) {
              try {
                const dbPayload = mapToDb(r);
                await supabaseApi.post('/booked_tables', dbPayload);
              } catch (e) {
                console.warn('Migration failed for booking ID:', r.id, e.response?.data || e.message);
              }
            }
            // Clear local storage list to prevent re-migration
            localStorage.removeItem('sli_reservations');
          }
        }
      } catch (migrationErr) {
        console.warn('Auto-migration error:', migrationErr);
      }

      try {
        const response = await supabaseApi.get('/booked_tables?order=created_at.desc');
        if (response && response.data) {
          const list = Array.isArray(response.data) ? response.data : [response.data];
          return list.map(mapToFrontend);
        }
      } catch (error) {
        console.error('Supabase DB Select Error:', error.response?.data || error.message);
      }
    }
    return getMockReservations();
  },

  updateStatus: async (id, status) => {
    if (isSupabaseConfigured()) {
      try {
        const response = await supabaseApi.patch(`/booked_tables?id=eq.${id}`, { status });
        if (response && response.data) {
          const updated = Array.isArray(response.data) ? response.data[0] : response.data;
          return mapToFrontend(updated);
        }
      } catch (error) {
        console.error('Supabase DB Update Error:', error.response?.data || error.message);
      }
    }

    const reservations = getMockReservations();
    const updated = reservations.map((r) => (r.id === id ? { ...r, status } : r));
    saveMockReservations(updated);
    return updated.find((r) => r.id === id) || null;
  }
};
