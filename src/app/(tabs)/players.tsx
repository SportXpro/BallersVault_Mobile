import { Link } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, TextInput } from "react-native";

import { Badge, Card, Loading, Muted, Notice, styles } from "../../components/ui";
import { useResource } from "../../lib/session";
import type { PublicPlayer } from "../../lib/types";

export default function PlayersScreen() {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const players = useResource<{ players: PublicPlayer[] }>(`/players?q=${encodeURIComponent(query)}`);

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={players.data?.players ?? []}
      keyExtractor={(p) => p.id}
      refreshControl={<RefreshControl refreshing={players.loading} onRefresh={players.refresh} />}
      ListHeaderComponent={
        <>
          <TextInput
            style={styles.input}
            placeholder="Search verified players"
            value={q}
            onChangeText={setQ}
            onSubmitEditing={() => {
              setQuery(q);
            }}
            returnKeyType="search"
            accessibilityLabel="Search verified players"
          />
          {players.error !== null && <Notice tone="danger">{players.error}</Notice>}
          {players.data === null && players.error === null && <Loading />}
        </>
      }
      ListEmptyComponent={players.data !== null ? <Muted>No verified players match.</Muted> : undefined}
      renderItem={({ item }) => (
        <Link href={`/players/${item.id}`} asChild>
          <Pressable accessibilityRole="link">
            <Card>
              <Text style={styles.h3}>{item.displayName}</Text>
              <Muted>
                {item.position} · {item.ageBand} · {item.region}
              </Muted>
              <Text>{item.academy.name ?? "Academy"}</Text>
              {item.isMinor && <Badge>Under-18 protected profile</Badge>}
            </Card>
          </Pressable>
        </Link>
      )}
    />
  );
}
