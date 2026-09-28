import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { ScreenContainer } from '@/components/ui';
import MeterCard from '@/components/MeterCard';
import { useAppData } from '@/context/AppDataContext';
import { useThemeColors } from '@/theme/colors';

export default function HomeScreen() {
  const { meters, metersLoading, readingsByMeter } = useAppData();
  const colors = useThemeColors();

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 60 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 16 }}>
          Tu consumo CFE
        </Text>

        {metersLoading && meters.length === 0 && (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator color={colors.series1} />
          </View>
        )}

        {meters.map((m) => (
          <MeterCard key={m.id} meter={m} readings={readingsByMeter[m.id] ?? []} />
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}
