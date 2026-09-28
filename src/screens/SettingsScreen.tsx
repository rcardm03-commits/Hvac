import React, { useState } from 'react';
import { Alert, ScrollView, Share, Text, View } from 'react-native';
import { Card, Field, Muted, PrimaryButton, ScreenContainer, SectionTitle } from '@/components/ui';
import MeterForm from '@/components/MeterForm';
import { useAppData } from '@/context/AppDataContext';
import { daysBetween, todayIso } from '@/lib/dates';
import { computeCost, projectCycleKwh } from '@/lib/tariff';
import { Meter } from '@/types';
import { useThemeColors } from '@/theme/colors';

function TariffEditor({ meter, onDone }: { meter: Meter; onDone: () => void }) {
  const { updateMeter } = useAppData();
  const colors = useThemeColors();
  const [basicLimit, setBasicLimit] = useState(String(meter.tariff.brackets[0]?.limitKwh ?? 150));
  const [basicPrice, setBasicPrice] = useState(String(meter.tariff.brackets[0]?.pricePerKwh ?? 0));
  const [interLimit, setInterLimit] = useState(String(meter.tariff.brackets[1]?.limitKwh ?? 280));
  const [interPrice, setInterPrice] = useState(String(meter.tariff.brackets[1]?.pricePerKwh ?? 0));
  const [excessPrice, setExcessPrice] = useState(String(meter.tariff.excessPricePerKwh));
  const [ivaPercent, setIvaPercent] = useState(String(meter.tariff.ivaPercent));
  const [fixedCharge, setFixedCharge] = useState(String(meter.tariff.fixedChargeMxn));
  const [saving, setSaving] = useState(false);

  const num = (s: string) => Number(s.replace(',', '.')) || 0;

  const save = async () => {
    setSaving(true);
    try {
      await updateMeter(meter.id, {
        tariff: {
          ...meter.tariff,
          brackets: [
            { limitKwh: num(basicLimit), pricePerKwh: num(basicPrice) },
            { limitKwh: num(interLimit), pricePerKwh: num(interPrice) },
          ],
          excessPricePerKwh: num(excessPrice),
          ivaPercent: num(ivaPercent),
          fixedChargeMxn: num(fixedCharge),
        },
      });
      onDone();
    } catch (e) {
      Alert.alert('Error', String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View>
      <Muted>Copia estos valores exactos de tu recibo más reciente para que la simulación sea precisa.</Muted>
      <View style={{ height: 8 }} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label="Límite básico (kWh)" value={basicLimit} onChangeText={setBasicLimit} keyboardType="decimal-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Precio básico ($/kWh)" value={basicPrice} onChangeText={setBasicPrice} keyboardType="decimal-pad" />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label="Límite intermedio (kWh)" value={interLimit} onChangeText={setInterLimit} keyboardType="decimal-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Precio intermedio ($/kWh)" value={interPrice} onChangeText={setInterPrice} keyboardType="decimal-pad" />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Field label="Precio excedente ($/kWh)" value={excessPrice} onChangeText={setExcessPrice} keyboardType="decimal-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="IVA (%)" value={ivaPercent} onChangeText={setIvaPercent} keyboardType="decimal-pad" />
        </View>
      </View>
      <Field label="Cargo fijo adicional (MXN)" value={fixedCharge} onChangeText={setFixedCharge} keyboardType="decimal-pad" />
      <PrimaryButton title="Guardar tarifa" onPress={save} loading={saving} />
    </View>
  );
}

function ClosePeriodEditor({ meter, onDone }: { meter: Meter; onDone: () => void }) {
  const { readingsByMeter, addClosedPeriod, updateMeter } = useAppData();
  const [newCutDate, setNewCutDate] = useState(todayIso());
  const [finalReading, setFinalReading] = useState('');
  const [realKwh, setRealKwh] = useState('');
  const [realCost, setRealCost] = useState('');
  const [saving, setSaving] = useState(false);

  const num = (s: string) => Number(s.replace(',', '.')) || 0;

  const save = async () => {
    if (!finalReading.trim() || !realKwh.trim() || !realCost.trim()) {
      Alert.alert('Faltan datos', 'Captura la lectura final, los kWh y el costo real de tu recibo nuevo.');
      return;
    }
    setSaving(true);
    try {
      const sorted = [...(readingsByMeter[meter.id] ?? [])].sort((a, b) => (a.date < b.date ? -1 : 1));
      const lastReading = sorted[sorted.length - 1];
      const kwhSoFar = Math.max(0, (lastReading?.reading ?? meter.cycleStartReading) - meter.cycleStartReading);
      const daysElapsed = Math.min(Math.max(daysBetween(meter.cycleStart, todayIso()), 0), meter.cycleLengthDays);
      const projectedKwh = daysElapsed > 0 ? projectCycleKwh(kwhSoFar, daysElapsed, meter.cycleLengthDays) : kwhSoFar;
      const estimatedCost = computeCost(projectedKwh, meter.tariff);

      await addClosedPeriod(meter.id, {
        periodStart: meter.cycleStart,
        periodEnd: newCutDate,
        realKwh: num(realKwh),
        realCostMxn: num(realCost),
        estimatedKwh: projectedKwh,
        estimatedCostMxn: estimatedCost.totalMxn,
      });

      await updateMeter(meter.id, {
        cycleStart: newCutDate,
        cycleStartReading: num(finalReading),
      });

      onDone();
    } catch (e) {
      Alert.alert('Error', String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View>
      <Muted>
        Cuando te llegue el recibo nuevo de CFE, captura aquí sus datos: se guarda la comparación
        estimado-vs-real y se abre tu siguiente ciclo automáticamente.
      </Muted>
      <View style={{ height: 8 }} />
      <Field label="Fecha del nuevo corte (yyyy-mm-dd)" value={newCutDate} onChangeText={setNewCutDate} />
      <Field
        label="Lectura acumulada del medidor en el nuevo corte"
        value={finalReading}
        onChangeText={setFinalReading}
        keyboardType="decimal-pad"
      />
      <Field label="kWh reales facturados en el periodo" value={realKwh} onChangeText={setRealKwh} keyboardType="decimal-pad" />
      <Field label="Total real pagado (MXN)" value={realCost} onChangeText={setRealCost} keyboardType="decimal-pad" />
      <PrimaryButton title="Cerrar periodo y empezar el siguiente" onPress={save} loading={saving} />
    </View>
  );
}

function MeterSettingsCard({ meter }: { meter: Meter }) {
  const { deleteMeter } = useAppData();
  const colors = useThemeColors();
  const [mode, setMode] = useState<'idle' | 'tariff' | 'close'>('idle');

  const confirmDelete = () => {
    Alert.alert('Eliminar medidor', `Se borrará "${meter.name}" y todo su historial. ¿Continuar?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteMeter(meter.id) },
    ]);
  };

  return (
    <Card>
      <SectionTitle>⚡ {meter.name}</SectionTitle>
      <Muted>
        Tarifa actual: básico ${meter.tariff.brackets[0]?.pricePerKwh}/kWh hasta {meter.tariff.brackets[0]?.limitKwh}{' '}
        kWh · intermedio ${meter.tariff.brackets[1]?.pricePerKwh}/kWh hasta {meter.tariff.brackets[1]?.limitKwh} kWh ·
        excedente ${meter.tariff.excessPricePerKwh}/kWh · IVA {meter.tariff.ivaPercent}%
      </Muted>
      <View style={{ height: 10 }} />

      {mode === 'idle' && (
        <View style={{ gap: 8 }}>
          <PrimaryButton title="Editar tarifa" variant="secondary" onPress={() => setMode('tariff')} />
          <PrimaryButton title="Cerrar periodo (llegó mi recibo nuevo)" onPress={() => setMode('close')} />
          <PrimaryButton title="Eliminar medidor" variant="danger" onPress={confirmDelete} />
        </View>
      )}
      {mode === 'tariff' && <TariffEditor meter={meter} onDone={() => setMode('idle')} />}
      {mode === 'close' && <ClosePeriodEditor meter={meter} onDone={() => setMode('idle')} />}
      {mode !== 'idle' && (
        <>
          <View style={{ height: 8 }} />
          <PrimaryButton title="Cancelar" variant="secondary" onPress={() => setMode('idle')} />
        </>
      )}
    </Card>
  );
}

export default function SettingsScreen() {
  const { meters, householdId, leaveHousehold } = useAppData();
  const colors = useThemeColors();
  const [addingMeter, setAddingMeter] = useState(false);

  const confirmLeave = () => {
    Alert.alert(
      'Salir de este hogar',
      'Dejarás de ver estos medidores en este celular (los datos siguen en la nube). ¿Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Salir', style: 'destructive', onPress: () => leaveHousehold() },
      ]
    );
  };

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 60 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 16 }}>
          Ajustes
        </Text>

        <Card>
          <SectionTitle>Código de hogar</SectionTitle>
          <Text selectable style={{ color: colors.textPrimary, fontFamily: 'monospace', marginBottom: 10 }}>
            {householdId}
          </Text>
          <View style={{ gap: 8 }}>
            <PrimaryButton
              title="Compartir código"
              variant="secondary"
              onPress={() => Share.share({ message: householdId ?? '' })}
            />
            <PrimaryButton title="Salir de este hogar" variant="danger" onPress={confirmLeave} />
          </View>
        </Card>

        {meters.map((m) => (
          <MeterSettingsCard key={m.id} meter={m} />
        ))}

        {addingMeter ? (
          <Card>
            <MeterForm onDone={() => setAddingMeter(false)} />
          </Card>
        ) : (
          <PrimaryButton title="Agregar otro medidor" variant="secondary" onPress={() => setAddingMeter(true)} />
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
