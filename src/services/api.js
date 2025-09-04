import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import logger from '../utils/logger';

// Extract IP address from Expo manifest URL
const getDeviceIP = () => {
  try {
    // Get the IP address from the Expo manifest URL
    // This is the most reliable way to get the correct IP for Expo Go
    const manifestUrl = global.__EXPO_MANIFEST_URL__ || global.__EXPO_CONSTANTS_MANIFEST_URL__;
    
    if (manifestUrl) {
      // Extract IP from URL like http://192.168.1.5:8081/...
      const match = manifestUrl.match(/https?:\/\/([^:]+):/);
      if (match && match[1]) {
        return match[1];
      }
    }
    
    // Fallback to environment variables
    if (process.env.EXPO_MANIFEST_HOST || process.env.EXPO_DEVSERVER_HOST) {
      const host = process.env.EXPO_MANIFEST_HOST || process.env.EXPO_DEVSERVER_HOST;
      if (host && !host.includes('localhost')) {
        return host;
      }
    }
    
    // Default fallback
    return '10.78.164.5'; // Updated to match actual server IP
  } catch (error) {
    console.warn('Failed to get device IP:', error);
    return '10.78.164.5'; // Updated to match actual server IP
  }
};

// Dynamically determine API_BASE_URL for Expo Go
const getApiBaseUrl = () => {
  if (__DEV__) {
    // For development, try to use a reliable IP that works with Expo Go
    // First try localhost for iOS simulator
    if (Platform.OS === 'ios') {
      return 'http://localhost:5000/api';
    }
    
    // For Android emulator use 10.0.2.2 (maps to host's localhost)
    if (Platform.OS === 'android') {
      // Try to determine if running in emulator
      const isEmulator = Platform.constants?.Brand?.includes('google') || 
                        Platform.constants?.Manufacturer?.includes('Google');
      
      if (isEmulator) {
        return 'http://10.0.2.2:5000/api';
      }
      
      // For physical device with Expo Go, use the same IP as Expo is using
      const deviceIP = getDeviceIP();
      return `http://${deviceIP}:5000/api`;
    }
    
    // Fallback for web or other platforms
    return 'http://localhost:5000/api';
  }
  
  // Replace with your production API URL
  return 'https://your-production-api.com/api';
};

const API_BASE_URL = getApiBaseUrl();

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  // Get auth token from storage
  async getAuthToken() {
    try {
      const token = await AsyncStorage.getItem('@pharmaRate:token');
      return token;
    } catch (error) {
      logger.error('Failed to get auth token', { error: error.message });
      return null;
    }
  }

  // Set auth token in headers
  async getHeaders() {
    const token = await this.getAuthToken();
    return {
      ...this.defaultHeaders,
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  // Make API request with logging
  async request(method, endpoint, data = null, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const startTime = Date.now();
    const requestTimeout = options.timeout || 8000; // 8 seconds default timeout for better UX

    try {
      // Log request
      logger.logApiRequest(method, url, data);

      const headers = await this.getHeaders();
      const config = {
        method,
        headers: {
          ...headers,
          ...options.headers,
        },
        ...(data && { body: JSON.stringify(data) }),
        ...options,
      };

      // Create timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error(`Request timeout after ${requestTimeout}ms`));
        }, requestTimeout);
      });

      // Race between fetch and timeout
      const response = await Promise.race([
        fetch(url, config),
        timeoutPromise
      ]);

      const duration = Date.now() - startTime;

      // Parse response
      let responseData;
      try {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          responseData = await response.json();
        } else {
          responseData = await response.text();
        }
      } catch (parseError) {
        logger.warn('Failed to parse response', { error: parseError.message });
        responseData = { message: 'Failed to parse response' };
      }

      // Log response
      if (response.ok) {
        logger.logApiResponse(method, url, response.status, responseData, duration);
      } else {
        logger.logApiError(method, url, {
          message: `HTTP ${response.status}: ${response.statusText || 'Error'}`,
          data: responseData,
        }, duration);
      }

      return {
        ok: response.ok,
        status: response.status,
        data: responseData,
        headers: response.headers,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Handle network errors more gracefully
      const errorMessage = error.message || 'Network request failed';
      const isConnectionError = 
        errorMessage.includes('Network request failed') || 
        errorMessage.includes('timeout') ||
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('Network error');
      
      const friendlyError = isConnectionError 
        ? new Error('Cannot connect to server. Please check your internet connection.') 
        : error;
      
      logger.logApiError(method, url, {
        message: friendlyError.message,
        originalError: error.message,
        stack: error.stack
      }, duration);
      
      return {
        ok: false,
        status: isConnectionError ? 0 : 500,
        data: { message: friendlyError.message },
        error: friendlyError
      };
    }
  }

  // GET request
  async get(endpoint, options = {}) {
    return this.request('GET', endpoint, null, options);
  }

  // POST request
  async post(endpoint, data = null, options = {}) {
    return this.request('POST', endpoint, data, options);
  }

  // PUT request
  async put(endpoint, data = null, options = {}) {
    return this.request('PUT', endpoint, data, options);
  }

  // DELETE request
  async delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, null, options);
  }

  // PATCH request
  async patch(endpoint, data = null, options = {}) {
    return this.request('PATCH', endpoint, data, options);
  }
}

// Create singleton instance
const apiService = new ApiService();

// Test connection to the API and log the result
const testAPIConnection = async () => {
  try {
    // Log detailed connection info for debugging
    const deviceIP = getDeviceIP();
    const url = `${API_BASE_URL.replace('/api', '')}`;
    console.log(`
---------- API CONNECTION INFO ----------
Device IP: ${deviceIP}
API URL: ${url}
Platform: ${Platform.OS}
Is Emulator: ${Platform.constants?.Brand?.includes('google') || Platform.constants?.Manufacturer?.includes('Google') ? 'Yes' : 'No'}
Expo Manifest URL: ${global.__EXPO_MANIFEST_URL__ || global.__EXPO_CONSTANTS_MANIFEST_URL__ || 'Not available'}
----------------------------------------
    `);
    
    console.log(`Testing API connection to: ${url}`);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      timeout: 5000, // 5 second timeout
    });
    
    const text = await response.text();
    console.log(`API connection successful: ${response.status} ${text.substring(0, 50)}...`);
    logger.info('API connection test successful', { url, status: response.status });
    return true;
  } catch (error) {
    console.warn(`API connection failed: ${error.message}`);
    logger.warn('API connection test failed', { 
      url: API_BASE_URL,
      error: error.message,
      ip: getDeviceIP()
    });
    return false;
  }
};

// Function to try multiple IP addresses if the primary one fails
const tryAlternativeIPs = async () => {
  // List of potential IP addresses to try
  const potentialIPs = [
    '10.78.164.5',  // From logs
    '10.36.195.5',  // From logs
    '192.168.1.100', // Common local IP
    '192.168.0.100', // Common local IP
    'localhost'     // Localhost as last resort
  ];
  
  console.log('Trying alternative IP addresses...');
  
  for (const ip of potentialIPs) {
    try {
      const url = `http://${ip}:5000/`;
      console.log(`Testing connection to: ${url}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000); // Short timeout
      
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log(`✅ Successfully connected to ${ip}`);
        return ip;
      }
    } catch (error) {
      console.log(`❌ Failed to connect to ${ip}: ${error.message}`);
    }
  }
  
  console.log('❌ All connection attempts failed');
  return null;
};

// Run the test when the module is imported
testAPIConnection().then(success => {
  if (!success) {
    console.log('Initial connection failed, trying alternative IPs...');
    tryAlternativeIPs().then(workingIP => {
      if (workingIP) {
        console.log(`Found working IP: ${workingIP}. Please update the default IP in the code.`);
      }
    });
  }
});

export default apiService;
