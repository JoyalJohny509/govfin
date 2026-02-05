import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setLoading(true); // Start loading
            if (currentUser) {
                try {
                    // 1. Set User
                    setUser(currentUser);
                    
                    // 2. Get Token for the request
                    const token = await currentUser.getIdToken();
                    
                    // 3. Fetch Role from Backend (Persistence Fix)
                    const response = await api.get('/auth/get-role', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setRole(response.data.role);
                    
                } catch (error) {
                    console.error("Error fetching user role:", error);
                    setRole(null);
                }
            } else {
                setUser(null);
                setRole(null);
            }
            setLoading(false); // Stop loading
        });

        return unsubscribe;
    }, []);

    const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
    const logout = () => signOut(auth);

    return (
        <AuthContext.Provider value={{ user, role, login, logout, loading }}>
            {/* Don't render children until we know who the user is */}
            {!loading && children} 
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);