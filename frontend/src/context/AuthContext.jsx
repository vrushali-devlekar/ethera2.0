/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext, useCallback } from 'react';
import {
    getCurrentUser,
    updateCurrentUser,
    logout as logoutRequest,
    TOKEN_STORAGE_KEY,
    DEMO_TOKEN,
} from '../api/api';

const LEGACY_AND_DEMO_KEYS = ['token', 'jwt', 'authToken', 'user', 'demo', 'isDemo', 'demo_user'];

const clearDemoAndLegacyKeys = () => {
    for (const key of LEGACY_AND_DEMO_KEYS) {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
    }
};

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [avatar, setAvatar] = useState(() => localStorage.getItem('user_avatar') || 'pf5.jpeg');

    const applyAuthenticatedUser = useCallback((currentUser, token) => {
        setUser({ ...currentUser, token });
        if (currentUser?.avatar || currentUser?.avatarUrl) {
            const resolvedAvatar = currentUser.avatar || currentUser.avatarUrl;
            setAvatar(resolvedAvatar);
            localStorage.setItem('user_avatar', resolvedAvatar);
        }
    }, []);

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem(TOKEN_STORAGE_KEY);

            // Always check for a real JWT token FIRST before checking any demo state
            if (token && token !== DEMO_TOKEN) {
                clearDemoAndLegacyKeys();
                try {
                    const response = await getCurrentUser();
                    const currentUser = response.data?.user || null;
                    if (currentUser) {
                        applyAuthenticatedUser(currentUser, token);
                    } else {
                        localStorage.removeItem(TOKEN_STORAGE_KEY);
                        setUser(null);
                    }
                } catch {
                    localStorage.removeItem(TOKEN_STORAGE_KEY);
                    setUser(null);
                }
                setLoading(false);
                return;
            }

            if (token === DEMO_TOKEN) {
                let demoUser = { id: 'demo-1', name: 'Ethera Demo', email: 'demo@ethera.dev', avatar: 'pf5.jpeg' };
                try {
                    const storedDemo = localStorage.getItem('demo_user');
                    if (storedDemo) {
                        demoUser = JSON.parse(storedDemo);
                    }
                } catch {
                    localStorage.removeItem('demo_user');
                }
                setUser({ ...demoUser, token });
            }

            setLoading(false);
        };
        checkUser();
    }, [applyAuthenticatedUser]);

    const loginWithToken = useCallback(async (token) => {
        if (!token) throw new Error('Missing authentication token');
        clearDemoAndLegacyKeys();
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
        try {
            const response = await getCurrentUser();
            const currentUser = response.data?.user;
            if (!currentUser) {
                throw new Error('Failed to load user profile');
            }
            applyAuthenticatedUser(currentUser, token);
            return currentUser;
        } catch (err) {
            localStorage.removeItem(TOKEN_STORAGE_KEY);
            setUser(null);
            throw err;
        }
    }, [applyAuthenticatedUser]);

    const loginWithDemo = useCallback(() => {
        const demoUser = {
            id: 'demo-1',
            name: 'Ethera Demo',
            email: 'demo@ethera.dev',
            avatar: 'pf5.jpeg',
        };
        localStorage.setItem('demo_user', JSON.stringify(demoUser));
        localStorage.setItem(TOKEN_STORAGE_KEY, DEMO_TOKEN);
        setUser({ ...demoUser, token: DEMO_TOKEN });
        setAvatar(demoUser.avatar);
        localStorage.setItem('user_avatar', demoUser.avatar);
        return demoUser;
    }, []);

    const logout = useCallback(() => {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (token && token !== DEMO_TOKEN) {
            logoutRequest().catch(() => {});
        }
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem('user_avatar');
        clearDemoAndLegacyKeys();
        setUser(null);
    }, []);

    const updateAvatar = (newAvatar) => {
        setAvatar(newAvatar);
        localStorage.setItem('user_avatar', newAvatar);
        setUser((prev) => (prev ? { ...prev, avatar: newAvatar, avatarUrl: newAvatar } : prev));
        updateCurrentUser({ avatarUrl: newAvatar }).catch(() => null);
    };

    return (
        <AuthContext.Provider value={{ user, loginWithToken, loginWithDemo, logout, loading, avatar, updateAvatar }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
