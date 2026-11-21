import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from "../lib/fonts";
import { AppProvider } from "../lib/state";
import { Loading } from "../components/ui";
export default function Layout() {
  const [loaded, error] = useFonts({
    Body: PlusJakartaSans_400Regular,
    Medium: PlusJakartaSans_600SemiBold,
    Display: PlusJakartaSans_700Bold,
    CardTitle: PlusJakartaSans_800ExtraBold,
  });
  if (!loaded && !error) return <Loading />;
  return (
    <AppProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#F6F6F1" },
          animation: "none",
        }}
      />
    </AppProvider>
  );
}
