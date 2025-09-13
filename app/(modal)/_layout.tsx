// app/(modal)/_layout.tsx
import { Stack } from "expo-router";

export default function ModalLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="select-vehicle"
        options={{
          title: "Seleccionar Vehículo",
          presentation: "modal",
          headerBackTitle: "Cancelar",
          headerShown: false,
        }}
      />
    </Stack>
  );
}
