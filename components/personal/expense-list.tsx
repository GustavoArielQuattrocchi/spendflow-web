import { FontAwesome } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

import { Copy } from '@/constants/copy';
import { Radius, Shadow, Spacing } from '@/constants/theme';
import type { Expense } from '@/context/personal-context';
import { formatCurrency, formatRelativeTime } from '@/utils/format';

type Props = {
  expenses: Expense[];
  onRemove: (id: string) => void;
};

export function ExpenseList({ expenses, onRemove }: Props) {
  const theme = useTheme();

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
        <View style={[styles.iconWrap, { backgroundColor: theme.colors.secondaryContainer }]}>
          <FontAwesome name="list-ul" size={16} color={theme.colors.secondary} />
        </View>
        <Text variant="titleMedium" style={[styles.title, { color: theme.colors.onBackground }]}>
          {Copy.personal.historyTitle}
        </Text>
        {expenses.length > 0 ? (
          <View style={[styles.countBadge, { backgroundColor: theme.colors.surfaceVariant }]}>
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, fontWeight: '700' }}>
              {expenses.length}
            </Text>
          </View>
        ) : null}
      </View>

      {expenses.length === 0 ? (
        <View style={styles.empty}>
          <FontAwesome name="inbox" size={28} color={theme.colors.outline} />
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
            {Copy.personal.emptyHistory}
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {expenses.map((expense, index) => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              onRemove={onRemove}
              isLast={index === expenses.length - 1}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function ExpenseRow({
  expense,
  onRemove,
  isLast,
}: {
  expense: Expense;
  onRemove: (id: string) => void;
  isLast: boolean;
}) {
  const theme = useTheme();

  return (
    <Pressable
      android_ripple={{ color: theme.colors.surfaceVariant }}
      style={({ pressed }) => [
        styles.row,
        !isLast && { borderBottomWidth: 1, borderBottomColor: theme.colors.outlineVariant },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: theme.colors.tertiaryContainer }]}>
        <FontAwesome name="shopping-bag" size={16} color={theme.colors.tertiary} />
      </View>

      <View style={styles.rowBody}>
        <Text
          variant="bodyMedium"
          style={{ color: theme.colors.onBackground, fontWeight: '600' }}
          numberOfLines={1}
        >
          {expense.reason}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {formatRelativeTime(expense.createdAt)}
        </Text>
      </View>

      <Text variant="titleMedium" style={[styles.rowAmount, { color: theme.colors.tertiary }]}>
        −{formatCurrency(expense.amount)}
      </Text>

      <IconButton
        icon="close"
        size={18}
        onPress={() => onRemove(expense.id)}
        accessibilityLabel={`Borrar gasto ${expense.reason}`}
        style={styles.deleteBtn}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    borderWidth: 1,
    ...Shadow.soft,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: '800',
    flex: 1,
  },
  countBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    minWidth: 24,
    alignItems: 'center',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  list: {},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
  },
  rowAmount: {
    fontWeight: '800',
  },
  deleteBtn: {
    margin: 0,
  },
});
