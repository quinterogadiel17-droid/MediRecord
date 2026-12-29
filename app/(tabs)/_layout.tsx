import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useApp, useColors, type IconName } from "../../src/ui";
const tabs: [string, string, IconName][] = [
  ["index", "Inicio", "home-outline"],
  ["medicamentos", "Medicamentos", "medical-outline"],
  ["calendario", "Calendario", "calendar-outline"],
  ["configuracion", "Ajustes", "options-outline"],
];
export default function Layout() {
  const c = useColors(),
    { prefs } = useApp();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.blue,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { height: prefs.large ? 85 : 72, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: (11 * prefs.scale) / 100 },
      }}
    >
      {tabs.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarAccessibilityLabel:title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons accessible={false} importantForAccessibility="no" name={icon} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
