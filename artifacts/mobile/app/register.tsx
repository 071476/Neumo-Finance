import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
  Animated,
  BackHandler,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { NeumorphicInput } from "@/components/NeumorphicInput";

const TOTAL_STEPS = 4;

// ── Mock Código Postal data (simulated lookup) ─────────────────────────────
const CP_DATA: Record<string, { city: string; state: string }> = {
  "87000": { city: "Victoria", state: "Tamaulipas" },
  "87300": { city: "Matamoros", state: "Tamaulipas" },
  "87340": { city: "Matamoros", state: "Tamaulipas" },
  "87360": { city: "Matamoros", state: "Tamaulipas" },
  "89600": { city: "Altamira", state: "Tamaulipas" },
  "22000": { city: "Tijuana", state: "Baja California" },
  "22400": { city: "Tijuana", state: "Baja California" },
  "21900": { city: "Mexicali", state: "Baja California" },
  "64000": { city: "Monterrey", state: "Nuevo León" },
  "64600": { city: "Monterrey", state: "Nuevo León" },
  "06600": { city: "Ciudad de México", state: "CDMX" },
  "44100": { city: "Guadalajara", state: "Jalisco" },
  "20000": { city: "Aguascalientes", state: "Aguascalientes" },
};

// ── Mock colonias por CP ────────────────────────────────────────────────────
const CP_COLONIAS: Record<string, string[]> = {
  "87000": ["Centro", "Fraccionamiento Balcones", "Lomas de Santander"],
  "87300": ["Centro", "Fraccionamiento Victoria", "Colonia Jardín"],
  "87340": ["Longoria", "Ampliación Longoria", "Fraccionamiento Las Flores"],
  "87360": ["Lauro Villar", "Ampliación Lauro Villar", "Ejido Las Rusias"],
  "89600": ["Centro", "Industrial Altamira", "Fraccionamiento Las Palmas"],
  "22000": ["Centro", "Zona Centro", "Playas de Tijuana"],
  "22400": ["La Mesa", "Chapultepec", "Hipódromo"],
  "21900": ["Centro", "Pueblo Nuevo", "Burocrática"],
  "64000": ["Centro", "Obispado", "Cumbres"],
  "64600": ["Del Valle", "Cumbres", "San Pedro Garza García"],
  "06600": ["Juárez", "Roma Norte", "Condesa"],
  "44100": ["Centro", "Americana", "Providencia"],
  "20000": ["Centro", "Morelos", "Alameda"],
};

// ── Phone formatter: +52 XXX XXX XXXX ─────────────────────────────────────
// Strip the +52 prefix BEFORE extracting digits so "52" from the country code
// is never counted as part of the 10-digit national number.
function formatPhoneMX(raw: string): string {
  const withoutPrefix = raw.replace(/^\+52\s?/, "");
  const digits = withoutPrefix.replace(/\D/g, "").slice(0, 10);
  if (digits.length === 0) return "";
  if (digits.length <= 3) return `+52 ${digits}`;
  if (digits.length <= 6) return `+52 ${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `+52 ${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

const STEP_META: Array<{ label: string; icon: keyof typeof Feather.glyphMap }> = [
  { label: "Acceso", icon: "lock" },
  { label: "Contacto", icon: "phone" },
  { label: "Identidad", icon: "credit-card" },
  { label: "Biométrico", icon: "activity" },
];

function raised(colors: any) {
  if (Platform.OS === "web") {
    return {
      // @ts-ignore
      boxShadow: `8px 8px 18px ${colors.shadowDark}, -8px -8px 18px ${colors.shadowLight}`,
    };
  }
  return {
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 8, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 10,
  };
}

function raisedCard(colors: any) {
  if (Platform.OS === "web") {
    return {
      // @ts-ignore
      boxShadow: `10px 10px 22px ${colors.shadowDark}, -10px -10px 22px ${colors.shadowLight}`,
    };
  }
  return {
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 10, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 12,
  };
}

export default function RegisterScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login } = useApp();

  const [step, setStep] = useState(1);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const bioPulse = useRef(new Animated.Value(1)).current;

  // Step 1
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Step 2
  const [phone, setPhone] = useState("");
  const [cp, setCp] = useState("");
  const [cpCity, setCpCity] = useState("");
  const [cpState, setCpState] = useState("");
  const [cpLookedUp, setCpLookedUp] = useState(false);
  const [colonia, setColonia] = useState("");
  const [coloniaOpen, setColoniaOpen] = useState(false);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");

  // Inline validation errors
  const [step1Error, setStep1Error] = useState("");
  const [step2Error, setStep2Error] = useState("");

  // Step 3
  const [ineFront, setIneFront] = useState(false);
  const [ineBack, setIneBack] = useState(false);
  const [selfie, setSelfie] = useState(false);

  // Step 4
  const [bioRegistered, setBioRegistered] = useState(false);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  // Colonia derived values — computed every render, used in Step 2 UI
  const coloniaOptions = CP_COLONIAS[cp] ?? [];
  const coloniaEnabled = cpLookedUp && coloniaOptions.length > 0;
  const coloniaHasError = step2Error.includes("colonia");

  useEffect(() => {
    if (step === 4) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(bioPulse, { toValue: 1.06, duration: 900, useNativeDriver: true }),
          Animated.timing(bioPulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }
  }, [step]);

  const animateStep = (nextStep: number) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: -30, duration: 180, useNativeDriver: true }),
    ]).start(() => {
      setStep(nextStep);
      slideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    });
  };

  // ── CP auto-lookup ──────────────────────────────────────────────────────
  const handleCpChange = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 5);
    setCp(digits);
    // Reset colonia whenever CP changes
    setColonia("");
    setColoniaOpen(false);
    if (digits.length === 5) {
      const found = CP_DATA[digits];
      if (found) {
        setCpCity(found.city);
        setCpState(found.state);
        setCity(found.city);
        setStateName(found.state);
        setCpLookedUp(true);
      } else {
        // Unknown CP — clear and let user type manually
        setCpCity("");
        setCpState("");
        setCity("");
        setStateName("");
        setCpLookedUp(false);
      }
    } else {
      setCpLookedUp(false);
      setCpCity("");
      setCpState("");
      setCity("");
      setStateName("");
    }
    setStep2Error("");
  };

  // ── Phone handler ────────────────────────────────────────────────────────
  const handlePhoneChange = (text: string) => {
    setPhone(formatPhoneMX(text));
    setStep2Error("");
  };

  const goNext = () => {
    if (step === 1) {
      if (!email || !password || !confirmPassword) {
        setStep1Error("Por favor completa todos los campos.");
        return;
      }
      if (password !== confirmPassword) {
        setStep1Error("Las contraseñas no coinciden. Verifica e intenta de nuevo.");
        return;
      }
      setStep1Error("");
    }
    if (step === 2) {
      const rawPhone = phone.replace(/\D/g, "");
      if (cp.length < 5) {
        setStep2Error("Ingresa tu Código Postal de 5 dígitos.");
        return;
      }
      if (cpLookedUp && !colonia) {
        setStep2Error("Selecciona tu colonia o fraccionamiento.");
        return;
      }
      if (!street) {
        setStep2Error("Ingresa tu calle y número.");
        return;
      }
      if (rawPhone.length < 10) {
        setStep2Error("Ingresa un número de teléfono válido (10 dígitos).");
        return;
      }
      setStep2Error("");
    }
    if (step < TOTAL_STEPS) animateStep(step + 1);
  };

  const goBack = () => {
    if (step === 1) {
      router.back();
    } else {
      animateStep(step - 1);
    }
  };

  const handleBiometric = () => {
    if (bioRegistered) return;
    Animated.sequence([
      Animated.timing(bioPulse, { toValue: 0.92, duration: 120, useNativeDriver: true }),
      Animated.timing(bioPulse, { toValue: 1.1, duration: 200, useNativeDriver: true }),
      Animated.timing(bioPulse, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start(() => {
      setBioRegistered(true);
      setTimeout(() => {
        login();
        router.replace("/(tabs)");
      }, 1400);
    });
  };

  const pwStrength = (() => {
    if (password.length === 0) return 0;
    if (password.length < 4) return 1;
    if (password.length < 7) return 2;
    if (password.length < 10) return 3;
    return 4;
  })();
  const strLabels = ["", "Débil", "Regular", "Buena", "Fuerte"];
  const strColors = ["", colors.destructive, "#F39C12", "#27AE60", colors.primary];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* ── Fixed Header ── */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + (Platform.OS === "web" ? webTopInset : 0) + 12,
            backgroundColor: colors.background,
          },
        ]}
      >
        <TouchableOpacity onPress={goBack} activeOpacity={0.75} style={styles.backBtn}>
          <View
            style={[
              styles.backCircle,
              { backgroundColor: colors.background, borderRadius: 16 },
              raised(colors),
            ]}
          >
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </View>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
            Crear cuenta
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
            Paso {step} de {TOTAL_STEPS}
          </Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* ── Progress Bar ── */}
      <View style={[styles.progressSection, { backgroundColor: colors.background }]}>
        <ProgressBar step={step} colors={colors} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 20,
          paddingBottom: insets.bottom + 40,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <View>
              <StepHeader colors={colors} icon="lock" title="Datos de acceso" subtitle="Crea tu correo y contraseña segura" />
              <View style={[cardStyles.card, { backgroundColor: colors.background, borderRadius: 24 }, raisedCard(colors)]}>
                <NeumorphicInput
                  label="Correo electrónico"
                  placeholder="correo@ejemplo.com"
                  value={email}
                  onChangeText={(t) => { setEmail(t); setStep1Error(""); }}
                  icon="mail"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <NeumorphicInput
                  label="Contraseña"
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChangeText={(t) => { setPassword(t); setStep1Error(""); }}
                  icon="lock"
                  secureTextEntry
                />
                {password.length > 0 && (
                  <View style={cardStyles.strengthRow}>
                    {[1, 2, 3, 4].map((i) => (
                      <View
                        key={i}
                        style={[
                          cardStyles.strengthBar,
                          {
                            backgroundColor: pwStrength >= i ? strColors[pwStrength] : colors.border,
                            borderRadius: 4,
                          },
                        ]}
                      />
                    ))}
                    <Text style={[cardStyles.strengthText, { color: strColors[pwStrength] || colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                      {strLabels[pwStrength]}
                    </Text>
                  </View>
                )}
                <NeumorphicInput
                  label="Confirmar contraseña"
                  placeholder="Repite tu contraseña"
                  value={confirmPassword}
                  onChangeText={(t) => { setConfirmPassword(t); setStep1Error(""); }}
                  icon="shield"
                  secureTextEntry
                  style={{ marginBottom: 0 }}
                />
              </View>
              {/* ── Step 1 inline error ── */}
              {step1Error ? (
                <View style={errStyles.row}>
                  <Feather name="alert-circle" size={14} color={colors.destructive} />
                  <Text style={[errStyles.text, { color: colors.destructive, fontFamily: "Inter_500Medium" }]}>
                    {step1Error}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <View>
              <StepHeader colors={colors} icon="map-pin" title="Contacto y dirección" subtitle="Necesitamos tu información de contacto" />
              <View style={[cardStyles.card, { backgroundColor: colors.background, borderRadius: 24 }, raisedCard(colors)]}>

                {/* 1. Código Postal — always first, numeric keyboard */}
                <NeumorphicInput
                  label="Código Postal"
                  placeholder="87300"
                  value={cp}
                  onChangeText={handleCpChange}
                  icon="map-pin"
                  keyboardType="number-pad"
                  error={step2Error.includes("Código Postal")}
                />

                {/* CP status badge */}
                {cp.length === 5 && (
                  <View style={[cpStyles.badge, {
                    backgroundColor: cpLookedUp ? colors.success + "14" : colors.mutedForeground + "12",
                    borderColor: cpLookedUp ? colors.success + "45" : colors.border,
                    borderRadius: 12,
                  }]}>
                    <Feather
                      name={cpLookedUp ? "check-circle" : "info"}
                      size={14}
                      color={cpLookedUp ? colors.success : colors.mutedForeground}
                    />
                    <Text style={[cpStyles.badgeText, {
                      color: cpLookedUp ? colors.success : colors.mutedForeground,
                      fontFamily: "Inter_500Medium",
                    }]}>
                      {cpLookedUp
                        ? `${cpCity}, ${cpState} — CP verificado ✓`
                        : "CP no encontrado — completa manualmente"}
                    </Text>
                  </View>
                )}

                {/* 2. Colonia / Fraccionamiento — dropdown, unlocks after CP */}
                <View style={{ marginBottom: 16 }}>
                  <Text style={[colDropStyles.label, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>
                    Colonia / Fraccionamiento
                  </Text>
                  <TouchableOpacity
                    activeOpacity={coloniaEnabled ? 0.75 : 1}
                    onPress={() => { if (coloniaEnabled) setColoniaOpen((o) => !o); }}
                    style={[
                      colDropStyles.trigger,
                      {
                        backgroundColor: colors.background,
                        borderColor: coloniaHasError
                          ? colors.destructive + "80"
                          : coloniaEnabled ? colors.border : colors.border + "60",
                      },
                      Platform.OS === "web"
                        ? (coloniaEnabled
                            ? { boxShadow: `6px 6px 14px ${colors.shadowDark}, -6px -6px 14px ${colors.shadowLight}` }
                            : { boxShadow: `inset 3px 3px 8px ${colors.shadowDark}40, inset -3px -3px 8px ${colors.shadowLight}80` })
                        : coloniaEnabled
                          ? { shadowColor: colors.shadowDark, shadowOffset: { width: 5, height: 5 }, shadowOpacity: 0.38, shadowRadius: 10, elevation: 6 }
                          : { shadowColor: colors.shadowDark, shadowOffset: { width: 2, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 1 },
                    ]}
                  >
                    <Feather
                      name="grid"
                      size={15}
                      color={coloniaEnabled ? colors.primary : colors.mutedForeground + "70"}
                      style={{ marginRight: 10 }}
                    />
                    <Text style={[colDropStyles.triggerText, {
                      flex: 1,
                      color: colonia ? colors.foreground : coloniaEnabled ? colors.mutedForeground : colors.mutedForeground + "60",
                      fontFamily: colonia ? "Inter_600SemiBold" : "Inter_400Regular",
                    }]}>
                      {colonia ? colonia : coloniaEnabled ? "Selecciona tu colonia…" : "Ingresa el CP primero"}
                    </Text>
                    <Feather
                      name={coloniaOpen ? "chevron-up" : "chevron-down"}
                      size={16}
                      color={coloniaEnabled ? colors.primary : colors.mutedForeground + "50"}
                    />
                  </TouchableOpacity>

                  {/* Dropdown list */}
                  {coloniaOpen && coloniaEnabled && (
                    <View style={[
                      colDropStyles.optionsList,
                      { backgroundColor: colors.background, borderColor: colors.border },
                      Platform.OS === "web"
                        ? { boxShadow: `8px 8px 20px ${colors.shadowDark}, -4px -4px 12px ${colors.shadowLight}` }
                        : { shadowColor: colors.shadowDark, shadowOffset: { width: 6, height: 6 }, shadowOpacity: 0.4, shadowRadius: 14, elevation: 8 },
                    ]}>
                      {coloniaOptions.map((opt, idx) => (
                        <TouchableOpacity
                          key={opt}
                          activeOpacity={0.7}
                          onPress={() => { setColonia(opt); setColoniaOpen(false); setStep2Error(""); }}
                          style={[
                            colDropStyles.optionItem,
                            {
                              borderBottomWidth: idx < coloniaOptions.length - 1 ? 1 : 0,
                              borderBottomColor: colors.border + "60",
                              backgroundColor: colonia === opt ? colors.primary + "12" : "transparent",
                            },
                          ]}
                        >
                          <Feather
                            name={colonia === opt ? "check-circle" : "circle"}
                            size={15}
                            color={colonia === opt ? colors.primary : colors.mutedForeground + "70"}
                            style={{ marginRight: 10 }}
                          />
                          <Text style={[colDropStyles.optionText, {
                            color: colonia === opt ? colors.primary : colors.foreground,
                            fontFamily: colonia === opt ? "Inter_600SemiBold" : "Inter_400Regular",
                          }]}>
                            {opt}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {coloniaHasError && (
                    <Text style={[colDropStyles.errorText, { color: colors.destructive, fontFamily: "Inter_500Medium" }]}>
                      Selecciona una colonia para continuar
                    </Text>
                  )}
                </View>

                {/* 3. Calle y Número Exterior e Interior */}
                <NeumorphicInput
                  label="Calle, Núm. Exterior e Interior"
                  placeholder="Av. Reforma #123, Int. 4"
                  value={street}
                  onChangeText={(t) => { setStreet(t); setStep2Error(""); }}
                  icon="home"
                  autoCapitalize="words"
                  error={step2Error.includes("calle")}
                />

                {/* 4. Ciudad — auto-filled, visually dimmed */}
                <NeumorphicInput
                  label="Ciudad / Municipio"
                  placeholder={cpLookedUp ? cpCity : "Matamoros"}
                  value={city}
                  onChangeText={(t) => { setCity(t); setStep2Error(""); }}
                  icon="map"
                  autoCapitalize="words"
                  editable={!cpLookedUp}
                />

                {/* 5. Estado — auto-filled, visually dimmed */}
                <NeumorphicInput
                  label="Estado"
                  placeholder={cpLookedUp ? cpState : "Tamaulipas"}
                  value={stateName}
                  onChangeText={(t) => { setStateName(t); setStep2Error(""); }}
                  icon="flag"
                  autoCapitalize="words"
                  editable={!cpLookedUp}
                />

                {/* 5. Teléfono celular — masked +52 XXX XXX XXXX */}
                <NeumorphicInput
                  label="Teléfono celular"
                  placeholder="+52 664 000 0000"
                  value={phone}
                  onChangeText={handlePhoneChange}
                  icon="phone"
                  keyboardType="phone-pad"
                  style={{ marginBottom: 0 }}
                  error={step2Error.includes("teléfono")}
                />
              </View>

              {/* ── Step 2 inline error ── */}
              {step2Error ? (
                <View style={errStyles.row}>
                  <Feather name="alert-circle" size={14} color={colors.destructive} />
                  <Text style={[errStyles.text, { color: colors.destructive, fontFamily: "Inter_500Medium" }]}>
                    {step2Error}
                  </Text>
                </View>
              ) : null}
            </View>
          )}

          {/* ── STEP 3 ── */}
          {step === 3 && (
            <View>
              <StepHeader colors={colors} icon="credit-card" title="Verificación de identidad" subtitle="Sube tus documentos oficiales para validar tu cuenta" />
              <DocUploadCard
                colors={colors}
                icon="image"
                label="INE (Frente)"
                sublabel="Subir foto de INE — parte frontal"
                captureMode="environment"
                done={ineFront}
                onComplete={() => setIneFront(true)}
              />
              <DocUploadCard
                colors={colors}
                icon="image"
                label="INE (Vuelta)"
                sublabel="Subir foto de INE — reverso"
                captureMode="environment"
                done={ineBack}
                onComplete={() => setIneBack(true)}
              />
              <DocUploadCard
                colors={colors}
                icon="camera"
                label="Tomar Selfie"
                sublabel="Con tu INE en mano, mira a la cámara"
                captureMode="user"
                done={selfie}
                onComplete={() => setSelfie(true)}
              />
              {ineFront && ineBack && selfie && (
                <View style={[s3styles.allDoneBadge, { backgroundColor: colors.success + "18", borderRadius: 14, borderWidth: 1, borderColor: colors.success + "40" }]}>
                  <Feather name="check-circle" size={18} color={colors.success} />
                  <Text style={[s3styles.allDoneText, { color: colors.success, fontFamily: "Inter_600SemiBold" }]}>
                    Documentos completos — ¡Listo!
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* ── STEP 4 ── */}
          {step === 4 && (
            <View style={s4styles.container}>
              <StepHeader colors={colors} icon="activity" title="Registro biométrico" subtitle="Registra tu huella para acceder de forma rápida y segura" />

              {/* Outer dashed ring */}
              <View style={s4styles.ringWrap}>
                <View style={[s4styles.ring, { borderColor: bioRegistered ? colors.success + "60" : colors.primary + "35", borderRadius: 110 }]} />
                <TouchableOpacity onPress={handleBiometric} activeOpacity={0.85} disabled={bioRegistered}>
                  <Animated.View
                    style={[
                      s4styles.bioBtn,
                      { backgroundColor: colors.background, borderRadius: 80, transform: [{ scale: bioPulse }] },
                      Platform.OS === "web"
                        ? {
                            // @ts-ignore
                            boxShadow: bioRegistered
                              ? `10px 10px 24px ${colors.shadowDark}, -10px -10px 24px ${colors.shadowLight}, 0 0 0 4px ${colors.success}40`
                              : `10px 10px 24px ${colors.shadowDark}, -10px -10px 24px ${colors.shadowLight}`,
                          }
                        : {
                            shadowColor: bioRegistered ? colors.success : colors.shadowDark,
                            shadowOffset: { width: 10, height: 10 },
                            shadowOpacity: 0.5,
                            shadowRadius: 20,
                            elevation: 14,
                          },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="fingerprint"
                      size={90}
                      color={bioRegistered ? colors.success : colors.primary}
                    />
                  </Animated.View>
                </TouchableOpacity>
              </View>

              {!bioRegistered ? (
                <View style={s4styles.statusBox}>
                  <Text style={[s4styles.tapText, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
                    Toca para registrar
                  </Text>
                  <Text style={[s4styles.tapSub, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                    Coloca tu dedo en el sensor biométrico
                  </Text>
                </View>
              ) : (
                <View style={[s4styles.successBadge, { backgroundColor: colors.success + "15", borderRadius: 16, borderWidth: 1, borderColor: colors.success + "40" }]}>
                  <Feather name="check-circle" size={22} color={colors.success} />
                  <Text style={[s4styles.successText, { color: colors.success, fontFamily: "Inter_700Bold" }]}>¡Huella registrada!</Text>
                  <Text style={[s4styles.redirectText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>Redirigiendo...</Text>
                </View>
              )}

              <View style={s4styles.tipsRow}>
                {[
                  { icon: "shield" as const, text: "100% seguro" },
                  { icon: "zap" as const, text: "Acceso rápido" },
                  { icon: "eye-off" as const, text: "Privado" },
                ].map((tip) => (
                  <View
                    key={tip.text}
                    style={[
                      s4styles.tipCard,
                      { backgroundColor: colors.background, borderRadius: 16 },
                      Platform.OS === "web"
                        ? {
                            // @ts-ignore
                            boxShadow: `5px 5px 12px ${colors.shadowDark}, -5px -5px 12px ${colors.shadowLight}`,
                          }
                        : {
                            shadowColor: colors.shadowDark,
                            shadowOffset: { width: 5, height: 5 },
                            shadowOpacity: 0.38,
                            shadowRadius: 10,
                            elevation: 6,
                          },
                    ]}
                  >
                    <Feather name={tip.icon} size={18} color={colors.primary} />
                    <Text style={[s4styles.tipText, { color: colors.mutedForeground, fontFamily: "Inter_500Medium" }]}>{tip.text}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ── Next Button (steps 1-3) ── */}
          {step < 4 && <NextButton colors={colors} onPress={goNext} />}

          {/* ── Footer (step 1 only) ── */}
          {step === 1 && (
            <View style={styles.footerRow}>
              <Text style={[styles.footerText, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
                ¿Ya tienes cuenta?{" "}
              </Text>
              <TouchableOpacity onPress={() => router.replace("/login")}>
                <Text style={[styles.footerLink, { color: colors.primary, fontFamily: "Inter_700Bold" }]}>
                  Inicia sesión
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────
function ProgressBar({ step, colors }: { step: number; colors: any }) {
  return (
    <View style={pbStyles.container}>
      {STEP_META.map((meta, i) => {
        const idx = i + 1;
        const isActive = step === idx;
        const isDone = step > idx;
        return (
          <React.Fragment key={idx}>
            <View style={pbStyles.stepCol}>
              <View
                style={[
                  pbStyles.circle,
                  { backgroundColor: isDone || isActive ? colors.primary : colors.background, borderRadius: 22 },
                  isDone || isActive
                    ? Platform.OS === "web"
                      ? {
                          // @ts-ignore
                          boxShadow: `0 4px 14px ${colors.primary}55`,
                        }
                      : {
                          shadowColor: colors.primary,
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.4,
                          shadowRadius: 8,
                          elevation: 6,
                        }
                    : Platform.OS === "web"
                    ? {
                        // @ts-ignore
                        boxShadow: `inset 3px 3px 7px ${colors.shadowDark}, inset -3px -3px 7px ${colors.shadowLight}`,
                      }
                    : {
                        shadowColor: colors.shadowDark,
                        shadowOffset: { width: 2, height: 2 },
                        shadowOpacity: 0.2,
                        shadowRadius: 4,
                        elevation: 1,
                      },
                ]}
              >
                {isDone ? (
                  <Feather name="check" size={16} color="#fff" />
                ) : (
                  <Feather name={meta.icon} size={16} color={isActive ? "#fff" : colors.mutedForeground} />
                )}
              </View>
              <Text
                style={[
                  pbStyles.label,
                  {
                    color: isActive || isDone ? colors.primary : colors.mutedForeground,
                    fontFamily: isActive ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}
              >
                {meta.label}
              </Text>
            </View>

            {i < STEP_META.length - 1 && (
              <View style={pbStyles.lineWrap}>
                <View style={[pbStyles.lineTrack, { backgroundColor: colors.border }]} />
                <View style={[pbStyles.lineFill, { backgroundColor: colors.primary, width: step > idx ? "100%" : "0%" }]} />
              </View>
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

// ─── Step Header ──────────────────────────────────────────────────────────────
function StepHeader({ colors, icon, title, subtitle }: { colors: any; icon: keyof typeof Feather.glyphMap; title: string; subtitle: string }) {
  return (
    <View style={shStyles.container}>
      <View style={[shStyles.iconBubble, { backgroundColor: colors.primary + "18", borderRadius: 22 }]}>
        <Feather name={icon} size={26} color={colors.primary} />
      </View>
      <Text style={[shStyles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>{title}</Text>
      <Text style={[shStyles.subtitle, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>{subtitle}</Text>
    </View>
  );
}

// ─── Doc Upload Card ──────────────────────────────────────────────────────────
function DocUploadCard({
  colors,
  icon,
  label,
  sublabel,
  captureMode,
  done,
  onComplete,
}: {
  colors: any;
  icon: keyof typeof Feather.glyphMap;
  label: string;
  sublabel: string;
  captureMode: "environment" | "user";
  done: boolean;
  onComplete: () => void;
}) {
  const [isPressed, setIsPressed] = useState(false);
  const [showPerm, setShowPerm] = useState(false);

  // ── CÁMARA DE FONDO PERMANENTE ────────────────────────────────────────────
  // En lugar de abrir el Activity de Android (launchCameraAsync), renderizamos
  // CameraView dentro de nuestro propio Modal de React Native. Al dar 'atrás',
  // solo ocultamos el Modal — el teléfono nunca siente que salió de la app.
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);

  // Web only: hidden <input type="file">
  const inputRef = useRef<HTMLInputElement | null>(null);

  // ── CÓDIGO MAESTRO: BackHandler unificado (prioridad nivel 1) ─────────────
  useEffect(() => {
    if (Platform.OS === "web") return;

    const backAction = () => {
      // Si el Modal de permiso está abierto
      if (showPerm) {
        setShowPerm(false);
        return true; // Bloquea la salida a Replit
      }
      // Si la cámara (Selfie o INE) está abierta
      if (isCameraVisible) {
        setIsCameraVisible(false);
        return true; // Bloquea la salida a Replit
      }
      return false; // Si no hay nada abierto, permite el comportamiento normal
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );
    return () => backHandler.remove();
  }, [showPerm, isCameraVisible]);

  // ── Web: hidden file input ────────────────────────────────────────────────
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = document.createElement("input");
    el.type = "file";
    el.accept = "image/*";
    // @ts-ignore
    el.capture = captureMode;
    el.setAttribute("style", "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;");
    document.body.appendChild(el);
    inputRef.current = el;
    const handleChange = () => {
      if (el.files && el.files.length > 0) {
        setTimeout(() => { onComplete(); el.value = ""; }, 900);
      }
    };
    el.addEventListener("change", handleChange);
    return () => {
      el.removeEventListener("change", handleChange);
      if (document.body.contains(el)) document.body.removeChild(el);
    };
  }, []);

  // ── Permitir: solicitar permiso y abrir cámara embebida ──────────────────
  const onPermit = async () => {
    setShowPerm(false);

    if (Platform.OS === "web") {
      inputRef.current?.click();
      return;
    }

    // Verificar/solicitar permiso de cámara
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(
          "Permiso requerido",
          "Habilita el acceso a la cámara en Configuración del dispositivo."
        );
        return;
      }
    }

    // Mostrar cámara DENTRO de FronteraPay (no abrimos ningún Activity externo)
    setIsCameraVisible(true);
  };

  // ── Capturar foto con el botón disparador ─────────────────────────────────
  const takePhoto = async () => {
    try {
      if (!cameraRef.current) return;
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.82 });
      if (photo?.uri) {
        setIsCameraVisible(false);
        onComplete(); // ✓ foto tomada — marcar tarjeta como completada
      }
    } catch {
      setIsCameraVisible(false); // error silencioso — usuario regresa al formulario
    }
  };

  const handlePress = () => {
    if (done || isCameraVisible) return;
    setShowPerm(true);
  };

  const cardShadow = (): object => {
    if (done) return {};
    if (Platform.OS === "web") {
      return {
        // @ts-ignore
        boxShadow: isPressed
          ? `inset 5px 5px 12px ${colors.shadowDark}, inset -5px -5px 12px ${colors.shadowLight}`
          : `8px 8px 18px ${colors.shadowDark}, -8px -8px 18px ${colors.shadowLight}`,
      };
    }
    return isPressed
      ? { shadowColor: colors.shadowDark, shadowOffset: { width: 2, height: 2 }, shadowOpacity: 0.12, shadowRadius: 4, elevation: 1 }
      : { shadowColor: colors.shadowDark, shadowOffset: { width: 8, height: 8 }, shadowOpacity: 0.42, shadowRadius: 14, elevation: 8 };
  };

  const sublabelText = isCameraVisible
    ? "Cámara activa — toca el disparador"
    : done
    ? "Cargado correctamente ✓"
    : isPressed
    ? "Abriendo cámara..."
    : sublabel;

  return (
    <>
      {/* ── Permission Modal ─────────────────────────────────────────────── */}
      <Modal
        visible={showPerm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPerm(false)}
      >
        <View style={permStyles.backdrop}>
          <View
            style={[
              permStyles.sheet,
              { backgroundColor: colors.background, borderRadius: 28 },
              Platform.OS === "web"
                ? {
                    // @ts-ignore
                    boxShadow: `0 20px 60px rgba(0,0,0,0.25), 12px 12px 28px ${colors.shadowDark}, -12px -12px 28px ${colors.shadowLight}`,
                  }
                : {
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 16 },
                    shadowOpacity: 0.28,
                    shadowRadius: 28,
                    elevation: 20,
                  },
            ]}
          >
            {/* Camera icon bubble */}
            <View style={[permStyles.iconRing, { backgroundColor: colors.primary + "15", borderRadius: 40 }]}>
              <Feather name="camera" size={32} color={colors.primary} />
            </View>

            <Text style={[permStyles.title, { color: colors.foreground, fontFamily: "Inter_700Bold" }]}>
              Acceso a cámara
            </Text>
            <Text style={[permStyles.body, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              FronteraPay solicita acceso a la cámara para validación de identidad.
            </Text>

            {/* Buttons */}
            <View style={permStyles.btnRow}>
              {/* Cancelar — neumorphic raised */}
              <TouchableOpacity
                onPress={() => setShowPerm(false)}
                activeOpacity={0.8}
                style={{ flex: 1 }}
              >
                <View
                  style={[
                    permStyles.btn,
                    { backgroundColor: colors.background, borderRadius: 16 },
                    Platform.OS === "web"
                      ? {
                          // @ts-ignore
                          boxShadow: `6px 6px 14px ${colors.shadowDark}, -6px -6px 14px ${colors.shadowLight}`,
                        }
                      : { shadowColor: colors.shadowDark, shadowOffset: { width: 6, height: 6 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 6 },
                  ]}
                >
                  <Text style={[permStyles.btnTextCancel, { color: colors.mutedForeground, fontFamily: "Inter_600SemiBold" }]}>
                    Cancelar
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Permitir — primary filled */}
              <TouchableOpacity
                onPress={onPermit}   // ← real user tap → input.click() works on mobile
                activeOpacity={0.85}
                style={{ flex: 1 }}
              >
                <View
                  style={[
                    permStyles.btn,
                    { backgroundColor: colors.primary, borderRadius: 16 },
                    Platform.OS === "web"
                      ? {
                          // @ts-ignore
                          boxShadow: `6px 6px 16px ${colors.shadowDark}, -4px -4px 10px ${colors.shadowLight}, 0 4px 18px ${colors.primary}55`,
                        }
                      : { shadowColor: colors.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
                  ]}
                >
                  <Feather name="camera" size={15} color="#fff" style={{ marginRight: 6 }} />
                  <Text style={[permStyles.btnTextAllow, { fontFamily: "Inter_700Bold" }]}>
                    Permitir
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Camera Overlay Modal — CameraView montado dentro de FronteraPay ── */}
      {/* Back press → onRequestClose → setIsCameraVisible(false) → se queda en app */}
      {Platform.OS !== "web" && (
        <Modal
          visible={isCameraVisible}
          animationType="slide"
          onRequestClose={() => setIsCameraVisible(false)}
          statusBarTranslucent
        >
          <View style={{ flex: 1, backgroundColor: "#000" }}>
            {/* CameraView renderizado dentro de nuestro propio Modal RN */}
            <CameraView
              ref={cameraRef}
              style={{ flex: 1 }}
              facing={captureMode === "user" ? "front" : "back"}
            />
            {/* Controles superpuestos */}
            <View style={camOverlayStyles.controls}>
              <TouchableOpacity
                onPress={() => setIsCameraVisible(false)}
                style={camOverlayStyles.closeBtn}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              >
                <Feather name="x" size={26} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity onPress={takePhoto} style={camOverlayStyles.shutter}>
                <View style={camOverlayStyles.shutterRing}>
                  <View style={camOverlayStyles.shutterDisk} />
                </View>
              </TouchableOpacity>

              <View style={{ width: 54 }} />
            </View>
          </View>
        </Modal>
      )}

      {/* ── Card ──────────────────────────────────────────────────────────── */}
      <TouchableOpacity
        onPressIn={() => !done && setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        onPress={handlePress}
        activeOpacity={1}
        disabled={done}
      >
        <View
          style={[
            docStyles.card,
            {
              backgroundColor: done ? colors.success + "10" : colors.background,
              borderRadius: 20,
              borderWidth: 1.5,
              borderColor: done ? colors.success + "50" : isPressed ? colors.primary + "40" : "transparent",
            },
            cardShadow(),
          ]}
        >
          {/* Icon bubble — sinks when pressed */}
          <View
            style={[
              docStyles.iconBubble,
              {
                borderRadius: 18,
                backgroundColor: done ? colors.success + "20" : isPressed ? colors.primary + "20" : colors.primary + "12",
              },
              !done && isPressed && Platform.OS === "web"
                ? {
                    // @ts-ignore
                    boxShadow: `inset 3px 3px 7px ${colors.shadowDark}, inset -3px -3px 7px ${colors.shadowLight}`,
                  }
                : {},
            ]}
          >
            {done ? (
              <Feather name="check" size={26} color={colors.success} />
            ) : isCameraVisible ? (
              <SpinnerIcon color={colors.primary} />
            ) : (
              <Feather name={icon} size={26} color={colors.primary} style={{ opacity: isPressed ? 0.7 : 1 }} />
            )}
          </View>

          <View style={docStyles.textCol}>
            <Text style={[docStyles.label, { color: done ? colors.success : isPressed ? colors.primary : colors.foreground, fontFamily: "Inter_600SemiBold" }]}>
              {label}
            </Text>
            <Text style={[docStyles.sublabel, { color: colors.mutedForeground, fontFamily: "Inter_400Regular" }]}>
              {sublabelText}
            </Text>
          </View>

          <View style={[docStyles.statusDot, { backgroundColor: done ? colors.success : isPressed ? colors.primary : colors.border, borderRadius: 10, opacity: isPressed && !done ? 0.65 : 1 }]} />
        </View>
      </TouchableOpacity>
    </>
  );
}

function SpinnerIcon({ color }: { color: string }) {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 800, useNativeDriver: true }));
    anim.start();
    return () => anim.stop();
  }, []);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Feather name="loader" size={24} color={color} />
    </Animated.View>
  );
}

// ─── Next Button ──────────────────────────────────────────────────────────────
function NextButton({ colors, onPress }: { colors: any; onPress: () => void }) {
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.timing(pressAnim, { toValue: 1, duration: 100, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    Animated.timing(pressAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start();
    onPress();
  };

  const scale = pressAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] });

  return (
    <TouchableOpacity activeOpacity={1} onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.nextBtnWrapper}>
      <Animated.View
        style={[
          styles.nextBtn,
          {
            backgroundColor: colors.primary,
            borderRadius: 18,
            transform: [{ scale }],
          },
          Platform.OS === "web"
            ? {
                // @ts-ignore
                boxShadow: `8px 8px 20px ${colors.shadowDark}, -4px -4px 12px ${colors.shadowLight}, 0 6px 24px ${colors.primary}55`,
              }
            : {
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.45,
                shadowRadius: 16,
                elevation: 12,
              },
        ]}
      >
        <Text style={[styles.nextBtnText, { fontFamily: "Inter_700Bold" }]}>Siguiente</Text>
        <View style={[styles.nextArrow, { backgroundColor: "#ffffff28", borderRadius: 12 }]}>
          <Feather name="arrow-right" size={18} color="#fff" />
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingBottom: 14 },
  backBtn: { padding: 2 },
  backCircle: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: { fontSize: 18, fontWeight: "700" },
  headerSub: { fontSize: 12, marginTop: 2 },
  progressSection: { paddingHorizontal: 20, paddingBottom: 8 },
  nextBtnWrapper: { marginTop: 28, marginBottom: 20 },
  nextBtn: { height: 58, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  nextBtnText: { color: "#fff", fontSize: 17, fontWeight: "700", letterSpacing: 0.3, flex: 1, textAlign: "center", marginLeft: 32 },
  nextArrow: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  footerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginBottom: 8 },
  footerText: { fontSize: 14 },
  footerLink: { fontSize: 14 },
});

const pbStyles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "flex-start", paddingVertical: 8 },
  stepCol: { alignItems: "center", width: 52 },
  circle: { width: 44, height: 44, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  label: { fontSize: 10, textAlign: "center", letterSpacing: 0.2 },
  lineWrap: { flex: 1, height: 44, justifyContent: "center" },
  lineTrack: { height: 3, borderRadius: 2 },
  lineFill: { height: 3, borderRadius: 2, position: "absolute", top: 0 },
});

const cardStyles = StyleSheet.create({
  card: { padding: 22, marginBottom: 8 },
  strengthRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 12, marginTop: 6 },
  strengthBar: { flex: 1, height: 4 },
  strengthText: { fontSize: 11, marginLeft: 4, minWidth: 50 },
});

const shStyles = StyleSheet.create({
  container: { alignItems: "center", marginBottom: 22 },
  iconBubble: { width: 66, height: 66, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 6, textAlign: "center" },
  subtitle: { fontSize: 13, textAlign: "center", lineHeight: 20, paddingHorizontal: 10 },
});

const docStyles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", padding: 18, marginBottom: 14 },
  iconBubble: { width: 58, height: 58, alignItems: "center", justifyContent: "center", marginRight: 16 },
  textCol: { flex: 1 },
  label: { fontSize: 15, fontWeight: "600", marginBottom: 3 },
  sublabel: { fontSize: 12, lineHeight: 18 },
  statusDot: { width: 12, height: 12 },
});

const s3styles = StyleSheet.create({
  allDoneBadge: { flexDirection: "row", alignItems: "center", padding: 14, gap: 10, marginTop: 4, marginBottom: 4 },
  allDoneText: { fontSize: 14, fontWeight: "600" },
});

const s4styles = StyleSheet.create({
  container: { alignItems: "center" },
  ringWrap: { alignItems: "center", justifyContent: "center", marginVertical: 20 },
  ring: { position: "absolute", width: 200, height: 200, borderWidth: 2, borderStyle: "dashed" },
  bioBtn: { width: 160, height: 160, alignItems: "center", justifyContent: "center" },
  statusBox: { alignItems: "center", marginTop: 12, marginBottom: 24 },
  tapText: { fontSize: 18, fontWeight: "700", marginBottom: 6 },
  tapSub: { fontSize: 13, textAlign: "center", lineHeight: 18, paddingHorizontal: 30 },
  successBadge: { alignItems: "center", paddingHorizontal: 28, paddingVertical: 16, gap: 6, marginTop: 12, marginBottom: 24 },
  successText: { fontSize: 18, fontWeight: "700" },
  redirectText: { fontSize: 13 },
  tipsRow: { flexDirection: "row", gap: 12, marginTop: 16, paddingHorizontal: 4, width: "100%" },
  tipCard: { flex: 1, alignItems: "center", paddingVertical: 16, gap: 8 },
  tipText: { fontSize: 11, fontWeight: "500", textAlign: "center" },
});

const errStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingHorizontal: 4,
  },
  text: {
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
  },
});

const cpStyles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 9,
    paddingHorizontal: 14,
    marginTop: -4,
    marginBottom: 14,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    flex: 1,
  },
});

const colDropStyles = StyleSheet.create({
  label: {
    fontSize: 12,
    letterSpacing: 0.5,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
  },
  triggerText: {
    fontSize: 15,
  },
  optionsList: {
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 6,
    overflow: "hidden",
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  optionText: {
    fontSize: 15,
    flex: 1,
  },
  errorText: {
    fontSize: 11,
    marginTop: 6,
    marginLeft: 4,
  },
});

const permStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  sheet: {
    width: "100%",
    maxWidth: 360,
    alignItems: "center",
    paddingTop: 36,
    paddingBottom: 28,
    paddingHorizontal: 28,
  },
  iconRing: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
    textAlign: "center",
  },
  body: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 28,
  },
  btnRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  btn: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  btnTextCancel: {
    fontSize: 15,
    fontWeight: "600",
  },
  btnTextAllow: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});

// ─── Camera Overlay Styles ─────────────────────────────────────────────────────
const camOverlayStyles = StyleSheet.create({
  controls: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 130,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 32,
    paddingBottom: 24,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  closeBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  shutter: {
    alignItems: "center",
    justifyContent: "center",
  },
  shutterRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterDisk: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#fff",
  },
});
