import React, { useState, useRef } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Animated,
  ViewStyle,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface NeumorphicInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  icon: keyof typeof Feather.glyphMap;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad" | "number-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  style?: ViewStyle;
  editable?: boolean;
  error?: boolean;
}

export function NeumorphicInput({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "none",
  style,
  editable = true,
  error = false,
}: NeumorphicInputProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const focusAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(focusAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(focusAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
  };

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      error ? colors.destructive + "70" : "transparent",
      error ? colors.destructive + "90" : colors.primary + "60",
    ],
  });

  const insetShadow =
    Platform.OS === "web"
      ? {
          // @ts-ignore
          boxShadow: focused
            ? `inset 4px 4px 10px ${colors.shadowDark}, inset -4px -4px 10px ${colors.shadowLight}, 0 0 0 2px ${error ? colors.destructive + "50" : colors.primary + "40"}`
            : `inset 4px 4px 10px ${colors.shadowDark}, inset -4px -4px 10px ${colors.shadowLight}`,
        }
      : {};

  const isReadOnly = !editable;

  return (
    <View style={[styles.wrapper, style]}>
      <Text
        style={[
          styles.label,
          {
            color: error
              ? colors.destructive
              : focused
              ? colors.primary
              : colors.mutedForeground,
            fontFamily: "Inter_600SemiBold",
          },
        ]}
      >
        {label}
      </Text>

      {/* Container is position:relative so the absolute eye button stacks above shadows */}
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: isReadOnly ? colors.background : colors.background,
            borderRadius: 16,
            borderWidth: 1.5,
            borderColor: error && !focused ? colors.destructive + "70" : borderColor,
            opacity: isReadOnly ? 0.72 : 1,
          },
          insetShadow,
          Platform.OS !== "web" && {
            shadowColor: colors.shadowDark,
            shadowOffset: { width: 3, height: 3 },
            shadowOpacity: focused ? 0.15 : 0.25,
            shadowRadius: 6,
            elevation: focused ? 0 : 2,
          },
        ]}
      >
        {/* Left icon */}
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: focused ? colors.primary + "12" : "transparent" },
          ]}
        >
          <Feather
            name={icon}
            size={18}
            color={
              error
                ? colors.destructive
                : focused
                ? colors.primary
                : colors.mutedForeground
            }
          />
        </View>

        {/* Text input — padded right so it never slides under the eye button */}
        <TextInput
          style={[
            styles.input,
            {
              color: isReadOnly ? colors.mutedForeground : colors.foreground,
              fontFamily: isReadOnly ? "Inter_600SemiBold" : "Inter_400Regular",
              paddingRight: secureTextEntry ? 52 : 10,
            },
          ]}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
        />

        {/* Eye toggle — absolutely positioned, z-index 999, always above neumorphic shadows */}
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setShowPassword((p) => !p)}
            activeOpacity={0.6}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.eyeAbsolute}
          >
            <View
              style={[
                styles.eyeInner,
                {
                  backgroundColor: showPassword ? colors.primary + "18" : "transparent",
                  borderRadius: 10,
                },
              ]}
            >
              <Feather
                name={showPassword ? "eye-off" : "eye"}
                size={19}
                color={showPassword ? colors.primary : colors.mutedForeground}
              />
            </View>
          </TouchableOpacity>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    height: 54,
    paddingHorizontal: 4,
    position: "relative",
  },
  iconWrap: {
    width: 44,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    flexShrink: 0,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingLeft: 4,
    height: "100%",
  },
  eyeAbsolute: {
    position: "absolute",
    right: 4,
    top: 0,
    bottom: 0,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
    // @ts-ignore — zIndex is valid across platforms
    zIndex: 999,
  },
  eyeInner: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
