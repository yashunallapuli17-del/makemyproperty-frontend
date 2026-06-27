import axios from 'axios';

const api = axios.create({
  baseURL: '/api/proxy',
});

// Since we are using HttpOnly cookies, the browser will automatically 
// send the 'auth_token' cookie to our /api/proxy route.
// Our proxy route handler will then read it and inject it into the 
// Authorization header for the external backend.

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Potentially redirect to login or clear user state if needed
      // (This could be handled in a more centralized way via AuthContext)
    }
    return Promise.reject(error);
  }
);

export default api;
