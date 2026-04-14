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
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { NeumorphicInput } from "@/components/NeumorphicInput";
import { NeumorphicButton } from "@/components/NeumorphicButton";

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useApp();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const handleRegister = () => {
    if (!fullName || !email || !password || !confirmPassword) {
      Alert.alert("Campos requeridos", "Por favor, completa todos los campos.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Las contrasenas no coinciden.");
      return;
    }
    login();
    router.replace("/(tabs)");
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
      {/* Back button */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => router.back()}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.backCircle,
            {
              backgroundColor: colors.background,
              borderRadius: 14,
            },
            Platform.OS === "web"
              ? {
                  // @ts-ignore
                  boxShadow: `5px 5px 10px ${colors.shadowDark}, -5px -5px 10px ${colors.shadowLight}`,
                }
              : {
                  shadowColor: colors.shadowDark,
                  shadowOffset: { width: 5, height: 5 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: 6,
                },
          ]}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </View>
      </TouchableOpacity>

      {/* Header */}
      <Text
        style={[
          styles.heading,
          { color: colors.foreground, fontFamily: "Inter_700Bold" },
        ]}
      >
        Crear cuenta
      </Text>
      <Text
        style={[
          styles.subheading,
          { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
        ]}
      >
        Unete a FronteraPay hoy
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
          label="Nombre completo"
          placeholder="Tu nombre"
          value={fullName}
          onChangeText={setFullName}
          icon="user"
          autoCapitalize="words"
        />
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
          placeholder="Minimo 8 caracteres"
          value={password}
          onChangeText={setPassword}
          icon="lock"
          secureTextEntry
        />
        <NeumorphicInput
          label="Confirmar contrasena"
          placeholder="Repite tu contrasena"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          icon="shield"
          secureTextEntry
          style={{ marginBottom: 0 }}
        />

        {/* Password strength hint */}
        {password.length > 0 && (
          <View style={styles.strengthRow}>
            {[1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  styles.strengthBar,
                  {
                    backgroundColor:
                      password.length >= i * 3
                        ? i <= 1
                          ? colors.destructive
                          : i === 2
                          ? "#F39C12"
                          : i === 3
                          ? "#27AE60"
                          : colors.primary
                        : colors.border,
                    borderRadius: 3,
                  },
                ]}
              />
            ))}
            <Text
              style={[
                styles.strengthText,
                {
                  color:
                    password.length < 4
                      ? colors.destructive
                      : password.length < 7
                      ? "#F39C12"
                      : colors.success,
                  fontFamily: "Inter_500Medium",
                },
              ]}
            >
              {password.length < 4
                ? "Debil"
                : password.length < 7
                ? "Media"
                : "Fuerte"}
            </Text>
          </View>
        )}

        <NeumorphicButton
          title="Crear cuenta"
          onPress={handleRegister}
          color={colors.primary}
          textColor={colors.primaryForeground}
          fullWidth
          size="large"
          style={styles.registerBtn}
        />

        {/* Terms */}
        <Text
          style={[
            styles.terms,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
        >
          Al registrarte aceptas nuestros{" "}
          <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
            Terminos
          </Text>{" "}
          y{" "}
          <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
            Privacidad
          </Text>
        </Text>
      </View>

      {/* Footer link */}
      <View style={styles.footerRow}>
        <Text
          style={[
            styles.footerText,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
        >
          ¿Ya tienes cuenta?{" "}
        </Text>
        <TouchableOpacity onPress={() => router.replace("/login")}>
          <Text
            style={[
              styles.footerLink,
              { color: colors.primary, fontFamily: "Inter_700Bold" },
            ]}
          >
            Inicia sesion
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
  backBtn: {
    alignSelf: "flex-start",
    marginBottom: 28,
  },
  backCircle: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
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
  strengthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    marginBottom: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
  },
  strengthText: {
    fontSize: 11,
    fontWeight: "500",
    marginLeft: 4,
  },
  registerBtn: {
    marginTop: 20,
    marginBottom: 16,
  },
  terms: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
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
