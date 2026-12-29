import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { requestReminderPermission } from '@/data/reminders';
import type { Habit } from '@/lib/habits';
import { colors } from '@/lib/theme';
import { formatTime, parseTime } from '@/lib/time';

import { Button, Field, type IconName } from './ui';

const ICONS: IconName[] = [
  'barbell', 'bicycle', 'water', 'book', 'bed', 'leaf', 'nutrition', 'heart', 'laptop-outline', 'moon', 'fitness', 'walk',
];

export function HabitForm({ habit, onSave }: { habit?: Habit; onSave: (habit: Habit) => void }) {
  const [name, setName] = useState(habit?.name ?? '');
  const [icon, setIcon] = useState(habit?.icon ?? 'barbell');
  const [unit, setUnit] = useState(habit?.unit ?? 'vez');
  const [target, setTarget] = useState(String(habit?.target ?? 1));
  const [days, setDays] = useState(habit?.daysPerWeek ?? 5);
  const [reminder, setReminder] = useState(habit?.reminder ?? '');
  const time = parseTime(reminder);
  // A caminhada vem do sensor: só a meta e a frequência mudam.
  const fromSensor = habit?.kind === 'steps';
  const parsed = Number(target);
  const valid = name.trim() !== '' && unit.trim() !== '' && Number.isInteger(parsed) && parsed > 0 && (reminder.trim() === '' || time !== null);

  const submit = async () => {
    if (time && !(await requestReminderPermission().catch(() => false))) {
      Alert.alert('Notificações desativadas', 'O hábito será salvo, mas o lembrete só chega com as notificações liberadas.');
    }
    onSave({
      id: habit?.id ?? `h${Date.now()}`,
      kind: habit?.kind ?? 'manual',
      name: name.trim(),
      icon,
      unit: unit.trim(),
      target: parsed,
      daysPerWeek: days,
      reminder: time ? formatTime(time) : '',
    });
  };

  return (
    <View style={styles.form}>
      {!fromSensor && (
        <>
          <Field label="Nome" value={name} onChangeText={setName} placeholder="Ex.: Beber água" maxLength={40} />
          <View style={styles.wrap}>
            {ICONS.map((option) => (
              <Pressable
                key={option}
                accessibilityRole="button"
                accessibilityLabel={`Ícone ${option}`}
                accessibilityState={{ selected: option === icon }}
                onPress={() => setIcon(option)}
                style={[styles.choice, option === icon && styles.selected]}>
                <Ionicons name={option} size={20} color={option === icon ? colors.onAccent : colors.text} />
              </Pressable>
            ))}
          </View>
        </>
      )}

      <View style={styles.row}>
        <View style={styles.flex}>
          <Field label="Meta por dia" value={target} onChangeText={setTarget} keyboardType="number-pad" maxLength={6} />
        </View>
        {!fromSensor && (
          <View style={styles.flex}>
            <Field label="Unidade" value={unit} onChangeText={setUnit} placeholder="vez, min, copos" maxLength={12} />
          </View>
        )}
      </View>

      <Text style={styles.label}>Dias por semana</Text>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5, 6, 7].map((option) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: option === days }}
            onPress={() => setDays(option)}
            style={[styles.day, option === days && styles.selected]}>
            <Text style={[styles.dayText, option === days && styles.selectedText]}>{option}</Text>
          </Pressable>
        ))}
      </View>

      <Field
        label="Lembrete diário (opcional)"
        value={reminder}
        onChangeText={setReminder}
        placeholder="Ex.: 08:30"
        keyboardType="numbers-and-punctuation"
        maxLength={5}
      />

      <Button
        label={habit ? 'Salvar' : 'Criar hábito'}
        disabled={!valid}
        variant={valid ? 'primary' : 'plain'}
        onPress={submit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  choice: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.faint,
  },
  selected: { backgroundColor: colors.accent },
  row: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  label: { color: colors.muted, fontSize: 13 },
  day: { flex: 1, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.faint },
  dayText: { color: colors.text, fontSize: 15 },
  selectedText: { color: colors.onAccent, fontWeight: '700' },
});
