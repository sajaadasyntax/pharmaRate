import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import apiService from '../services/api';
import logger from '../utils/logger';

// Create authentication context
const AuthContext = createContext({});

// Storage keys
const TOKEN_KEY = '@pharmaRate:token';
const USER_KEY = '@pharmaRate:user';

// Get the correct API URL based on platform and environment
const getApiBaseUrl = () => {
  const debuggerHost = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost;
  const localhost = debuggerHost?.split(':')[0];
  
  if (Platform.OS === 'web') {
    return 'http://localhost:5000/api';
  } else if (Platform.OS === 'ios') {
    // iOS simulator uses localhost
    return 'http://localhost:5000/api';
  } else {
    // Android emulator uses 10.0.2.2 (equivalent to localhost)
    // Android device with Expo Go uses the host machine's IP address
    return localhost ? `http://${localhost}:5000/api` : 'http://10.0.2.2:5000/api';
  }
};

// API base URL
const API_BASE_URL = getApiBaseUrl();
logger.info('AuthContext initialized', { apiBaseUrl: API_BASE_URL, platform: Platform.OS });

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load user data from AsyncStorage on app start
  useEffect(() => {
    const loadStoredData = async () => {
      try {
        logger.info('Loading stored authentication data');
        const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
        const storedUser = await AsyncStorage.getItem(USER_KEY);

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          logger.info('Stored authentication data loaded successfully', {
            userId: JSON.parse(storedUser).id,
            hasToken: !!storedToken
          });
        } else {
          logger.info('No stored authentication data found');
        }
      } catch (e) {
        logger.error('Error loading auth data', { error: e.message });
        console.error('Error loading auth data:', e);
      } finally {
        setLoading(false);
      }
    };

    loadStoredData();
    
    // Safety timeout to prevent infinite loading state
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 3000); // 3 seconds timeout
    
    return () => clearTimeout(timeout);
  }, []); // Remove loading from dependency array

  // Register a new user
  const register = async (userData) => {
    try {
      setError(null);
      setLoading(true);

      logger.logAuthAction('register_attempt', {
        phoneNumber: userData.phoneNumber ? `${userData.phoneNumber.substring(0, 3)}***` : 'undefined',
        firstName: userData.firstName,
        lastName: userData.lastName
      });

      // First, test the connection to the API
      const testResult = await testConnection();
      if (!testResult.success) {
        throw new Error('Cannot connect to server. Please check your network connection and try again.');
      }

      const response = await apiService.post('/auth/register', userData);

      if (!response.ok) {
        throw new Error(response.data.message || 'Registration failed');
      }

      // Since verification is disabled, automatically log the user in
      if (response.data.token) {
        // Store user data and token
        await AsyncStorage.setItem(TOKEN_KEY, response.data.token);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify({
          id: response.data.id,
          firstName: response.data.firstName,
          lastName: response.data.lastName,
          phoneNumber: response.data.phoneNumber
        }));

        setToken(response.data.token);
        setUser({
          id: response.data.id,
          firstName: response.data.firstName,
          lastName: response.data.lastName,
          phoneNumber: response.data.phoneNumber
        });
      }

      logger.logAuthAction('register_success', {
        userId: response.data.id,
        phoneNumber: userData.phoneNumber ? `${userData.phoneNumber.substring(0, 3)}***` : 'undefined'
      });

      // Return success with user data
      return { success: true, ...response.data };
    } catch (error) {
      logger.logAuthAction('register_failed', {
        error: error.message,
        phoneNumber: userData.phoneNumber ? `${userData.phoneNumber.substring(0, 3)}***` : 'undefined'
      });
      
      // Provide a user-friendly error message
      const errorMessage = error.message.includes('Cannot connect to server') 
        ? error.message
        : error.message || 'Registration failed. Please try again.';
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Verify phone number
  const verifyPhone = async (verificationData) => {
    try {
      setError(null);
      setLoading(true);

      logger.logAuthAction('verify_attempt', {
        phoneNumber: verificationData.phoneNumber ? `${verificationData.phoneNumber.substring(0, 3)}***` : 'undefined'
      });

      const response = await apiService.post('/auth/verify', verificationData);

      if (!response.ok) {
        throw new Error(response.data.message || 'Verification failed');
      }

      // Store user data and token
      await AsyncStorage.setItem(TOKEN_KEY, response.data.token);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify({
        id: response.data.id,
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        phoneNumber: response.data.phoneNumber
      }));

      setToken(response.data.token);
      setUser({
        id: response.data.id,
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        phoneNumber: response.data.phoneNumber
      });

      logger.logAuthAction('verify_success', {
        userId: response.data.id,
        phoneNumber: response.data.phoneNumber ? `${response.data.phoneNumber.substring(0, 3)}***` : 'undefined'
      });

      return { success: true };
    } catch (error) {
      logger.logAuthAction('verify_failed', {
        error: error.message,
        phoneNumber: verificationData.phoneNumber ? `${verificationData.phoneNumber.substring(0, 3)}***` : 'undefined'
      });
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const login = async (credentials) => {
    try {
      console.log('Login started - setting loading to true');
      setError(null);
      setLoading(true);
      console.log('Loading state set to true');

      logger.logAuthAction('login_attempt', {
        phoneNumber: credentials.phoneNumber ? `${credentials.phoneNumber.substring(0, 3)}***` : 'undefined'
      });

      // First, test the connection to the API
      const testResult = await testConnection();
      if (!testResult.success) {
        throw new Error('Cannot connect to server. Please check your network connection and try again.');
      }

      const response = await apiService.post('/auth/login', credentials);

      if (!response.ok) {
        throw new Error(response.data.message || 'Login failed');
      }

      // Store user data and token
      await AsyncStorage.setItem(TOKEN_KEY, response.data.token);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify({
        id: response.data.id,
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        phoneNumber: response.data.phoneNumber
      }));

      setToken(response.data.token);
      setUser({
        id: response.data.id,
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        phoneNumber: response.data.phoneNumber
      });

      logger.logAuthAction('login_success', {
        userId: response.data.id,
        phoneNumber: response.data.phoneNumber ? `${response.data.phoneNumber.substring(0, 3)}***` : 'undefined'
      });

      return { success: true };
    } catch (error) {
      logger.logAuthAction('login_failed', {
        error: error.message,
        phoneNumber: credentials.phoneNumber ? `${credentials.phoneNumber.substring(0, 3)}***` : 'undefined'
      });
      console.error('Login error:', error);
      
      // Provide a user-friendly error message
      const errorMessage = error.message.includes('Cannot connect to server') 
        ? error.message
        : error.message || 'Login failed. Please try again.';
        
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      console.log('Login finished - setting loading to false');
      setLoading(false);
      console.log('Loading state set to false');
    }
  };

  // Resend verification code
  const resendVerification = async (phoneNumber) => {
    try {
      setError(null);
      setLoading(true);

      logger.logAuthAction('resend_verification_attempt', {
        phoneNumber: phoneNumber ? `${phoneNumber.substring(0, 3)}***` : 'undefined'
      });

      const response = await apiService.post('/auth/resend-verification', { phoneNumber });

      if (!response.ok) {
        throw new Error(response.data.message || 'Failed to resend verification code');
      }

      logger.logAuthAction('resend_verification_success', {
        phoneNumber: phoneNumber ? `${phoneNumber.substring(0, 3)}***` : 'undefined'
      });

      return { success: true, verificationCode: response.data.verificationCode };
    } catch (error) {
      logger.logAuthAction('resend_verification_failed', {
        error: error.message,
        phoneNumber: phoneNumber ? `${phoneNumber.substring(0, 3)}***` : 'undefined'
      });
      setError(error.message);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = async () => {
    try {
      logger.logAuthAction('logout', {
        userId: user?.id,
        phoneNumber: user?.phoneNumber ? `${user.phoneNumber.substring(0, 3)}***` : 'undefined'
      });

      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(USER_KEY);
      
      setToken(null);
      setUser(null);
    } catch (e) {
      logger.error('Error logging out', { error: e.message });
      console.error('Error logging out:', e);
    }
  };

  // For testing API connection
  const testConnection = async () => {
    try {
      logger.info('Testing API connection');
      
      // Log the API URL we're trying to connect to
      const apiUrl = `${API_BASE_URL.replace('/api', '')}/`;
      console.log(`AuthContext: Testing connection to ${apiUrl}`);
      
      // Set a timeout for the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      const data = await response.text();
      logger.info('API connection test successful', { response: data });
      console.log('API connection test:', data);
      return { success: true, message: data };
    } catch (error) {
      let errorMessage;
      
      if (error.name === 'AbortError') {
        errorMessage = 'Connection timeout. Server is not responding.';
      } else if (error.message.includes('ECONNRESET')) {
        errorMessage = 'Database connection failed. Please try again.';
      } else if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Cannot reach the server. Please check your network connection.';
      } else {
        errorMessage = error.message;
      }
        
      logger.error('API connection test failed', { 
        error: errorMessage,
        originalError: error.message,
        apiUrl: API_BASE_URL
      });
      console.error('API connection test error:', errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        isAuthenticated: !!token,
        register,
        verifyPhone,
        login,
        resendVerification,
        logout,
        testConnection,
        apiBaseUrl: API_BASE_URL
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;