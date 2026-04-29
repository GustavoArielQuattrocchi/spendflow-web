import { Stack } from 'expo-router';

export default function PersonalLayout() {
  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '800' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Mi Reto Personal' }} />
    </Stack>
  );
}
