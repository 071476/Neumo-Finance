import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { NeumorphicInput } from "@/components/NeumorphicInput";
import { NeumorphicButton } from "@/components/NeumorphicButton";

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const handleSignIn = () => {
    if (!email || !password) {
      Alert.alert("Campos requeridos", "Por favor, completa todos los campos.");
      return;
    }
    login();
    router.replace("/(tabs)");
  };

  const handleBiometric = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    Alert.alert("Biometrico", "Autenticacion biometrica exitosa", [
      {
        text: "OK",
        onPress: () => {
          login();
          router.replace("/(tabs)");
        },
      },
    ]);
  };

  const biometricShadow =
    Platform.OS === "web"
      ? {
          // @ts-ignore
          boxShadow: `6px 6px 14px ${colors.shadowDark}, -6px -6px 14px ${colors.shadowLight}`,
        }
      : {
          shadowColor: colors.shadowDark,
          shadowOffset: { width: 6, height: 6 },
          shadowOpacity: 0.35,
          shadowRadius: 10,
          elevation: 8,
        };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: insets.top + webTopInset + 20,
        paddingBottom: insets.bottom + webBottomInset + 40,
        paddingHorizontal: 28,
        flexGrow: 1,
        justifyContent: "center",
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Logo / Brand */}
      <View style={styles.brandRow}>
        <View
          style={[
            styles.logoCircle,
            {
              backgroundColor: colors.primary,
              borderRadius: 20,
              ...biometricShadow,
            },
          ]}
        >
          <Text style={styles.logoText}>F</Text>
        </View>
        <Text
          style={[
            styles.brandName,
            { color: colors.foreground, fontFamily: "Inter_700Bold" },
          ]}
        >
          FronteraPay
        </Text>
      </View>

      <Text
        style={[
          styles.heading,
          { color: colors.foreground, fontFamily: "Inter_700Bold" },
        ]}
      >
        Bienvenido
      </Text>
      <Text
        style={[
          styles.subheading,
          { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
        ]}
      >
        Inicia sesion en tu cuenta
      </Text>

      {/* Form card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.background,
            borderRadius: 24,
          },
          Platform.OS === "web"
            ? {
                // @ts-ignore
                boxShadow: `10px 10px 20px ${colors.shadowDark}, -10px -10px 20px ${colors.shadowLight}`,
              }
            : {
                shadowColor: colors.shadowDark,
                shadowOffset: { width: 10, height: 10 },
                shadowOpacity: 0.4,
                shadowRadius: 18,
                elevation: 12,
              },
        ]}
      >
        <NeumorphicInput
          label="Correo electronico"
          placeholder="correo@ejemplo.com"
          value={email}
          onChangeText={setEmail}
          icon="mail"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <NeumorphicInput
          label="Contrasena"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          icon="lock"
          secureTextEntry
        />

        <TouchableOpacity style={styles.forgotRow}>
          <Text
            style={[
              styles.forgotText,
              { color: colors.primary, fontFamily: "Inter_500Medium" },
            ]}
          >
            Olvide mi contrasena
          </Text>
        </TouchableOpacity>

        <NeumorphicButton
          title="Iniciar Sesion"
          onPress={handleSignIn}
          color={colors.primary}
          textColor={colors.primaryForeground}
          fullWidth
          size="large"
          style={styles.signInBtn}
        />

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          <Text
            style={[
              styles.dividerText,
              { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
            ]}
          >
            o
          </Text>
          <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
        </View>

        {/* Biometric button */}
        <View style={styles.biometricRow}>
          <TouchableOpacity
            onPress={handleBiometric}
            activeOpacity={0.8}
            style={[
              styles.biometricBtn,
              {
                backgroundColor: colors.background,
                borderRadius: 36,
              },
              Platform.OS === "web"
                ? {
                    // @ts-ignore
                    boxShadow: `8px 8px 16px ${colors.shadowDark}, -8px -8px 16px ${colors.shadowLight}`,
                  }
                : {
                    shadowColor: colors.shadowDark,
                    shadowOffset: { width: 8, height: 8 },
                    shadowOpacity: 0.35,
                    shadowRadius: 12,
                    elevation: 8,
                  },
            ]}
          >
            <MaterialCommunityIcons
              name="fingerprint"
              size={36}
              color={colors.primary}
            />
          </TouchableOpacity>
          <Text
            style={[
              styles.biometricLabel,
              { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
            ]}
          >
            Acceso biometrico
          </Text>
        </View>
      </View>

      {/* Footer link */}
      <View style={styles.footerRow}>
        <Text
          style={[
            styles.footerText,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
        >
          ¿No tienes cuenta?{" "}
        </Text>
        <TouchableOpacity onPress={() => router.push("/register")}>
          <Text
            style={[
              styles.footerLink,
              { color: colors.primary, fontFamily: "Inter_700Bold" },
            ]}
          >
            Registrate
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 36,
    gap: 12,
  },
  logoCircle: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    fontWeight: "800",
  },
  brandName: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  heading: {
    fontSize: 32,
    fontWeight: "800",
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subheading: {
    fontSize: 15,
    marginBottom: 28,
  },
  card: {
    padding: 24,
    marginBottom: 28,
  },
  forgotRow: {
    alignSelf: "flex-end",
    marginTop: -4,
    marginBottom: 20,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "500",
  },
  signInBtn: {
    marginBottom: 20,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 13,
  },
  biometricRow: {
    alignItems: "center",
    gap: 10,
  },
  biometricBtn: {
    width: 72,
    height: 72,
    alignItems: "center",
    justifyContent: "center",
  },
  biometricLabel: {
    fontSize: 12,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: "700",
  },
});
