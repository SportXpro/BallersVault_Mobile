import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { colors } from "../components/ui";
import { SessionProvider } from "../lib/session";

export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.pitchDeep },
          headerTintColor: "#fff",
          headerTitleStyle: { fontWeight: "800" },
          contentStyle: { backgroundColor: colors.paper },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="pair" options={{ title: "Pair with web", presentation: "modal" }} />
        <Stack.Screen name="funds/[id]" options={{ title: "Fund" }} />
        <Stack.Screen name="players/[id]" options={{ title: "Player" }} />
      </Stack>
    </SessionProvider>
  );
}
