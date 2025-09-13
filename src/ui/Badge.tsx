// src/ui/Badge.tsx
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { useThemeColor } from "../../hooks/use-theme-color";
import { colors } from "../theme/colors";

type Props = {
  text: string;
  variant?: "success" | "error" | "warning" | "info" | "primary" | "secondary";
  style?: ViewStyle | ViewStyle[];
};

export default function Badge({ text, variant = "primary", style }: Props) {
  const surfaceColor = useThemeColor({
    light: colors.surface,
    dark: '#3A3A3A'
  }, 'background');
  const textColor = useThemeColor({}, 'text');

  const getBackgroundColor = () => {
    switch (variant) {
      case "success":
        return colors.success;
      case "error":
        return colors.error;
      case "warning":
        return colors.warning;
      case "info":
        return colors.info;
      case "secondary":
        return surfaceColor;
      default:
        return colors.primary;
    }
  };

  const getTextColor = () => {
    return variant === "secondary" ? textColor : "#FFFFFF";
  };

  return (
    <View
      style={[styles.badge, { backgroundColor: getBackgroundColor() }, style]}
    >
      <Text style={[styles.text, { color: getTextColor() }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
