import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, List, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useLanguage } from '../localization/LanguageContext';

/**
 * A component that demonstrates how to use Material Icons from Google Fonts
 */
const MaterialIconsDemo = () => {
  const { t } = useLanguage();
  const theme = useTheme();

  // Common icons that might be useful in your app
  const commonIcons = [
    { name: 'home', label: t('home') },
    { name: 'shopping-cart', label: t('cart') },
    { name: 'person', label: t('profile') },
    { name: 'settings', label: t('settings') },
    { name: 'logout', label: t('logout') },
    { name: 'login', label: t('login') },
    { name: 'language', label: t('language') },
    { name: 'receipt', label: t('invoices') },
    { name: 'inventory', label: t('inventory') },
    { name: 'attach-money', label: t('exchange_rate') },
    { name: 'add', label: t('add') },
    { name: 'edit', label: t('edit') },
    { name: 'delete', label: t('delete') },
    { name: 'search', label: t('search') },
    { name: 'check-circle', label: t('success') },
    { name: 'error', label: t('error') },
  ];

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title={t('material_icons')} subtitle={t('from_google_fonts')} />
        <Card.Content>
          <Text style={styles.description}>
            {t('material_icons_description')}
          </Text>

          <View style={styles.iconsContainer}>
            {commonIcons.map((icon) => (
              <View key={icon.name} style={styles.iconItem}>
                <MaterialIcons name={icon.name} size={24} color={theme.colors.primary} />
                <Text style={styles.iconLabel}>{icon.label}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.title}>{t('how_to_use')}</Text>
          <Text style={styles.code}>
            {`import { MaterialIcons } from '@expo/vector-icons';\n\n<MaterialIcons name="home" size={24} color="#000" />`}
          </Text>

          <Text style={styles.title}>{t('paper_icon_usage')}</Text>
          <Text style={styles.code}>
            {`import { List } from 'react-native-paper';\n\n<List.Item\n  title="Settings"\n  left={props => <List.Icon {...props} icon="cog" />}\n/>`}
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title={t('react_native_paper_icons')} />
        <Card.Content>
          <List.Item
            title={t('settings')}
            left={props => <List.Icon {...props} icon="cog" />}
          />
          <List.Item
            title={t('profile')}
            left={props => <List.Icon {...props} icon="account" />}
          />
          <List.Item
            title={t('logout')}
            left={props => <List.Icon {...props} icon="logout" />}
          />
          <List.Item
            title={t('language')}
            left={props => <List.Icon {...props} icon="translate" />}
          />
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  card: {
    marginBottom: 16,
  },
  description: {
    marginBottom: 16,
  },
  iconsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 16,
  },
  iconItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconLabel: {
    marginTop: 4,
    fontSize: 12,
    textAlign: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  code: {
    fontFamily: 'monospace',
    backgroundColor: '#f5f5f5',
    padding: 8,
    borderRadius: 4,
  },
});

export default MaterialIconsDemo;
