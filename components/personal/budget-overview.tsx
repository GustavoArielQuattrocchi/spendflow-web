import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { ProgressBar, Text, useTheme } from 'react-native-paper';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Shadow, Spacing } from '@/constants/theme';
import { formatCurrency } from '@/utils/format';

type Props = {
  budget: number;
  totalSpent: number;
  remaining: number;
  progress: number;
  isLowBudget: boolean;
  isOverBudget: boolean;
  onEdit: () => void;
};

export function BudgetOverview({
  budget,
  totalSpent,
  remaining,
  progress,
  isLowBudget,
  isOverBudget,
  onEdit,
}: Props) {
  const theme = useTheme();

  const status = isOverBudget
    ? { label: Copy.personal.progressOver, color: Palette.rose[500], icon: 'exclamation-triangle' as const }
    : isLowBudget
      ? { label: Copy.personal.progressLow, color: Palette.rose[500], icon: 'warning' as const }
      : { label: Copy.personal.progressOk, color: Palette.emerald[500], icon: 'check-circle' as const };

  const gradient: readonly [string, string] = isOverBudget || isLowBudget
    ? [Palette.rose[500], Palette.rose[700]]
    : [Palette.indigo[500], Palette.indigo[700]];

  const remainingDisplay = remaining < 0 ? 0 : remaining;
  const overBy = remaining < 0 ? Math.abs(remaining) : 0;

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroHeader}>
          <View style={styles.heroBadge}>
            <FontAwesome name="bullseye" size={14} color="#FFFFFF" />
            <Text variant="labelLarge" style={styles.heroBadgeText}>
              {Copy.personal.budgetLabel}
            </Text>
          </View>

          <FontAwesome.Button
            name="pencil"
            size={14}
            color="#FFFFFF"
            backgroundColor="rgba(255,255,255,0.18)"
            onPress={onEdit}
            iconStyle={styles.editIcon}
            style={styles.editBtn}
            underlayColor="rgba(255,255,255,0.3)"
          >
            <Text style={styles.editText}>Editar</Text>
          </FontAwesome.Button>
        </View>

        <Text variant="bodySmall" style={styles.heroLabel}>
          {Copy.personal.remainingLabel}
        </Text>
        <Text variant="displaySmall" style={styles.heroAmount}>
          {formatCurrency(remainingDisplay)}
        </Text>

        {overBy > 0 ? (
          <Text variant="bodySmall" style={styles.heroOver}>
            Te pasaste por {formatCurrency(overBy)}
          </Text>
        ) : (
          <Text variant="bodySmall" style={styles.heroSub}>
            de {formatCurrency(budget)} de meta
          </Text>
        )}

        <View style={styles.progressWrap}>
          <ProgressBar
            progress={progress}
            color="#FFFFFF"
            style={[styles.progress, { backgroundColor: 'rgba(255,255,255,0.25)' }]}
          />
          <View style={styles.progressFooter}>
            <Text variant="labelSmall" style={styles.heroSub}>
              {Math.round(progress * 100)}% usado
            </Text>
            <Text variant="labelSmall" style={styles.heroSub}>
              {formatCurrency(totalSpent)} gastado
            </Text>
          </View>
        </View>
      </LinearGradient>

      <View
        style={[
          styles.statusPill,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.outlineVariant,
          },
        ]}
      >
        <View style={[styles.statusDot, { backgroundColor: status.color }]}>
          <FontAwesome name={status.icon} size={12} color="#FFFFFF" />
        </View>
        <Text variant="labelLarge" style={{ color: theme.colors.onBackground, fontWeight: '700' }}>
          {status.label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.md,
  },
  hero: {
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    ...Shadow.card,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  editBtn: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  editIcon: {
    marginRight: 6,
  },
  editText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.85)',
  },
  heroAmount: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  heroOver: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginTop: 2,
  },
  progressWrap: {
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  progress: {
    height: 12,
    borderRadius: Radius.pill,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    borderWidth: 1,
    ...Shadow.soft,
  },
  statusDot: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
