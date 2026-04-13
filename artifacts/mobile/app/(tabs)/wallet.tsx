import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Platform,
  Alert,
} from "react-native";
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
    { name: "Amazon USA", icon: "package" as const, color: "#FF9900" },
    { name: "Walmart USA", icon: "shopping-bag" as const, color: "#0071CE" },
    { name: "Best Buy USA", icon: "monitor" as const, color: "#0046BE" },
    { name: "eBay USA", icon: "tag" as const, color: "#E53238" },
  ];

  const externalPayments = [
    { name: "PayPal", icon: "dollar-sign" as const, color: "#003087" },
    { name: "Upwork", icon: "briefcase" as const, color: "#14A800" },
    { name: "Etsy", icon: "gift" as const, color: "#F56400" },
  ];

  const recentWalletTx = transactions.filter(
    (tx) =>
      tx.type === "send" || tx.type === "receive" || tx.type === "purchase"
  );

  return (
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
              onPress={() =>
                Alert.alert(store.name, "Proximamente disponible")
              }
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
  );
}

const styles = StyleSheet.create({
  container: {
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
