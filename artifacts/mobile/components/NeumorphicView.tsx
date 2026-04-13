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
  const shadowRadius = intensity === "light" ? 4 : intensity === "medium" ? 8 : 12;
  const shadowOffset = intensity === "light" ? 3 : intensity === "medium" ? 6 : 10;
  const elevation = intensity === "light" ? 3 : intensity === "medium" ? 6 : 10;

  if (inset) {
    return (
      <View
        style={[
          styles.base,
          {
            backgroundColor: colors.background,
            borderRadius: colors.radius,
            borderWidth: 1,
            borderColor: colors.shadowDark + "30",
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
            // @ts-ignore - web shadow
            boxShadow: `${shadowOffset}px ${shadowOffset}px ${shadowRadius * 2}px ${colors.shadowDark}, -${shadowOffset}px -${shadowOffset}px ${shadowRadius * 2}px ${colors.shadowLight}`,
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
          shadowOffset: { width: shadowOffset, height: shadowOffset },
          shadowOpacity: 0.3,
          shadowRadius: shadowRadius,
          elevation: elevation,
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
