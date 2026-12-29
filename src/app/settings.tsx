import { router } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard } from '@/components/GlassCard';
import { Screen } from '@/components/Screen';
import { Button, Field, Header } from '@/components/ui';
import { useData } from '@/data/DataProvider';
import { DEFAULT_PROFILE } from '@/data/db';
import { pickPhoto, removePhoto } from '@/data/photos';
import { colors } from '@/lib/theme';

/** Fora de uma faixa plausível, mantém o padrão. */
const within = (text: string, min: number, max: number, fallback: number) => {
  const value = Number(text);
  return value >= min && value <= max ? Math.round(value) : fallback;
};

export default function Settings() {
  const { profile, saveProfile } = useData();
  const [name, setName] = useState(profile.name);
  const [height, setHeight] = useState(String(profile.heightCm));
  const [weight, setWeight] = useState(String(profile.weightKg));

  const changeAvatar = async () => {
    const avatar = await pickPhoto().catch(() => null);
    if (!avatar) return;
    removePhoto(profile.avatar);
    await saveProfile({ ...profile, avatar });
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Header title="Ajustes" />
        <GlassCard style={styles.card}>
          {profile.avatar ? <Image source={{ uri: profile.avatar }} style={styles.avatar} /> : null}
          <Button variant="soft" icon="camera-outline" label="Escolher foto de perfil" onPress={changeAvatar} />
          <Field label="Nome" value={name} onChangeText={setName} maxLength={30} />
          <View style={styles.row}>
            <View style={styles.flex}>
              <Field label="Altura (cm)" value={height} onChangeText={setHeight} keyboardType="number-pad" maxLength={3} />
            </View>
            <View style={styles.flex}>
              <Field label="Peso (kg)" value={weight} onChangeText={setWeight} keyboardType="number-pad" maxLength={3} />
            </View>
          </View>
          <Button
            label="Salvar"
            onPress={async () => {
              await saveProfile({
                ...profile,
                name: name.trim(),
                heightCm: within(height, 100, 250, DEFAULT_PROFILE.heightCm),
                weightKg: within(weight, 25, 300, DEFAULT_PROFILE.weightKg),
              });
              router.back();
            }}
          />
        </GlassCard>
        <Text style={styles.muted}>
          Altura e peso melhoram a estimativa de distância e calorias. Seus dados ficam apenas neste aparelho.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  card: { padding: 18, gap: 14 },
  avatar: { width: 96, height: 96, borderRadius: 48, alignSelf: 'center' },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  muted: { color: colors.muted, fontSize: 13, textAlign: 'center' },
});
