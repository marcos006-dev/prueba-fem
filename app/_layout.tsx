import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ParkingProvider } from "@/src/context/ParkingContext";
import { ThemeProvider as CustomThemeProvider, useTheme } from "@/src/context/ThemeContext";
import { UserProvider } from "@/src/context/UserContext";
// import { ParkingProvider } from '../src/context/ParkingContext';
// import { UserProvider } from '../src/context/UserContext';

export const unstable_settings = {
  anchor: "(tabs)",
};

function AppContent() {
  const { colorScheme } = useTheme();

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
