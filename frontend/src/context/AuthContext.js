import React, { createContext, useReducer } from 'react';
import { jwtDecode } from 'jwt-decode'; // ✅ Correct for newer versions

const initialState = {
  user: null,
};

// ✅ Safely handle invalid or expired token
const token = localStorage.getItem('token');
if (token) {
  try {
    const decodedToken = jwtDecode(token);

    // Check token expiration
    if (decodedToken.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
    } else {
      initialState.user = decodedToken;
    }
  } catch (error) {
    console.error("Invalid or malformed token:", error);
    localStorage.removeItem('token');
  }
}

const AuthContext = createContext({
  user: null,
  login: (userData) => {},
  logout: () => {},
});

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload };
    case 'LOGOUT':
      return { ...state, user: null };
    default:
      return state;
  }
}

function AuthProvider(props) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const login = (userData) => {
    if (userData?.token) {
      try {
        localStorage.setItem('token', userData.token);
        const decoded = jwtDecode(userData.token);
        dispatch({ type: 'LOGIN', payload: decoded });
      } catch (error) {
        console.error("Failed to decode login token:", error);
      }
    } else {
      console.error("Login failed: token missing in response");
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider
      value={{ user: state.user, login, logout }}
      {...props}
    />
  );
}

export { AuthContext, AuthProvider };