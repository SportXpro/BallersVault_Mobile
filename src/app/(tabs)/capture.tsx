import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Pressable, ScrollView, Text } from "react-native";

import { Badge, Button, Card, colors, Muted, Notice, styles } from "../../components/ui";
import { uploadDocument, type UploadedDocument } from "../../lib/api";
import { useResource, useSession } from "../../lib/session";
import type { PrivatePlayer, PurchaseRequest } from "../../lib/types";

type Kind = "invoice" | "milestone_evidence" | "guardian_consent";
interface Picked {
  uri: string;
  name: string;
  type: string;
}

/**
 * Field capture: photograph or pick a document, upload it privately, and get the sha256 that the
 * web app commits on-chain. Nothing here signs a transaction.
 */
export default function CaptureScreen() {
  const { me, token } = useSession();
  const isAcademy = me?.role === "academy";
  const kinds: Kind[] = isAcademy ? ["milestone_evidence", "guardian_consent"] : ["invoice"];
  const [kind, setKind] = useState<Kind>(kinds[0] ?? "invoice");
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [file, setFile] = useState<Picked | null>(null);
  const [result, setResult] = useState<UploadedDocument | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const overview = useResource<{ players: PrivatePlayer[] }>(isAcademy ? "/academy/overview" : null, token);
  const supplier = useResource<{ requests: PurchaseRequest[] }>(
    me?.role === "supplier" ? "/supplier/requests" : null,
    token,
  );

  if (me === null || token === null) {
    return <Notice>Pair this device from the Account tab first.</Notice>;
  }

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setError("Camera permission is needed to photograph documents.");
      return;
    }
    const shot = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    const asset = shot.assets?.[0];
    if (!shot.canceled && asset !== undefined) {
      setFile({ uri: asset.uri, name: asset.fileName ?? "photo.jpg", type: asset.mimeType ?? "image/jpeg" });
    }
  };

  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "image/*"], copyToCacheDirectory: true });
    const asset = res.assets?.[0];
    if (!res.canceled && asset !== undefined) {
      setFile({ uri: asset.uri, name: asset.name, type: asset.mimeType ?? "application/pdf" });
    }
  };

  const needsPlayer = kind !== "invoice";
  const waiting = (supplier.data?.requests ?? []).filter((r) => r.status === "awaiting_invoice");

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.h3}>What are you uploading?</Text>
        <Muted>Files stay private to the parties who must review them. Only a fingerprint goes on-chain.</Muted>
        {kinds.map((k) => (
          <Pressable key={k} onPress={() => { setKind(k); setResult(null); }} accessibilityRole="radio" accessibilityState={{ selected: kind === k }}>
            <Text style={{ fontWeight: kind === k ? "800" : "400", color: kind === k ? colors.pitch : colors.ink, paddingVertical: 6 }}>
              {kind === k ? "● " : "○ "}
              {k === "invoice" ? "Supplier invoice" : k === "milestone_evidence" ? "Progress evidence" : "Signed guardian consent"}
            </Text>
          </Pressable>
        ))}
      </Card>

      {needsPlayer && (
        <Card>
          <Text style={styles.h3}>Player</Text>
          {(overview.data?.players ?? []).map((p) => (
            <Pressable key={p.id} onPress={() => { setPlayerId(p.id); }} accessibilityRole="radio" accessibilityState={{ selected: playerId === p.id }}>
              <Text style={{ fontWeight: playerId === p.id ? "800" : "400", paddingVertical: 6 }}>
                {playerId === p.id ? "● " : "○ "}
                {p.publicName}
              </Text>
            </Pressable>
          ))}
          {overview.data?.players.length === 0 && <Muted>Register players on the web first.</Muted>}
        </Card>
      )}

      {kind === "invoice" && (
        <Card>
          <Text style={styles.h3}>Requests waiting for your invoice</Text>
          {waiting.length === 0 && <Muted>None right now.</Muted>}
          {waiting.map((r) => (
            <Muted key={r.id}>
              #{r.id} · {r.description ?? "–"} · {r.units} unit(s)
            </Muted>
          ))}
        </Card>
      )}

      <Card>
        <Button label="Take a photo" onPress={() => void takePhoto()} />
        <Button label="Choose a PDF or image" variant="ghost" onPress={() => void pickFile()} />
        {file !== null && <Badge tone="gold">{file.name}</Badge>}
        <Button
          label={busy ? "Uploading…" : "Upload privately"}
          variant="gold"
          disabled={busy || file === null || (needsPlayer && playerId === null)}
          onPress={() => {
            if (file === null) return;
            setBusy(true);
            setError(null);
            uploadDocument(token, needsPlayer && playerId !== null ? { kind, playerId } : { kind }, file)
              .then(setResult)
              .catch((e: unknown) => { setError(e instanceof Error ? e.message : "Upload failed."); })
              .finally(() => { setBusy(false); });
          }}
        />
        {error !== null && <Notice tone="danger">{error}</Notice>}
        {result !== null && (
          <Notice tone="success">
            Uploaded. Fingerprint {result.document.sha256.slice(0, 16)}…. Finish on the web:{" "}
            {kind === "invoice"
              ? "attach it to the request from your supplier dashboard."
              : kind === "milestone_evidence"
                ? "propose the milestone from your academy dashboard."
                : "a verifier will use it when verifying the player."}
          </Notice>
        )}
      </Card>
    </ScrollView>
  );
}
