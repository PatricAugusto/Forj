import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors } from '@/lib/theme';

export type IconName = keyof typeof Ionicons.glyphMap;

export function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.icon, pressed && styles.pressed]}>
      <Ionicons name={icon} size={19} color={colors.text} />
    </Pressable>
  );
}

export function Button({
  label,
  icon,
  onPress,
  variant = 'primary',
  disabled,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'plain';
  disabled?: boolean;
}) {
  const color = variant === 'primary' ? colors.onAccent : variant === 'soft' ? colors.accent : colors.muted;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[variant], pressed && styles.pressed]}>
      {icon && <Ionicons name={icon} size={17} color={color} />}
      <Text style={[styles.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function Header({ title }: { title: string }) {
  return (
    <View style={styles.header}>
      <IconButton icon="chevron-back" label="Voltar" onPress={() => router.back()} />
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        selectionColor={colors.accent}
        style={[styles.input, props.multiline && styles.multiline]}
      />
    </View>
  );
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.faint,
  },
  button: {
    minHeight: 48,
    borderRadius: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.accent },
  soft: { backgroundColor: colors.accentSoft },
  plain: { backgroundColor: colors.faint },
  buttonText: { fontSize: 15, fontWeight: '600' },
  pressed: { opacity: 0.7 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { color: colors.text, fontSize: 22, fontWeight: '600' },
  field: { gap: 8 },
  fieldLabel: { color: colors.muted, fontSize: 13 },
  input: {
    minHeight: 50,
    borderRadius: 16,
    paddingHorizontal: 16,
    color: colors.text,
    fontSize: 16,
    backgroundColor: colors.faint,
  },
  multiline: { minHeight: 110, paddingTop: 14, textAlignVertical: 'top' },
  stat: { flex: 1, borderRadius: 14, paddingVertical: 10, alignItems: 'center', backgroundColor: colors.faint },
  statValue: { color: colors.text, fontSize: 16, fontWeight: '600' },
  statLabel: { color: colors.muted, fontSize: 12 },
});
