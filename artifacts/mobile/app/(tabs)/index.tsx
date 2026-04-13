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
import { NeumorphicButton } from "@/components/NeumorphicButton";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionItem } from "@/components/TransactionItem";
import { SectionHeader } from "@/components/SectionHeader";
import { NeumorphicView } from "@/components/NeumorphicView";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    usdBalance,
    mxnBalance,
    usdToMxn,
    mxnToUsd,
    transactions,
    buyUsd,
    sellUsd,
    depositMxn,
  } = useApp();
  const [amount, setAmount] = useState("");
  const [showBuyForm, setShowBuyForm] = useState(false);
  const [showSellForm, setShowSellForm] = useState(false);
  const [showDepositForm, setShowDepositForm] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const handleBuy = () => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      Alert.alert("Error", "Ingresa un monto valido en MXN");
      return;
    }
    buyUsd(val);
    setAmount("");
    setShowBuyForm(false);
  };

  const handleSell = () => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      Alert.alert("Error", "Ingresa un monto valido en USD");
      return;
    }
    sellUsd(val);
    setAmount("");
    setShowSellForm(false);
  };

  const handleDeposit = () => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      Alert.alert("Error", "Ingresa un monto valido");
      return;
    }
    depositMxn(val);
    setAmount("");
    setShowDepositForm(false);
  };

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
          styles.greeting,
          { color: colors.foreground, fontFamily: "Inter_700Bold" },
        ]}
      >
        Dashboard
      </Text>
      <Text
        style={[
          styles.subtitle,
          { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
        ]}
      >
        Compra y venta de divisas
      </Text>

      <View style={styles.actionRow}>
        <NeumorphicButton
          title="Comprar USD"
          icon="arrow-up-circle"
          color={colors.primary}
          textColor={colors.primaryForeground}
          onPress={() => {
            setShowBuyForm(!showBuyForm);
            setShowSellForm(false);
            setShowDepositForm(false);
            setAmount("");
          }}
          style={styles.actionButton}
        />
        <NeumorphicButton
          title="Vender USD"
          icon="arrow-down-circle"
          color={colors.primary}
          textColor={colors.primaryForeground}
          onPress={() => {
            setShowSellForm(!showSellForm);
            setShowBuyForm(false);
            setShowDepositForm(false);
            setAmount("");
          }}
          style={styles.actionButton}
        />
      </View>

      {showBuyForm && (
        <NeumorphicView style={styles.formCard} inset>
          <Text style={[styles.formLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Monto en MXN a convertir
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
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Ej: 1000"
            placeholderTextColor={colors.mutedForeground}
          />
          {amount && !isNaN(parseFloat(amount)) && (
            <Text style={[styles.preview, { color: colors.primary, fontFamily: "Inter_500Medium" }]}>
              Recibiras ~${(parseFloat(amount) * mxnToUsd).toFixed(2)} USD
            </Text>
          )}
          <NeumorphicButton
            title="Confirmar Compra"
            onPress={handleBuy}
            color={colors.primary}
            textColor={colors.primaryForeground}
            fullWidth
            size="small"
          />
        </NeumorphicView>
      )}

      {showSellForm && (
        <NeumorphicView style={styles.formCard} inset>
          <Text style={[styles.formLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Monto en USD a vender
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
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Ej: 50"
            placeholderTextColor={colors.mutedForeground}
          />
          {amount && !isNaN(parseFloat(amount)) && (
            <Text style={[styles.preview, { color: colors.destructive, fontFamily: "Inter_500Medium" }]}>
              Recibiras ~${(parseFloat(amount) * usdToMxn).toFixed(2)} MXN
            </Text>
          )}
          <NeumorphicButton
            title="Confirmar Venta"
            onPress={handleSell}
            color={colors.primary}
            textColor={colors.primaryForeground}
            fullWidth
            size="small"
          />
        </NeumorphicView>
      )}

      <BalanceCard
        usdBalance={usdBalance}
        mxnBalance={mxnBalance}
        usdToMxn={usdToMxn}
        mxnToUsd={mxnToUsd}
      />

      <View style={styles.depositSection}>
        <NeumorphicButton
          title="Depositar MXN"
          icon="credit-card"
          color={colors.destructive}
          textColor={colors.destructiveForeground}
          onPress={() => {
            setShowDepositForm(!showDepositForm);
            setShowBuyForm(false);
            setShowSellForm(false);
            setAmount("");
          }}
          fullWidth
          size="large"
        />
      </View>

      {showDepositForm && (
        <NeumorphicView style={styles.formCard} inset>
          <Text style={[styles.formLabel, { color: colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
            Monto a depositar (MXN)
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
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="Ej: 5000"
            placeholderTextColor={colors.mutedForeground}
          />
          <NeumorphicButton
            title="Confirmar Deposito"
            onPress={handleDeposit}
            color={colors.destructive}
            textColor={colors.destructiveForeground}
            fullWidth
            size="small"
          />
        </NeumorphicView>
      )}

      <SectionHeader title="Historial" subtitle="Movimientos recientes" />
      {transactions.map((tx) => (
        <TransactionItem key={tx.id} transaction={tx} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
  },
  depositSection: {
    marginTop: 16,
    marginBottom: 8,
  },
  formCard: {
    marginBottom: 16,
    padding: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },
  input: {
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 12,
  },
  preview: {
    fontSize: 14,
    marginBottom: 12,
    textAlign: "center",
  },
});
