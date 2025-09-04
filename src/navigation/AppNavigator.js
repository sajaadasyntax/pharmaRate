import React from 'react';
import { I18nManager } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialIcons } from '@expo/vector-icons';
import { Button } from 'react-native-paper';
import { useLanguage } from '../localization/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useOnboarding } from '../contexts/OnboardingContext';
import AuthNavigator from './AuthNavigator';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import SplashScreen from '../screens/SplashScreen';
import NavigationLogger from '../components/NavigationLogger';

// Import screens
import HomeScreen from '../screens/HomeScreen';
import ProductsScreen from '../screens/ProductsScreen';
import AddProductScreen from '../screens/AddProductScreen';
import WithdrawProductScreen from '../screens/WithdrawProductScreen';
import ExchangeRateScreen from '../screens/ExchangeRateScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import BusinessSettingsScreen from '../screens/BusinessSettingsScreen';
import CustomersScreen from '../screens/CustomersScreen';
import CustomerDetailScreen from '../screens/CustomerDetailScreen';
import InvoiceDetailScreen from '../screens/InvoiceDetailScreen';
import CreateInvoiceScreen from '../screens/CreateInvoiceScreen';
import InvoicesScreen from '../screens/InvoicesScreen';
import LogsScreen from '../screens/LogsScreen';
import DataMigrationScreen from '../screens/DataMigrationScreen';
import MaterialIconsScreen from '../screens/MaterialIconsScreen';

// Create navigators
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Common header style based on brand colors
const screenOptions = {
  headerStyle: {
    backgroundColor: '#FFFCF2',
  },
  headerTintColor: '#403D39',
  headerTitleStyle: {
    fontWeight: 'bold',
  },
};

// Product stack navigator
const ProductsStack = () => {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen 
        name="ProductsList" 
        component={ProductsScreen} 
        options={{ title: 'Products' }} 
      />
      <Stack.Screen 
        name="AddProduct" 
        component={AddProductScreen} 
        options={{ title: 'Add Products' }} 
      />
      <Stack.Screen 
        name="WithdrawProduct" 
        component={WithdrawProductScreen} 
        options={{ title: 'Withdraw Products' }} 
      />
      <Stack.Screen 
        name="ProductDetail" 
        component={ProductDetailScreen} 
        options={{ title: 'Product Details' }} 
      />
    </Stack.Navigator>
  );
};

// Exchange rate stack navigator
const ExchangeRateStack = () => {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen 
        name="ExchangeRateList" 
        component={ExchangeRateScreen} 
        options={{ title: 'Exchange Rates' }} 
      />
    </Stack.Navigator>
  );
};

// Settings stack navigator
const SettingsStack = () => {
  const { t } = useLanguage();
  const { logout } = useAuth();
  
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen 
        name="SettingsList" 
        component={SettingsScreen} 
        options={{ 
          title: t('settings'),
          headerRight: () => (
            <Button 
              onPress={handleLogout}
              mode="text"
              textColor="#f44336"
              icon="logout"
            >
              {t('logout')}
            </Button>
          )
        }} 
      />
      <Stack.Screen 
        name="BusinessSettings" 
        component={BusinessSettingsScreen} 
        options={{ title: t('business_settings') }} 
      />
      <Stack.Screen 
        name="Logs" 
        component={LogsScreen} 
        options={{ title: 'Application Logs' }} 
      />
      <Stack.Screen 
        name="DataMigration" 
        component={DataMigrationScreen} 
        options={{ title: 'Data Migration' }} 
      />
      <Stack.Screen 
        name="MaterialIcons" 
        component={MaterialIconsScreen} 
        options={{ title: t('material_icons') }} 
      />
    </Stack.Navigator>
  );
};

// Customers stack navigator
const CustomersStack = () => {
  const { t } = useLanguage();
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen 
        name="CustomersList" 
        component={CustomersScreen} 
        options={{ title: t('customers') }} 
      />
      <Stack.Screen 
        name="CustomerDetail" 
        component={CustomerDetailScreen} 
        options={{ title: t('customer_details') }} 
      />
      <Stack.Screen 
        name="InvoiceDetail" 
        component={InvoiceDetailScreen} 
        options={{ title: t('invoice_details') }} 
      />
      <Stack.Screen 
        name="CreateInvoice" 
        component={CreateInvoiceScreen} 
        options={{ title: t('create_invoice') }} 
      />
    </Stack.Navigator>
  );
};

// Invoices stack navigator
const InvoicesStack = () => {
  const { t } = useLanguage();
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen 
        name="InvoicesList" 
        component={InvoicesScreen} 
        options={{ title: t('invoices') }} 
      />
      <Stack.Screen 
        name="InvoiceDetail" 
        component={InvoiceDetailScreen} 
        options={{ title: t('invoice_details') }} 
      />
      <Stack.Screen 
        name="CustomerDetail" 
        component={CustomerDetailScreen} 
        options={{ title: t('customer_details') }} 
      />
    </Stack.Navigator>
  );
};

// Main tab navigator
const TabNavigator = () => {
  const { t } = useLanguage();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = 'home';
          } else if (route.name === 'Products') {
            iconName = 'inventory';
          } else if (route.name === 'Customers') {
            iconName = 'people';
          } else if (route.name === 'Invoices') {
            iconName = 'receipt';
          } else if (route.name === 'ExchangeRate') {
            iconName = 'attach-money';
          } else if (route.name === 'Settings') {
            iconName = 'settings';
          }

          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#403D39',
        tabBarInactiveTintColor: '#8A817C',
        tabBarStyle: {
          backgroundColor: '#FFFCF2',
          borderTopColor: '#E6E2DD',
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ headerShown: false, title: t('home') }} 
      />
      <Tab.Screen 
        name="Products" 
        component={ProductsStack} 
        options={{ headerShown: false, title: t('products') }} 
      />
      <Tab.Screen 
        name="Customers" 
        component={CustomersStack} 
        options={{ headerShown: false, title: t('customers') }} 
      />
      <Tab.Screen 
        name="Invoices" 
        component={InvoicesStack} 
        options={{ headerShown: false, title: t('invoices') }} 
      />
      <Tab.Screen 
        name="ExchangeRate" 
        component={ExchangeRateStack} 
        options={{ headerShown: false, title: t('exchange') }} 
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsStack} 
        options={{ headerShown: false, title: t('settings') }} 
      />
    </Tab.Navigator>
  );
};

// Root navigator with onboarding, authentication and main app
const RootNavigator = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { isOnboardingComplete, loading: onboardingLoading } = useOnboarding();
  
  // If still loading any state, show a splash screen
  if (authLoading || onboardingLoading) {
    return <SplashScreen />;
  }
  
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isOnboardingComplete ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : isAuthenticated ? (
        <Stack.Screen name="Main" component={TabNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
};

// App navigator
export default function AppNavigator() {
  const { isRTL } = useLanguage();
  const navigationRef = React.useRef(null);
  
  // Configure RTL layout
  React.useEffect(() => {
    I18nManager.forceRTL(isRTL);
  }, [isRTL]);
  
  // Store navigation reference globally for NavigationLogger
  React.useEffect(() => {
    if (navigationRef.current) {
      global.navigation = navigationRef.current;
    }
    return () => {
      global.navigation = undefined;
    };
  }, [navigationRef]);
  
  return (
    <NavigationContainer ref={navigationRef}>
      <NavigationLogger />
      <RootNavigator />
    </NavigationContainer>
  );
}