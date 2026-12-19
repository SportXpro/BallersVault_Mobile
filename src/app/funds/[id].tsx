import { useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { RefreshControl, ScrollView, Text } from "react-native";

import { Badge, Button, Card, Loading, Muted, Notice, Progress, styles } from "../../components/ui";
import { WEB_URL } from "../../lib/config";
import { CATEGORY_LABELS, formatUsdc, percent, REQUEST_STATUS_LABELS, shortAddress } from "../../lib/format";
import { useResource } from "../../lib/session";
import type { Fund, PublicPlayer, PurchaseRequest } from "../../lib/types";

interface Detail {
  fund: Fund;
  player: PublicPlayer | null;
  requests: PurchaseRequest[];
}

export default function FundScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const res = useResource<Detail>(`/funds/${id}`);
  if (res.error !== null) return <Notice tone="danger">{res.error}</Notice>;
  if (res.data === null) return <Loading />;
  const { fund, player, requests } = res.data;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={res.loading} onRefresh={res.refresh} />}
    >
      <Card>
        <Badge tone="gold">{CATEGORY_LABELS[fund.category]}</Badge>
        <Text style={styles.title}>{fund.title ?? `Fund #${fund.id}`}</Text>
        {player !== null && <Muted>For {player.displayName} · {player.position} · {player.region}</Muted>}
        {fund.story !== null && <Text>{fund.story}</Text>}
        <Progress value={percent(fund.raised, fund.target)} />
        <Text style={styles.mono}>
          {formatUsdc(fund.raised)} of {formatUsdc(fund.target)}
        </Text>
        <Muted>
          {formatUsdc(fund.released)} paid to verified suppliers · {formatUsdc(fund.available)} available
        </Muted>
        {fund.status === "open" && (
          <Button
            label="Sponsor on the web with your wallet"
            variant="gold"
            onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}/funds/${fund.id}`)}
          />
        )}
      </Card>
      <Text style={styles.title}>Where the money goes</Text>
      {requests.length === 0 && <Muted>No purchase requests yet.</Muted>}
      {requests.map((r) => (
        <Card key={r.id}>
          <Text style={styles.h3}>
            #{r.id} · {formatUsdc(r.amount)}
          </Text>
          <Muted>
            {r.description ?? "–"} · {r.supplierName ?? shortAddress(r.supplier)}
          </Muted>
          <Badge tone={r.status === "released" ? "green" : r.status === "rejected" || r.status === "disputed" ? "danger" : "gold"}>
            {REQUEST_STATUS_LABELS[r.status]}
          </Badge>
        </Card>
      ))}
    </ScrollView>
  );
}
