import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";

interface DigitalCardProps {
  cardNumber: string;
  holderName: string;
  usdBalance: number;
  mxnBalance: number;
}

export function DigitalCard({
  cardNumber,
  holderName,
  usdBalance,
  mxnBalance,
}: DigitalCardProps) {
  const formatCardNumber = (num: string) => {
    return num.replace(/(.{4})/g, "$1  ").trim();
  };

  return (
    <LinearGradient
      colors={["#2D7FF9", "#1A5DC7", "#0D3F8F"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.topRow}>
        <Text style={styles.brandText}>FintechPay</Text>
        <Feather name="wifi" size={20} color="rgba(255,255,255,0.7)" />
      </View>

      <View style={styles.chipRow}>
        <View style={styles.chip}>
          <View style={styles.chipInner} />
        </View>
      </View>

      <Text style={styles.cardNumber}>{formatCardNumber(cardNumber)}</Text>

      <View style={styles.bottomRow}>
        <View>
          <Text style={styles.label}>Titular</Text>
          <Text style={styles.holderName}>{holderName}</Text>
        </View>
        <View style={styles.balances}>
          <Text style={styles.balanceText}>
            ${usdBalance.toFixed(2)} USD
          </Text>
          <Text style={styles.balanceText}>
            ${mxnBalance.toFixed(2)} MXN
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 24,
    height: 200,
    justifyContent: "space-between",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    letterSpacing: 1,
  },
  chipRow: {
    marginTop: 4,
  },
  chip: {
    width: 40,
    height: 28,
    backgroundColor: "rgba(255,215,0,0.7)",
    borderRadius: 6,
    padding: 4,
    justifyContent: "center",
  },
  chipInner: {
    flex: 1,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: "rgba(255,215,0,0.4)",
  },
  cardNumber: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: "Inter_500Medium",
    fontWeight: "500",
    letterSpacing: 3,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  label: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 2,
  },
  holderName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  balances: {
    alignItems: "flex-end",
  },
  balanceText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    fontWeight: "500",
  },
});
