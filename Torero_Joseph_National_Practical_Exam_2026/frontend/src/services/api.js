import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

// Auth
export const loginAPI = (data) => API.post('/auth/login', data);
export const registerAPI = (data) => API.post('/auth/register', data);
export const logoutAPI = () => API.post('/auth/logout');
export const getMeAPI = () => API.get('/auth/me');

// Customers
export const getCustomersAPI = (search) => API.get(`/customers${search ? `?search=${search}` : ''}`);
export const getCustomerAPI = (id) => API.get(`/customers/${id}`);
export const createCustomerAPI = (data) => API.post('/customers', data);
export const updateCustomerAPI = (id, data) => API.put(`/customers/${id}`, data);
export const deleteCustomerAPI = (id) => API.delete(`/customers/${id}`);

// Vehicles
export const getVehiclesAPI = (search) => API.get(`/vehicles${search ? `?search=${search}` : ''}`);
export const getVehicleAPI = (id) => API.get(`/vehicles/${id}`);
export const createVehicleAPI = (data) => API.post('/vehicles', data);
export const updateVehicleAPI = (id, data) => API.put(`/vehicles/${id}`, data);
export const deleteVehicleAPI = (id) => API.delete(`/vehicles/${id}`);

// Promotions
export const getPromotionsAPI = (search) => API.get(`/promotions${search ? `?search=${search}` : ''}`);
export const getPromotionAPI = (id) => API.get(`/promotions/${id}`);
export const createPromotionAPI = (data) => API.post('/promotions', data);
export const updatePromotionAPI = (id, data) => API.put(`/promotions/${id}`, data);
export const deletePromotionAPI = (id) => API.delete(`/promotions/${id}`);

// Promotion-Vehicle links
export const getPromotionVehiclesAPI = (promotionId) => API.get(`/promotion-vehicles${promotionId ? `?promotionId=${promotionId}` : ''}`);
export const createPromotionVehicleAPI = (data) => API.post('/promotion-vehicles', data);
export const deletePromotionVehicleAPI = (id) => API.delete(`/promotion-vehicles/${id}`);

// Reports
export const getCustomerPromotionsReportAPI = () => API.get('/reports/customer-promotions');

export default API;
