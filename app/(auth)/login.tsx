// app/(auth)/login.tsx
import { Footer } from "@/components/footer";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useUser } from "../../src/context/UserContext";
import { LoginForm, loginSchema } from "../../src/lib/validators";
import { colors } from "../../src/theme/colors";
import { Button, Checkbox, Input } from "../../src/ui";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useUser();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      dni: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const success = await login(data.dni, data.password);
      if (success) {
        router.replace("/(tabs)/home");
      } else {
        Alert.alert("Error", "DNI o contraseña incorrectos");
      }
    } catch (error) {
      Alert.alert("Error", "Ocurrió un error al iniciar sesión");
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
          <View style={styles.header}>
            <Text style={styles.title}>FEM Formosa</Text>
            <Text style={styles.subtitle}>Estacionamiento Medido</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.welcomeText}>Bienvenido</Text>
            <Text style={styles.loginText}>Inicia sesión en tu cuenta</Text>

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
                  // rightIcon={
                  //   <Ionicons
                  //     name={showPassword ? "eye-off" : "eye"}
                  //     size={20}
                  //     color={colors.textSecondary}
                  //   />
                  // }
                  onRightIconPress={() => setShowPassword(!showPassword)}
                />
              )}
            />

            <View style={styles.checkboxContainer}>
              <Checkbox
                checked={rememberMe}
                onPress={() => setRememberMe(!rememberMe)}
                label="Recordarme"
              />
            </View>

            <Button
              title="Iniciar Sesión"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              style={styles.loginButton}
            />

            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>¿No tienes cuenta? </Text>
              <Button
                title="Registrarse"
                onPress={() => router.push("/(auth)/register")}
                variant="outline"
                style={styles.registerButton}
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
    justifyContent: "center",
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
  loginText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 32,
    textAlign: "center",
  },
  checkboxContainer: {
    marginBottom: 24,
  },
  loginButton: {
    marginBottom: 24,
  },
  registerContainer: {
    alignItems: "center",
  },
  registerText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  registerButton: {
    paddingHorizontal: 32,
  },
});
