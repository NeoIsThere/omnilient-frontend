import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { EditorialCompletionSchema, type Catalog, type Language, type Progress } from "@omnilient/contracts";
import { api, ApiError, content } from "./client";
import { weeklyReadingHours } from "./learning";
import { Loading } from "../components/ui";
type Session = {
  token: string;
  user: { id: string; name: string; email: string; isAdmin: boolean; accountType?: "admin" | "user" };
};
const sessionKey = "omnilient:session";
function storedSession(value: string | null): Session | null {
  if (!value) return null;
  try {
    const session = JSON.parse(value) as Session;
    if (
      typeof session.token === "string" &&
      typeof session.user?.id === "string" &&
      typeof session.user.name === "string" &&
      typeof session.user.email === "string" &&
      typeof session.user.isAdmin === "boolean"
    ) return session;
  } catch {}
  return null;
}
function useStateValue() {
  const [notice, setNotice] = useState("");
  const [language, setLanguageState] = useState<Language>("en");
  const [readingHoursPerWeek, setReadingHoursPerWeekState] = useState(2);
  const [session, setSession] = useState<Session | null>(null);
  const sessionToken = session?.token;
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const adminView = !!session?.user.isAdmin && adminToken === sessionToken;
  const catalogToken = adminView ? sessionToken : undefined;
  const [catalogState, setCatalogState] = useState<{
    token?: string;
    language: Language;
    reload: number;
    data: Catalog | null;
    error: string;
    offline: boolean;
  } | null>(null);
  const [reload, setReload] = useState(0);
  const catalogCurrent =
    catalogState?.language === language && catalogState.reload === reload && catalogState.token === catalogToken;
  const catalog = catalogCurrent ? catalogState.data : null,
    error = catalogCurrent ? catalogState.error : "",
    offline = catalogCurrent ? catalogState.offline : false;
  const [sessionReady, setSessionReady] = useState(false),
    [progressState, setProgressState] = useState<{
      userId: string;
      items: Progress[];
    }>({ userId: "", items: [] });
  const progress =
    session?.user.id === progressState.userId ? progressState.items : [];
  const [editorialState, setEditorialState] = useState<{ token: string; ids: Set<string>; topicIds: Set<string> } | null>(null);
  const [editorialReload, setEditorialReload] = useState(0);
  const editorialCompleteIds = adminView && editorialState?.token === sessionToken ? editorialState?.ids ?? null : null;
  const editorialCompleteTopicIds = adminView && editorialState?.token === sessionToken ? editorialState?.topicIds ?? null : null;
  const refreshEditorialStatus = () => {
    setEditorialState(null);
    setEditorialReload(v => v + 1);
  };
  useEffect(() => {
    if (!adminView || !sessionToken) return;
    let active = true;
    let loading = false;
    const refresh = async () => {
      if (loading) return;
      loading = true;
      try {
        const value = EditorialCompletionSchema.parse(await api<unknown>("/admin/editorial-completion", { token: sessionToken }));
        if (active) setEditorialState({ token: sessionToken, ids: new Set(value.lessonIds), topicIds: new Set(value.topicIds) });
      } catch {
        if (active) setEditorialState(null);
      } finally { loading = false; }
    };
    void refresh();
    const timer = setInterval(refresh, 60_000);
    return () => { active = false; clearInterval(timer); };
  }, [sessionToken, adminView, editorialReload]);
  const tr = useCallback(
    (en: string, fr: string) => (language === "en" ? en : fr),
    [language],
  );
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(sessionKey)
      .then((value) => {
        if (active) setSession(storedSession(value));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setSessionReady(true);
      });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!sessionReady) return;
    (session
      ? AsyncStorage.setItem(sessionKey, JSON.stringify(session))
      : AsyncStorage.removeItem(sessionKey)
    ).catch(() => {});
  }, [session, sessionReady]);
  useEffect(() => {
    if (!sessionReady || !sessionToken) return;
    let active = true;
    const refreshUser = () => {
      api<Session["user"]>("/me", { token: sessionToken })
        .then((user) => {
          if (!active) return;
          setSession((old) => {
            if (old?.token !== sessionToken) return old;
            if (
              old.user.id === user.id &&
              old.user.name === user.name &&
              old.user.email === user.email &&
              old.user.isAdmin === user.isAdmin && old.user.accountType === user.accountType
            ) return old;
            return { ...old, user };
          });
        })
        .catch((error) => {
          if (active && error instanceof ApiError && error.status === 401)
            setSession((old) => (old?.token === sessionToken ? null : old));
        });
    };
    refreshUser();
    const timer = setInterval(refreshUser, 60_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [sessionReady, sessionToken]);
  useEffect(() => {
    // Retire caches from the initial scaffold without touching user preferences.
    AsyncStorage.getAllKeys()
      .then((keys) =>
        AsyncStorage.multiRemove(
          keys.filter(
            (key) =>
              key.startsWith("omnilient:v1:") ||
              key.startsWith("omnilient:content:") ||
              key.startsWith("omnilient:catalog:"),
          ),
        ),
      )
      .catch(() => {});
    AsyncStorage.getItem("omnilient:language")
      .then((v) => {
        if (v === "fr") setLanguageState(v);
      })
      .catch(() => {});
    AsyncStorage.getItem("omnilient:readingHoursPerWeek")
      .then((v) => {
        const hours = Number(v);
        if (weeklyReadingHours.includes(hours)) setReadingHoursPerWeekState(hours);
      })
      .catch(() => {});
  }, []);
  const setLanguage = (value: Language) => {
    setLanguageState(value);
    AsyncStorage.setItem("omnilient:language", value).catch(() => {});
  };
  const setReadingHoursPerWeek = (hours: number) => {
    setReadingHoursPerWeekState(hours);
    AsyncStorage.setItem("omnilient:readingHoursPerWeek", String(hours)).catch(() => {});
  };
  useEffect(() => {
    let active = true;
    api<Catalog>(`${catalogToken ? "/admin/learning-catalog" : "/catalog"}?language=${language}`, { token: catalogToken })
      .then((data) => {
        if (!active) return;
        setCatalogState({ token: catalogToken, language, reload, data, error: "", offline: false });
        if (!catalogToken) AsyncStorage.setItem(
          `omnilient:v3:catalog:${language}`,
          JSON.stringify(data),
        ).catch(() => {});
        const first = data.disciplines.flatMap((d) =>
          d.topics.flatMap((t) => t.lessons),
        )[0];
        if (first)
          content(
            "lessons",
            data.cdnBaseUrl,
            first.id,
            first.language,
            first.version,
          ).catch(() => {});
      })
      .catch(async (e) => {
        if (!active) return;
        try {
          const cached = !catalogToken && await AsyncStorage.getItem(
            `omnilient:v3:catalog:${language}`,
          );
          if (cached && active) {
            const value = JSON.parse(cached);
            if (
              value.language === language &&
              Array.isArray(value.disciplines)
            ) {
              setCatalogState({
                language,
                reload,
                data: value,
                error: "",
                offline: true,
              });
              return;
            }
          }
        } catch {}
        if (active)
          setCatalogState({
            language,
            reload,
            token: catalogToken, data: null,
            error: e.message,
            offline: false,
          });
      });
    return () => {
      active = false;
    };
  }, [language, reload, catalogToken]);
  const request = useCallback(
    async <T,>(
      path: string,
      options: { method?: string; body?: unknown } = {},
    ): Promise<T> => {
      if (!session)
        throw new Error(
          tr(
            "Sign in to save your learning.",
            "Connectez-vous pour enregistrer votre progression.",
          ),
        );
      try {
        return await api<T>(path, { ...options, token: session.token });
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          setSession((old) => (old?.token === session.token ? null : old));
        }
        throw e;
      }
    },
    [session, tr],
  );
  const currentToken = useRef(sessionToken);
  const [progressError, setProgressError] = useState(false);
  const progressReady = !session || progressError || progressState.userId === session.user.id;
  const refreshProgress = useCallback(async () => {
    if (!session) return;
    const items = await request<Progress[]>("/me/progress");
    if (currentToken.current !== session.token) return;
    setProgressError(false);
    setProgressState(old => {
      const byId = new Map(items.map(p => [p.lessonId, p]));
      // A visit or time sample may have landed while this snapshot was in flight.
      if (old.userId === session.user.id) for (const p of old.items) {
        if (p.updatedAt > (byId.get(p.lessonId)?.updatedAt ?? "")) byId.set(p.lessonId, p);
      }
      return { userId: session.user.id, items: [...byId.values()] };
    });
  }, [session, request]);
  useEffect(() => {
    currentToken.current = sessionToken;
  }, [sessionToken]);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(refreshProgress).catch(() => { if (active) setProgressError(true); });
    return () => { active = false; };
  }, [refreshProgress]);
  const saveProgress = useCallback(async (lessonId: string, seconds?: number) => {
    if (!session) return;
    const value = await request<Progress>(`/me/progress/${lessonId}`, {
      method: "PUT", body: seconds ? { seconds } : {},
    });
    if (session.token !== currentToken.current) return;
    setProgressState(old => {
      const items = old.userId === session.user.id ? old.items : [];
      if (items.some(p => p.lessonId === lessonId && p.updatedAt > value.updatedAt)) return old;
      return { userId: session.user.id, items: [...items.filter(p => p.lessonId !== lessonId), value] };
    });
  }, [request, session]);
  const setEssential = async (id: string, essential: boolean) => {
    if (!adminView) return;
    await request(`/admin/topics/${id}/essential`, { method: "PUT", body: { essential } });
    setCatalogState(old => !old?.data || old.token !== sessionToken ? old : {
      ...old, data: { ...old.data, disciplines: old.data.disciplines.map(d => ({
        ...d, topics: d.topics.map(t => t.id === id ? { ...t, essential } : t),
      })) },
    });
  };
  return {
    adminView, toggleAdmin: () => setAdminToken(adminView ? null : sessionToken ?? null),
    setEssential, refreshProgress, progressError, progressReady,
    notice,
    setNotice,
    language,
    setLanguage,
    readingHoursPerWeek,
    setReadingHoursPerWeek,
    tr,
    catalog,
    error,
    offline,
    retry: () => setReload((v) => v + 1),
    session,
    sessionReady,
    setSession: (next: Session | null) => {
      setAdminToken(null);
      setProgressError(false);
      setProgressState({ userId: "", items: [] });
      setSession(next);
    },
    progress,
    editorialCompleteIds,
    editorialCompleteTopicIds,
    refreshEditorialStatus,
    saveProgress,
    request,
  };
}
const Context = createContext<ReturnType<typeof useStateValue> | null>(null);
export function AppProvider({ children }: { children: React.ReactNode }) {
  const value = useStateValue();
  return <Context.Provider value={value}>{value.sessionReady ? children : <Loading />}</Context.Provider>;
}
export function useApp() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing AppProvider");
  return value;
}
