import axios from 'axios';
import { auth } from '../config/firebase';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Matches your backend port
});

// Interceptor: Before every request, attach the token
api.interceptors.request.use(async (config) => {
    const user = auth.currentUser;
    if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;