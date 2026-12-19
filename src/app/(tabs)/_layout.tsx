import { Tabs } from "expo-router";

import { colors } from "../../components/ui";
import { useSession } from "../../lib/session";

export default function TabsLayout() {
  const { me } = useSession();
  const canCapture = me?.role === "academy" || me?.role === "supplier";
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.pitchDeep },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "800" },
        tabBarActiveTintColor: colors.pitch,
        tabBarIconStyle: { display: "none" },
        tabBarLabelStyle: { fontSize: 14, fontWeight: "700" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Funds", headerTitle: "BallersVault" }} />
      <Tabs.Screen name="players" options={{ title: "Players" }} />
      <Tabs.Screen name="passport" options={{ title: "Passport" }} />
      <Tabs.Screen name="capture" options={{ title: "Upload", href: canCapture ? "/capture" : null }} />
      <Tabs.Screen name="account" options={{ title: "Account" }} />
    </Tabs>
  );
}
