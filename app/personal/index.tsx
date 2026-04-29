import { Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, IconButton, Snackbar, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BudgetOverview } from '@/components/personal/budget-overview';
import { BudgetSetup } from '@/components/personal/budget-setup';
import { ExpenseList } from '@/components/personal/expense-list';
import { QuickExpenseForm } from '@/components/personal/quick-expense-form';
import { Copy } from '@/constants/copy';
import { Spacing } from '@/constants/theme';
import { usePersonal } from '@/context/personal-context';

export default function PersonalScreen() {
  const theme = useTheme();
  const personal = usePersonal();
  const [editing, setEditing] = useState(false);
  const [snackbar, setSnackbar] = useState<{ visible: boolean; message: string }>({
    visible: false,
    message: '',
  });

  const showSnackbar = (message: string) => setSnackbar({ visible: true, message });
  const hideSnackbar = () => setSnackbar((s) => ({ ...s, visible: false }));

  const handleSetBudget = async (amount: number) => {
    await personal.setBudget(amount);
    setEditing(false);
    showSnackbar(personal.budget ? '¡Meta actualizada! 🎯' : '¡Reto activado! Vamos con todo 💪');
  };

  const handleAddExpense = async (amount: number, reason: string) => {
    await personal.addExpense(amount, reason);
    showSnackbar(Copy.success.saved);
  };

  const handleRemoveExpense = async (id: string) => {
    await personal.removeExpense(id);
    showSnackbar(Copy.personal.expenseDeleted);
  };

  const confirmReset = () => {
    Alert.alert(Copy.personal.confirmReset, Copy.personal.confirmResetBody, [
      { text: Copy.personal.cancel, style: 'cancel' },
      {
        text: Copy.personal.reset,
        style: 'destructive',
        onPress: async () => {
          await personal.resetAll();
          setEditing(false);
          showSnackbar('Listo, empezamos de cero 🌱');
        },
      },
    ]);
  };

  if (!personal.hydrated) {
    return (
      <SafeAreaView
        style={[styles.safe, styles.center, { backgroundColor: theme.colors.background }]}
        edges={['bottom']}
      >
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  const showSetup = personal.budget == null || editing;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
      edges={['bottom']}
    >
      <Stack.Screen
        options={{
          headerRight: () =>
            personal.budget != null ? (
              <IconButton
                icon="restart"
                size={22}
                onPress={confirmReset}
                accessibilityLabel="Empezar reto nuevo"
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
            <BudgetSetup
              initialBudget={personal.budget}
              variant={personal.budget == null ? 'onboarding' : 'edit'}
              onSubmit={handleSetBudget}
              onCancel={editing ? () => setEditing(false) : undefined}
            />
          ) : (
            <>
              <BudgetOverview
                budget={personal.budget!}
                totalSpent={personal.totalSpent}
                remaining={personal.remaining}
                progress={personal.progress}
                isLowBudget={personal.isLowBudget}
                isOverBudget={personal.isOverBudget}
                onEdit={() => setEditing(true)}
              />

              <QuickExpenseForm onAdd={handleAddExpense} />

              <ExpenseList expenses={personal.expenses} onRemove={handleRemoveExpense} />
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
