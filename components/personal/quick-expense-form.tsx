import { FontAwesome } from '@expo/vector-icons';
import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import { Copy } from '@/constants/copy';
import { Radius, Shadow, Spacing } from '@/constants/theme';
import { parseAmount } from '@/utils/format';

type Props = {
  onAdd: (amount: number, reason: string) => void | Promise<void>;
};

export function QuickExpenseForm({ onAdd }: Props) {
  const theme = useTheme();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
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
      await onAdd(parsedAmount, reason);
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
        <View style={[styles.iconWrap, { backgroundColor: theme.colors.tertiaryContainer }]}>
          <FontAwesome name="minus-circle" size={20} color={theme.colors.tertiary} />
        </View>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onBackground }]}>
          {Copy.personal.addExpenseTitle}
        </Text>
      </View>

      <TextInput
        mode="outlined"
        label="Monto"
        placeholder={Copy.personal.amountPlaceholder}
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
        placeholder={Copy.personal.reasonPlaceholder}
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

      <Button
        mode="contained"
        onPress={handleSubmit}
        loading={submitting}
        disabled={submitting}
        icon="plus"
        contentStyle={styles.submitContent}
        style={styles.submit}
      >
        {Copy.personal.addCta}
      </Button>
    </View>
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
  submit: {
    marginTop: Spacing.sm,
    borderRadius: Radius.pill,
    alignSelf: 'flex-end',
  },
  submitContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
});
