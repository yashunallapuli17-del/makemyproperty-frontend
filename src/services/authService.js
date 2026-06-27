import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';

const authService = {
  register: async (payload) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, payload);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  login: async (credentials) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, credentials);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getUser: async (token) => {
    try {
      const response = await axios.get(`${API_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  updateProfile: async (data) => {
    try {
      const response = await axios.patch(`${API_URL}/api/auth/me`, data);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  requestOTP: async (phone) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/otp/request/`, { phone });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  verifyOTP: async (payload) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/otp/verify/`, payload);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default authService;
