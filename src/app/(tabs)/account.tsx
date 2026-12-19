import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { ScrollView, Text } from "react-native";

import { Badge, Button, Card, Muted, styles } from "../../components/ui";
import { API_URL, WEB_URL } from "../../lib/config";
import { useSession } from "../../lib/session";

export default function AccountScreen() {
  const { me, signOut, ready } = useSession();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {!ready ? null : me === null ? (
        <Card>
          <Text style={styles.h3}>Sign in</Text>
          <Muted>
            BallersVault never stores a wallet key on your phone. Sign in on the web with your Stellar
            wallet, open Dashboard → “Use BallersVault on your phone”, and enter the code here.
          </Muted>
          <Button label="Enter pairing code" onPress={() => { router.push("/pair"); }} />
        </Card>
      ) : (
        <Card>
          <Badge tone="gold">{me.role}</Badge>
          <Text style={[styles.mono, { fontSize: 13 }]}>{me.address}</Text>
          {me.displayName !== null && <Text style={styles.h3}>{me.displayName}</Text>}
          <Muted>
            Signed in by pairing. Contributions, approvals and other on-chain actions are signed with
            your wallet on the web.
          </Muted>
          <Button label="Sign out of this device" variant="ghost" onPress={() => void signOut()} />
        </Card>
      )}
      <Card>
        <Text style={styles.h3}>Actions that need your wallet</Text>
        <Muted>Contribute, approve, attach invoices on-chain, dispute and resolve on the web app.</Muted>
        <Button label="Open BallersVault web" variant="gold" onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}/dashboard`)} />
      </Card>
      <Muted>API: {API_URL}</Muted>
    </ScrollView>
  );
}
