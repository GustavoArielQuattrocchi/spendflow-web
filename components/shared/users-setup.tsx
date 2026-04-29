import { FontAwesome } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, HelperText, Text, TextInput, useTheme } from 'react-native-paper';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Shadow, Spacing } from '@/constants/theme';

type Props = {
  initialUserA?: string | null;
  initialUserB?: string | null;
  onSubmit: (userA: string, userB: string) => void | Promise<void>;
  onCancel?: () => void;
  variant?: 'onboarding' | 'edit';
};

export function UsersSetup({
  initialUserA,
  initialUserB,
  onSubmit,
  onCancel,
  variant = 'onboarding',
}: Props) {
  const theme = useTheme();
  const [userA, setUserA] = useState(initialUserA ?? '');
  const [userB, setUserB] = useState(initialUserB ?? '');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const aValid = userA.trim().length > 0;
  const bValid = userB.trim().length > 0;
  const showError = touched && (!aValid || !bValid);

  const handleSubmit = async () => {
    setTouched(true);
    if (!aValid || !bValid) return;
    setSubmitting(true);
    try {
      await onSubmit(userA, userB);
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
        <View style={[styles.iconWrap, { backgroundColor: theme.colors.secondaryContainer }]}>
          <FontAwesome name="handshake-o" size={28} color={theme.colors.secondary} />
        </View>
      ) : null}

      <Text variant="titleLarge" style={[styles.title, { color: theme.colors.onBackground }]}>
        {isOnboarding ? Copy.shared.setupTitle : 'Editar nombres'}
      </Text>
      <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
        {Copy.shared.setupSubtitle}
      </Text>

      <View style={styles.inputRow}>
        <View style={[styles.avatar, { backgroundColor: Palette.indigo[500] }]}>
          <Text style={styles.avatarText}>A</Text>
        </View>
        <TextInput
          mode="outlined"
          label="Persona A"
          placeholder={Copy.shared.userAPlaceholder}
          value={userA}
          onChangeText={setUserA}
          autoCapitalize="words"
          maxLength={20}
          outlineStyle={{ borderRadius: Radius.lg }}
          style={styles.input}
          error={touched && !aValid}
        />
      </View>

      <View style={styles.inputRow}>
        <View style={[styles.avatar, { backgroundColor: Palette.emerald[500] }]}>
          <Text style={styles.avatarText}>B</Text>
        </View>
        <TextInput
          mode="outlined"
          label="Persona B"
          placeholder={Copy.shared.userBPlaceholder}
          value={userB}
          onChangeText={setUserB}
          autoCapitalize="words"
          maxLength={20}
          outlineStyle={{ borderRadius: Radius.lg }}
          style={styles.input}
          error={touched && !bValid}
        />
      </View>

      <HelperText type="error" visible={showError}>
        {Copy.shared.invalidNames}
      </HelperText>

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
          icon={isOnboarding ? 'handshake' : 'check'}
          contentStyle={styles.submitContent}
          style={styles.submitBtn}
        >
          {isOnboarding ? Copy.shared.setupCta : 'Guardar'}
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
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
  input: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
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
