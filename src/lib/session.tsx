import * as SecureStore from "expo-secure-store";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";

import { ApiError, apiGet, apiPost } from "./api";
import type { Me } from "./types";

/**
 * The mobile app never holds a wallet key. It signs in with a one-time pairing code created from
 * a wallet-authenticated web session, and stores only the resulting API token (in the device
 * keychain/keystore). Anything that moves money is signed on the web with the user's wallet.
 */
const KEY = "ballersvault.token";

const store = {
  get: () => (Platform.OS === "web" ? Promise.resolve(null) : SecureStore.getItemAsync(KEY)),
  set: (v: string) => (Platform.OS === "web" ? Promise.resolve() : SecureStore.setItemAsync(KEY, v)),
  clear: () => (Platform.OS === "web" ? Promise.resolve() : SecureStore.deleteItemAsync(KEY)),
};

interface SessionValue {
  ready: boolean;
  token: string | null;
  me: Me | null;
  pair: (code: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [me, setMe] = useState<Me | null>(null);

  const load = useCallback(async (t: string) => {
    try {
      setMe(await apiGet<Me>("/me", t));
      setToken(t);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await store.clear();
        setToken(null);
        setMe(null);
      }
    }
  }, []);

  useEffect(() => {
    store
      .get()
      .then(async (t) => {
        if (t !== null) await load(t);
      })
      .finally(() => {
        setReady(true);
      });
  }, [load]);

  const pair = useCallback(
    async (code: string) => {
      const res = await apiPost<{ token: string }>("/auth/pair", { code: code.trim().toUpperCase() });
      await store.set(res.token);
      await load(res.token);
    },
    [load],
  );

  const signOut = useCallback(async () => {
    await store.clear();
    setToken(null);
    setMe(null);
  }, []);

  const value = useMemo(() => ({ ready, token, me, pair, signOut }), [ready, token, me, pair, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): SessionValue {
  const v = useContext(Ctx);
  if (v === null) throw new Error("useSession must be used inside SessionProvider");
  return v;
}

/** Loads an API resource (optionally authenticated) with pull-to-refresh support. */
export function useResource<T>(path: string | null, token: string | null = null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  // "Loading" = the latest requested key has not settled yet; derived, never set in the effect.
  const key = path === null ? null : `${path}|${token ?? ""}|${version}`;
  const [settledKey, setSettledKey] = useState<string | null>(null);
  useEffect(() => {
    if (path === null || key === null) return;
    let cancelled = false;
    apiGet<T>(path, token)
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setError(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load.");
      })
      .finally(() => {
        if (!cancelled) setSettledKey(key);
      });
    return () => {
      cancelled = true;
    };
  }, [path, token, key]);
  return {
    data,
    error,
    loading: key !== null && key !== settledKey,
    refresh: () => {
      setVersion((v) => v + 1);
    },
  };
}
