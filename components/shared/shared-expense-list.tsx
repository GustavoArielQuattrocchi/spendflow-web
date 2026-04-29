import { FontAwesome } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { IconButton, Text, useTheme } from 'react-native-paper';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Shadow, Spacing } from '@/constants/theme';
import type { SharedExpense } from '@/context/shared-context';
import { formatCurrency, formatRelativeTime } from '@/utils/format';

type Props = {
  expenses: SharedExpense[];
  userA: string;
  userB: string;
  onRemove: (id: string) => void;
};

export function SharedExpenseList({ expenses, userA, userB, onRemove }: Props) {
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
          {Copy.shared.historyTitle}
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
            {Copy.shared.emptyHistory}
          </Text>
        </View>
      ) : (
        <View>
          {expenses.map((expense, index) => (
            <Row
              key={expense.id}
              expense={expense}
              userA={userA}
              userB={userB}
              onRemove={onRemove}
              isLast={index === expenses.length - 1}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function Row({
  expense,
  userA,
  userB,
  onRemove,
  isLast,
}: {
  expense: SharedExpense;
  userA: string;
  userB: string;
  onRemove: (id: string) => void;
  isLast: boolean;
}) {
  const theme = useTheme();
  const payerName = expense.payer === 'a' ? userA : userB;
  const payerColor = expense.payer === 'a' ? Palette.indigo[500] : Palette.emerald[500];

  return (
    <Pressable
      android_ripple={{ color: theme.colors.surfaceVariant }}
      style={({ pressed }) => [
        styles.row,
        !isLast && { borderBottomWidth: 1, borderBottomColor: theme.colors.outlineVariant },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: payerColor }]}>
        <Text style={styles.avatarText}>{payerName.charAt(0).toUpperCase()}</Text>
      </View>

      <View style={styles.body}>
        <Text
          variant="bodyMedium"
          style={{ color: theme.colors.onBackground, fontWeight: '600' }}
          numberOfLines={1}
        >
          {expense.reason}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          Pagó {payerName} · {formatRelativeTime(expense.createdAt)}
        </Text>
      </View>

      <Text variant="titleMedium" style={[styles.amount, { color: payerColor }]}>
        {formatCurrency(expense.amount)}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
  body: {
    flex: 1,
  },
  amount: {
    fontWeight: '800',
  },
  deleteBtn: {
    margin: 0,
  },
});
