import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token     = localStorage.getItem('guardiq_token');
    const savedUser = localStorage.getItem('guardiq_user');
    if (token && savedUser) setUser(JSON.parse(savedUser));
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    localStorage.setItem('guardiq_token', data.token);
    localStorage.setItem('guardiq_user',  JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const register = async (username, email, password, department) => {
    const { data } = await API.post('/auth/register', { username, email, password, department });
    localStorage.setItem('guardiq_token', data.token);
    localStorage.setItem('guardiq_user',  JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('guardiq_token');
    localStorage.removeItem('guardiq_user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('guardiq_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
