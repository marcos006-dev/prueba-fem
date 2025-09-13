// src/ui/Input.tsx
import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "../theme/colors";

type Props = TextInputProps & {
  label?: string;
  error?: string;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
};

export default function Input({
  label,
  error,
  style,
  rightIcon,
  onRightIconPress,
  ...rest
}: Props) {
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.input,
            error && styles.inputError,
            rightIcon && styles.inputWithIcon,
            style as any,
          ]}
          placeholderTextColor={colors.textSecondary}
          {...rest}
        />
        {rightIcon && (
          <TouchableOpacity
            style={styles.rightIconContainer}
            onPress={onRightIconPress}
            activeOpacity={0.7}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
    marginBottom: 16,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "600",
  },
  inputContainer: {
    position: "relative",
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    fontSize: 16,
    color: colors.textPrimary,
  },
  inputWithIcon: {
    paddingRight: 50,
  },
  inputError: {
    borderColor: colors.error,
  },
  rightIconContainer: {
    position: "absolute",
    right: 14,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    width: 24,
    height: 24,
    alignSelf: "center",
  },
  error: {
    color: colors.error,
    fontSize: 12,
    marginTop: 2,
  },
});
