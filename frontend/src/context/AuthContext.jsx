import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        console.log("DEBUG: AuthContext initializing, token found:", !!token);
        if (token) {
            api.get('/auth/me')
                .then(res => {
                    console.log("DEBUG: Auth user found:", res.data.logged_in_as);
                    setUser(res.data.logged_in_as);
                })
                .catch(err => {
                    console.error("DEBUG: Auth session failed:", err);
                    localStorage.removeItem('token');
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        console.log("DEBUG: Logging in user:", email);
        const res = await api.post('/auth/login', { email, password });
        console.log("DEBUG: Login response data:", res.data);
        localStorage.setItem('token', res.data.access_token);
        setUser(res.data.user);
        return res.data.user;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
