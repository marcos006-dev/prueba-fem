import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ParkingProvider } from "@/src/context/ParkingContext";
import { ThemeProvider as CustomThemeProvider, useTheme } from "@/src/context/ThemeContext";
import { UserProvider } from "@/src/context/UserContext";

// 🚨 COMENTAR O ELIMINAR ESTA LÍNEA QUE CAUSA EL PROBLEMA 404
// export const unstable_settings = {
//   anchor: "(tabs)",
// };

function AppContent() {
  const { colorScheme } = useTheme();

  // 🔀 AGREGAR REDIRECCIÓN AUTOMÁTICA AL LOGIN
  useEffect(() => {
    // Verificar si el usuario está autenticado
    // Si no tienes un context de auth, puedes verificar AsyncStorage aquí
    // const checkAuth = async () => {
    //   try {
    //     // Ejemplo: const token = await AsyncStorage.getItem('authToken');
    //     // if (!token) {
    //     //   router.replace('/(auth)/login');
    //     // } else {
    //     //   router.replace('/(tabs)');
    //     // }
        
    //     // Por ahora, siempre redirigir al login
    //     router.replace('/(auth)/login');
    //   } catch (error) {
    //     console.log('Error checking auth:', error);
    //     router.replace('/(auth)/login');
    //   }
    // };

    // checkAuth();
  }, []);

  return (
    <ThemeProvider
      value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
    >
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(modal)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add-vehicle"
          options={{
            title: "Agregar Vehículo",
            headerBackTitle: "Atrás",
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="my-vehicles"
          options={{ title: "Mis Vehículos", headerBackTitle: "Atrás", headerShown: false }}
        />
        <Stack.Screen
          name="account"
          options={{ title: "Mi Cuenta", headerBackTitle: "Atrás" }}
        />
        <Stack.Screen
          name="history"
          options={{ title: "Historial", headerBackTitle: "Atrás" }}
        />
        <Stack.Screen
          name="subscriptions"
          options={{ title: "Suscripciones", headerBackTitle: "Atrás" }}
        />
        <Stack.Screen
        name="+not-found"
        options={{ title: "No Encontrado", headerBackTitle: "Atrás", headerShown: false }}
        />
      </Stack>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <CustomThemeProvider>
        <UserProvider>
          <ParkingProvider>
            <AppContent />
          </ParkingProvider>
        </UserProvider>
      </CustomThemeProvider>
    </SafeAreaProvider>
  );
}