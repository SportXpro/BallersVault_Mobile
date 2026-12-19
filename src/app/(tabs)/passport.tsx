import { useState } from "react";
import { RefreshControl, ScrollView, Text, TextInput, View } from "react-native";

import { Button, Card, colors, Loading, Muted, Notice, styles } from "../../components/ui";
import { CATEGORY_LABELS, formatUsdc, shortAddress } from "../../lib/format";
import { useResource, useSession } from "../../lib/session";
import type { Passport } from "../../lib/types";

function Figure({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={{ width: "47%", gap: 2 }}>
      <Text style={[styles.mono, { color: colors.gold, fontSize: 26, fontWeight: "600" }]}>{value}</Text>
      <Text style={{ color: "#B9D3C4", fontSize: 13 }}>{label}</Text>
    </View>
  );
}

export default function PassportScreen() {
  const { me } = useSession();
  const [typed, setTyped] = useState("");
  const [address, setAddress] = useState<string | null>(null);
  const shown = address ?? me?.address ?? null;
  const passport = useResource<Passport>(shown === null ? null : `/passports/${shown}`);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={passport.loading} onRefresh={passport.refresh} />}
    >
      {shown === null && (
        <Card>
          <Muted>Pair this device in Account to see your passport, or look up any sponsor:</Muted>
          <TextInput
            style={styles.input}
            placeholder="Stellar address (G...)"
            autoCapitalize="characters"
            value={typed}
            onChangeText={setTyped}
          />
          <Button
            label="Show passport"
            onPress={() => {
              setAddress(typed.trim());
            }}
          />
        </Card>
      )}
      {passport.error !== null && <Notice tone="danger">{passport.error}</Notice>}
      {shown !== null && passport.data === null && passport.error === null && <Loading />}
      {passport.data !== null && (
        <>
          <View style={[styles.hero, { borderWidth: 2, borderColor: colors.gold }]}>
            <Text style={{ color: colors.gold, fontWeight: "700" }}>Sponsor Impact Passport</Text>
            <Text style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}>
              {passport.data.displayName ?? shortAddress(passport.data.sponsor)}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 8 }}>
              <Figure value={passport.data.playersSupported} label="Players supported" />
              <Figure value={passport.data.trainingSessionsFunded} label="Training sessions funded" />
              <Figure value={passport.data.trialJourneysFunded} label="Trial journeys funded" />
              <Figure value={passport.data.equipmentPurchasesVerified} label="Equipment purchases verified" />
            </View>
            <Text style={{ color: "#B9D3C4", marginTop: 8 }}>
              A record of impact, not an ownership interest in any athlete.
            </Text>
          </View>
          <Text style={styles.title}>Verified receipts</Text>
          {passport.data.receipts.length === 0 && <Muted>No verified purchases yet.</Muted>}
          {passport.data.receipts.map((r) => (
            <Card key={r.requestId}>
              <Text style={styles.h3}>{r.fundTitle ?? `Fund #${r.fundId}`}</Text>
              <Muted>
                {CATEGORY_LABELS[r.category]} · paid {formatUsdc(r.amount)} to {r.supplierName ?? shortAddress(r.supplier)}
              </Muted>
              {r.invoiceHash !== null && (
                <Text style={[styles.mono, styles.muted]}>invoice {r.invoiceHash.slice(0, 16)}…</Text>
              )}
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  );
}
