import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Card, Title, Paragraph, Button, List, 
  Switch, Divider, Dialog, Portal, Text,
  RadioButton
} from 'react-native-paper';
import { StorageService } from '../services/StorageService';
import { useLanguage } from '../localization/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { ServiceFactory, SERVICE_MODES } from '../services/ServiceFactory';

export default function SettingsScreen({ navigation }) {
  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);
  const [languageDialogVisible, setLanguageDialogVisible] = useState(false);
  const [logoutDialogVisible, setLogoutDialogVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false); // For future implementation
  const [serviceMode, setServiceMode] = useState(ServiceFactory.getMode() || SERVICE_MODES.API);
  
  // Get language context
  const { language, changeLanguage, t } = useLanguage();
  const { logout, user } = useAuth();
  
  // Handle service mode change
  const handleServiceModeChange = async (mode) => {
    try {
      setLoading(true);
      await ServiceFactory.setMode(mode);
      setServiceMode(mode);
    } catch (error) {
      console.error('Error changing service mode:', error);
      Alert.alert('Error', 'Failed to change service mode');
    } finally {
      setLoading(false);
    }
  };

  const handleClearData = async () => {
    try {
      setLoading(true);
      await StorageService.clearAllData();
      setConfirmDialogVisible(false);
      Alert.alert(
        'Success',
        'All data has been cleared successfully',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error clearing data:', error);
      Alert.alert('Error', 'Failed to clear data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await logout();
      setLogoutDialogVisible(false);
    } catch (error) {
      console.error('Error logging out:', error);
      Alert.alert('Error', 'Failed to logout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>Settings</Title>
          <Paragraph>Configure application settings</Paragraph>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('appearance')}</Title>
          <List.Item
            title={t('dark_mode')}
            description={t('enable_dark_theme')}
            left={(props) => <List.Icon {...props} icon="brightness-6" />}
            right={() => (
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                disabled // For future implementation
              />
            )}
          />
          <Divider />
          <List.Item
            title={t('language')}
            description={language === 'en' ? t('english') : t('arabic')}
            left={(props) => <List.Icon {...props} icon="translate" />}
            onPress={() => setLanguageDialogVisible(true)}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('account_management')}</Title>
          {user && (
            <List.Item
              title={`${user.firstName} ${user.lastName}`}
              description={user.phoneNumber}
              left={(props) => <List.Icon {...props} icon="account" />}
            />
          )}
          <Divider />
          <List.Item
            title={t('logout')}
            description={t('logout_confirmation')}
            left={(props) => <List.Icon {...props} icon="logout" color="#f44336" />}
            onPress={() => setLogoutDialogVisible(true)}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Data Storage</Title>
          <List.Item
            title="Storage Mode"
            description="Choose where to store your data"
            left={(props) => <List.Icon {...props} icon="database" />}
          />
          <View style={styles.radioGroup}>
            <RadioButton.Group
              onValueChange={handleServiceModeChange}
              value={serviceMode}
            >
              <View style={styles.radioItem}>
                <RadioButton value={SERVICE_MODES.API} />
                <Text>Server Database (Recommended)</Text>
              </View>
              <View style={styles.radioItem}>
                <RadioButton value={SERVICE_MODES.LOCAL} />
                <Text>Local Storage (Device Only)</Text>
              </View>
            </RadioButton.Group>
          </View>
          <Divider style={styles.divider} />
          <List.Item
            title="Data Migration"
            description="Migrate data from local storage to server"
            left={(props) => <List.Icon {...props} icon="database-sync" />}
            onPress={() => navigation.navigate('DataMigration')}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('data_management')}</Title>
          <List.Item
            title={t('clear_all_data')}
            description={t('delete_all_products')}
            left={(props) => <List.Icon {...props} icon="delete" color="#f44336" />}
            onPress={() => setConfirmDialogVisible(true)}
          />
          <Divider />
          <List.Item
            title={t('export_data')}
            description={t('export_description')}
            left={(props) => <List.Icon {...props} icon="export" />}
            disabled
          />
          <Divider />
          <List.Item
            title={t('import_data')}
            description={t('import_description')}
            left={(props) => <List.Icon {...props} icon="import" />}
            disabled
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('business_information')}</Title>
          <List.Item
            title={t('business_settings')}
            description={t('business_settings_description')}
            left={(props) => <List.Icon {...props} icon="store" />}
            onPress={() => navigation.navigate('BusinessSettings')}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('material_icons')}</Title>
          <List.Item
            title={t('material_icons')}
            description={t('from_google_fonts')}
            left={(props) => <List.Icon {...props} icon="palette" />}
            onPress={() => navigation.navigate('MaterialIcons')}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>{t('about')}</Title>
          <List.Item
            title={t('app_name')}
            description={t('version')}
            left={(props) => <List.Icon {...props} icon="information" />}
          />
          <Divider />
          <List.Item
            title={t('help_support')}
            description={t('help_description')}
            left={(props) => <List.Icon {...props} icon="help-circle" />}
            disabled
          />
        </Card.Content>
      </Card>

      <Portal>
        <Dialog
          visible={confirmDialogVisible}
          onDismiss={() => setConfirmDialogVisible(false)}
        >
          <Dialog.Title>{t('confirm_action')}</Dialog.Title>
          <Dialog.Content>
            <Text>
              {t('clear_data_warning')}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button 
              onPress={() => setConfirmDialogVisible(false)}
              disabled={loading}
            >
              {t('cancel')}
            </Button>
            <Button 
              onPress={handleClearData}
              loading={loading}
              disabled={loading}
              color="#f44336"
            >
              {t('clear_data')}
            </Button>
          </Dialog.Actions>
        </Dialog>
        
        <Dialog
          visible={languageDialogVisible}
          onDismiss={() => setLanguageDialogVisible(false)}
        >
          <Dialog.Title>{t('select_language')}</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group
              onValueChange={(value) => {
                changeLanguage(value);
                setLanguageDialogVisible(false);
              }}
              value={language}
            >
              <RadioButton.Item 
                label={t('english')} 
                value="en" 
              />
              <RadioButton.Item 
                label={t('arabic')} 
                value="ar" 
              />
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLanguageDialogVisible(false)}>
              {t('cancel')}
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog
          visible={logoutDialogVisible}
          onDismiss={() => setLogoutDialogVisible(false)}
        >
          <Dialog.Title>{t('logout')}</Dialog.Title>
          <Dialog.Content>
            <Text>
              {t('logout_confirmation')}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button 
              onPress={() => setLogoutDialogVisible(false)}
              disabled={loading}
            >
              {t('cancel')}
            </Button>
            <Button 
              onPress={handleLogout}
              loading={loading}
              disabled={loading}
              color="#f44336"
            >
              {t('logout')}
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
  },
  card: {
    marginBottom: 15,
  },
  radioGroup: {
    marginVertical: 10,
    paddingLeft: 16,
  },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 5,
  },
  divider: {
    marginVertical: 10,
  },
});
