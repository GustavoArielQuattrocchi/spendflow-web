import {
  DarkTheme as NavigationDarkTheme,
  DefaultTheme as NavigationDefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider, adaptNavigationTheme } from 'react-native-paper';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { SpendFlowDarkTheme, SpendFlowLightTheme } from '@/constants/theme';
import { PersonalProvider } from '@/context/personal-context';
import { SharedProvider } from '@/context/shared-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { LightTheme: NavLight, DarkTheme: NavDark } = adaptNavigationTheme({
  reactNavigationLight: NavigationDefaultTheme,
  reactNavigationDark: NavigationDarkTheme,
  materialLight: SpendFlowLightTheme,
  materialDark: SpendFlowDarkTheme,
});

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const paperTheme = isDark ? SpendFlowDarkTheme : SpendFlowLightTheme;
  const navTheme = isDark ? NavDark : NavLight;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider theme={paperTheme}>
          <ThemeProvider value={navTheme}>
            <PersonalProvider>
              <SharedProvider>
                <Stack
                  screenOptions={{
                    headerStyle: { backgroundColor: paperTheme.colors.background },
                    headerTitleStyle: { fontWeight: '800' },
                    headerTintColor: paperTheme.colors.onBackground,
                    contentStyle: { backgroundColor: paperTheme.colors.background },
                    headerShadowVisible: false,
                  }}
                >
                  <Stack.Screen name="index" options={{ headerShown: false }} />
                  <Stack.Screen
                    name="personal"
                    options={{ title: 'Mi Reto Personal', headerShown: false }}
                  />
                  <Stack.Screen
                    name="shared"
                    options={{ title: 'Gastos Compartidos', headerShown: false }}
                  />
                </Stack>
                <StatusBar style={isDark ? 'light' : 'dark'} />
              </SharedProvider>
            </PersonalProvider>
          </ThemeProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
