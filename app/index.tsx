import { FontAwesome } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MainMenuCard } from '@/components/main-menu-card';
import { Copy, getGreeting } from '@/constants/copy';
import { Palette, Radius, Shadow, Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const theme = useTheme();
  const greeting = getGreeting();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={[styles.brandDot, { backgroundColor: theme.colors.primary }]}>
              <FontAwesome name="bolt" size={18} color="#FFFFFF" />
            </View>
            <Text variant="titleMedium" style={[styles.brand, { color: theme.colors.onBackground }]}>
              {Copy.app.name}
            </Text>
          </View>

          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {greeting}
          </Text>

          <Text
            variant="headlineLarge"
            style={[styles.heroTitle, { color: theme.colors.onBackground }]}
          >
            {Copy.home.pickMode}
          </Text>

          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {Copy.app.tagline}
          </Text>
        </View>

        {/* Cards principales */}
        <View style={styles.cards}>
          <MainMenuCard
            testID="card-personal"
            title={Copy.cards.personal.title}
            subtitle={Copy.cards.personal.subtitle}
            cta={Copy.cards.personal.cta}
            icon="trophy"
            gradient={[Palette.indigo[500], Palette.indigo[700]]}
            onPress={() => router.push('/personal')}
          />

          <MainMenuCard
            testID="card-shared"
            title={Copy.cards.shared.title}
            subtitle={Copy.cards.shared.subtitle}
            cta={Copy.cards.shared.cta}
            icon="users"
            gradient={[Palette.emerald[500], Palette.emerald[700]]}
            onPress={() => router.push('/shared')}
          />
        </View>

        {/* Tip footer */}
        <View
          style={[
            styles.tip,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
        >
          <View style={[styles.tipIcon, { backgroundColor: Palette.amber[400] }]}>
            <FontAwesome name="lightbulb-o" size={16} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="labelLarge" style={{ color: theme.colors.onBackground, fontWeight: '700' }}>
              Tip del día
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Anotá los gastos apenas suceden — la memoria es traicionera 🧠
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  header: {
    paddingTop: Spacing.lg,
    gap: Spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  brandDot: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  heroTitle: {
    fontWeight: '800',
    lineHeight: 38,
    marginTop: Spacing.xs,
  },
  cards: {
    gap: Spacing.lg,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    ...Shadow.soft,
  },
  tipIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
