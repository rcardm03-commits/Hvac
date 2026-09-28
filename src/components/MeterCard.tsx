import React from 'react';
import { Text, View } from 'react-native';
import { Card, Muted } from '@/components/ui';
import { daysBetween, formatDisplay, todayIso } from '@/lib/dates';
import { computeCost, projectCycleKwh } from '@/lib/tariff';
import { Meter, Reading } from '@/types';
import { useThemeColors } from '@/theme/colors';

function statusForProjection(projectedKwh: number, meter: Meter) {
  const lastBracketLimit = meter.tariff.brackets[meter.tariff.brackets.length - 1]?.limitKwh ?? Infinity;
  const firstBracketLimit = meter.tariff.brackets[0]?.limitKwh ?? Infinity;
  if (projectedKwh > lastBracketLimit) return { label: 'Excedente', tone: 'critical' as const };
  if (projectedKwh > firstBracketLimit) return { label: 'Intermedio', tone: 'warning' as const };
  return { label: 'Básico', tone: 'good' as const };
}

export default function MeterCard({ meter, readings }: { meter: Meter; readings: Reading[] }) {
  const colors = useThemeColors();
  const today = todayIso();

  const sorted = [...readings].sort((a, b) => (a.date < b.date ? -1 : 1));
  const lastReading = sorted[sorted.length - 1];
  const kwhSoFar = Math.max(0, (lastReading?.reading ?? meter.cycleStartReading) - meter.cycleStartReading);

  const daysElapsedRaw = daysBetween(meter.cycleStart, today);
  const daysElapsed = Math.min(Math.max(daysElapsedRaw, 0), meter.cycleLengthDays);
  const daysRemaining = Math.max(0, meter.cycleLengthDays - daysElapsed);

  const projectedKwh = daysElapsed > 0 ? projectCycleKwh(kwhSoFar, daysElapsed, meter.cycleLengthDays) : kwhSoFar;

  const costSoFar = computeCost(kwhSoFar, meter.tariff);
  const costProjected = computeCost(projectedKwh, meter.tariff);
  const status = statusForProjection(projectedKwh, meter);
  const statusColor = colors[status.tone];

  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: colors.textPrimary }}>⚡ {meter.name}</Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            backgroundColor: statusColor + '22',
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 999,
          }}
        >
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: statusColor }} />
          <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary }}>{status.label}</Text>
        </View>
      </View>

      <Muted>Desde el corte del {formatDisplay(meter.cycleStart)} · día {daysElapsed} de {meter.cycleLengthDays}</Muted>

      <View style={{ flexDirection: 'row', marginTop: 14, gap: 16 }}>
        <View style={{ flex: 1 }}>
          <Muted>Consumo a la fecha</Muted>
          <Text style={{ fontSize: 22, fontWeight: '800', color: colors.textPrimary }}>
            {kwhSoFar.toFixed(1)} kWh
          </Text>
          <Text style={{ color: colors.textSecondary }}>≈ ${costSoFar.totalMxn.toFixed(2)} MXN</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Muted>Proyección al corte</Muted>
          <Text style={{ fontSize: 22, fontWeight: '800', color: colors.series1 }}>
            {projectedKwh.toFixed(1)} kWh
          </Text>
          <Text style={{ color: colors.textSecondary }}>≈ ${costProjected.totalMxn.toFixed(2)} MXN</Text>
        </View>
      </View>

      <Muted>
        {daysRemaining > 0
          ? `Faltan ${daysRemaining} días para el próximo corte estimado.`
          : 'Este ciclo ya debería estar por cerrarse: registra tu recibo nuevo en Ajustes.'}
      </Muted>
    </Card>
  );
}
