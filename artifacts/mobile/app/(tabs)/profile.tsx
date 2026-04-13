import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { NeumorphicView } from "@/components/NeumorphicView";
import { NeumorphicButton } from "@/components/NeumorphicButton";
import { SectionHeader } from "@/components/SectionHeader";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, isLoggedIn, login, logout, toggleNotifications } = useApp();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  if (!isLoggedIn) {
    return (
      <View
        style={[
          styles.loginContainer,
          {
            backgroundColor: colors.background,
            paddingTop: insets.top + webTopInset + 40,
          },
        ]}
      >
        <NeumorphicView style={styles.loginCard} intensity="strong">
          <Feather
            name="lock"
            size={48}
            color={colors.primary}
            style={styles.lockIcon}
          />
          <Text
            style={[
              styles.loginTitle,
              { color: colors.foreground, fontFamily: "Inter_700Bold" },
            ]}
          >
            Iniciar Sesion
          </Text>
          <Text
            style={[
              styles.loginSubtitle,
              { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
            ]}
          >
            Accede a tu cuenta
          </Text>

          <NeumorphicButton
            title="Huella digital"
            icon="smartphone"
            onPress={() => {
              Alert.alert("Biometrico", "Autenticacion simulada exitosa");
              login();
            }}
            color={colors.primary}
            textColor={colors.primaryForeground}
            fullWidth
            size="large"
            style={styles.loginBtn}
          />

          <NeumorphicButton
            title="Correo y contrasena"
            icon="mail"
            onPress={() => {
              login();
            }}
            fullWidth
            size="large"
            style={styles.loginBtn}
          />
        </NeumorphicView>
      </View>
    );
  }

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
        Perfil
      </Text>

      <NeumorphicView style={styles.profileCard} intensity="strong">
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: colors.primary + "20", borderRadius: 35 },
          ]}
        >
          <Feather name="user" size={32} color={colors.primary} />
        </View>
        <Text
          style={[
            styles.userName,
            { color: colors.foreground, fontFamily: "Inter_700Bold" },
          ]}
        >
          {user.name}
        </Text>
        <Text
          style={[
            styles.userEmail,
            { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
          ]}
        >
          {user.email}
        </Text>
      </NeumorphicView>

      <SectionHeader title="Informacion de cuenta" />

      <NeumorphicView style={styles.infoCard} intensity="medium">
        <View style={styles.infoRow}>
          <View style={styles.infoLeft}>
            <Feather
              name="credit-card"
              size={18}
              color={colors.primary}
              style={styles.infoIcon}
            />
            <Text
              style={[
                styles.infoLabel,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              Numero de tarjeta
            </Text>
          </View>
          <Text
            style={[
              styles.infoValue,
              { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
            ]}
          >
            **** {user.cardNumber.slice(-4)}
          </Text>
        </View>

        <View
          style={[styles.separator, { backgroundColor: colors.border }]}
        />

        <View style={styles.infoRow}>
          <View style={styles.infoLeft}>
            <Feather
              name="hash"
              size={18}
              color={colors.primary}
              style={styles.infoIcon}
            />
            <Text
              style={[
                styles.infoLabel,
                { color: colors.mutedForeground, fontFamily: "Inter_400Regular" },
              ]}
            >
              Numero de cuenta
            </Text>
          </View>
          <Text
            style={[
              styles.infoValue,
              { color: colors.foreground, fontFamily: "Inter_600SemiBold" },
            ]}
          >
            {user.accountNumber}
          </Text>
        </View>
      </NeumorphicView>

      <SectionHeader title="Configuracion" />

      <NeumorphicView style={styles.settingCard} intensity="medium">
        <View style={styles.settingRow}>
          <View style={styles.infoLeft}>
            <Feather
              name="bell"
              size={18}
              color={colors.primary}
              style={styles.infoIcon}
            />
            <Text
              style={[
                styles.settingLabel,
                { color: colors.foreground, fontFamily: "Inter_500Medium" },
              ]}
            >
              Notificaciones
            </Text>
          </View>
          <Switch
            value={user.notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{
              false: colors.muted,
              true: colors.primary + "60",
            }}
            thumbColor={
              user.notificationsEnabled ? colors.primary : colors.mutedForeground
            }
          />
        </View>

        <View
          style={[styles.separator, { backgroundColor: colors.border }]}
        />

        <View style={styles.settingRow}>
          <View style={styles.infoLeft}>
            <Feather
              name="shield"
              size={18}
              color={colors.primary}
              style={styles.infoIcon}
            />
            <Text
              style={[
                styles.settingLabel,
                { color: colors.foreground, fontFamily: "Inter_500Medium" },
              ]}
            >
              Seguridad biometrica
            </Text>
          </View>
          <Feather name="check-circle" size={20} color={colors.success} />
        </View>
      </NeumorphicView>

      <View style={styles.logoutSection}>
        <NeumorphicButton
          title="Cerrar Sesion"
          icon="log-out"
          onPress={logout}
          color={colors.destructive}
          textColor={colors.destructiveForeground}
          fullWidth
          size="large"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loginContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loginCard: {
    padding: 32,
    alignItems: "center",
  },
  lockIcon: {
    marginBottom: 16,
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  loginSubtitle: {
    fontSize: 14,
    marginBottom: 32,
  },
  loginBtn: {
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  profileCard: {
    alignItems: "center",
    padding: 24,
    marginBottom: 8,
  },
  avatarCircle: {
    width: 70,
    height: 70,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  userName: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
  },
  infoCard: {
    padding: 16,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  infoLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoIcon: {
    marginRight: 10,
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  separator: {
    height: 1,
  },
  settingCard: {
    padding: 16,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  logoutSection: {
    marginTop: 24,
  },
});
