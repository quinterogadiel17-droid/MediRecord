import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { extendAgenda, rows } from "./data/store";
import { InputError, type Prefs } from "./domain";
import { reconcile } from "./reminders";

const defaults: Prefs = {
  contrast: 0,
  palette: 0,
  large: 0,
  scale: 100,
  reminders: 0,
};
const State = createContext({
  rev: 0,
  prefs: defaults,
  refresh: () => {},
  notice: "",
});
export const useApp = () => useContext(State);
export function errorText(err: unknown) {
  if (err instanceof InputError) return err.message;
  if (String(err).includes("stock_insuficiente"))
    return "Saldo insuficiente. Revisa el inventario antes de registrar este movimiento.";
  return "No se pudo completar la operación. Tus datos guardados se conservan.";
}
export function Provider({ children }: { children: ReactNode }) {
  const [rev, update] = useState(0),
    [prefs, setPrefs] = useState(defaults),
    [notice, setNotice] = useState("");
  const refresh = useCallback(() => {
    update((n) => n + 1);
  }, []);
  useEffect(() => {
    const resume = () => {
      extendAgenda()
        .then(refresh)
        .catch(() =>
          setNotice("Revisa la agenda: no se pudieron actualizar las dosis."),
        );
    };
    resume();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") resume();
    });
    const timer = setInterval(() => {
      if (AppState.currentState === "active") resume();
    }, 60000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, [refresh]);
  useEffect(() => {
    let alive = true;
    rows<Prefs>("SELECT * FROM preferences")
      .then(([p]) => {
        if (alive) setPrefs(p);
      })
      .catch(() => {});
    reconcile()
      .then(() => {
        if (alive) setNotice("");
      })
      .catch(() => {
        if (alive)
          setNotice("Hay avisos sin confirmar. Revisa Notificaciones.");
      });
    return () => {
      alive = false;
    };
  }, [rev]);
  return (
    <State.Provider value={{ rev, prefs, refresh, notice }}>
      {children}
    </State.Provider>
  );
}
export function useQuery<T>(load: () => Promise<T>, key = "") {
  const { rev } = useApp(),
    fn = useRef(load);
  fn.current = load;
  const [value, set] = useState<{ key: string; data?: T; error?: string }>({
    key,
  });
  useEffect(() => {
    let alive = true;
    fn.current()
      .then((data) => {
        if (alive) set({ key, data });
      })
      .catch((err) => {
        if (alive) set({ key, error: errorText(err) });
      });
    return () => {
      alive = false;
    };
  }, [key, rev]);
  return value.key === key ? value : { key };
}
export function useAction() {
  const { refresh } = useApp(),
    lock = useRef(false);
  const [busy, set] = useState(false),
    [message, msg] = useState("");
  async function act(
    operation: () => Promise<unknown>,
    success = "Cambios guardados.",
  ) {
    if (lock.current) return;
    lock.current = true;
    set(true);
    msg("");
    try {
      await operation();
      msg(success);
      refresh();
    } catch (err) {
      msg(errorText(err));
    } finally {
      lock.current = false;
      set(false);
    }
  }
  return { act, busy, message };
}
export function useColors() {
  const { prefs } = useApp();
  return {
    nav: prefs.contrast ? "#001633" : "#102B50",
    blue: prefs.contrast ? "#003367" : "#1260A5",
    green: prefs.palette ? "#165D95" : prefs.contrast ? "#004321" : "#136B36",
    tint: prefs.palette ? "#E0EBFA" : "#DDF6E6",
    bg: prefs.contrast ? "#FFFFFF" : "#F3F8FD",
    muted: prefs.contrast ? "#222222" : "#53657B",
    line: prefs.contrast ? "#102B50" : "#CADAE6",
  };
}
export type IconName = React.ComponentProps<typeof Ionicons>["name"];
export function Label({
  children,
  size = 16,
  bold = false,
  color,
  heading = false,
}: {
  children: ReactNode;
  size?: number;
  bold?: boolean;
  color?: string;
  heading?: boolean;
}) {
  const { prefs } = useApp(),
    c = useColors();
  return (
    <Text
      accessibilityRole={heading ? "header" : undefined}
      style={{
        fontSize: (size * prefs.scale) / 100,
        color: color ?? c.nav,
        fontWeight: bold ? "700" : "400",
      }}
    >
      {children}
    </Text>
  );
}
export function Card({
  children,
  tinted = false,
}: {
  children: ReactNode;
  tinted?: boolean;
}) {
  const c = useColors();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: tinted ? c.tint : "white", borderColor: c.line },
      ]}
    >
      {children}
    </View>
  );
}
export function Btn({
  title,
  onPress,
  icon,
  secondary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  secondary?: boolean;
  disabled?: boolean;
}) {
  const c = useColors(),
    { prefs } = useApp();
  const color = secondary ? c.blue : "white";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight: prefs.large ? 60 : 48,
          borderColor: secondary ? c.line : c.green,
          backgroundColor: secondary ? "white" : c.green,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon && <Ionicons accessible={false} importantForAccessibility="no" name={icon} size={20} color={color} />}
      <Label bold color={color}>
        {title}
      </Label>
    </Pressable>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const { prefs } = useApp(),
    c = useColors();
  return (
    <View style={{ gap: 5 }}>
      <Label size={14} bold>
        {label}
      </Label>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        {...props}
        style={[
          styles.input,
          {
            fontSize: (16 * prefs.scale) / 100,
            minHeight: prefs.large ? 60 : 48,
            borderColor: c.line,
            color: c.nav,
          },
          props.style,
        ]}
      />
    </View>
  );
}
export function Notice({ text }: { text?: string }) {
  return text ? (
    <View accessibilityLiveRegion="polite">
      <Label color="#102B50" bold>
        {text}
      </Label>
    </View>
  ) : null;
}

export function Load<T>({
  q,
  children,
}: {
  q: { data?: T; error?: string };
  children: (data: T) => ReactNode;
}) {
  const { refresh } = useApp();
  if (q.error)
    return (
      <Card>
        <Notice text={q.error} />
        <Btn title="Reintentar" onPress={refresh} />
      </Card>
    );
  if (q.data === undefined)
    return <ActivityIndicator accessibilityLabel="Cargando" color="#1260A5" />;
  return <>{children(q.data)}</>;
}
export function Page({
  title,
  subtitle,
  children,
  back = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  back?: boolean;
}) {
  const c = useColors(),
    router = useRouter(),
    { notice } = useApp();
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: c.bg }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.page}
      >
        {back && (
          <Btn
            secondary
            title="Volver"
            icon="arrow-back"
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/")
            }
          />
        )}
        <View style={{ gap: 5 }}>
          <Label bold size={30} heading>
            {title}
          </Label>
          {subtitle && <Label color={c.muted}>{subtitle}</Label>}
        </View>
        <Notice text={notice} />
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
export const confirmChange = (
  title: string,
  body: string,
  proceed: () => void,
) =>
  Alert.alert(title, body, [
    { text: "Cancelar", style: "cancel" },
    { text: "Confirmar", style: "destructive", onPress: proceed },
  ]);
const styles = StyleSheet.create({
  page: { padding: 20, paddingBottom: 48, gap: 16 },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    gap: 12,
    elevation: 1,
  },
  button: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "white",
  },
});
