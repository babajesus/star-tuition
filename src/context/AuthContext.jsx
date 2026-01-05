import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode'; // Fixed import: named export
import { API_BASE_URL } from '../config';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    const api = axios.create({
        baseURL: `${API_BASE_URL}/api`,
    });

    // Helper to check expiry
    const isTokenExpired = (token) => {
        if (!token) return true;
        try {
            const decoded = jwtDecode(token);
            if (!decoded.exp) return false; // If no expiry, assume valid
            const currentTime = Date.now() / 1000;
            return decoded.exp < currentTime;
        } catch (error) {
            console.error("Token decode error:", error);
            // If decode fails, do NOT auto-logout immediately. 
            // Let the API reject the token if it's invalid.
            return false;
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete api.defaults.headers.common['Authorization'];
    };

    useEffect(() => {
        const initializeAuth = () => {
            const storedToken = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');

            if (storedToken) {
                // Simply restore session. Let backend handle 401s if expired.
                setToken(storedToken);
                if (storedUser) setUser(JSON.parse(storedUser));
                api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
            }
            setLoading(false);
        };

        initializeAuth();

        // Removed interval check to prevent auto-logout issues.
        // Backend verification is sufficient security.
    }, []);

    // Also update axios header whenever token changes explicitly
    useEffect(() => {
        if (token) {
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete api.defaults.headers.common['Authorization'];
        }
    }, [token]);

    const login = async (id, password, role) => {
        try {
            const res = await api.post('/auth/login', { id, password, role });
            const { token: newToken, user: userData, role: userRole } = res.data;

            setToken(newToken);
            setUser({ ...userData, role: userRole });
            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify({ ...userData, role: userRole }));
            return { success: true };
        } catch (error) {
            console.error("Login failed", error);
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!token, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
