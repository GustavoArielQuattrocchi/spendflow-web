import { FontAwesome } from '@expo/vector-icons';
import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Shadow, Spacing } from '@/constants/theme';
import type { Payer } from '@/context/shared-context';
import { parseAmount } from '@/utils/format';

type Props = {
  userA: string;
  userB: string;
  onAdd: (input: { amount: number; reason: string; payer: Payer }) => void | Promise<void>;
};

export function SharedExpenseForm({ userA, userB, onAdd }: Props) {
  const theme = useTheme();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [payer, setPayer] = useState<Payer>('a');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const parsedAmount = parseAmount(amount);
  const reasonValid = reason.trim().length > 0;
  const amountError = touched && parsedAmount === null;
  const reasonError = touched && !reasonValid;

  const handleSubmit = async () => {
    setTouched(true);
    if (parsedAmount === null || !reasonValid) return;
    setSubmitting(true);
    try {
      await onAdd({ amount: parsedAmount, reason, payer });
      setAmount('');
      setReason('');
      setTouched(false);
      Keyboard.dismiss();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: theme.colors.primaryContainer }]}>
          <FontAwesome name="plus-circle" size={20} color={theme.colors.primary} />
        </View>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onBackground }]}>
          {Copy.shared.addExpenseTitle}
        </Text>
      </View>

      <TextInput
        mode="outlined"
        label="Monto"
        placeholder="0"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        inputMode="numeric"
        left={<TextInput.Affix text="$" />}
        outlineStyle={{ borderRadius: Radius.lg }}
        style={styles.input}
        error={amountError}
      />
      <HelperText type="error" visible={amountError}>
        {Copy.errors.invalidAmount}
      </HelperText>

      <TextInput
        mode="outlined"
        label="Motivo"
        placeholder="ej: cena, super, nafta"
        value={reason}
        onChangeText={setReason}
        autoCapitalize="sentences"
        outlineStyle={{ borderRadius: Radius.lg }}
        style={styles.input}
        error={reasonError}
        maxLength={50}
      />
      <HelperText type="error" visible={reasonError}>
        {Copy.errors.emptyReason}
      </HelperText>

      <Text variant="labelLarge" style={[styles.payerLabel, { color: theme.colors.onSurfaceVariant }]}>
        {Copy.shared.payerLabel}
      </Text>

      <View style={styles.payerRow}>
        <PayerOption
          name={userA}
          letter="A"
          color={Palette.indigo[500]}
          selected={payer === 'a'}
          onPress={() => setPayer('a')}
        />
        <PayerOption
          name={userB}
          letter="B"
          color={Palette.emerald[500]}
          selected={payer === 'b'}
          onPress={() => setPayer('b')}
        />
      </View>

      <Button
        mode="contained"
        onPress={handleSubmit}
        loading={submitting}
        disabled={submitting}
        icon="plus"
        contentStyle={styles.submitContent}
        style={styles.submit}
      >
        Cargar gasto
      </Button>
    </View>
  );
}

function PayerOption({
  name,
  letter,
  color,
  selected,
  onPress,
}: {
  name: string;
  letter: string;
  color: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: theme.colors.surfaceVariant, borderless: false }}
      style={({ pressed }) => [
        styles.payerOption,
        {
          backgroundColor: selected ? color : theme.colors.surface,
          borderColor: selected ? color : theme.colors.outlineVariant,
        },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View
        style={[
          styles.payerAvatar,
          {
            backgroundColor: selected ? 'rgba(255,255,255,0.25)' : color,
          },
        ]}
      >
        <Text style={styles.payerAvatarText}>{letter}</Text>
      </View>
      <Text
        variant="labelLarge"
        style={[
          styles.payerName,
          { color: selected ? '#FFFFFF' : theme.colors.onBackground },
        ]}
        numberOfLines={1}
      >
        {name}
      </Text>
      {selected ? (
        <FontAwesome name="check-circle" size={18} color="#FFFFFF" />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    borderWidth: 1,
    gap: 2,
    ...Shadow.soft,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: '800',
  },
  input: {
    marginTop: Spacing.xs,
  },
  payerLabel: {
    marginTop: Spacing.sm,
    fontWeight: '700',
  },
  payerRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  payerOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 2,
  },
  payerAvatar: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payerAvatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  payerName: {
    fontWeight: '700',
    flex: 1,
  },
  submit: {
    marginTop: Spacing.lg,
    borderRadius: Radius.pill,
    alignSelf: 'stretch',
  },
  submitContent: {
    paddingVertical: 6,
  },
});
