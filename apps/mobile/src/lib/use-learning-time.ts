import { useCallback, useRef } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";
import { useApp } from "./state";

// Only the visible reader or quiz earns time. Stop after two minutes without interaction.
export function useLearningTime(lessonId?: string) {
  const { session, saveProgress, setNotice, tr } = useApp();
  const activeUntil = useRef(0);
  const activity = useCallback(() => { activeUntil.current = Date.now() + 120_000; }, []);
  useFocusEffect(useCallback(() => {
    if (!session || !lessonId) return;
    let last = Date.now();
    let elapsed = 0;
    let visible = AppState.currentState === "active";
    activity();
    const flush = () => {
      const now = Date.now();
      if (visible) elapsed += Math.max(0, Math.min(now, activeUntil.current, last + 30000) - last);
      last = now;
      const seconds = Math.floor(elapsed / 1000);
      if (!seconds) return;
      elapsed -= seconds * 1000;
      void saveProgress(lessonId, seconds).catch(() =>
        setNotice(tr("Could not save reading time.", "Impossible d’enregistrer le temps de lecture.")));
    };
    const timer = setInterval(flush, 20000);
    const subscription = AppState.addEventListener("change", state => {
      flush();
      visible = state === "active";
      if (visible) activity();
    });
    return () => { clearInterval(timer); subscription.remove(); flush(); };
  }, [session, lessonId, activity, saveProgress, setNotice, tr]));
  return activity;
}
