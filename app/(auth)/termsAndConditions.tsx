// app/(auth)/termsAndConditions.tsx
import { Footer } from "@/components/footer";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../../src/theme/colors";

export default function TermsAndConditionsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Back button igual que RegisterScreen */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Términos y Condiciones</Text>
        </View>

        {/* Logo */}
        <View style={styles.logoSection}>
          <Text style={styles.logoTitle}>FEM</Text>
          <Text style={styles.logoSubtitle}>Estacionamiento Medido</Text>
        </View>

        {/* Secciones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Aceptación de los Términos</Text>
          <Text style={styles.paragraph}>
            Al acceder y utilizar la aplicación FEM Formosa - Estacionamiento
            Medido, usted acepta estar sujeto a estos términos y condiciones de
            uso. Si no está de acuerdo con alguno de estos términos, no debe
            utilizar esta aplicación.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Descripción del Servicio</Text>
          <Text style={styles.paragraph}>
            FEM Formosa es una aplicación móvil que permite a los usuarios
            gestionar sus sesiones de estacionamiento medido en la ciudad de
            Formosa, realizar pagos digitales y consultar información relacionada
            con el servicio de estacionamiento público municipal.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Registro y Cuenta de Usuario</Text>
          <Text style={styles.paragraph}>
            Para utilizar los servicios de la aplicación, debe:
          </Text>
          <View style={styles.list}>
            <Text style={styles.listItem}>
              • Proporcionar información precisa y completa durante el registro
            </Text>
            <Text style={styles.listItem}>
              • Mantener la confidencialidad de sus credenciales de acceso
            </Text>
            <Text style={styles.listItem}>
              • Notificar inmediatamente cualquier uso no autorizado de su cuenta
            </Text>
            <Text style={styles.listItem}>
              • Ser mayor de 18 años o contar con autorización parental
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Uso Apropiado</Text>
          <Text style={styles.paragraph}>
            El usuario se compromete a utilizar la aplicación únicamente para los
            fines previstos y de manera que no interfiera con el uso y disfrute de
            otros usuarios. Está prohibido el uso fraudulento, abusivo o que viole
            las leyes aplicables.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Pagos y Facturación</Text>
          <Text style={styles.paragraph}>
            Los pagos realizados a través de la aplicación están sujetos a las
            tarifas establecidas por la Municipalidad de Formosa. Todos los pagos
            son finales y no reembolsables, excepto en casos específicos
            determinados por la administración municipal.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>6. Limitación de Responsabilidad</Text>
          <Text style={styles.paragraph}>
            La Municipalidad de Formosa no será responsable por daños indirectos,
            incidentales o consecuentes que puedan resultar del uso de esta
            aplicación. El servicio se proporciona "tal como está" sin garantías
            de ningún tipo.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>7. Modificaciones</Text>
          <Text style={styles.paragraph}>
            Nos reservamos el derecho de modificar estos términos en cualquier
            momento. Las modificaciones entrarán en vigor inmediatamente después
            de su publicación en la aplicación. El uso continuado de la aplicación
            constituye la aceptación de los términos modificados.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>8. Contacto</Text>
          <Text style={styles.paragraph}>
            Para consultas relacionadas con estos términos y condiciones, puede
            contactarse con la Municipalidad de Formosa a través de los canales
            oficiales de atención al ciudadano.
          </Text>
        </View>
        <Footer showVersion />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: 24 },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  backButton: {
    position: "absolute",
    top: 20,
    left: 20,
    zIndex: 1,
    padding: 8,
  },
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
