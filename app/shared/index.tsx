import { Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { ActivityIndicator, IconButton, Snackbar, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SettlementCard } from '@/components/shared/settlement-card';
import { SharedExpenseForm } from '@/components/shared/shared-expense-form';
import { SharedExpenseList } from '@/components/shared/shared-expense-list';
import { UsersSetup } from '@/components/shared/users-setup';
import { Copy } from '@/constants/copy';
import { Spacing } from '@/constants/theme';
import { useShared } from '@/context/shared-context';

export default function SharedScreen() {
  const theme = useTheme();
  const shared = useShared();
  const [editing, setEditing] = useState(false);
  const [snackbar, setSnackbar] = useState<{ visible: boolean; message: string }>({
    visible: false,
    message: '',
  });

  const showSnackbar = (message: string) => setSnackbar({ visible: true, message });
  const hideSnackbar = () => setSnackbar((s) => ({ ...s, visible: false }));

  const handleSetUsers = async (userA: string, userB: string) => {
    await shared.setUsers(userA, userB);
    setEditing(false);
    showSnackbar(shared.isConfigured ? '¡Nombres actualizados! ✅' : '¡Listo! Empecemos a dividir 🤝');
  };

  const handleAddExpense: React.ComponentProps<typeof SharedExpenseForm>['onAdd'] = async (
    input,
  ) => {
    await shared.addExpense(input);
    showSnackbar(Copy.success.saved);
  };

  const handleRemoveExpense = async (id: string) => {
    await shared.removeExpense(id);
    showSnackbar(Copy.personal.expenseDeleted);
  };

  const confirmReset = () => {
    Alert.alert(Copy.shared.confirmReset, Copy.shared.confirmResetBody, [
      { text: Copy.personal.cancel, style: 'cancel' },
      {
        text: Copy.personal.reset,
        style: 'destructive',
        onPress: async () => {
          await shared.resetAll();
          setEditing(false);
          showSnackbar('Borramos todo. Empezamos limpio ✨');
        },
      },
    ]);
  };

  if (!shared.hydrated) {
    return (
      <SafeAreaView
        style={[styles.safe, styles.center, { backgroundColor: theme.colors.background }]}
        edges={['bottom']}
      >
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  const showSetup = !shared.isConfigured || editing;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
      edges={['bottom']}
    >
      <Stack.Screen
        options={{
          headerRight: () =>
            shared.isConfigured ? (
              <IconButton
                icon="restart"
                size={22}
                onPress={confirmReset}
                accessibilityLabel="Borrar todo el historial"
              />
            ) : null,
        }}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {showSetup ? (
            <UsersSetup
              initialUserA={shared.userA}
              initialUserB={shared.userB}
              variant={shared.isConfigured ? 'edit' : 'onboarding'}
              onSubmit={handleSetUsers}
              onCancel={editing ? () => setEditing(false) : undefined}
            />
          ) : (
            <>
              <SettlementCard
                settlement={shared.settlement}
                userA={shared.userA!}
                userB={shared.userB!}
              />

              <SharedExpenseForm
                userA={shared.userA!}
                userB={shared.userB!}
                onAdd={handleAddExpense}
              />

              <SharedExpenseList
                expenses={shared.expenses}
                userA={shared.userA!}
                userB={shared.userB!}
                onRemove={handleRemoveExpense}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Snackbar
        visible={snackbar.visible}
        onDismiss={hideSnackbar}
        duration={2200}
        action={{ label: 'OK', onPress: hideSnackbar }}
      >
        {snackbar.message}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.xl,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
});
