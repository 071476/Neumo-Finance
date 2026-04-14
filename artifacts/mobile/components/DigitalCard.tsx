import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface DigitalCardProps {
  cardNumber: string;
  holderName: string;
  usdBalance: number;
  mxnBalance: number;
}

export function DigitalCard({
  cardNumber,
  holderName,
}: DigitalCardProps) {
  const last4 = cardNumber.slice(-4);
  const first4 = cardNumber.slice(0, 4);

  const cardShadow =
    Platform.OS === "web"
      ? {
          // @ts-ignore
          boxShadow:
            "10px 10px 24px #A3B1C6, -10px -10px 24px #FFFFFF",
        }
      : {
          shadowColor: "#A3B1C6",
          shadowOffset: { width: 10, height: 10 },
          shadowOpacity: 0.55,
          shadowRadius: 16,
          elevation: 12,
        };

  return (
    <LinearGradient
      colors={["#2563EB", "#1A4FC4", "#004AC6"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, cardShadow]}
    >
      {/* Decorative blur circle */}
      <View style={styles.decorCircle} />

      {/* Top row: brand + VISA logo text */}
      <View style={styles.topRow}>
        <Text style={styles.brandText}>VISA PLATINO</Text>
        <Text style={styles.visaLogo}>VISA</Text>
      </View>

      {/* Chip */}
      <View style={styles.chipRow}>
        <View style={styles.chip}>
          <View style={styles.chipLine} />
          <View style={styles.chipLine} />
          <View style={styles.chipLine} />
        </View>
        <View style={styles.nfcIcon}>
          <Text style={styles.nfcText}>))))</Text>
        </View>
      </View>

      {/* Card number */}
      <View style={styles.numberRow}>
        <Text style={styles.cardNumberLabel}>NÚMERO DE TARJETA</Text>
        <Text style={styles.cardNumber}>
          {first4}  ••••  ••••  {last4}
        </Text>
      </View>

      {/* Bottom row: holder + expiry */}
      <View style={styles.bottomRow}>
        <View style={styles.bottomSection}>
          <Text style={styles.bottomLabel}>TITULAR</Text>
          <Text style={styles.holderName} numberOfLines={1}>
            {holderName}
          </Text>
        </View>
        <View style={styles.bottomSectionRight}>
          <Text style={styles.bottomLabel}>VENCE</Text>
          <Text style={styles.expiryText}>12/28</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 24,
    height: 216,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  decorCircle: {
    position: "absolute",
    right: -40,
    top: -40,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandText: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    fontStyle: "italic",
    letterSpacing: 1.5,
  },
  visaLogo: {
    color: "#FFFFFF",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    fontWeight: "900",
    fontStyle: "italic",
    letterSpacing: 2,
  },
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  chip: {
    width: 42,
    height: 30,
    backgroundColor: "rgba(255,215,0,0.75)",
    borderRadius: 6,
    padding: 5,
    justifyContent: "space-between",
  },
  chipLine: {
    height: 1.5,
    backgroundColor: "rgba(180,140,0,0.6)",
    borderRadius: 1,
  },
  nfcIcon: {
    opacity: 0.5,
  },
  nfcText: {
    color: "#FFFFFF",
    fontSize: 14,
    letterSpacing: -3,
    fontFamily: "Inter_400Regular",
  },
  numberRow: {
    gap: 3,
  },
  cardNumberLabel: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  cardNumber: {
    color: "#FFFFFF",
    fontSize: 20,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    letterSpacing: 3,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  bottomSection: {
    flex: 1,
  },
  bottomSectionRight: {
    alignItems: "flex-end",
  },
  bottomLabel: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  holderName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  expiryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
    letterSpacing: 1,
  },
});
