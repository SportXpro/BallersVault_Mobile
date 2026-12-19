# BallersVault Mobile

*Fund the journey. Verify the progress. Never own the player.*

The Expo (React Native) companion app for BallersVault, a proof-of-impact sponsorship protocol for young footballers on Stellar.

The phone app does what's useful in the field. It **never holds a wallet key**, so anything that moves money or writes to the contract is signed with your Stellar wallet in the web app.

| Screen | What it does |
| --- | --- |
| **Funds** | Lists open purpose-locked funds, with live totals for raised and paid-to-supplier amounts. Shows each fund's purchase requests and their status. |
| **Players** | Search verified players. Under-18 players only show a first name, initial, age band and region. |
| **Passport** | Your Sponsor Impact Passport (players supported, training sessions, trial journeys, equipment verified) and its verified receipts. You can also look up any sponsor's passport. |
| **Upload** | For academies and suppliers. Photograph or pick an invoice, progress evidence or a signed guardian consent form, then upload it privately. The app returns the sha256 fingerprint, which the web app commits on-chain. |
| **Account** | Pair this device, sign out, or open the web app for wallet actions. |

## Sign-in: device pairing

1. Sign in on the web app with a Stellar wallet (SEP-10).
2. Go to Dashboard → *Use BallersVault on your phone* → **Create pairing code**.
3. In the app, open Account → *Enter pairing code*. The code works once and expires after 5 minutes.

The API token is stored in the device keychain or keystore via `expo-secure-store`. On the web build, tokens are not persisted.

## Setup

Requires Node 22+.

```bash
npm install
cp .env.example .env        # set EXPO_PUBLIC_API_URL / EXPO_PUBLIC_WEB_URL
npx expo start              # press a (Android), i (iOS) or w (web)
```

On a physical device, point `EXPO_PUBLIC_API_URL` at your computer's LAN IP (for example `http://192.168.1.20:8080`).

## Checks

```bash
npm run typecheck
npm run lint
npx expo-doctor
npx expo export --platform android --platform web   # bundle without a device
```

## Structure

```
src/app/            Expo Router screens: (tabs)/ funds, players, passport, upload, account; pair; funds/[id]; players/[id]
src/lib/            API client, session (pairing + SecureStore), formatting, API types
src/components/ui   Shared UI primitives and brand colours
```

`src/lib/types.ts` mirrors the web app's `src/lib/types.ts`. Both describe the backend's response shapes, so keep them in sync.

## License

MIT, see [LICENSE](LICENSE).
