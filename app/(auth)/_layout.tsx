// app/(auth)/_layout.tsx
import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="login"
        options={{
          title: "Iniciar Sesión",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="register"
        options={{
          title: "Registrarse",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="termsAndConditions"
        options={{
          title: "Términos y Condiciones",
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="privacyPolicy"
        options={{
          title: "Política de Privacidad",
          headerShown: false,
        }}
      />
    </Stack>
  );
}
