import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // FEATURE: Persist login across page refresh
  // On app load, check if a token was saved in localStorage
  useEffect(() => {
    const saved = localStorage.getItem('neo_user');
    if (saved) {
      const u = JSON.parse(saved);
      setUser(u);
      // Attach token to every future axios request automatically
      axios.defaults.headers.common['Authorization'] = `Bearer ${u.token}`;
    }
    setLoading(false);
  }, []);

  const login = (u) => {
    setUser(u);
    localStorage.setItem('neo_user', JSON.stringify(u));
    axios.defaults.headers.common['Authorization'] = `Bearer ${u.token}`;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('neo_user');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
