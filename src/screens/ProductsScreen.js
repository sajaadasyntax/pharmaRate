import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Text } from 'react-native';
import { 
  Card, Title, Paragraph, Button, FAB, 
  ActivityIndicator, Searchbar, Chip, Divider 
} from 'react-native-paper';
import { ProductService } from '../services/ProductService';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useLanguage } from '../localization/LanguageContext';

export default function ProductsScreen({ navigation }) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'available', 'empty'

  const loadProducts = async () => {
    try {
      setLoading(true);
      const allProducts = await ProductService.getAllProducts();
      setProducts(allProducts);
      applyFilters(allProducts, searchQuery, filterMode);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const applyFilters = (productsToFilter, query, mode) => {
    let filtered = [...productsToFilter];
    
    // Apply search query
    if (query) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description.toLowerCase().includes(query.toLowerCase())
      );
    }
    
    // Apply filter mode
    if (mode === 'available') {
      filtered = filtered.filter(product => product.remaining > 0);
    } else if (mode === 'empty') {
      filtered = filtered.filter(product => product.remaining === 0);
    }
    
    // Sort by purchase date (newest first)
    filtered.sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
    
    setFilteredProducts(filtered);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const onChangeSearch = (query) => {
    setSearchQuery(query);
    applyFilters(products, query, filterMode);
  };

  const onFilterChange = (mode) => {
    setFilterMode(mode);
    applyFilters(products, searchQuery, mode);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadProducts();
    });
    
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    loadProducts();
  }, []);

  const renderProductItem = ({ item }) => (
    <Card 
      style={[styles.card, item.remaining === 0 && styles.emptyCard]} 
      onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
    >
      <Card.Content>
        <Title>{item.name}</Title>
        {item.description ? (
          <Paragraph style={styles.description}>{item.description}</Paragraph>
        ) : null}
        <Divider style={styles.divider} />
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('quantity')}:</Text>
            <Text style={styles.detailValue}>
              {item.remaining} / {item.quantity}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('price_sdg')}:</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(item.priceSdg, 'SDG')}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('price_usd')}:</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(item.priceUsd, 'USD')}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('purchase_date')}:</Text>
            <Text style={styles.detailValue}>
              {formatDate(item.purchaseDate)}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{t('exchange_rate')}:</Text>
            <Text style={styles.detailValue}>
              1 USD = {item.exchangeRate} SDG
            </Text>
          </View>
        </View>
      </Card.Content>
      <Card.Actions>
        <Button 
          mode="outlined" 
          onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        >
          {t('details')}
        </Button>
        {item.remaining > 0 && (
          <Button 
            mode="contained" 
            onPress={() => navigation.navigate('WithdrawProduct', { productId: item.id })}
          >
            {t('withdraw')}
          </Button>
        )}
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder={t('search_products')}
        onChangeText={onChangeSearch}
        value={searchQuery}
        style={styles.searchBar}
      />
      
      <View style={styles.filtersContainer}>
        <Chip 
          selected={filterMode === 'all'} 
          onPress={() => onFilterChange('all')}
          style={styles.filterChip}
        >
          {t('all')}
        </Chip>
        <Chip 
          selected={filterMode === 'available'} 
          onPress={() => onFilterChange('available')}
          style={styles.filterChip}
        >
          {t('available')}
        </Chip>
        <Chip 
          selected={filterMode === 'empty'} 
          onPress={() => onFilterChange('empty')}
          style={styles.filterChip}
        >
          {t('empty')}
        </Chip>
      </View>
      
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>{t('loading')}</Text>
        </View>
      ) : filteredProducts.length > 0 ? (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{t('no_products_found')}</Text>
          <Button 
            mode="contained" 
            onPress={() => navigation.navigate('AddProduct')}
            style={styles.addButton}
          >
            {t('add_products')}
          </Button>
        </View>
      )}
      
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('AddProduct')}
      />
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
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  filterChip: {
    marginRight: 8,
  },
  listContainer: {
    padding: 10,
  },
  card: {
    marginBottom: 15,
    elevation: 2,
  },
  emptyCard: {
    opacity: 0.7,
  },
  description: {
    marginBottom: 10,
  },
  divider: {
    marginVertical: 10,
  },
  detailsContainer: {
    marginTop: 5,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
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
});
