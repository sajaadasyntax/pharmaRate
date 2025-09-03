import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  FAB,
  ActivityIndicator,
  Searchbar,
  List,
  IconButton,
  Divider,
  Dialog,
  Portal,
  Text,
  TextInput,
} from 'react-native-paper';
import { BusinessService } from '../services/BusinessService';
import { useLanguage } from '../localization/LanguageContext';

export default function CustomersScreen({ navigation }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDialogVisible, setCustomerDialogVisible] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadCustomers();
    });
    
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const allCustomers = await BusinessService.getAllCustomers();
      setCustomers(allCustomers);
      applyFilter(allCustomers, searchQuery);
    } catch (error) {
      console.error('Error loading customers:', error);
      Alert.alert('Error', 'Failed to load customers');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilter = (customerList, query) => {
    if (!query) {
      setFilteredCustomers(customerList);
      return;
    }

    const filtered = customerList.filter(
      (customer) =>
        customer.name.toLowerCase().includes(query.toLowerCase()) ||
        customer.phone.includes(query) ||
        customer.email.toLowerCase().includes(query.toLowerCase())
    );

    setFilteredCustomers(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCustomers();
  };

  const onChangeSearch = (query) => {
    setSearchQuery(query);
    applyFilter(customers, query);
  };

  const handleInputChange = (field, value) => {
    setNewCustomer({
      ...newCustomer,
      [field]: value,
    });
  };

  const resetNewCustomer = () => {
    setNewCustomer({
      name: '',
      phone: '',
      email: '',
      address: '',
      notes: '',
    });
  };

  const handleAddCustomer = async () => {
    try {
      if (!newCustomer.name || !newCustomer.phone) {
        Alert.alert('Error', 'Name and phone are required');
        return;
      }

      await BusinessService.addCustomer(newCustomer);
      setCustomerDialogVisible(false);
      resetNewCustomer();
      loadCustomers();
    } catch (error) {
      console.error('Error adding customer:', error);
      Alert.alert('Error', 'Failed to add customer');
    }
  };

  const viewCustomerDetails = (customer) => {
    navigation.navigate('CustomerDetail', { customerId: customer.id });
  };

  const renderCustomerItem = ({ item }) => (
    <Card style={styles.card} onPress={() => viewCustomerDetails(item)}>
      <Card.Content>
        <View style={styles.customerHeader}>
          <Title>{item.name}</Title>
          <IconButton
            icon="chevron-right"
            size={24}
            onPress={() => viewCustomerDetails(item)}
          />
        </View>
        <Divider style={styles.divider} />
        <List.Item
          title={t('phone')}
          description={item.phone}
          left={(props) => <List.Icon {...props} icon="phone" />}
          titleStyle={styles.listTitle}
          descriptionStyle={styles.listDescription}
        />
        {item.email ? (
          <List.Item
            title={t('email')}
            description={item.email}
            left={(props) => <List.Icon {...props} icon="email" />}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
          />
        ) : null}
        {item.address ? (
          <List.Item
            title={t('address')}
            description={item.address}
            left={(props) => <List.Icon {...props} icon="map-marker" />}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
          />
        ) : null}
        <View style={styles.invoiceInfo}>
          <Text style={styles.invoiceCount}>
            {t('invoices')}: {item.invoices.length}
          </Text>
        </View>
      </Card.Content>
      <Card.Actions>
        <Button
          onPress={() => navigation.navigate('CreateInvoice', { customerId: item.id })}
          mode="contained"
        >
          {t('create_invoice')}
        </Button>
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder={t('search_customers')}
        onChangeText={onChangeSearch}
        value={searchQuery}
        style={styles.searchBar}
      />

      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Paragraph style={styles.loadingText}>{t('loading')}</Paragraph>
        </View>
      ) : filteredCustomers.length > 0 ? (
        <FlatList
          data={filteredCustomers}
          renderItem={renderCustomerItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Paragraph style={styles.emptyText}>{t('no_customers')}</Paragraph>
          <Button
            mode="contained"
            onPress={() => setCustomerDialogVisible(true)}
            style={styles.addButton}
          >
            {t('add_customer')}
          </Button>
        </View>
      )}

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => setCustomerDialogVisible(true)}
      />

      <Portal>
        <Dialog
          visible={customerDialogVisible}
          onDismiss={() => setCustomerDialogVisible(false)}
        >
          <Dialog.Title>{t('add_customer')}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label={t('name') + ' *'}
              value={newCustomer.name}
              onChangeText={(text) => handleInputChange('name', text)}
              style={styles.dialogInput}
            />
            <TextInput
              label={t('phone') + ' *'}
              value={newCustomer.phone}
              onChangeText={(text) => handleInputChange('phone', text)}
              keyboardType="phone-pad"
              style={styles.dialogInput}
            />
            <TextInput
              label={t('email')}
              value={newCustomer.email}
              onChangeText={(text) => handleInputChange('email', text)}
              keyboardType="email-address"
              style={styles.dialogInput}
            />
            <TextInput
              label={t('address')}
              value={newCustomer.address}
              onChangeText={(text) => handleInputChange('address', text)}
              style={styles.dialogInput}
              multiline
            />
            <TextInput
              label={t('notes')}
              value={newCustomer.notes}
              onChangeText={(text) => handleInputChange('notes', text)}
              style={styles.dialogInput}
              multiline
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setCustomerDialogVisible(false)}>
              {t('cancel')}
            </Button>
            <Button onPress={handleAddCustomer}>{t('add')}</Button>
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
  searchBar: {
    margin: 10,
    elevation: 2,
  },
  listContainer: {
    padding: 10,
  },
  card: {
    marginBottom: 15,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  invoiceInfo: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  invoiceCount: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: 'bold',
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    marginBottom: 20,
    color: '#666',
  },
  addButton: {
    marginTop: 10,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2196F3',
  },
  dialogInput: {
    marginBottom: 10,
    backgroundColor: 'transparent',
  },
});
