import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppDataProvider } from '@/context/AppDataContext';
import RootNavigator from '@/navigation';

export default function App() {
  return (
    <AppDataProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </AppDataProvider>
  );
}
