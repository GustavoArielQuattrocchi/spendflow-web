import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { Radius, Shadow, Spacing } from '@/constants/theme';

type FontAwesomeName = React.ComponentProps<typeof FontAwesome>['name'];

export type MainMenuCardProps = {
  title: string;
  subtitle: string;
  cta: string;
  icon: FontAwesomeName;
  gradient: readonly [string, string, ...string[]];
  onPress: () => void;
  testID?: string;
};

function MainMenuCardBase({ title, subtitle, cta, icon, gradient, onPress, testID }: MainMenuCardProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.18)', borderless: false }}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.iconWrap}>
          <FontAwesome name={icon} size={36} color="#FFFFFF" />
        </View>

        <View style={styles.body}>
          <Text variant="titleLarge" style={styles.title}>
            {title}
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            {subtitle}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text variant="labelLarge" style={styles.cta}>
            {cta}
          </Text>
          <View style={styles.arrow}>
            <FontAwesome name="arrow-right" size={14} color="#FFFFFF" />
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

export const MainMenuCard = memo(MainMenuCardBase);

const styles = StyleSheet.create({
  pressable: {
    borderRadius: Radius.xl,
    ...Shadow.card,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95,
  },
  card: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    minHeight: 180,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    marginTop: Spacing.lg,
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.92)',
    marginTop: 4,
  },
  footer: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cta: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  arrow: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
