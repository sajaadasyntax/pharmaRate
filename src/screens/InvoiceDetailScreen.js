import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  Platform,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  ActivityIndicator,
  Menu,
  Divider,
  Dialog,
  Portal,
  Text,
} from 'react-native-paper';
import { BusinessService } from '../services/BusinessService';
import { useLanguage } from '../localization/LanguageContext';
import InvoiceTemplate from '../components/InvoiceTemplate';
import { generateInvoicePDF, sharePDF } from '../utils/pdfGenerator';

export default function InvoiceDetailScreen({ route, navigation }) {
  const { invoiceId } = route.params;
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [businessInfo, setBusinessInfo] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [statusDialogVisible, setStatusDialogVisible] = useState(false);
  const [paymentDialogVisible, setPaymentDialogVisible] = useState(false);

  useEffect(() => {
    loadInvoiceData();
  }, [invoiceId]);

  const loadInvoiceData = async () => {
    try {
      setLoading(true);
      
      // Load invoice
      const invoiceData = await BusinessService.getInvoiceById(invoiceId);
      if (!invoiceData) {
        Alert.alert('Error', 'Invoice not found');
        navigation.goBack();
        return;
      }
      setInvoice(invoiceData);
      
      // Load customer
      const customerData = await BusinessService.getCustomerById(invoiceData.customerId);
      if (!customerData) {
        Alert.alert('Error', 'Customer not found');
        navigation.goBack();
        return;
      }
      setCustomer(customerData);
      
      // Load business info
      const businessData = await BusinessService.getBusinessInfo();
      setBusinessInfo(businessData);
    } catch (error) {
      console.error('Error loading invoice data:', error);
      Alert.alert('Error', 'Failed to load invoice data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadInvoiceData();
  };

  const updateInvoiceStatus = async (status) => {
    try {
      await BusinessService.updateInvoiceStatus(invoiceId, status);
      setStatusDialogVisible(false);
      loadInvoiceData();
    } catch (error) {
      console.error('Error updating invoice status:', error);
      Alert.alert('Error', 'Failed to update invoice status');
    }
  };

  const updatePaymentStatus = async (status) => {
    try {
      await BusinessService.updateInvoicePaymentStatus(invoiceId, status);
      setPaymentDialogVisible(false);
      loadInvoiceData();
    } catch (error) {
      console.error('Error updating payment status:', error);
      Alert.alert('Error', 'Failed to update payment status');
    }
  };

  const shareInvoice = async () => {
    try {
      // Show loading indicator
      setSharing(true);
      
      // Generate PDF from invoice data
      const pdfPath = await generateInvoicePDF(invoice, customer, businessInfo);
      
      // Share the generated PDF
      await sharePDF(pdfPath, `Invoice #${invoice.id.substring(0, 8)}`);
    } catch (error) {
      console.error('Error sharing invoice:', error);
      Alert.alert(t('error'), t('error') + ': ' + error.message);
    } finally {
      setSharing(false);
    }
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Paragraph style={styles.loadingText}>{t('loading')}</Paragraph>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <InvoiceTemplate
          invoice={invoice}
          customer={customer}
          businessInfo={businessInfo}
        />
      </ScrollView>

      <View style={styles.actionsContainer}>
        <Button
          icon="share"
          mode="outlined"
          onPress={shareInvoice}
          style={styles.actionButton}
          loading={sharing}
          disabled={sharing}
        >
          {sharing ? t('loading') : t('share')}
        </Button>
        <Button
          icon="dots-vertical"
          mode="contained"
          onPress={() => setMenuVisible(true)}
          style={styles.actionButton}
        >
          {t('options')}
        </Button>
      </View>

      <Menu
        visible={menuVisible}
        onDismiss={() => setMenuVisible(false)}
        anchor={<View />}
        style={styles.menu}
      >
        <Menu.Item
          title={t('update_status')}
          onPress={() => {
            setMenuVisible(false);
            setStatusDialogVisible(true);
          }}
        />
        <Menu.Item
          title={t('update_payment')}
          onPress={() => {
            setMenuVisible(false);
            setPaymentDialogVisible(true);
          }}
        />
        <Divider />
        <Menu.Item
          title={t('view_customer')}
          onPress={() => {
            setMenuVisible(false);
            navigation.navigate('CustomerDetail', { customerId: customer.id });
          }}
        />
      </Menu>

      <Portal>
        <Dialog
          visible={statusDialogVisible}
          onDismiss={() => setStatusDialogVisible(false)}
        >
          <Dialog.Title>{t('update_status')}</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogText}>{t('select_status')}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => updateInvoiceStatus('issued')}>
              {t('issued')}
            </Button>
            <Button onPress={() => updateInvoiceStatus('delivered')}>
              {t('delivered')}
            </Button>
            <Button onPress={() => updateInvoiceStatus('cancelled')}>
              {t('cancelled')}
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={paymentDialogVisible}
          onDismiss={() => setPaymentDialogVisible(false)}
        >
          <Dialog.Title>{t('update_payment')}</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogText}>{t('select_payment_status')}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => updatePaymentStatus('unpaid')}>
              {t('unpaid')}
            </Button>
            <Button onPress={() => updatePaymentStatus('partial')}>
              {t('partial')}
            </Button>
            <Button onPress={() => updatePaymentStatus('paid')}>
              {t('paid')}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  menu: {
    position: 'absolute',
    bottom: 70,
    right: 20,
  },
  dialogText: {
    fontSize: 16,
    marginBottom: 10,
  },
});
