import { colors } from "@/src/theme/colors";
import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import muniLogo from '../assets/images/muni-logo.png';


export interface FooterProps {
  showVersion?: boolean;
}

export function Footer({ showVersion = true }: FooterProps) {
  return (
    <View style={styles.container}>
      {/* Logo */}
      <Image source={muniLogo} style={styles.logo} resizeMode="contain" />

      {/* Textos */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>Municipalidad de Formosa</Text>
        {showVersion && <Text style={styles.version}>v1.0.0</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
  },
  logo: {
    width: 100,
    height: 50,
    marginBottom: 8,
  },
  textContainer: {
    alignItems: "center",
  },
  title: {
    fontSize: 14,
    color: colors.textSecondary,
    opacity: 0.8,
    textAlign: "center",
  },
  version: {
    fontSize: 12,
    color: colors.textSecondary,
    opacity: 0.6,
    textAlign: "center",
    marginTop: 2,
  },
});
