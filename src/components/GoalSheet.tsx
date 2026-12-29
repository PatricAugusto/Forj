import { useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/lib/theme';

import { GlassCard } from './GlassCard';
import { PrimaryButton } from './PrimaryButton';

type Props = { goal: number; onChange: (delta: number) => void; onClose: () => void };

/** Painel inferior para ajustar a meta. Não usa Modal porque o blur não atravessa outra janela. */
export function GoalSheet({ goal, onChange, onClose }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fechar" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <GlassCard style={styles.content}>
          <Text style={styles.title}>Meta diária</Text>
          <View style={styles.row}>
            <RoundButton label="−" hint="Diminuir meta" onPress={() => onChange(-500)} />
            <Text style={styles.value}>{goal.toLocaleString('pt-BR')}</Text>
            <RoundButton label="+" hint="Aumentar meta" onPress={() => onChange(500)} />
          </View>
          <PrimaryButton label="Pronto" onPress={onClose} />
        </GlassCard>
      </View>
    </View>
  );
}

function RoundButton({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
      <Text style={styles.sign}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(3, 4, 10, 0.82)' },
  sheet: { paddingHorizontal: 16 },
  content: { padding: 24, gap: 24 },
  title: { color: colors.muted, fontSize: 14, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  value: { color: colors.text, fontSize: 44, fontWeight: '200', fontVariant: ['tabular-nums'] },
  round: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.faint,
  },
  sign: { color: colors.text, fontSize: 26, fontWeight: '300' },
  pressed: { opacity: 0.7 },
});
