// src/services/api.js
import axios from 'axios';

// ==========================================
// SUPABASE DIRECT DATABASE CONFIGURATION
// ==========================================
export const SUPABASE_URL = 'https://gzxebqxlmasfldutlwjl.supabase.co';
// Live Supabase Anon/Publishable Key:
export const SUPABASE_ANON_KEY = 'sb_publishable_ONQbO3ztEAsBEe9QKcN-lA_Uo6YXeRR';

export const supabaseApi = axios.create({
  baseURL: `${SUPABASE_URL}/rest/v1`,
  headers: {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
    'Prefer': 'return=representation'
  }
});

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token if available
api.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem('sli_user');
    if (user) {
      const parsedUser = JSON.parse(user);
      if (parsedUser.token) {
        config.headers['Authorization'] = `Bearer ${parsedUser.token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
