import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/lib/theme';

export function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 28, paddingVertical: 16, alignItems: 'center', backgroundColor: colors.accentStart },
  text: { color: colors.background, fontSize: 16, fontWeight: '600' },
  pressed: { opacity: 0.7 },
});
