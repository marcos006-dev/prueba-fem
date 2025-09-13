// app/(modal)/select-vehicle.tsx
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";
import {
  useSafeAreaInsets
} from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import { useParking } from "../../src/context/ParkingContext";
import { useUser } from "../../src/context/UserContext";
import { colors } from "../../src/theme/colors";
import { Button, Card } from "../../src/ui";

export default function SelectVehicleScreen() {
  const insets = useSafeAreaInsets();
  const { vehicles, selectedVehicle, setSelectedVehicle } = useUser();
  const { startParkingSession } = useParking();

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const surfaceColor = useThemeColor({
    light: colors.surface,
    dark: '#1A1A1A'
  }, 'background');

  const handleSelectVehicle = (vehicle: any) => {
    setSelectedVehicle(vehicle);
  };

  const handleActivateParking = () => {
    if (!selectedVehicle) {
      Alert.alert("Error", "Debes seleccionar un vehículo");
      return;
    }

    Alert.alert(
      "Activar Estacionamiento",
      `¿Confirmas activar el estacionamiento con ${selectedVehicle.patent}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Activar",
          onPress: () => {
            startParkingSession(selectedVehicle.patent, "Av. 25 de Mayo 1234");
            router.back();
            Alert.alert("Éxito", "Estacionamiento activado correctamente");
          },
        },
      ],
    );
  };

  const renderVehicle = ({ item }: { item: any }) => (
    <TouchableOpacity
      onPress={() => handleSelectVehicle(item)}
      activeOpacity={0.7}
    >
      <Card
        style={[
          styles.vehicleCard,
          selectedVehicle?.id === item.id ? styles.selectedVehicleCard : {},
        ]}
      >
        <View style={styles.vehicleContent}>
          <View style={[styles.vehicleIcon, { backgroundColor: surfaceColor }]}>
            <Ionicons
              name={item.type === "car" ? "car" : "bicycle"}
              size={32}
              color={
                selectedVehicle?.id === item.id
                  ? colors.primary
                  : iconColor
              }
            />
          </View>

          <View style={styles.vehicleInfo}>
            <ThemedText
              style={[
                styles.vehiclePatent,
                selectedVehicle?.id === item.id && { color: colors.primary },
              ]}
            >
              {item.patent}
            </ThemedText>
            <ThemedText style={[styles.vehicleDescription, { color: iconColor }]}>
              {item.description ||
                (item.type === "car" ? "Automóvil" : "Motocicleta")}
            </ThemedText>
            <ThemedText style={[styles.vehicleType, { color: iconColor }]}>
              {item.type === "car" ? "🚗 Automóvil" : "🏍️ Motocicleta"}
            </ThemedText>
          </View>

          {selectedVehicle?.id === item.id && (
            <View style={styles.selectedIndicator}>
              <Ionicons
                name="checkmark-circle"
                size={24}
                color={colors.primary}
              />
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );

  if (vehicles.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="car-outline" size={80} color={iconColor} />
          <ThemedText style={styles.emptyTitle}>No tienes vehículos registrados</ThemedText>
          <ThemedText style={[styles.emptyDescription, { color: iconColor }]}>
            Agrega un vehículo para poder activar el estacionamiento
          </ThemedText>
          <Button
            title="Agregar Vehículo"
            onPress={() => {
              router.back();
              router.push("/add-vehicle");
            }}
            style={styles.addButton}
          />
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      <StatusBar style="auto" />
      {/* Custom Header */}
      <View style={[styles.header, { 
        backgroundColor,
        borderBottomColor: useThemeColor({
          light: '#E5E7EB',
          dark: '#374151'
        }, 'icon'),
        paddingTop: insets.top
      }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={24} color={iconColor} />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>Seleccionar Vehículo</ThemedText>
          <View style={styles.headerSpace} />
        </View>
      </View>
      
      <View style={styles.content}>
        <ThemedText style={[styles.subtitle, { color: iconColor, marginBottom: 16 }]}>
          Elige el vehículo para activar el estacionamiento
        </ThemedText>

        <FlatList
          data={vehicles}
          renderItem={renderVehicle}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />

        <View style={[styles.footer, { borderTopColor: surfaceColor }]}>
          {selectedVehicle && (
            <View style={[styles.selectedInfo, { backgroundColor: surfaceColor }]}>
              <ThemedText style={styles.selectedText}>
                Vehículo seleccionado:{" "}
                <ThemedText style={styles.selectedPatent}>
                  {selectedVehicle.patent}
                </ThemedText>
              </ThemedText>
            </View>
          )}

          <Button
            title={`ACTIVAR CON ${selectedVehicle?.patent || "VEHÍCULO"}`}
            onPress={handleActivateParking}
            disabled={!selectedVehicle}
            style={styles.activateButton}
          />

          <TouchableOpacity
            style={styles.addVehicleLink}
            onPress={() => {
              router.back();
              router.push("/add-vehicle" as any);
            }}
          >
            <Ionicons name="add" size={16} color={colors.primary} />
            <ThemedText style={styles.addVehicleText}>Agregar nuevo vehículo</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerSpace: {
    width: 40,
  },
  subtitle: {
    fontSize: 16,
  },
  listContainer: {
    paddingBottom: 16,
  },
  vehicleCard: {
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedVehicleCard: {
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}10`,
  },
  vehicleContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  vehicleIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehiclePatent: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
  },
  vehicleDescription: {
    fontSize: 14,
    marginBottom: 2,
  },
  vehicleType: {
    fontSize: 12,
  },
  selectedIndicator: {
    marginLeft: 16,
  },
  footer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  selectedInfo: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  selectedText: {
    fontSize: 14,
    textAlign: "center",
  },
  selectedPatent: {
    fontWeight: "bold",
    color: colors.primary,
  },
  activateButton: {
    marginBottom: 16,
    paddingVertical: 16,
  },
  addVehicleLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  addVehicleText: {
    fontSize: 14,
    color: colors.primary,
    marginLeft: 8,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 32,
  },
  addButton: {
    paddingHorizontal: 32,
  },
});
