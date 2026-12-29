import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { HabitCard } from '@/components/HabitCard';
import { Logo } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { Button, IconButton } from '@/components/ui';
import { useData } from '@/data/DataProvider';
import { dayKey } from '@/lib/dates';
import { number } from '@/lib/format';
import { isDone, streak } from '@/lib/habits';
import { colors } from '@/lib/theme';

const PREVIEW = 3;

/** Ignora acentos e maiúsculas na busca. */
const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export default function Home() {
  const { status, error, onboarded, habits, profile, valuesOf, connect } = useData();
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  // Espera saber se é o primeiro acesso, para a tela não piscar antes das boas-vindas.
  if (!error && (onboarded === null || (!onboarded && status === 'loading'))) return <Screen>{null}</Screen>;
  if (onboarded === false && status !== 'ready' && status !== 'loading') return <Redirect href="/welcome" />;

  const found = habits.filter((h) => normalize(h.name).includes(normalize(query.trim())));
  const visible = showAll || query ? found : found.slice(0, PREVIEW);
  const date = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');

  const share = () => {
    const today = dayKey(new Date());
    const lines = habits.map((habit) => {
      const values = valuesOf(habit);
      const value = values[today] ?? 0;
      const mark = isDone(habit, value) ? '✅' : '⬜';
      return `${mark} ${habit.name}: ${number(value)}/${number(habit.target)} ${habit.unit} · sequência ${streak(habit, values)}`;
    });
    Share.share({ message: `Meu dia no Forj (${date})\n${lines.join('\n')}` }).catch(console.warn);
  };

  return (
    <Screen edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Abrir ajustes" onPress={() => router.push('/settings')}>
            {profile.avatar ? (
              <Image source={{ uri: profile.avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.initial]}>
                {profile.name.trim() ? (
                  <Text style={styles.initialText}>{profile.name.trim()[0].toUpperCase()}</Text>
                ) : (
                  <Logo size={30} />
                )}
              </View>
            )}
          </Pressable>
          <Text style={styles.title} numberOfLines={1}>
            Hoje, <Text style={styles.titleDate}>{date}</Text>
          </Text>
          <IconButton icon="calendar-outline" label="Calendário" onPress={() => router.push('/calendar')} />
          <IconButton icon="settings-outline" label="Ajustes" onPress={() => router.push('/settings')} />
          <IconButton icon="share-social-outline" label="Compartilhar o dia" onPress={share} />
        </View>

        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar hábito"
            accessibilityLabel="Buscar hábito"
            placeholderTextColor={colors.muted}
            selectionColor={colors.accent}
            style={styles.input}
          />
        </View>

        {error && <Text style={styles.muted}>{error}</Text>}
        {status === 'unavailable' && <Text style={styles.muted}>Health Connect indisponível neste aparelho.</Text>}
        {(status === 'needs-permission' || status === 'needs-update') && (
          <Button
            variant="soft"
            icon="footsteps"
            label={status === 'needs-update' ? 'Atualizar o Health Connect' : 'Conectar passos'}
            onPress={connect}
          />
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seus hábitos ({habits.length})</Text>
          {!query && habits.length > PREVIEW && (
            <Pressable accessibilityRole="button" onPress={() => setShowAll(!showAll)} style={styles.viewAll}>
              <Text style={styles.viewAllText}>{showAll ? 'Ver menos' : 'Ver todos'}</Text>
              <Ionicons name={showAll ? 'chevron-up' : 'chevron-down'} size={14} color={colors.onAccent} />
            </Pressable>
          )}
        </View>

        {visible.map((habit) => (
          <HabitCard key={habit.id} habit={habit} />
        ))}
        {query !== '' && found.length === 0 && <Text style={styles.muted}>Nenhum hábito com esse nome.</Text>}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: colors.accent },
  initial: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft },
  initialText: { color: colors.accent, fontSize: 17, fontWeight: '700' },
  title: { flex: 1, color: colors.text, fontSize: 18, fontWeight: '700' },
  titleDate: { color: colors.muted },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: colors.faint,
  },
  input: { flex: 1, minHeight: 48, color: colors.text, fontSize: 15 },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: '600' },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: colors.accent,
  },
  viewAllText: { color: colors.onAccent, fontSize: 13, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 14, textAlign: 'center' },
});
