import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from 'react-native';
import { Card, Button, Chip, Divider } from 'react-native-paper';
import { useLanguage } from '../localization/LanguageContext';
import logger from '../utils/logger';

const LogsScreen = () => {
  const { t } = useLanguage();
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('all'); // all, error, warn, info, debug
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const allLogs = await logger.getLogs();
      setLogs(allLogs.reverse()); // Show newest first
    } catch (error) {
      console.error('Failed to load logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearLogs = () => {
    Alert.alert(
      'Clear Logs',
      'Are you sure you want to clear all logs?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await logger.clearLogs();
            setLogs([]);
          },
        },
      ]
    );
  };

  const exportLogs = async () => {
    try {
      const exportData = await logger.exportLogs();
      const logText = JSON.stringify(exportData, null, 2);
      
      await Share.share({
        message: logText,
        title: 'PharmaRate Logs',
      });
    } catch (error) {
      console.error('Failed to export logs:', error);
      Alert.alert('Error', 'Failed to export logs');
    }
  };

  const getLogLevelColor = (level) => {
    switch (level) {
      case 0: return '#f44336'; // ERROR
      case 1: return '#ff9800'; // WARN
      case 2: return '#2196f3'; // INFO
      case 3: return '#4caf50'; // DEBUG
      default: return '#9e9e9e';
    }
  };

  const getLogLevelText = (level) => {
    switch (level) {
      case 0: return 'ERROR';
      case 1: return 'WARN';
      case 2: return 'INFO';
      case 3: return 'DEBUG';
      default: return 'UNKNOWN';
    }
  };

  const filteredLogs = logs.filter(log => {
    if (filter === 'all') return true;
    return log.level === (filter === 'error' ? 0 : 
                         filter === 'warn' ? 1 : 
                         filter === 'info' ? 2 : 3);
  });

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading logs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Application Logs</Text>
        <Text style={styles.subtitle}>{logs.length} total logs</Text>
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'error', 'warn', 'info', 'debug'].map((level) => (
            <Chip
              key={level}
              selected={filter === level}
              onPress={() => setFilter(level)}
              style={styles.filterChip}
              textStyle={styles.filterChipText}
            >
              {level.toUpperCase()}
            </Chip>
          ))}
        </ScrollView>
      </View>

      <View style={styles.actions}>
        <Button mode="outlined" onPress={loadLogs} style={styles.actionButton}>
          Refresh
        </Button>
        <Button mode="outlined" onPress={clearLogs} style={styles.actionButton}>
          Clear
        </Button>
        <Button mode="outlined" onPress={exportLogs} style={styles.actionButton}>
          Export
        </Button>
      </View>

      <ScrollView style={styles.logsContainer}>
        {filteredLogs.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text style={styles.emptyText}>No logs found</Text>
            </Card.Content>
          </Card>
        ) : (
          filteredLogs.map((log, index) => (
            <Card key={index} style={styles.logCard}>
              <Card.Content>
                <View style={styles.logHeader}>
                  <View style={styles.logLevelContainer}>
                    <View
                      style={[
                        styles.logLevelIndicator,
                        { backgroundColor: getLogLevelColor(log.level) }
                      ]}
                    />
                    <Text style={styles.logLevel}>
                      {getLogLevelText(log.level)}
                    </Text>
                  </View>
                  <Text style={styles.logTimestamp}>
                    {formatTimestamp(log.timestamp)}
                  </Text>
                </View>
                
                <Text style={styles.logMessage}>{log.message}</Text>
                
                {log.data && Object.keys(log.data).length > 0 && (
                  <View style={styles.logData}>
                    <Text style={styles.logDataTitle}>Data:</Text>
                    <Text style={styles.logDataText}>
                      {JSON.stringify(log.data, null, 2)}
                    </Text>
                  </View>
                )}
                
                <View style={styles.logMeta}>
                  <Text style={styles.logMetaText}>
                    Platform: {log.platform} v{log.version}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCF2',
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#403D39',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8A817C',
  },
  filters: {
    marginBottom: 16,
  },
  filterChip: {
    marginRight: 8,
  },
  filterChipText: {
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  logsContainer: {
    flex: 1,
  },
  emptyCard: {
    marginTop: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#8A817C',
    fontSize: 16,
  },
  logCard: {
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logLevelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logLevelIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  logLevel: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  logTimestamp: {
    fontSize: 12,
    color: '#8A817C',
  },
  logMessage: {
    fontSize: 14,
    color: '#403D39',
    marginBottom: 8,
    fontWeight: '500',
  },
  logData: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#F5F5F5',
    borderRadius: 4,
  },
  logDataTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#403D39',
    marginBottom: 4,
  },
  logDataText: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'monospace',
  },
  logMeta: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E6E2DD',
  },
  logMetaText: {
    fontSize: 11,
    color: '#8A817C',
  },
});

export default LogsScreen;
