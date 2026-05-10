import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

const initialState = {
  user: JSON.parse(localStorage.getItem('meditrack_user') || 'null'),
  token: localStorage.getItem('meditrack_token') || null,
  loading: false,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, loading: false, user: action.payload.user, token: action.payload.token, error: null };
    case 'AUTH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'LOGOUT':
      return { ...state, user: null, token: null, error: null };
    case 'UPDATE_USER':
      return { ...state, user: action.payload };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    if (state.token && !state.user) {
      api.get('/auth/me')
        .then(res => dispatch({ type: 'AUTH_SUCCESS', payload: { user: res.data.user, token: state.token } }))
        .catch(() => logout());
    }
  }, []);

  const login = async (email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('meditrack_token', res.data.token);
      localStorage.setItem('meditrack_user', JSON.stringify(res.data.user));
      dispatch({ type: 'AUTH_SUCCESS', payload: res.data });
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      dispatch({ type: 'AUTH_ERROR', payload: msg });
      throw new Error(msg);
    }
  };

  const register = async (userData) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const res = await api.post('/auth/register', userData);
      localStorage.setItem('meditrack_token', res.data.token);
      localStorage.setItem('meditrack_user', JSON.stringify(res.data.user));
      dispatch({ type: 'AUTH_SUCCESS', payload: res.data });
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      dispatch({ type: 'AUTH_ERROR', payload: msg });
      throw new Error(msg);
    }
  };

  const logout = () => {
    localStorage.removeItem('meditrack_token');
    localStorage.removeItem('meditrack_user');
    dispatch({ type: 'LOGOUT' });
  };

  const updateProfile = async (data) => {
    const res = await api.put('/auth/profile', data);
    localStorage.setItem('meditrack_user', JSON.stringify(res.data.user));
    dispatch({ type: 'UPDATE_USER', payload: res.data.user });
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
