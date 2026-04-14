import React from "react";
import { View, ViewStyle, StyleSheet, Platform } from "react-native";
import { useColors } from "@/hooks/useColors";

interface NeumorphicViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
  inset?: boolean;
  intensity?: "light" | "medium" | "strong";
}

export function NeumorphicView({
  children,
  style,
  inset = false,
  intensity = "medium",
}: NeumorphicViewProps) {
  const colors = useColors();

  const shadowMap = {
    light:  { offset: 4,  blur: 8,  elevation: 4 },
    medium: { offset: 8,  blur: 16, elevation: 8 },
    strong: { offset: 12, blur: 24, elevation: 14 },
  };
  const { offset, blur, elevation } = shadowMap[intensity];

  if (inset) {
    if (Platform.OS === "web") {
      return (
        <View
          style={[
            styles.base,
            {
              backgroundColor: colors.background,
              borderRadius: colors.radius,
              // @ts-ignore
              boxShadow: `inset ${offset / 2}px ${offset / 2}px ${blur / 2}px ${colors.shadowDark}, inset -${offset / 2}px -${offset / 2}px ${blur / 2}px ${colors.shadowLight}`,
            },
            style,
          ]}
        >
          {children}
        </View>
      );
    }
    return (
      <View
        style={[
          styles.base,
          {
            backgroundColor: colors.background,
            borderRadius: colors.radius,
            borderWidth: 1,
            borderColor: colors.shadowDark + "40",
          },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  if (Platform.OS === "web") {
    return (
      <View
        style={[
          styles.base,
          {
            backgroundColor: colors.background,
            borderRadius: colors.radius,
            // @ts-ignore
            boxShadow: `${offset}px ${offset}px ${blur}px ${colors.shadowDark}, -${offset}px -${offset}px ${blur}px ${colors.shadowLight}`,
          },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: colors.background,
          borderRadius: colors.radius,
          shadowColor: colors.shadowDark,
          shadowOffset: { width: offset, height: offset },
          shadowOpacity: 0.4,
          shadowRadius: blur / 2,
          elevation,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    padding: 16,
  },
});
