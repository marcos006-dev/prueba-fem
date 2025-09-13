// src/ui/Card.tsx
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { useThemeColor } from "../../hooks/use-theme-color";
import { colors } from "../theme/colors";

type Props = {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
};

export default function Card({ children, style }: Props) {
  const cardBackgroundColor = useThemeColor({
    light: colors.background,
    dark: '#2A2A2A'
  }, 'background');
  
  const shadowColor = useThemeColor({
    light: '#000',
    dark: '#000'
  }, 'background');
  
  return <View style={[{ backgroundColor: cardBackgroundColor, shadowColor }, styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 16,
  },
});
