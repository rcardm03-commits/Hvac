import React, { useMemo, useState } from 'react';
import { Dimensions, Pressable, ScrollView, Text, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { Card, Muted, ScreenContainer, SectionTitle } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { shortDisplay } from '@/lib/dates';
import { hexToRgba, useThemeColors } from '@/theme/colors';

const screenWidth = Dimensions.get('window').width;
const CHART_WIDTH = screenWidth - 32 - 32; // padding de la pantalla + padding de la card

function MeterPicker({
  meters,
  selectedId,
  onSelect,
}: {
  meters: { id: string; name: string }[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const colors = useThemeColors();
  if (meters.length <= 1) return null;
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
      {meters.map((m) => {
        const active = m.id === selectedId;
        return (
          <Pressable
            key={m.id}
            onPress={() => onSelect(m.id)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 999,
              backgroundColor: active ? colors.series1 : colors.surface,
              borderWidth: 1,
              borderColor: active ? colors.series1 : colors.border,
            }}
          >
            <Text style={{ color: active ? '#fff' : colors.textPrimary, fontWeight: '600' }}>{m.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function ChartsScreen() {
  const { meters, readingsByMeter, periodsByMeter } = useAppData();
  const colors = useThemeColors();
  const [selectedMeterId, setSelectedMeterId] = useState<string | undefined>(meters[0]?.id);
  const meter = meters.find((m) => m.id === selectedMeterId) ?? meters[0];

  const chartConfig = {
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    decimalPlaces: 1,
    color: (opacity = 1) => hexToRgba(colors.series1, opacity),
    labelColor: (opacity = 1) => hexToRgba(colors.textSecondary, opacity),
    propsForBackgroundLines: { stroke: colors.gridline },
    barPercentage: 0.55,
    fillShadowGradientOpacity: 1,
  };

  const weeklyForMeter = useMemo(() => {
    if (!meter) return [];
    return [...(readingsByMeter[meter.id] ?? [])].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-8);
  }, [meter, readingsByMeter]);

  const twoMeters = meters.length >= 2 ? meters.slice(0, 2) : null;
  const comparison = useMemo(() => {
    if (!twoMeters) return null;
    const [m1, m2] = twoMeters;
    const r1 = [...(readingsByMeter[m1.id] ?? [])].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-8);
    const r2 = [...(readingsByMeter[m2.id] ?? [])].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-8);
    const n = Math.max(r1.length, r2.length);
    if (n < 2) return null;
    const pad = (arr: number[], len: number) => Array.from({ length: len }, (_, i) => arr[i] ?? 0);
    return {
      m1,
      m2,
      labels: Array.from({ length: n }, (_, i) => `S${i + 1}`),
      d1: pad(r1.map((r) => r.deltaKwh), n),
      d2: pad(r2.map((r) => r.deltaKwh), n),
    };
  }, [twoMeters, readingsByMeter]);

  const periods = meter ? [...(periodsByMeter[meter.id] ?? [])].sort((a, b) => (a.periodEnd < b.periodEnd ? -1 : 1)) : [];

  if (meters.length === 0) {
    return (
      <ScreenContainer>
        <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 60 }}>
          <Muted>Agrega un medidor primero desde Ajustes.</Muted>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 60 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 16 }}>
          Gráficas
        </Text>

        <MeterPicker meters={meters} selectedId={meter?.id} onSelect={setSelectedMeterId} />

        <Card>
          <SectionTitle>Consumo semanal · {meter?.name}</SectionTitle>
          {weeklyForMeter.length < 2 ? (
            <Muted>Captura al menos 2 lecturas para ver esta gráfica.</Muted>
          ) : (
            <BarChart
              data={{
                labels: weeklyForMeter.map((r) => shortDisplay(r.date)),
                datasets: [{ data: weeklyForMeter.map((r) => r.deltaKwh) }],
              }}
              width={CHART_WIDTH}
              height={200}
              yAxisLabel=""
              yAxisSuffix=" kWh"
              chartConfig={chartConfig}
              fromZero
              showValuesOnTopOfBars
              style={{ borderRadius: 12 }}
            />
          )}
        </Card>

        {comparison && (
          <Card>
            <SectionTitle>Comparativo semanal: {comparison.m1.name} vs {comparison.m2.name}</SectionTitle>
            <LineChart
              data={{
                labels: comparison.labels,
                datasets: [
                  { data: comparison.d1, color: (o = 1) => hexToRgba(colors.series1, o), strokeWidth: 2 },
                  { data: comparison.d2, color: (o = 1) => hexToRgba(colors.series2, o), strokeWidth: 2 },
                ],
                legend: [comparison.m1.name, comparison.m2.name],
              }}
              width={CHART_WIDTH}
              height={220}
              yAxisSuffix=" kWh"
              chartConfig={chartConfig}
              fromZero
              bezier
              style={{ borderRadius: 12 }}
            />
          </Card>
        )}

        <Card>
          <SectionTitle>Costo real por periodo facturado · {meter?.name}</SectionTitle>
          {periods.length === 0 ? (
            <Muted>
              Aún no hay periodos cerrados. Cuando te llegue tu próximo recibo, ciérralo desde Ajustes
              para verlo aquí.
            </Muted>
          ) : (
            <BarChart
              data={{
                labels: periods.map((p) => shortDisplay(p.periodEnd)),
                datasets: [{ data: periods.map((p) => p.realCostMxn) }],
              }}
              width={CHART_WIDTH}
              height={200}
              yAxisLabel="$"
              yAxisSuffix=""
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => hexToRgba(colors.series2, opacity),
              }}
              fromZero
              showValuesOnTopOfBars
              style={{ borderRadius: 12 }}
            />
          )}
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}
