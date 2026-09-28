import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Field, PrimaryButton, SectionTitle } from '@/components/ui';
import { useAppData } from '@/context/AppDataContext';
import { todayIso } from '@/lib/dates';
import { EXAMPLE_TARIFF_1 } from '@/lib/tariff';
import { useThemeColors } from '@/theme/colors';

/** Formulario para dar de alta un medidor nuevo con los datos de su último recibo. */
export default function MeterForm({ onDone }: { onDone?: () => void }) {
  const { addMeter, addClosedPeriod } = useAppData();
  const colors = useThemeColors();

  const [name, setName] = useState('');
  const [numeroServicio, setNumeroServicio] = useState('');
  const [cycleStart, setCycleStart] = useState(todayIso());
  const [cycleLengthDays, setCycleLengthDays] = useState('60');
  const [cycleStartReading, setCycleStartReading] = useState('');
  const [previousPeriodStart, setPreviousPeriodStart] = useState('');
  const [lastRealKwh, setLastRealKwh] = useState('');
  const [lastRealCost, setLastRealCost] = useState('');

  const [basicLimit, setBasicLimit] = useState(String(EXAMPLE_TARIFF_1.brackets[0].limitKwh));
  const [basicPrice, setBasicPrice] = useState(String(EXAMPLE_TARIFF_1.brackets[0].pricePerKwh));
  const [interLimit, setInterLimit] = useState(String(EXAMPLE_TARIFF_1.brackets[1].limitKwh));
  const [interPrice, setInterPrice] = useState(String(EXAMPLE_TARIFF_1.brackets[1].pricePerKwh));
  const [excessPrice, setExcessPrice] = useState(String(EXAMPLE_TARIFF_1.excessPricePerKwh));
  const [ivaPercent, setIvaPercent] = useState(String(EXAMPLE_TARIFF_1.ivaPercent));
  const [fixedCharge, setFixedCharge] = useState(String(EXAMPLE_TARIFF_1.fixedChargeMxn));
  const [saving, setSaving] = useState(false);

  const num = (s: string) => Number(s.replace(',', '.')) || 0;

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Falta el nombre', 'Ponle un nombre al medidor, ej. "Casa" o "Local".');
      return;
    }
    if (!cycleStartReading.trim()) {
      Alert.alert('Falta la lectura', 'Captura la lectura acumulada del medidor en tu último corte.');
      return;
    }
    setSaving(true);
    try {
      const meterId = await addMeter({
        name: name.trim(),
        // Firestore rechaza campos con valor `undefined`: solo se incluye si hay dato.
        ...(numeroServicio.trim() ? { numeroServicio: numeroServicio.trim() } : {}),
        cycleStart,
        cycleLengthDays: num(cycleLengthDays) || 60,
        cycleStartReading: num(cycleStartReading),
        tariff: {
          name: 'Mi tarifa (editable en Ajustes)',
          brackets: [
            { limitKwh: num(basicLimit), pricePerKwh: num(basicPrice) },
            { limitKwh: num(interLimit), pricePerKwh: num(interPrice) },
          ],
          excessPricePerKwh: num(excessPrice),
          ivaPercent: num(ivaPercent),
          fixedChargeMxn: num(fixedCharge),
        },
      });

      if (lastRealKwh.trim() && lastRealCost.trim()) {
        await addClosedPeriod(meterId, {
          periodStart: previousPeriodStart || cycleStart,
          periodEnd: cycleStart,
          realKwh: num(lastRealKwh),
          realCostMxn: num(lastRealCost),
          estimatedKwh: num(lastRealKwh),
          estimatedCostMxn: num(lastRealCost),
        });
      }

      onDone?.();
    } catch (e) {
      Alert.alert('Error al guardar', String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View>
      <SectionTitle>Datos del medidor</SectionTitle>
      <Field label="Nombre (ej. Casa, Local, Bodega)" value={name} onChangeText={setName} placeholder="Casa" />
      <Field
        label="Número de servicio (opcional)"
        value={numeroServicio}
        onChangeText={setNumeroServicio}
        placeholder="123456789012"
        keyboardType="number-pad"
      />

      <SectionTitle>Tu último recibo</SectionTitle>
      <Field
        label="Fecha del último corte (yyyy-mm-dd)"
        value={cycleStart}
        onChangeText={setCycleStart}
        placeholder="2026-09-15"
      />
      <Field
        label="Lectura acumulada del medidor en ese corte (kWh)"
        value={cycleStartReading}
        onChangeText={setCycleStartReading}
        keyboardType="decimal-pad"
        placeholder="45230"
      />
      <Field
        label="Duración típica del ciclo (días, normalmente 60)"
        value={cycleLengthDays}
        onChangeText={setCycleLengthDays}
        keyboardType="number-pad"
      />

      <Text style={{ color: colors.textMuted, fontSize: 13, marginBottom: 8 }}>
        Opcional: si quieres arrancar tu historial con el periodo que ya facturó CFE, captura estos dos
        datos del mismo recibo. Quedará como tu primer registro en la gráfica de costos.
      </Text>
      <Field
        label="Fecha de inicio de ese periodo facturado (opcional)"
        value={previousPeriodStart}
        onChangeText={setPreviousPeriodStart}
        placeholder="2026-07-15"
      />
      <Field
        label="kWh facturados en ese periodo (opcional)"
        value={lastRealKwh}
        onChangeText={setLastRealKwh}
        keyboardType="decimal-pad"
        placeholder="410"
      />
      <Field
        label="Total pagado en ese recibo, MXN (opcional)"
        value={lastRealCost}
        onChangeText={setLastRealCost}
        keyboardType="decimal-pad"
        placeholder="890.50"
      />

      <SectionTitle>Tarifa (edita con los precios de tu recibo)</SectionTitle>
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
      <Field
        label="Cargo fijo adicional por periodo, MXN (0 si no aplica)"
        value={fixedCharge}
        onChangeText={setFixedCharge}
        keyboardType="decimal-pad"
      />

      <PrimaryButton title="Guardar medidor" onPress={handleSave} loading={saving} />
    </View>
  );
}
