import axios from 'axios';

// Create an instance of axios with default configuration
const axiosInstance = axios.create({
    baseURL: "http://localhost:8000", // Replace with your API base URL
    // baseURL: import.meta.env.BASE_URL, // Replace with your API base URL
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to attach token from sessionStorage
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        console.log("Token from localStorage:", token);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        // Do something with request error
        return Promise.reject(error);
    }
);

export default axiosInstance;