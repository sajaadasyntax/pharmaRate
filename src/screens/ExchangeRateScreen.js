import React, { useState, useEffect } from 'react';
import { 
  View, StyleSheet, RefreshControl, Text, 
  KeyboardAvoidingView, Platform, Alert, ScrollView
} from 'react-native';
import { 
  Card, Title, Paragraph, Button, 
  ActivityIndicator, TextInput, Snackbar, Dialog, Portal
} from 'react-native-paper';
import { ExchangeRateService } from '../services/ExchangeRateService';
import { formatDate } from '../utils/formatters';
import { useLanguage } from '../localization/LanguageContext';

export default function ExchangeRateScreen({ navigation }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentRate, setCurrentRate] = useState(null);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [newRate, setNewRate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  const loadCurrentRate = async () => {
    try {
      setLoading(true);
      const rate = await ExchangeRateService.getLatestRate();
      setCurrentRate(rate);
    } catch (error) {
      console.error('Error loading exchange rate:', error);
      setSnackbarMessage(t('error') + ': ' + t('no_exchange_rate_found'));
      setSnackbarVisible(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCurrentRate();
  };

  useEffect(() => {
    loadCurrentRate();
  }, []);

  const handleRateChange = (text) => {
    // Allow only numbers and decimal point
    if (/^\d*\.?\d*$/.test(text)) {
      setNewRate(text);
    }
  };

  const updateExchangeRate = async () => {
    if (!newRate || isNaN(parseFloat(newRate)) || parseFloat(newRate) <= 0) {
      Alert.alert(t('error'), t('enter_exchange_rate'));
      return;
    }

    try {
      setSubmitting(true);
      await ExchangeRateService.addNewRate(parseFloat(newRate));
      setDialogVisible(false);
      setNewRate('');
      
      if (currentRate) {
        setSnackbarMessage(t('exchange_rate_updated'));
      } else {
        setSnackbarMessage(t('exchange_rate_added'));
      }
      
      setSnackbarVisible(true);
      loadCurrentRate();
    } catch (error) {
      console.error('Error updating exchange rate:', error);
      Alert.alert(t('error'), t('error') + ': ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <View style={styles.container}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Title>{t('exchange_rate')}</Title>
            <Paragraph>{t('exchange_rate_description')}</Paragraph>
          </Card.Content>
        </Card>

        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>{t('loading_exchange_rate')}</Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            {currentRate ? (
              <Card style={styles.card}>
                <Card.Content>
                  <Title style={styles.rateTitle}>1 USD = {currentRate.rate} SDG</Title>
                  <Paragraph style={styles.rateDate}>
                    {t('last_updated')}: {formatDate(currentRate.date)}
                  </Paragraph>
                  <Paragraph style={styles.rateInfo}>
                    {t('exchange_rate_info')}
                  </Paragraph>
                  <Button
                    mode="contained"
                    onPress={() => {
                      setNewRate(currentRate.rate.toString());
                      setDialogVisible(true);
                    }}
                    style={styles.updateButton}
                  >
                    {t('update_exchange_rate')}
                  </Button>
                </Card.Content>
              </Card>
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>{t('no_exchange_rate_found')}</Text>
                <Button 
                  mode="contained" 
                  onPress={() => setDialogVisible(true)}
                  style={styles.addButton}
                >
                  {t('add_exchange_rate')}
                </Button>
              </View>
            )}
          </ScrollView>
        )}

        <Portal>
          <Dialog
            visible={dialogVisible}
            onDismiss={() => setDialogVisible(false)}
          >
            <Dialog.Title>
              {currentRate ? t('update_exchange_rate') : t('add_new_exchange_rate')}
            </Dialog.Title>
            <Dialog.Content>
              <Paragraph style={styles.dialogText}>
                {t('enter_exchange_rate')}
              </Paragraph>
              <TextInput
                label={t('exchange_rate_sdg_to_usd')}
                value={newRate}
                onChangeText={handleRateChange}
                keyboardType="numeric"
                style={styles.input}
              />
            </Dialog.Content>
            <Dialog.Actions>
              <Button 
                onPress={() => setDialogVisible(false)}
                disabled={submitting}
              >
                {t('cancel')}
              </Button>
              <Button 
                onPress={updateExchangeRate}
                loading={submitting}
                disabled={submitting || !newRate || isNaN(parseFloat(newRate)) || parseFloat(newRate) <= 0}
              >
                {currentRate ? t('update') : t('add')}
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>

        <Snackbar
          visible={snackbarVisible}
          onDismiss={() => setSnackbarVisible(false)}
          duration={3000}
          action={{
            label: t('close'),
            onPress: () => setSnackbarVisible(false),
          }}
        >
          {snackbarMessage}
        </Snackbar>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerCard: {
    margin: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  scrollContainer: {
    padding: 10,
    flexGrow: 1,
  },
  card: {
    marginBottom: 10,
    padding: 10,
  },
  rateTitle: {
    fontSize: 24,
    marginBottom: 10,
  },
  rateDate: {
    color: '#666',
    marginBottom: 20,
  },
  rateInfo: {
    marginBottom: 20,
    fontSize: 16,
  },
  updateButton: {
    marginTop: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    minHeight: 300,
  },
  emptyText: {
    fontSize: 18,
    marginBottom: 20,
    color: '#666',
    textAlign: 'center',
  },
  addButton: {
    marginTop: 10,
  },
  dialogText: {
    marginBottom: 15,
  },
  input: {
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
});
