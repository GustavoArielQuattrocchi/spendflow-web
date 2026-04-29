import { FontAwesome } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import { Copy } from '@/constants/copy';
import { Radius, Shadow, Spacing } from '@/constants/theme';
import { parseAmount } from '@/utils/format';

type Props = {
  initialBudget?: number | null;
  onSubmit: (amount: number) => void | Promise<void>;
  onCancel?: () => void;
  variant?: 'onboarding' | 'edit';
};

const QUICK_AMOUNTS = [50_000, 100_000, 200_000, 500_000];

export function BudgetSetup({ initialBudget, onSubmit, onCancel, variant = 'onboarding' }: Props) {
  const theme = useTheme();
  const [value, setValue] = useState<string>(initialBudget ? String(initialBudget) : '');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const parsed = parseAmount(value);
  const showError = touched && parsed === null;

  const handleSubmit = async () => {
    setTouched(true);
    if (parsed === null) return;
    setSubmitting(true);
    try {
      await onSubmit(parsed);
    } finally {
      setSubmitting(false);
    }
  };

  const isOnboarding = variant === 'onboarding';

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
      {isOnboarding ? (
        <View style={[styles.iconWrap, { backgroundColor: theme.colors.primaryContainer }]}>
          <FontAwesome name="bullseye" size={28} color={theme.colors.primary} />
        </View>
      ) : null}

      <Text variant="titleLarge" style={[styles.title, { color: theme.colors.onBackground }]}>
        {isOnboarding ? Copy.personal.setupTitle : 'Editar mi meta'}
      </Text>
      <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
        {Copy.personal.setupSubtitle}
      </Text>

      <TextInput
        mode="outlined"
        label="Monto objetivo"
        placeholder="0"
        value={value}
        onChangeText={(t) => {
          setValue(t);
          if (!touched) setTouched(false);
        }}
        onBlur={() => setTouched(true)}
        keyboardType="numeric"
        inputMode="numeric"
        left={<TextInput.Affix text="$" />}
        outlineStyle={{ borderRadius: Radius.lg }}
        style={styles.input}
        error={showError}
      />
      <HelperText type="error" visible={showError}>
        {Copy.errors.invalidAmount}
      </HelperText>

      <View style={styles.chipsRow}>
        {QUICK_AMOUNTS.map((amount) => (
          <Button
            key={amount}
            mode="outlined"
            compact
            onPress={() => {
              setValue(String(amount));
              setTouched(false);
            }}
            style={styles.chip}
            labelStyle={styles.chipLabel}
          >
            {`$${amount.toLocaleString('es-AR')}`}
          </Button>
        ))}
      </View>

      <View style={styles.actions}>
        {onCancel ? (
          <Button mode="text" onPress={onCancel} style={styles.cancelBtn}>
            Cancelar
          </Button>
        ) : null}
        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={submitting}
          disabled={submitting}
          contentStyle={styles.submitContent}
          style={styles.submitBtn}
          icon={isOnboarding ? 'rocket-launch' : 'check'}
        >
          {isOnboarding ? Copy.personal.setupCta : 'Guardar meta'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    borderWidth: 1,
    gap: Spacing.sm,
    ...Shadow.soft,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    fontWeight: '800',
  },
  input: {
    marginTop: Spacing.md,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  chip: {
    borderRadius: Radius.pill,
  },
  chipLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  cancelBtn: {
    borderRadius: Radius.pill,
  },
  submitBtn: {
    borderRadius: Radius.pill,
  },
  submitContent: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
});
