import { useState } from "react";
import { Pressable, View } from "react-native";
import { useApp } from "../lib/state";
import { Label } from "./ui";

export function DeleteControl({ kind, id, name, onDeleted }: { kind: "subjects" | "topics" | "lessons" | "quizzes"; id: string; name: string; onDeleted?: () => void }) {
  const { session, request, retry, tr, setNotice } = useApp();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!session?.user.isAdmin) return null;
  const remove = async () => {
    setBusy(true); setError("");
    try {
      const result = await request<{ cleanupPending?: boolean; storageCleanupFailed?: boolean }>(`/admin/${kind}/${id}`, { method: "DELETE" });
      setNotice(result.cleanupPending || result.storageCleanupFailed
        ? tr("Deleted from the library. File cleanup is queued and will retry automatically if needed. Previously cached copies may remain available.", "Supprimé de la bibliothèque. Le nettoyage des fichiers est en attente et sera réessayé automatiquement si nécessaire. Des copies en cache peuvent rester disponibles.")
        : tr("Deleted from the library.", "Supprimé de la bibliothèque."));
      retry(); onDeleted?.();
    } catch (e) { setError((e as Error).message); setBusy(false); }
  };
  return <View style={{ alignItems: "flex-start", gap: 5 }}>
    {!confirm ? <Pressable accessibilityRole="button" onPress={() => setConfirm(true)}>
      <Label style={{ color: "#9B2F2F", fontSize: 12 }}>{tr("Delete", "Supprimer")}</Label>
    </Pressable> : <View style={{ gap: 7 }}>
      <Label style={{ fontSize: 12, color: "#9B2F2F" }}>
        {kind === "quizzes" ? tr(`Delete “${name}” and its attempts? The lesson is preserved. This cannot be undone.`, `Supprimer « ${name} » et ses tentatives ? La leçon est conservée. Cette action est irréversible.`)
          : kind === "lessons" ? tr(`Delete “${name}”, its quizzes, progress, attempts and unused images? The topic is preserved. This cannot be undone.`, `Supprimer « ${name} », ses quiz, progressions, tentatives et images inutilisées ? Le thème est conservé. Cette action est irréversible.`)
          : tr(`Delete “${name}” and all its topics, lessons, quizzes and unused images? This cannot be undone.`,
          `Supprimer « ${name} » et tous ses thèmes, leçons, quiz et images inutilisées ? Cette action est irréversible.`)}
      </Label>
      <View style={{ flexDirection: "row", gap: 16 }}>
        <Pressable accessibilityRole="button" disabled={busy} onPress={remove}><Label style={{ color: "#9B2F2F", fontFamily: "Medium" }}>{busy ? tr("Deleting…", "Suppression…") : tr("Confirm delete", "Confirmer")}</Label></Pressable>
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => setConfirm(false)}><Label>{tr("Cancel", "Annuler")}</Label></Pressable>
      </View>
    </View>}
    {!!error && <Label style={{ color: "#9B2F2F", fontSize: 12 }}>{error}</Label>}
  </View>;
}
