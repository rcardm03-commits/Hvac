import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Card, Field, Muted, PrimaryButton, ScreenContainer, SectionTitle } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { todayIso } from '@/lib/dates';
import { useThemeColors } from '@/theme/colors';

export default function CaptureScreen() {
  const { meters, readingsByMeter, addReading } = useAppData();
  const colors = useThemeColors();

  const [selectedMeterId, setSelectedMeterId] = useState<string | undefined>(meters[0]?.id);
  const [date, setDate] = useState(todayIso());
  const [readingValue, setReadingValue] = useState('');
  const [saving, setSaving] = useState(false);

  const meter = meters.find((m) => m.id === selectedMeterId) ?? meters[0];

  const previousReading = useMemo(() => {
    if (!meter) return undefined;
    const sorted = [...(readingsByMeter[meter.id] ?? [])].sort((a, b) => (a.date < b.date ? -1 : 1));
    return sorted[sorted.length - 1];
  }, [meter, readingsByMeter]);

  const baseline = previousReading?.reading ?? meter?.cycleStartReading ?? 0;
  const parsedReading = Number(readingValue.replace(',', '.'));
  const delta = Number.isFinite(parsedReading) ? parsedReading - baseline : NaN;

  const handleSave = async () => {
    if (!meter) return;
    if (!readingValue.trim() || Number.isNaN(parsedReading)) {
      Alert.alert('Falta la lectura', 'Ingresa el número que marca el medidor.');
      return;
    }
    if (delta < 0) {
      Alert.alert(
        'La lectura es menor a la anterior',
        '¿El medidor se reinició o tecleaste mal? Revisa el número antes de guardar.',
        [
          { text: 'Corregir', style: 'cancel' },
          { text: 'Guardar de todos modos', onPress: () => save() },
        ]
      );
      return;
    }
    save();
  };

  const save = async () => {
    if (!meter) return;
    setSaving(true);
    try {
      await addReading(meter.id, {
        date,
        reading: parsedReading,
        deltaKwh: Math.max(0, delta),
      });
      setReadingValue('');
      Alert.alert('Guardado', `Consumo de la semana: ${Math.max(0, delta).toFixed(1)} kWh`);
    } catch (e) {
      Alert.alert('Error al guardar', String(e));
    } finally {
      setSaving(false);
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
          Capturar lectura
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

        <Card>
          <SectionTitle>⚡ {meter.name}</SectionTitle>
          <Muted>Última lectura registrada: {baseline.toFixed(1)} kWh</Muted>
          <View style={{ height: 10 }} />
          <Field label="Fecha (yyyy-mm-dd)" value={date} onChangeText={setDate} placeholder={todayIso()} />
          <Field
            label="Lectura acumulada del medidor hoy"
            value={readingValue}
            onChangeText={setReadingValue}
            keyboardType="decimal-pad"
            placeholder="45312"
          />

          {readingValue.trim() !== '' && !Number.isNaN(parsedReading) && (
            <View style={{ marginBottom: 14 }}>
              <Muted>Consumo de esta semana</Muted>
              <Text
                style={{
                  fontSize: 26,
                  fontWeight: '800',
                  color: delta < 0 ? colors.critical : colors.series1,
                }}
              >
                {Math.max(0, delta).toFixed(1)} kWh
              </Text>
            </View>
          )}

          <PrimaryButton title="Guardar lectura" onPress={handleSave} loading={saving} />
        </Card>
      </ScrollView>
    </ScreenContainer>
  );
}
