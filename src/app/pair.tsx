import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, TextInput } from "react-native";

import { Button, Card, Muted, Notice, styles } from "../components/ui";
import { useSession } from "../lib/session";

export default function PairScreen() {
  const { pair } = useSession();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Muted>Enter the 8-character code shown on the web dashboard. It works once and expires in 5 minutes.</Muted>
        <TextInput
          style={[styles.input, styles.mono, { fontSize: 24, letterSpacing: 6, textAlign: "center" }]}
          value={code}
          onChangeText={(t) => {
            setCode(t.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8));
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="ABCD2345"
          accessibilityLabel="Pairing code"
        />
        <Button
          label={busy ? "Pairing…" : "Pair device"}
          disabled={busy || code.length !== 8}
          onPress={() => {
            setBusy(true);
            setError(null);
            pair(code)
              .then(() => {
                router.back();
              })
              .catch((e: unknown) => {
                setError(e instanceof Error ? e.message : "Pairing failed.");
              })
              .finally(() => {
                setBusy(false);
              });
          }}
        />
        {error !== null && <Notice tone="danger">{error}</Notice>}
      </Card>
    </ScrollView>
  );
}
