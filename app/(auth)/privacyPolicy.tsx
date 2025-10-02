// app/(auth)/privacyPolicy.tsx
import { Footer } from "@/components/footer";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../../src/theme/colors";

export default function PrivacyPolicyScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Back button */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Política de Privacidad</Text>
        </View>

        {/* Logo */}
        <View style={styles.logoSection}>
          <Text style={styles.logoTitle}>FEM</Text>
          <Text style={styles.logoSubtitle}>Estacionamiento Medido</Text>
        </View>

        {/* Secciones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Información General</Text>
          <Text style={styles.paragraph}>
            La Municipalidad de Formosa respeta su privacidad y se compromete a
            proteger sus datos personales. Esta política explica cómo
            recopilamos, utilizamos y protegemos la información que usted
            proporciona al utilizar la aplicación FEM Formosa - Estacionamiento
            Medido.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Información que Recopilamos</Text>
          <Text style={styles.paragraph}>Recopilamos la siguiente información:</Text>
          <View style={styles.list}>
            <Text style={styles.listItem}>• DNI, nombre y apellido</Text>
            <Text style={styles.listItem}>• Email y teléfono</Text>
            <Text style={styles.listItem}>• Datos de ubicación</Text>
            <Text style={styles.listItem}>• Transacciones y pagos</Text>
            <Text style={styles.listItem}>• Uso de la aplicación</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Cómo Utilizamos su Información</Text>
          <Text style={styles.paragraph}>Usamos sus datos para:</Text>
          <View style={styles.list}>
            <Text style={styles.listItem}>• Proveer el servicio</Text>
            <Text style={styles.listItem}>• Procesar pagos</Text>
            <Text style={styles.listItem}>• Enviar notificaciones</Text>
            <Text style={styles.listItem}>• Mejorar la aplicación</Text>
            <Text style={styles.listItem}>• Cumplir con requisitos legales</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Compartir Información</Text>
          <Text style={styles.paragraph}>
            No vendemos ni compartimos sus datos personales salvo por obligación
            legal, procesadores de pago seguros o protección de derechos de la
            Municipalidad y usuarios.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Seguridad de Datos</Text>
          <Text style={styles.paragraph}>
            Implementamos medidas técnicas y organizativas para proteger su
            información. Sin embargo, ningún método de transmisión por Internet
            es 100% seguro.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Retención de Datos</Text>
          <Text style={styles.paragraph}>
            Conservamos la información el tiempo necesario para cumplir los
            propósitos de esta política o lo exigido por la ley.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Sus Derechos</Text>
          <Text style={styles.paragraph}>Usted puede:</Text>
          <View style={styles.list}>
            <Text style={styles.listItem}>• Acceder a sus datos</Text>
            <Text style={styles.listItem}>• Rectificar datos</Text>
            <Text style={styles.listItem}>• Solicitar eliminación</Text>
            <Text style={styles.listItem}>• Oponerse al procesamiento</Text>
            <Text style={styles.listItem}>• Solicitar portabilidad</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Cookies y Tecnologías</Text>
          <Text style={styles.paragraph}>
            Usamos almacenamiento local para mejorar la app. Puede eliminarse en
            cualquier momento desde su dispositivo.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>9. Cambios en esta Política</Text>
          <Text style={styles.paragraph}>
            Podemos actualizar esta política ocasionalmente. Se recomienda
            revisarla periódicamente.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>10. Contacto</Text>
          <Text style={styles.paragraph}>
            Para consultas sobre esta política contacte a la Municipalidad de
            Formosa por los canales oficiales.
          </Text>
        </View>
        <Footer showVersion />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 24, paddingTop: 60 }, // deja espacio para el botón
  backButton: {
    position: "absolute",
    top: 20,
    left: 20,
    zIndex: 1,
    padding: 8,
  },
  header: { alignItems: "center", marginBottom: 32 },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.textPrimary,
  },
  logoSection: { alignItems: "center", marginBottom: 40 },
  logoTitle: { fontSize: 40, fontWeight: "bold", color: colors.primary },
  logoSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: "500",
    textAlign: "center",
  },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  paragraph: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  list: { paddingLeft: 16, marginTop: 8 },
  listItem: { fontSize: 14, color: colors.textSecondary, marginBottom: 4 },
});
