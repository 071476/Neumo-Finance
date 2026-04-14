import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Platform,
  Alert,
  Animated,
  BackHandler,
  AppState,
  type AppStateStatus,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { DigitalCard } from "@/components/DigitalCard";
import { ActionGrid } from "@/components/ActionGrid";
import { SectionHeader } from "@/components/SectionHeader";
import { IntegrationCard } from "@/components/IntegrationCard";
import { NeumorphicView } from "@/components/NeumorphicView";
import { NeumorphicButton } from "@/components/NeumorphicButton";
import { TransactionItem } from "@/components/TransactionItem";

export default function WalletScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, usdBalance, mxnBalance, transactions, sendMoney } = useApp();
  const [showSend, setShowSend] = useState(false);
  const [showReceive, setShowReceive] = useState(false);
  const [sendAmount, setSendAmount] = useState("");
  const [sendCurrency, setSendCurrency] = useState<"USD" | "MXN">("MXN");

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const handleSend = () => {
    const val = parseFloat(sendAmount);
    if (isNaN(val) || val <= 0) {
      Alert.alert("Error", "Ingresa un monto valido");
      return;
    }
    sendMoney(val, sendCurrency);
    setSendAmount("");
    setShowSend(false);
    Alert.alert("Enviado", `Se envio $${val.toFixed(2)} ${sendCurrency}`);
  };

  const walletActions = [
    {
      icon: "send" as const,
      label: "Enviar",
      color: colors.primary,
      onPress: () => {
        setShowSend(!showSend);
        setShowReceive(false);
      },
    },
    {
      icon: "download" as const,
      label: "Recibir",
      color: colors.success,
      onPress: () => {
        setShowReceive(!showReceive);
        setShowSend(false);
      },
    },
    {
      icon: "shopping-cart" as const,
      label: "Pagar",
      color: colors.destructive,
      onPress: () => Alert.alert("Pagar", "NFC y QR disponibles proximamente"),
    },
  ];

  const stores = [
    { name: "Amazon USA",  icon: "package" as const,      color: "#FF9900", url: "https://www.amazon.com" },
    { name: "Walmart USA", icon: "shopping-bag" as const,  color: "#0071CE", url: "https://www.walmart.com/?country=US" },
    { name: "Best Buy USA",icon: "monitor" as const,       color: "#0046BE", url: "https://www.bestbuy.com" },
    { name: "eBay USA",    icon: "tag" as const,           color: "#E53238", url: "https://www.ebay.com" },
  ];

  // ── Toast state ──────────────────────────────────────────────────────────
  const [toastMsg, setToastMsg] = useState("");
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMsg(msg);
    Animated.timing(toastAnim, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    toastTimer.current = setTimeout(() => {
      Animated.timing(toastAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
    }, 2200);
  };

  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  // ── Browser guard refs (persist across renders without triggering re-renders) ──
  const browserOpenRef    = useRef(false);
  const backHandlerSub    = useRef<ReturnType<typeof BackHandler.addEventListener> | null>(null);
  const appStateSub       = useRef<ReturnType<typeof AppState.addEventListener> | null>(null);

  // Call this whenever the browser closes (promise resolved, back pressed, or app regains focus)
  const cleanupBrowser = () => {
    browserOpenRef.current = false;
    backHandlerSub.current?.remove();
    backHandlerSub.current = null;
    appStateSub.current?.remove();
    appStateSub.current = null;
  };

  // Cleanup everything on screen unmount
  useEffect(() => () => cleanupBrowser(), []);

  const openStore = (name: string, url: string) => {
    showToast(`Abriendo ${name} en USA…`);
    setTimeout(async () => {
      // ── Web: open in a fresh tab (no BackHandler needed) ──────────────────
      if (Platform.OS === "web") {
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }

      // ── Native (Android / iOS) ─────────────────────────────────────────────
      browserOpenRef.current = true;

      // 1. Intercept the hardware BACK button on Android.
      //    Return true → consume the press (Android will NOT exit the app).
      //    dismissBrowser() closes the Custom Tab and lets the promise resolve.
      if (Platform.OS === "android") {
        backHandlerSub.current = BackHandler.addEventListener(
          "hardwareBackPress",
          () => {
            if (browserOpenRef.current) {
              WebBrowser.dismissBrowser();
              // cleanupBrowser() will be called when the promise resolves below
              return true; // eat the back press — do NOT exit the app
            }
            return false;
          }
        );
      }

      // 2. AppState listener: if the app returns to foreground while the browser
      //    was still open (e.g. user switched apps), clean up the guard state.
      appStateSub.current = AppState.addEventListener(
        "change",
        (state: AppStateStatus) => {
          if (state === "active" && browserOpenRef.current) {
            // App is visible again — browser must have been dismissed externally
            cleanupBrowser();
          }
        }
      );

      // 3. Open the in-app browser (Chrome Custom Tab on Android, SFSafariVC on iOS)
      try {
        await WebBrowser.openBrowserAsync(url, {
          createTask:          false, // keep inside FronteraPay's task stack
          showInRecents:       false, // do NOT appear as a separate recent app
          dismissButtonStyle:  "close", // iOS "Done" button label
          enableBarCollapsing: true,
        });
      } catch {
        Alert.alert("Error", "No se pudo abrir la tienda. Verifica tu conexión.");
      } finally {
        // Promise resolved → browser is gone. Clean up regardless of how it closed.
        cleanupBrowser();
      }
    }, 600);
  };

  const externalPayments = [
    { name: "PayPal", icon: "dollar-sign" as const, color: "#003087" },
    { name: "Upwork", icon: "briefcase" as const, color: "#14A800" },
    { name: "Etsy", icon: "gift" as const, color: "#F56400" },
  ];

  const recentWalletTx = transactions.filter(
    (tx) =>
      tx.type === "send" || tx.type === "receive" || tx.type === "purchase"
  );

  const toastOpacity = toastAnim;
  const toastTranslateY = toastAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── Store Toast ─────────────────────────────────────────────────── */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.toast,
          {
            opacity: toastOpacity,
            transform: [{ translateY: toastTranslateY }],
            bottom: insets.bottom + 90,
          },
          Platform.OS === "web"
            ? {
                // @ts-ignore
                boxShadow: "0 8px 28px rgba(0,0,0,0.22)",
              }
            : {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.22,
                shadowRadius: 14,
                elevation: 14,
              },
        ]}
      >
        <Feather name="external-link" size={15} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.toastText}>{toastMsg}</Text>
      </Animated.View>

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{
          paddingTop: insets.top + webTopInset + 16,
          paddingBottom: insets.bottom + webBottomInset + 100,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
      <Text
        style={[
          styles.title,
          { color: colors.foreground, fontFamily: "Inter_700Bold" },
        ]}
      >
        Billetera
      </Text>

      <DigitalCard
        cardNumber={user.cardNumber}
        holderName={user.name}
        usdBalance={usdBalance}
        mxnBalance={mxnBalance}
      />

      <View style={styles.section}>
        <ActionGrid items={walletActions} columns={3} />
      </View>

      {showSend && (
        <NeumorphicView style={styles.formCard} inset>
          <Text
            style={[
              styles.formLabel,
              { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
            ]}
          >
            Enviar dinero (P2P)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.foreground,
                borderColor: colors.border,
                borderRadius: colors.radius,
                fontFamily: "Inter_400Regular",
              },
            ]}
            placeholder="Numero de tarjeta o cuenta"
            placeholderTextColor={colors.mutedForeground}
          />
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.foreground,
                borderColor: colors.border,
                borderRadius: colors.radius,
                fontFamily: "Inter_400Regular",
              },
            ]}
            value={sendAmount}
            onChangeText={setSendAmount}
            keyboardType="numeric"
            placeholder="Monto"
            placeholderTextColor={colors.mutedForeground}
          />
          <View style={styles.currencyRow}>
            <NeumorphicButton
              title="MXN"
              onPress={() => setSendCurrency("MXN")}
              color={sendCurrency === "MXN" ? colors.destructive : undefined}
              textColor={
                sendCurrency === "MXN"
                  ? colors.destructiveForeground
                  : colors.foreground
              }
              size="small"
              style={styles.currencyBtn}
            />
            <NeumorphicButton
              title="USD"
              onPress={() => setSendCurrency("USD")}
              color={sendCurrency === "USD" ? colors.primary : undefined}
              textColor={
                sendCurrency === "USD"
                  ? colors.primaryForeground
                  : colors.foreground
              }
              size="small"
              style={styles.currencyBtn}
            />
          </View>
          <NeumorphicButton
            title="Enviar"
            onPress={handleSend}
            color={colors.primary}
            textColor={colors.primaryForeground}
            fullWidth
            icon="send"
          />
        </NeumorphicView>
      )}

      {showReceive && (
        <NeumorphicView style={styles.formCard} inset>
          <Text
            style={[
              styles.formLabel,
              { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
            ]}
          >
            Datos para recibir
          </Text>
          <View style={styles.infoRow}>
            <Text
              style={[styles.infoLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}
            >
              Tarjeta
            </Text>
            <Text
              style={[styles.infoValue, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}
            >
              {user.cardNumber}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text
              style={[styles.infoLabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}
            >
              Cuenta
            </Text>
            <Text
              style={[styles.infoValue, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}
            >
              {user.accountNumber}
            </Text>
          </View>
        </NeumorphicView>
      )}

      <SectionHeader title="Comprar en" subtitle="Tiendas disponibles" />
      <View style={styles.storeGrid}>
        {stores.map((store) => (
          <View key={store.name} style={styles.storeItem}>
            <IntegrationCard
              name={store.name}
              icon={store.icon}
              color={store.color}
              onPress={() => openStore(store.name, store.url)}
            />
          </View>
        ))}
      </View>

      <SectionHeader
        title="Recibir pagos"
        subtitle="Plataformas externas"
      />
      {externalPayments.map((payment) => (
        <IntegrationCard
          key={payment.name}
          name={payment.name}
          icon={payment.icon}
          color={payment.color}
          onPress={() =>
            Alert.alert(payment.name, "Proximamente disponible")
          }
        />
      ))}

      {recentWalletTx.length > 0 && (
        <>
          <SectionHeader title="Historial" subtitle="Billetera" />
          {recentWalletTx.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} />
          ))}
        </>
      )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: "relative",
  },
  container: {
    flex: 1,
  },
  toast: {
    position: "absolute",
    left: 24,
    right: 24,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a2e",
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 18,
    zIndex: 999,
  },
  toastText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  section: {
    marginTop: 20,
    marginBottom: 8,
  },
  formCard: {
    marginTop: 12,
    marginBottom: 8,
    padding: 16,
  },
  formLabel: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 12,
  },
  input: {
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 12,
  },
  currencyRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  currencyBtn: {
    flex: 1,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  storeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  storeItem: {
    width: "48%",
  },
});
