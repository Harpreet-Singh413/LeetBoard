import axios from 'axios';

export const isMockMode =
  import.meta.env.DEV && import.meta.env.VITE_MOCK_API === 'true';

const api = axios.create({
  baseURL: 'https://leetboard-backend.onrender.com/api',
  ...(isMockMode
    ? {
        adapter: async (config) => {
          const { default: mockAdapter } = await import('./mockAdapter.js');
          return mockAdapter(config);
        },
      }
    : {}),
});

// Add a request interceptor to attach the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/'; // Redirect to login
    }
    return Promise.reject(error);
  }
);

export default api;