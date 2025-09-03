import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Log levels
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

// Current log level (can be adjusted based on environment)
const CURRENT_LOG_LEVEL = __DEV__ ? LOG_LEVELS.DEBUG : LOG_LEVELS.INFO;

// Maximum number of logs to keep in storage
const MAX_LOGS = 1000;

class Logger {
  constructor() {
    this.logs = [];
    this.isInitialized = false;
    this.init();
  }

  async init() {
    try {
      // Load existing logs from storage
      const storedLogs = await AsyncStorage.getItem('@pharmaRate:logs');
      if (storedLogs) {
        this.logs = JSON.parse(storedLogs);
      }
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize logger:', error);
    }
  }

  async addLog(level, message, data = {}) {
    if (!this.isInitialized) {
      await this.init();
    }

    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      platform: Platform.OS,
      version: Platform.Version,
    };

    // Add to memory
    this.logs.push(logEntry);

    // Keep only the latest MAX_LOGS entries
    if (this.logs.length > MAX_LOGS) {
      this.logs = this.logs.slice(-MAX_LOGS);
    }

    // Save to storage
    try {
      await AsyncStorage.setItem('@pharmaRate:logs', JSON.stringify(this.logs));
    } catch (error) {
      console.error('Failed to save logs to storage:', error);
    }

    // Console output based on log level
    if (level <= CURRENT_LOG_LEVEL) {
      const logMethod = level === LOG_LEVELS.ERROR ? 'error' : 
                       level === LOG_LEVELS.WARN ? 'warn' : 
                       level === LOG_LEVELS.INFO ? 'info' : 'log';
      
      console[logMethod](`[${logEntry.timestamp}] ${message}`, data);
    }
  }

  error(message, data = {}) {
    this.addLog(LOG_LEVELS.ERROR, message, data);
  }

  warn(message, data = {}) {
    this.addLog(LOG_LEVELS.WARN, message, data);
  }

  info(message, data = {}) {
    this.addLog(LOG_LEVELS.INFO, message, data);
  }

  debug(message, data = {}) {
    this.addLog(LOG_LEVELS.DEBUG, message, data);
  }

  // API request logging
  logApiRequest(method, url, data = {}) {
    this.info('API Request', {
      method,
      url,
      data: this.sanitizeData(data),
      timestamp: new Date().toISOString(),
    });
  }

  logApiResponse(method, url, status, data = {}, duration = 0) {
    this.info('API Response', {
      method,
      url,
      status,
      data: this.sanitizeData(data),
      duration: `${duration}ms`,
      timestamp: new Date().toISOString(),
    });
  }

  logApiError(method, url, error, duration = 0) {
    this.error('API Error', {
      method,
      url,
      error: error.message || error,
      stack: error.stack,
      duration: `${duration}ms`,
      timestamp: new Date().toISOString(),
    });
  }

  // Navigation logging
  logNavigation(from, to, params = {}) {
    this.info('Navigation', {
      from,
      to,
      params: this.sanitizeData(params),
      timestamp: new Date().toISOString(),
    });
  }

  // User action logging
  logUserAction(action, data = {}) {
    this.info('User Action', {
      action,
      data: this.sanitizeData(data),
      timestamp: new Date().toISOString(),
    });
  }

  // Authentication logging
  logAuthAction(action, data = {}) {
    this.info('Authentication', {
      action,
      data: this.sanitizeData(data),
      timestamp: new Date().toISOString(),
    });
  }

  // Sanitize sensitive data
  sanitizeData(data) {
    if (typeof data !== 'object' || data === null) {
      return data;
    }

    const sanitized = { ...data };
    const sensitiveFields = ['password', 'token', 'verificationCode', 'phoneNumber'];

    sensitiveFields.forEach(field => {
      if (sanitized[field]) {
        if (field === 'phoneNumber' && typeof sanitized[field] === 'string') {
          sanitized[field] = `${sanitized[field].substring(0, 3)}***`;
        } else {
          sanitized[field] = '[REDACTED]';
        }
      }
    });

    return sanitized;
  }

  // Get all logs
  async getLogs() {
    if (!this.isInitialized) {
      await this.init();
    }
    return this.logs;
  }

  // Clear logs
  async clearLogs() {
    this.logs = [];
    try {
      await AsyncStorage.removeItem('@pharmaRate:logs');
      this.info('Logs cleared');
    } catch (error) {
      this.error('Failed to clear logs', { error: error.message });
    }
  }

  // Export logs
  async exportLogs() {
    if (!this.isInitialized) {
      await this.init();
    }
    return {
      logs: this.logs,
      exportDate: new Date().toISOString(),
      totalLogs: this.logs.length,
    };
  }
}

// Create singleton instance
const logger = new Logger();

export default logger;
