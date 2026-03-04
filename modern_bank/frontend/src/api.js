import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1', // Default to API v1
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authApi = axios.create({
  baseURL: 'http://localhost:8000/api/auth', // Auth specific API
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper function to add token
const addAuthToken = (config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

api.interceptors.request.use(addAuthToken);
authApi.interceptors.request.use(addAuthToken);

// Response interceptor to refresh token
const responseInterceptor = async (error) => {
  const originalRequest = error.config;

  if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    const refreshToken = localStorage.getItem('refreshToken');

    if (refreshToken) {
      try {
        const res = await axios.post('http://localhost:8000/api/auth/refresh/', {
          refresh: refreshToken,
        });

        if (res.status === 200) {
          localStorage.setItem('accessToken', res.data.access);
          originalRequest.headers['Authorization'] = `Bearer ${res.data.access}`;
          return axios(originalRequest);
        }
      } catch (refreshError) {
        console.error("Refresh token failed", refreshError);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    } else {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
    }
  }
  return Promise.reject(error);
};

api.interceptors.response.use((response) => response, responseInterceptor);
// Auth API usually doesn't need refresh logic for login/register but maybe for profile
authApi.interceptors.response.use((response) => response, responseInterceptor);

export default api;
