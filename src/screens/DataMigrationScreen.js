import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card, ProgressBar, List, Divider, Snackbar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DataMigration } from '../utils/DataMigration';
import { ServiceFactory, SERVICE_MODES } from '../services/ServiceFactory';
import { useLanguage } from '../localization/LanguageContext';
import logger from '../utils/logger';

const DataMigrationScreen = ({ navigation }) => {
  const { t } = useLanguage();
  const [migrating, setMigrating] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  const startMigration = async () => {
    try {
      setMigrating(true);
      setResults(null);
      setError(null);
      
      logger.info('Starting data migration process');
      const migrationResults = await DataMigration.migrateAllData();
      
      if (migrationResults.success) {
        setResults(migrationResults.results);
        
        // Switch to API mode
        await ServiceFactory.setMode(SERVICE_MODES.API);
        
        setSnackbarMessage('Data migration completed successfully');
        setSnackbarVisible(true);
        
        logger.info('Data migration process completed successfully', { results: migrationResults.results });
      } else {
        setError(migrationResults.error);
        setSnackbarMessage('Data migration failed');
        setSnackbarVisible(true);
        
        logger.error('Data migration process failed', { error: migrationResults.error });
      }
    } catch (error) {
      setError(error.message);
      setSnackbarMessage('Data migration failed');
      setSnackbarVisible(true);
      
      logger.error('Data migration process error', { error: error.message, stack: error.stack });
    } finally {
      setMigrating(false);
    }
  };
  
  const renderResults = () => {
    if (!results) return null;
    
    return (
      <Card style={styles.resultsCard}>
        <Card.Title title="Migration Results" />
        <Card.Content>
          <List.Item
            title="Exchange Rates"
            description={`Migrated ${results.exchangeRates.migrated} of ${results.exchangeRates.total}`}
            left={props => <List.Icon {...props} icon="currency-usd" />}
          />
          <Divider />
          <List.Item
            title="Products"
            description={`Migrated ${results.products.migrated} of ${results.products.total}`}
            left={props => <List.Icon {...props} icon="package-variant-closed" />}
          />
          <Divider />
          <List.Item
            title="Customers"
            description={`Migrated ${results.customers.migrated} of ${results.customers.total}`}
            left={props => <List.Icon {...props} icon="account-group" />}
          />
          <Divider />
          <List.Item
            title="Business Info"
            description={`Migrated ${results.businessInfo.migrated} of ${results.businessInfo.total}`}
            left={props => <List.Icon {...props} icon="office-building" />}
          />
          <Divider />
          <List.Item
            title="Invoices"
            description={`Migrated ${results.invoices.migrated} of ${results.invoices.total}`}
            left={props => <List.Icon {...props} icon="file-document" />}
          />
        </Card.Content>
      </Card>
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.card}>
          <Card.Title title="Data Migration" />
          <Card.Content>
            <Text style={styles.description}>
              Migrate your data from local storage to the server database. This will allow you to access your data from multiple devices and ensure it's safely backed up.
            </Text>
            
            {migrating && (
              <View style={styles.progressContainer}>
                <Text style={styles.progressText}>Migrating data...</Text>
                <ProgressBar indeterminate style={styles.progressBar} />
              </View>
            )}
            
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Error: {error}</Text>
              </View>
            )}
            
            {renderResults()}
            
            <Button
              mode="contained"
              onPress={startMigration}
              disabled={migrating}
              loading={migrating}
              style={styles.button}
            >
              {migrating ? 'Migrating...' : 'Start Migration'}
            </Button>
            
            <Button
              mode="outlined"
              onPress={() => navigation.goBack()}
              disabled={migrating}
              style={styles.button}
            >
              Back
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
      
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        action={{
          label: 'OK',
          onPress: () => setSnackbarVisible(false),
        }}
      >
        {snackbarMessage}
      </Snackbar>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  description: {
    marginBottom: 16,
  },
  progressContainer: {
    marginVertical: 16,
  },
  progressText: {
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  errorContainer: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: '#ffebee',
    borderRadius: 4,
  },
  errorText: {
    color: '#d32f2f',
  },
  resultsCard: {
    marginVertical: 16,
  },
  button: {
    marginTop: 16,
  },
});

export default DataMigrationScreen;
