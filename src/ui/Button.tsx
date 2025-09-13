// src/ui/Button.tsx
import React from "react";
import type { StyleProp, TextStyle, ViewStyle } from "react-native";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { colors } from "../theme/colors";

type Variant = "primary" | "outline" | "secondary";

type Props = {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  variant?: Variant;
  /** Color “tinte” del botón:
   *  - primary: fondo
   *  - outline: borde + texto + loader
   *  - secondary: solo texto (si querés sobreescribir)
   */
  tint?: string;
  /** Estilo opcional para el texto (sobrescribe) */
  textStyle?: StyleProp<TextStyle>;
};

export default function Button({
  title,
  onPress,
  disabled,
  loading,
  style,
  variant = "primary",
  tint = colors.primary,
  textStyle,
}: Props) {
  const containerStyles: any[] = [styles.base];

  if (variant === "primary") {
    containerStyles.push({ backgroundColor: tint });
  } else if (variant === "outline") {
    containerStyles.push({
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: tint,
    });
  } else {
    // secondary
    containerStyles.push({ backgroundColor: colors.surface });
  }

  if (disabled || loading) containerStyles.push(styles.disabled);
  if (style) containerStyles.push(style);

  const labelColor =
    variant === "primary" ? "#fff" : (tint ?? colors.textPrimary);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={containerStyles}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={labelColor} />
      ) : (
        <Text style={[styles.label, { color: labelColor }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  label: {
    fontWeight: "600",
    fontSize: 16,
  },
  disabled: {
    opacity: 0.6,
  },
});
