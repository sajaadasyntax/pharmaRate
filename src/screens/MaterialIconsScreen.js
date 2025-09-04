import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialIconsDemo from '../components/MaterialIconsDemo';

const MaterialIconsScreen = () => {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <MaterialIconsDemo />
    </SafeAreaView>
  );
};

export default MaterialIconsScreen;
