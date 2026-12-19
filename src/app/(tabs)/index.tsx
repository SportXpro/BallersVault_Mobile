import { Link } from "expo-router";
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native";

import { Badge, Card, colors, Loading, Muted, Notice, Progress, styles } from "../../components/ui";
import { CATEGORY_LABELS, formatUsdc, percent } from "../../lib/format";
import { useResource } from "../../lib/session";
import type { Fund, Stats } from "../../lib/types";

export default function FundsScreen() {
  const funds = useResource<{ funds: Fund[] }>("/funds?status=open");
  const stats = useResource<Stats>("/stats");

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={funds.data?.funds ?? []}
      keyExtractor={(f) => f.id}
      refreshControl={
        <RefreshControl
          refreshing={funds.loading}
          onRefresh={() => {
            funds.refresh();
            stats.refresh();
          }}
        />
      }
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View style={styles.hero}>
            <Text style={{ color: colors.gold, fontWeight: "700" }}>
              Fund the journey. Verify the progress. Never own the player.
            </Text>
            <Text style={{ color: "#fff", fontSize: 22, fontWeight: "800" }}>
              Purpose-locked sponsorship, paid only to verified suppliers.
            </Text>
            {stats.data !== null && (
              <Text style={{ color: "#D7E8DE" }}>
                {formatUsdc(stats.data.totalReleased)} paid to suppliers · {stats.data.verifiedPurchases} verified
                purchases · {stats.data.verifiedMilestones} milestones
              </Text>
            )}
          </View>
          {funds.error !== null && <Notice tone="danger">{funds.error}</Notice>}
          {funds.data === null && funds.error === null && <Loading />}
        </View>
      }
      ListEmptyComponent={funds.data !== null ? <Muted>No funds are open yet.</Muted> : undefined}
      renderItem={({ item }) => (
        <Link href={`/funds/${item.id}`} asChild>
          <Pressable accessibilityRole="link">
            <Card>
              <Badge tone="gold">{CATEGORY_LABELS[item.category]}</Badge>
              <Text style={styles.h3}>{item.title ?? `Fund #${item.id}`}</Text>
              <Progress value={percent(item.raised, item.target)} />
              <Text>
                <Text style={styles.mono}>{formatUsdc(item.raised)}</Text>
                <Text style={styles.muted}> of {formatUsdc(item.target)} · {item.sponsorCount} sponsors</Text>
              </Text>
            </Card>
          </Pressable>
        </Link>
      )}
    />
  );
}
