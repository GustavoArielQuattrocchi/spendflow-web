import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Copy } from '@/constants/copy';
import { Palette, Radius, Shadow, Spacing } from '@/constants/theme';
import type { Settlement } from '@/context/shared-context';
import { formatCurrency } from '@/utils/format';

type Props = {
  settlement: Settlement;
  userA: string;
  userB: string;
};

export function SettlementCard({ settlement, userA, userB }: Props) {
  const { isSettled, debtor, creditor, amount, total, fairShare, totalA, totalB } = settlement;

  const debtorName = debtor === 'a' ? userA : userB;
  const creditorName = creditor === 'a' ? userA : userB;
  const debtorColor = debtor === 'a' ? Palette.indigo[500] : Palette.emerald[500];
  const creditorColor = creditor === 'a' ? Palette.indigo[500] : Palette.emerald[500];

  const gradient: readonly [string, string] = isSettled
    ? [Palette.emerald[500], Palette.emerald[700]]
    : [Palette.rose[500], Palette.rose[700]];

  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.headerRow}>
        <View style={styles.badge}>
          <FontAwesome
            name={isSettled ? 'check-circle' : 'exchange'}
            size={14}
            color="#FFFFFF"
          />
          <Text variant="labelLarge" style={styles.badgeText}>
            {Copy.shared.settlementTitle}
          </Text>
        </View>
      </View>

      {isSettled ? (
        <View style={styles.body}>
          <Text variant="headlineMedium" style={styles.heroText}>
            {Copy.shared.settled}
          </Text>
          <Text variant="bodyMedium" style={styles.subText}>
            {Copy.shared.settledSub}
          </Text>
        </View>
      ) : (
        <View style={styles.body}>
          <View style={styles.debtRow}>
            <View style={[styles.avatar, { backgroundColor: debtorColor }]}>
              <Text style={styles.avatarText}>
                {debtorName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <FontAwesome name="long-arrow-right" size={20} color="rgba(255,255,255,0.85)" />
            <View style={[styles.avatar, { backgroundColor: creditorColor }]}>
              <Text style={styles.avatarText}>
                {creditorName.charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          <Text variant="headlineSmall" style={styles.heroText}>
            <Text style={styles.bold}>{debtorName}</Text> le debe{' '}
            <Text style={styles.bold}>{formatCurrency(amount)}</Text> a{' '}
            <Text style={styles.bold}>{creditorName}</Text>
          </Text>
          <Text variant="bodySmall" style={styles.subText}>
            {Copy.shared.debtSub}
          </Text>
        </View>
      )}

      <View style={styles.statsRow}>
        <Stat label={Copy.shared.totalSpent} value={formatCurrency(total)} />
        <View style={styles.divider} />
        <Stat label={Copy.shared.fairShare} value={formatCurrency(fairShare)} />
      </View>

      <View style={styles.contributionsRow}>
        <Contribution name={userA} amount={totalA} color={Palette.indigo[200]} />
        <Contribution name={userB} amount={totalB} color={Palette.emerald[100]} />
      </View>
    </LinearGradient>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text variant="labelSmall" style={styles.statLabel}>
        {label}
      </Text>
      <Text variant="titleMedium" style={styles.statValue}>
        {value}
      </Text>
    </View>
  );
}

function Contribution({
  name,
  amount,
  color,
}: {
  name: string;
  amount: number;
  color: string;
}) {
  return (
    <View style={styles.contribution}>
      <View style={[styles.contributionDot, { backgroundColor: color }]} />
      <View style={{ flex: 1 }}>
        <Text variant="labelSmall" style={styles.statLabel} numberOfLines={1}>
          Pagó {name}
        </Text>
        <Text variant="bodyMedium" style={styles.contributionAmount}>
          {formatCurrency(amount)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.xl,
    borderRadius: Radius.xl,
    gap: Spacing.lg,
    ...Shadow.card,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  body: {
    gap: Spacing.sm,
  },
  debtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xs,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
  heroText: {
    color: '#FFFFFF',
    fontWeight: '600',
    lineHeight: 32,
  },
  bold: {
    fontWeight: '900',
  },
  subText: {
    color: 'rgba(255,255,255,0.85)',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  stat: {
    flex: 1,
  },
  statLabel: {
    color: 'rgba(255,255,255,0.85)',
  },
  statValue: {
    color: '#FFFFFF',
    fontWeight: '800',
    marginTop: 2,
  },
  divider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  contributionsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  contribution: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  contributionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  contributionAmount: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
