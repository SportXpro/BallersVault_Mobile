import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";

export const colors = {
  pitch: "#0B5D3B",
  pitchDeep: "#073D27",
  pitchSoft: "#E6F2EC",
  gold: "#E8A900",
  goldSoft: "#FFF5D6",
  ink: "#0F1A14",
  ink3: "#66756D",
  line: "#DBE3DE",
  paper: "#F7F9F8",
  danger: "#B42318",
  dangerSoft: "#FDECEA",
};

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Muted({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function Badge({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "gold" | "danger" }) {
  const bg = tone === "gold" ? colors.goldSoft : tone === "danger" ? colors.dangerSoft : colors.pitchSoft;
  const fg = tone === "gold" ? "#7A5900" : tone === "danger" ? colors.danger : colors.pitch;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{children}</Text>
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "gold" | "ghost";
  disabled?: boolean;
}) {
  const bg = variant === "gold" ? colors.gold : variant === "ghost" ? "transparent" : colors.pitch;
  const fg = variant === "primary" ? "#fff" : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === "ghost" && { borderWidth: 1, borderColor: colors.line },
      ]}
    >
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Progress({ value }: { value: number }) {
  return (
    <View style={styles.progress} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: value }}>
      <View style={[styles.progressFill, { width: `${value}%` }]} />
    </View>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "danger" | "success" }) {
  const bg = tone === "danger" ? colors.dangerSoft : tone === "success" ? colors.pitchSoft : colors.goldSoft;
  const fg = tone === "danger" ? colors.danger : tone === "success" ? colors.pitch : "#6B4E00";
  return (
    <View style={[styles.notice, { backgroundColor: bg }]}>
      <Text style={{ color: fg }}>{children}</Text>
    </View>
  );
}

export function Loading() {
  return <ActivityIndicator color={colors.pitch} style={{ margin: 24 }} />;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, gap: 12 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 8,
  },
  title: { fontSize: 20, fontWeight: "800", color: colors.ink },
  h3: { fontSize: 16, fontWeight: "700", color: colors.ink },
  muted: { color: colors.ink3, fontSize: 14 },
  mono: { fontFamily: "monospace", fontVariant: ["tabular-nums"] },
  row: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  badge: { alignSelf: "flex-start", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 12, fontWeight: "700" },
  button: { minHeight: 44, borderRadius: 10, paddingHorizontal: 16, justifyContent: "center", alignItems: "center" },
  buttonText: { fontWeight: "700", fontSize: 15 },
  progress: { height: 10, backgroundColor: "#E8EDE9", borderRadius: 999, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: colors.pitch },
  notice: { borderRadius: 10, padding: 12 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
    color: colors.ink,
  },
  hero: { backgroundColor: colors.pitchDeep, borderRadius: 18, padding: 20, gap: 6 },
});
