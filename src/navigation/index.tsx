import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useAppData } from '@/context/AppDataContext';
import { useThemeColors } from '@/theme/colors';
import OnboardingScreen from '@/screens/OnboardingScreen';
import HomeScreen from '@/screens/HomeScreen';
import CaptureScreen from '@/screens/CaptureScreen';
import HistoryScreen from '@/screens/HistoryScreen';
import ChartsScreen from '@/screens/ChartsScreen';
import SettingsScreen from '@/screens/SettingsScreen';

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Inicio: undefined;
  Capturar: undefined;
  Historial: undefined;
  Gráficas: undefined;
  Ajustes: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function TabIcon({ symbol, color }: { symbol: string; color: string }) {
  return <Text style={{ fontSize: 20, color }}>{symbol}</Text>;
}

function MainTabs() {
  const colors = useThemeColors();
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTitleStyle: { color: colors.textPrimary },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.series1,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon symbol="⚡" color={color} /> }}
      />
      <Tab.Screen
        name="Capturar"
        component={CaptureScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon symbol="✍️" color={color} /> }}
      />
      <Tab.Screen
        name="Historial"
        component={HistoryScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon symbol="📋" color={color} /> }}
      />
      <Tab.Screen
        name="Gráficas"
        component={ChartsScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon symbol="📈" color={color} /> }}
      />
      <Tab.Screen
        name="Ajustes"
        component={SettingsScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon symbol="⚙️" color={color} /> }}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { householdId, loadingHousehold, meters, metersLoading } = useAppData();
  const colors = useThemeColors();

  if (loadingHousehold) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.page }}>
        <ActivityIndicator color={colors.series1} />
      </View>
    );
  }

  const needsOnboarding = !householdId || (!metersLoading && meters.length === 0);

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {needsOnboarding ? (
          <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <RootStack.Screen name="Main" component={MainTabs} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
