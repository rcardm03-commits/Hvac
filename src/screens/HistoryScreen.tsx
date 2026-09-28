import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Card, Muted, PrimaryButton, ScreenContainer, SectionTitle } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { formatDisplay } from '@/lib/dates';
import { useThemeColors } from '@/theme/colors';

export default function HistoryScreen() {
  const { meters, readingsByMeter, periodsByMeter, deleteReading } = useAppData();
  const colors = useThemeColors();
  const [selectedMeterId, setSelectedMeterId] = useState<string | undefined>(meters[0]?.id);
  const meter = meters.find((m) => m.id === selectedMeterId) ?? meters[0];

  const readings = useMemo(
    () => [...(meter ? readingsByMeter[meter.id] ?? [] : [])].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [meter, readingsByMeter]
  );
  const periods = meter ? periodsByMeter[meter.id] ?? [] : [];

  const handleDelete = (readingId: string) => {
    if (!meter) return;
    Alert.alert('Eliminar lectura', '¿Seguro que quieres borrar este registro?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteReading(meter.id, readingId) },
    ]);
  };

  const exportCsv = async () => {
    if (!meter) return;
    const header = 'fecha,lectura_kwh,consumo_semana_kwh\n';
    const rows = readings
      .slice()
      .reverse()
      .map((r) => `${r.date},${r.reading},${r.deltaKwh}`)
      .join('\n');
    const csv = header + rows;
    const path = `${FileSystem.cacheDirectory}consumo_${meter.name.replace(/\s+/g, '_')}.csv`;
    await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path, { mimeType: 'text/csv', dialogTitle: 'Exportar historial CFE' });
    } else {
      Alert.alert('Listo', `Archivo guardado en ${path}`);
    }
  };

  if (!meter) {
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
          Historial
        </Text>

        {meters.length > 1 && (
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {meters.map((m) => {
              const active = m.id === meter.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setSelectedMeterId(m.id)}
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
        )}

        <PrimaryButton title="Exportar CSV" variant="secondary" onPress={exportCsv} />
        <View style={{ height: 12 }} />

        <SectionTitle>Lecturas semanales</SectionTitle>
        {readings.length === 0 && <Muted>Aún no capturas lecturas para este medidor.</Muted>}
        {readings.map((r) => (
          <Card key={r.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{formatDisplay(r.date)}</Text>
              <Muted>Lectura: {r.reading} kWh</Muted>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: colors.series1, fontWeight: '800', fontSize: 16 }}>+{r.deltaKwh.toFixed(1)} kWh</Text>
              <Pressable onPress={() => handleDelete(r.id)}>
                <Text style={{ color: colors.critical, marginTop: 4, fontSize: 12 }}>Eliminar</Text>
              </Pressable>
            </View>
          </Card>
        ))}

        {periods.length > 0 && (
          <>
            <View style={{ height: 12 }} />
            <SectionTitle>Periodos ya facturados por CFE</SectionTitle>
            {periods.map((p) => (
              <Card key={p.id}>
                <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>
                  {formatDisplay(p.periodStart)} – {formatDisplay(p.periodEnd)}
                </Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
                  <View>
                    <Muted>Real (recibo)</Muted>
                    <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>
                      {p.realKwh} kWh · ${p.realCostMxn.toFixed(2)}
                    </Text>
                  </View>
                  <View>
                    <Muted>Estimado por la app</Muted>
                    <Text style={{ color: colors.series1, fontWeight: '700' }}>
                      {p.estimatedKwh.toFixed(1)} kWh · ${p.estimatedCostMxn.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
