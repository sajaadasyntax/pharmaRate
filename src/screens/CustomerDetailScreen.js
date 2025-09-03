import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  ActivityIndicator,
  List,
  Divider,
  Dialog,
  Portal,
  TextInput,
  FAB,
} from 'react-native-paper';
import { navigateToInvoiceDetail } from '../utils/NavigationHelper';
import { BusinessService } from '../services/BusinessService';
import { useLanguage } from '../localization/LanguageContext';

export default function CustomerDetailScreen({ route, navigation }) {
  const { customerId } = route.params;
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [customer, setCustomer] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [editedCustomer, setEditedCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  useEffect(() => {
    loadCustomerData();
  }, [customerId]);

  const loadCustomerData = async () => {
    try {
      setLoading(true);
      const customerData = await BusinessService.getCustomerById(customerId);
      
      if (!customerData) {
        Alert.alert('Error', 'Customer not found');
        navigation.goBack();
        return;
      }
      
      setCustomer(customerData);
      setEditedCustomer({
        name: customerData.name,
        phone: customerData.phone,
        email: customerData.email || '',
        address: customerData.address || '',
        notes: customerData.notes || '',
      });
      
      // Load customer invoices
      const customerInvoices = await BusinessService.getInvoicesForCustomer(customerId);
      setInvoices(customerInvoices);
    } catch (error) {
      console.error('Error loading customer data:', error);
      Alert.alert('Error', 'Failed to load customer data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCustomerData();
  };

  const handleInputChange = (field, value) => {
    setEditedCustomer({
      ...editedCustomer,
      [field]: value,
    });
  };

  const handleUpdateCustomer = async () => {
    try {
      if (!editedCustomer.name || !editedCustomer.phone) {
        Alert.alert('Error', 'Name and phone are required');
        return;
      }

      await BusinessService.updateCustomer(customerId, editedCustomer);
      setEditDialogVisible(false);
      loadCustomerData();
    } catch (error) {
      console.error('Error updating customer:', error);
      Alert.alert('Error', 'Failed to update customer');
    }
  };

  const viewInvoice = (invoiceId) => {
    navigateToInvoiceDetail(navigation, invoiceId);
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
        <Card style={styles.card}>
          <Card.Content>
            <Title>{customer.name}</Title>
            <Divider style={styles.divider} />
            
            <List.Item
              title={t('phone')}
              description={customer.phone}
              left={(props) => <List.Icon {...props} icon="phone" />}
              titleStyle={styles.listTitle}
              descriptionStyle={styles.listDescription}
            />
            
            {customer.email ? (
              <List.Item
                title={t('email')}
                description={customer.email}
                left={(props) => <List.Icon {...props} icon="email" />}
                titleStyle={styles.listTitle}
                descriptionStyle={styles.listDescription}
              />
            ) : null}
            
            {customer.address ? (
              <List.Item
                title={t('address')}
                description={customer.address}
                left={(props) => <List.Icon {...props} icon="map-marker" />}
                titleStyle={styles.listTitle}
                descriptionStyle={styles.listDescription}
              />
            ) : null}
            
            {customer.notes ? (
              <List.Item
                title={t('notes')}
                description={customer.notes}
                left={(props) => <List.Icon {...props} icon="note-text" />}
                titleStyle={styles.listTitle}
                descriptionStyle={styles.listDescription}
              />
            ) : null}
          </Card.Content>
          <Card.Actions>
            <Button onPress={() => setEditDialogVisible(true)}>
              {t('edit')}
            </Button>
          </Card.Actions>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Title>{t('invoices')}</Title>
            <Paragraph>
              {t('total_invoices')}: {invoices.length}
            </Paragraph>
            <Divider style={styles.divider} />
            
            {invoices.length > 0 ? (
              invoices.map((invoice) => (
                <List.Item
                  key={invoice.id}
                  title={`${t('invoice')} #${invoice.id.substring(0, 8)}`}
                  description={`${t('date')}: ${new Date(invoice.date).toLocaleDateString()} - ${t('items')}: ${invoice.items.length}`}
                  left={(props) => <List.Icon {...props} icon="file-document" />}
                  right={(props) => <List.Icon {...props} icon="chevron-right" />}
                  onPress={() => viewInvoice(invoice.id)}
                  style={styles.invoiceItem}
                />
              ))
            ) : (
              <Paragraph style={styles.noInvoicesText}>
                {t('no_invoices')}
              </Paragraph>
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('CreateInvoice', { customerId })}
      />

      <Portal>
        <Dialog
          visible={editDialogVisible}
          onDismiss={() => setEditDialogVisible(false)}
        >
          <Dialog.Title>{t('edit_customer')}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label={t('name') + ' *'}
              value={editedCustomer.name}
              onChangeText={(text) => handleInputChange('name', text)}
              style={styles.dialogInput}
            />
            <TextInput
              label={t('phone') + ' *'}
              value={editedCustomer.phone}
              onChangeText={(text) => handleInputChange('phone', text)}
              keyboardType="phone-pad"
              style={styles.dialogInput}
            />
            <TextInput
              label={t('email')}
              value={editedCustomer.email}
              onChangeText={(text) => handleInputChange('email', text)}
              keyboardType="email-address"
              style={styles.dialogInput}
            />
            <TextInput
              label={t('address')}
              value={editedCustomer.address}
              onChangeText={(text) => handleInputChange('address', text)}
              style={styles.dialogInput}
              multiline
            />
            <TextInput
              label={t('notes')}
              value={editedCustomer.notes}
              onChangeText={(text) => handleInputChange('notes', text)}
              style={styles.dialogInput}
              multiline
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditDialogVisible(false)}>
              {t('cancel')}
            </Button>
            <Button onPress={handleUpdateCustomer}>{t('update')}</Button>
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
  card: {
    margin: 10,
  },
  divider: {
    marginVertical: 10,
  },
  listTitle: {
    fontSize: 14,
    color: '#666',
  },
  listDescription: {
    fontSize: 16,
  },
  invoiceItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  noInvoicesText: {
    fontStyle: 'italic',
    textAlign: 'center',
    marginVertical: 20,
    color: '#666',
  },
  dialogInput: {
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2196F3',
  },
});
