// src/services/menuService.js
import api from './api';
import { menuData } from '../data/menuData';

// Initialize mock menu in localStorage if not present
const getMockMenu = () => {
  const localMenu = localStorage.getItem('sli_menu');
  if (!localMenu) {
    localStorage.setItem('sli_menu', JSON.stringify(menuData));
    return menuData;
  }
  return JSON.parse(localMenu);
};

const saveMockMenu = (data) => {
  localStorage.setItem('sli_menu', JSON.stringify(data));
};

export const menuService = {
  getAll: async () => {
    try {
      // Future API Call:
      // const response = await api.get('/menu');
      // return response.data;
      return getMockMenu();
    } catch (error) {
      console.warn('API connection failed, using local mock data', error);
      return getMockMenu();
    }
  },

  create: async (item) => {
    try {
      // Future API Call:
      // const response = await api.post('/menu', item);
      // return response.data;
      const currentMenu = getMockMenu();
      const newItem = { ...item, id: 'm' + (currentMenu.length + 1) };
      const updatedMenu = [...currentMenu, newItem];
      saveMockMenu(updatedMenu);
      return newItem;
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  update: async (id, updatedFields) => {
    try {
      // Future API Call:
      // const response = await api.put(`/menu/${id}`, updatedFields);
      // return response.data;
      const currentMenu = getMockMenu();
      const updatedMenu = currentMenu.map((item) =>
        item.id === id ? { ...item, ...updatedFields } : item
      );
      saveMockMenu(updatedMenu);
      return updatedMenu.find(item => item.id === id);
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  delete: async (id) => {
    try {
      // Future API Call:
      // await api.delete(`/menu/${id}`);
      const currentMenu = getMockMenu();
      const updatedMenu = currentMenu.filter((item) => item.id !== id);
      saveMockMenu(updatedMenu);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  }
};
