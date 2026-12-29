import { Pressable, View } from "react-native";
import { useApp } from "../lib/state";
import { duration, percent, readingWeeks, weeklyReadingHours, type Stats } from "../lib/learning";
import { colors, Label } from "./ui";

export function ProgressBubble({ stats, color }: { stats: Stats; color: string }) {
  const { progressError } = useApp();
  return <PercentageBubble done={stats.done} total={stats.total} color={color} unavailable={progressError} />;
}

export function PercentageBubble({ done, total, color, unavailable = false }: { done: number; total: number; color: string; unavailable?: boolean }) {
  return <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 3,
    borderColor: done ? colors.green : colors.line, backgroundColor: color,
    alignItems: "center", justifyContent: "center" }}>
    <Label style={{ fontSize: 13, fontFamily: "Medium" }}>
      {unavailable ? "—" : percent(done, total) + "%"}
    </Label>
  </View>;
}

export function Meter({ label, done, total }: { label: string; done: number; total: number }) {
  const value = percent(done, total);
  return <View style={{ gap: 6 }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
      <Label style={{ fontSize: 12, color: colors.muted }}>{label}</Label>
      <Label style={{ fontSize: 12, fontFamily: "Medium" }}>{done} / {total} · {value}%</Label>
    </View>
    <View style={{ height: 5, borderRadius: 4, backgroundColor: "#E6EBE0", overflow: "hidden" }}>
      <View style={{ height: 5, width: `${value}%`, backgroundColor: colors.green }} />
    </View>
  </View>;
}

export function LearningStats({ stats: s, detail = false, showWeeklySelector = false }: {
  stats: Stats; detail?: boolean; showWeeklySelector?: boolean;
}) {
  const { tr, progressError, progressReady, readingHoursPerWeek, setReadingHoursPerWeek } = useApp();
  const weeks = readingWeeks(s.essentialRemainingSeconds, readingHoursPerWeek);
  return <View style={{ gap: 12, marginVertical: 14 }}>
    <Label style={{ color: colors.green, fontFamily: "Medium", fontSize: 13 }}>
      {s.total} {tr("lessons", "leçons")}
    </Label>
    {progressError ? <Label>{tr("Progress unavailable", "Progression indisponible")}</Label> : <>
      <Meter label={tr("Completed", "Terminées")} done={s.done} total={s.total} />
      <Meter label={tr("★ Essentials", "★ Essentielles")} done={s.starsDone} total={s.essential} />
      {detail && progressReady && s.essential > 0 && (
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <Label style={{ fontSize: 13, color: colors.muted }}>
              {tr("Estimated reading time left · all Essentials", "Temps de lecture restant estimé · toutes les essentielles")}
            </Label>
            <Label style={{ fontSize: 13, fontFamily: "Medium" }}>
              {s.essentialRemainingSeconds ? `≈ ${duration(s.essentialRemainingSeconds)}` : "0 min"}
            </Label>
          </View>
          {showWeeklySelector && <>
            <Label style={{ fontSize: 13, color: colors.muted }}>{tr("Reading hours per week", "Heures de lecture par semaine")}</Label>
            <View accessibilityRole="radiogroup" accessibilityLabel={tr("Reading hours per week", "Heures de lecture par semaine")}
              style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {weeklyReadingHours.map(hours => {
                const selected = hours === readingHoursPerWeek;
                return <Pressable key={hours} accessibilityRole="radio" accessibilityState={{ checked: selected }}
                  accessibilityLabel={`${hours} ${tr(hours === 1 ? "hour per week" : "hours per week", hours === 1 ? "heure par semaine" : "heures par semaine")}`}
                  onPress={() => setReadingHoursPerWeek(hours)}
                  style={{ minWidth: 48, minHeight: 44, paddingHorizontal: 10, alignItems: "center", justifyContent: "center",
                    borderRadius: 8, borderWidth: 1, borderColor: selected ? colors.green : colors.line,
                    backgroundColor: selected ? colors.lime : colors.paper }}>
                  <Label style={{ fontSize: 13, fontFamily: selected ? "Medium" : "Body" }}>{hours} h</Label>
                </Pressable>;
              })}
            </View>
          </>}
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <Label style={{ fontSize: 13, color: colors.muted }}>
              {tr(`Estimated completion at ${readingHoursPerWeek} h/week`, `Durée estimée à ${readingHoursPerWeek} h/semaine`)}
            </Label>
            <Label style={{ fontSize: 13, fontFamily: "Medium" }}>
              {weeks > 0 ? "≈ " : ""}{weeks} {weeks === 1 ? tr("week", "semaine") : tr("weeks", "semaines")}
            </Label>
          </View>
        </View>
      )}
      {detail && <View style={{ flexDirection: "row", gap: 16, flexWrap: "wrap" }}>
        <Label style={{ fontSize: 13 }}>{duration(s.seconds)} · {tr("Learning time", "Temps d’apprentissage")}</Label>
        <Label style={{ fontSize: 13 }}>{s.answered ? `${percent(s.correct, s.answered)}% (${s.correct}/${s.answered})` : "—"} · {tr("Quiz accuracy", "Bonnes réponses")}</Label>
      </View>}
    </>}
  </View>;
}
