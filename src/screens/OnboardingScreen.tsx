import React, { useState } from 'react';
import { Alert, ScrollView, Share, Text, View } from 'react-native';
import { Card, Field, Muted, PrimaryButton, ScreenContainer, SectionTitle } from '@/components/ui';
import MeterForm from '@/components/MeterForm';
import { useAppData } from '@/context/AppDataContext';
import { generateHouseholdCode } from '@/lib/householdCode';
import { useThemeColors } from '@/theme/colors';

function HouseholdSetup() {
  const { joinHousehold } = useAppData();
  const colors = useThemeColors();
  const [mode, setMode] = useState<'choose' | 'join'>('choose');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const createNew = async () => {
    setBusy(true);
    try {
      const newCode = generateHouseholdCode();
      await joinHousehold(newCode);
      Alert.alert(
        'Tu código de hogar',
        `${newCode}\n\nGuárdalo: lo necesitas para ver estos mismos datos en otro celular. Puedes copiarlo también desde Ajustes.`
      );
    } catch (e) {
      Alert.alert('No se pudo crear', String(e));
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    if (!code.trim()) return;
    setBusy(true);
    try {
      await joinHousehold(code.trim());
    } catch (e) {
      Alert.alert('No se pudo unir', String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <SectionTitle>Antes de empezar</SectionTitle>
      <Muted>
        Tus lecturas se guardan en la nube (Firestore) bajo un "código de hogar". Créalo aquí, o si ya
        tienes uno de otro celular, únete con él para ver los mismos medidores.
      </Muted>
      <View style={{ height: 12 }} />
      {mode === 'choose' ? (
        <>
          <PrimaryButton title="Crear mi hogar (primera vez)" onPress={createNew} loading={busy} />
          <View style={{ height: 8 }} />
          <PrimaryButton title="Ya tengo un código" variant="secondary" onPress={() => setMode('join')} />
        </>
      ) : (
        <>
          <Field
            label="Pega tu código de hogar"
            value={code}
            onChangeText={setCode}
            placeholder="hogar-xxxxxxxxxxxxxxxxxxxxxxxx"
            autoCapitalize="none"
          />
          <PrimaryButton title="Unirme" onPress={join} loading={busy} disabled={!code.trim()} />
        </>
      )}
    </Card>
  );
}

function MetersSetup() {
  const { meters, householdId } = useAppData();
  const colors = useThemeColors();
  const [adding, setAdding] = useState(meters.length === 0);

  return (
    <View>
      <Card>
        <SectionTitle>Código de tu hogar</SectionTitle>
        <Text selectable style={{ color: colors.textPrimary, fontFamily: 'monospace', marginBottom: 8 }}>
          {householdId}
        </Text>
        <PrimaryButton
          title="Compartir código"
          variant="secondary"
          onPress={() => Share.share({ message: householdId ?? '' })}
        />
      </Card>

      {meters.length > 0 && (
        <Card>
          <SectionTitle>Medidores agregados</SectionTitle>
          {meters.map((m) => (
            <Text key={m.id} style={{ color: colors.textPrimary, marginBottom: 4 }}>
              ⚡ {m.name}
            </Text>
          ))}
        </Card>
      )}

      {adding ? (
        <Card>
          <MeterForm onDone={() => setAdding(false)} />
        </Card>
      ) : (
        <PrimaryButton title="Agregar otro medidor" variant="secondary" onPress={() => setAdding(true)} />
      )}

      {meters.length > 0 && !adding && (
        <>
          <View style={{ height: 10 }} />
          <Muted>Puedes seguir agregando medidores luego desde Ajustes. Ya puedes entrar a la app.</Muted>
        </>
      )}
    </View>
  );
}

export default function OnboardingScreen() {
  const { householdId } = useAppData();
  const colors = useThemeColors();

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 60 }}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 }}>
          CFE Consumo
        </Text>
        <Text style={{ color: colors.textSecondary, marginBottom: 20 }}>
          Control y simulación de costo para tus medidores
        </Text>

        {!householdId ? <HouseholdSetup /> : <MetersSetup />}
      </ScrollView>
    </ScreenContainer>
  );
}
