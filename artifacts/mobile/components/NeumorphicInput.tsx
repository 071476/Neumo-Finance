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
  keyboardType?: "default" | "email-address" | "numeric";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  style?: ViewStyle;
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
}: NeumorphicInputProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const focusAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(focusAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(focusAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", colors.primary + "60"],
  });

  const insetShadow =
    Platform.OS === "web"
      ? {
          // @ts-ignore
          boxShadow: focused
            ? `inset 4px 4px 10px ${colors.shadowDark}, inset -4px -4px 10px ${colors.shadowLight}, 0 0 0 2px ${colors.primary}40`
            : `inset 4px 4px 10px ${colors.shadowDark}, inset -4px -4px 10px ${colors.shadowLight}`,
        }
      : {};

  return (
    <View style={[styles.wrapper, style]}>
      <Text
        style={[
          styles.label,
          {
            color: focused ? colors.primary : colors.mutedForeground,
            fontFamily: "Inter_600SemiBold",
          },
        ]}
      >
        {label}
      </Text>
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: colors.background,
            borderRadius: 16,
            borderWidth: 1.5,
            borderColor,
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
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: focused ? colors.primary + "12" : "transparent" },
          ]}
        >
          <Feather
            name={icon}
            size={18}
            color={focused ? colors.primary : colors.mutedForeground}
          />
        </View>
        <TextInput
          style={[
            styles.input,
            {
              color: colors.foreground,
              fontFamily: "Inter_400Regular",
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
        />
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setShowPassword((p) => !p)}
            activeOpacity={0.6}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <View
              style={[
                styles.eyeWrap,
                {
                  backgroundColor: showPassword
                    ? colors.primary + "15"
                    : "transparent",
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
    overflow: "hidden",
  },
  iconWrap: {
    width: 44,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingHorizontal: 8,
    height: "100%",
  },
  eyeWrap: {
    width: 44,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
});
