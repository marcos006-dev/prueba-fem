// app/(auth)/register.tsx
import { Footer } from "@/components/footer";
import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { RegistrationForm, registrationSchema } from "../../src/lib/validators";
import { colors } from "../../src/theme/colors";
import { Button, Input } from "../../src/ui";

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegistrationForm>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      name: "",
      surname: "",
      dni: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: RegistrationForm) => {
    if (!acceptTerms) {
      Alert.alert(
        "Aviso",
        "Debes aceptar los Términos y Condiciones y la Política de Privacidad."
      );
      return;
    }

    setLoading(true);
    try {
      // Mock registration API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      Alert.alert(
        "Registro exitoso",
        "Tu cuenta ha sido creada correctamente. Ahora puedes iniciar sesión.",
        [
          {
            text: "OK",
            onPress: () => router.replace("/login"),
          },
        ]
      );
    } catch (error) {
      Alert.alert("Error", "Ocurrió un error al registrar la cuenta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 20 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Back button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>FEM Formosa</Text>
            <Text style={styles.subtitle}>Estacionamiento Medido</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.welcomeText}>Crear Cuenta</Text>
            <Text style={styles.loginText}>
              Completa tus datos para registrarte
            </Text>

            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Nombre"
                  placeholder="Ingresa tu nombre"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.name?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="surname"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Apellido"
                  placeholder="Ingresa tu apellido"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.surname?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="dni"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="DNI"
                  placeholder="Ingresa tu DNI"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  maxLength={8}
                  error={errors.dni?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Email"
                  placeholder="Ingresa tu email"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Teléfono"
                  placeholder="Ingresa tu teléfono"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="phone-pad"
                  maxLength={11}
                  error={errors.phone?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Contraseña"
                  placeholder="Ingresa tu contraseña"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showPassword}
                  error={errors.password?.message}
                  rightIcon={
                    <Ionicons
                      name={showPassword ? "eye-off" : "eye"}
                      size={20}
                      color={colors.textSecondary}
                    />
                  }
                  onRightIconPress={() => setShowPassword(!showPassword)}
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Confirmar Contraseña"
                  placeholder="Confirma tu contraseña"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showConfirmPassword}
                  error={errors.confirmPassword?.message}
                  rightIcon={
                    <Ionicons
                      name={showConfirmPassword ? "eye-off" : "eye"}
                      size={20}
                      color={colors.textSecondary}
                    />
                  }
                  onRightIconPress={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                />
              )}
            />

            {/* ✅ Términos y condiciones adaptados */}
<View style={styles.termsContainer}>
  <Pressable
    onPress={() => setAcceptTerms(!acceptTerms)}
    style={{ flexDirection: "row", flex: 1 }}
  >
    {/* Checkbox */}
    <View
      style={[
        styles.checkbox,
        { backgroundColor: acceptTerms ? colors.primary : "transparent" },
      ]}
    >
      {acceptTerms && <Text style={styles.checkboxCheck}>✓</Text>}
    </View>

    {/* Texto clickeable */}
    <View style={styles.termsTextContainer}>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        <Text style={styles.termsText}>Acepto los </Text>
        <Text
          style={styles.link}
          onPress={() => router.push("/(auth)/termsAndConditions")}
        >
          Términos y Condiciones
        </Text>
        <Text style={styles.termsText}> y la </Text>
        <Text
          style={styles.link}
          onPress={() => router.push("/(auth)/privacyPolicy")}
        >
          Política de Privacidad
        </Text>
      </View>
    </View>
  </Pressable>
</View>
            <Button
              title="Crear Cuenta"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              style={styles.registerButton}
            />

            <View style={styles.loginContainer}>
              <Text style={styles.loginLinkText}>¿Ya tienes cuenta? </Text>
              <Button
                title="Iniciar Sesión"
                onPress={() => router.back()}
                variant="outline"
                style={styles.loginButton}
              />
            </View>
          </View>
        <Footer showVersion />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: 8,
  },
  backButton: {
    position: "absolute",
    top: 20,
    left: 20,
    zIndex: 1,
    padding: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  form: {
    width: "100%",
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: 8,
    textAlign: "center",
  },
  registerButton: {
    marginTop: 8,
    marginBottom: 24,
  },
  loginContainer: {
    alignItems: "center",
  },
  loginText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 32,
    textAlign: "center",
  },
  loginLinkText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  loginButton: {
    paddingHorizontal: 32,
  },
  termsContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: colors.textSecondary,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    marginTop: 2,
  },
  checkboxCheck: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  termsTextContainer: {
    flex: 1,
  },
  termsText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  link: {
    color: colors.primary,
    textDecorationLine: "underline",
  },
});
