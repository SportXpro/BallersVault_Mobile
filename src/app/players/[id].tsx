import { Link, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, Text } from "react-native";

import { Badge, Card, Loading, Muted, Notice, styles } from "../../components/ui";
import { CATEGORY_LABELS, formatUsdc, MILESTONE_LABELS } from "../../lib/format";
import { useResource } from "../../lib/session";
import type { Fund, Milestone, PublicPlayer } from "../../lib/types";

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const res = useResource<{ player: PublicPlayer; funds: Fund[]; milestones: Milestone[] }>(`/players/${id}`);
  if (res.error !== null) return <Notice tone="danger">{res.error}</Notice>;
  if (res.data === null) return <Loading />;
  const { player, funds, milestones } = res.data;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.title}>{player.displayName}</Text>
        <Muted>
          {player.position} · {player.ageBand} · {player.region} · {player.academy.name ?? "Academy"}
        </Muted>
        {player.verified && <Badge>Identity verified</Badge>}
        {player.isMinor && <Muted>Under-18 protected profile: personal details are never published.</Muted>}
        {player.bio !== "" && <Text>{player.bio}</Text>}
      </Card>
      <Text style={styles.title}>Funds</Text>
      {funds.length === 0 && <Muted>No funds yet.</Muted>}
      {funds.map((f) => (
        <Link key={f.id} href={`/funds/${f.id}`} asChild>
          <Pressable accessibilityRole="link">
            <Card>
              <Text style={styles.h3}>{f.title ?? `Fund #${f.id}`}</Text>
              <Muted>
                {CATEGORY_LABELS[f.category]} · {formatUsdc(f.raised)} of {formatUsdc(f.target)}
              </Muted>
            </Card>
          </Pressable>
        </Link>
      ))}
      <Text style={styles.title}>Verified progress</Text>
      {milestones.length === 0 && <Muted>No verified milestones yet.</Muted>}
      {milestones.map((m) => (
        <Card key={m.id}>
          <Text style={styles.h3}>{MILESTONE_LABELS[m.kind]}</Text>
          <Muted>Attested by an independent verifier</Muted>
        </Card>
      ))}
    </ScrollView>
  );
}
