// app/my-vehicles.tsx
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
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
import { useUser } from "../src/context/UserContext";
import { colors } from "../src/theme/colors";
import { Badge, Button, Card } from "../src/ui";

export default function MyVehiclesScreen() {
  const insets = useSafeAreaInsets();
  const { vehicles, selectedVehicle, setSelectedVehicle, removeVehicle } =
    useUser();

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
    Alert.alert(
      "Éxito",
      `${vehicle.patent} seleccionado como vehículo principal`,
    );
  };

  const handleRemoveVehicle = (vehicle: any) => {
    Alert.alert(
      "Eliminar Vehículo",
      `¿Estás seguro que deseas eliminar ${vehicle.patent}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            removeVehicle(vehicle.id);
            Alert.alert("Éxito", "Vehículo eliminado correctamente");
          },
        },
      ],
    );
  };

  const renderVehicle = ({ item }: { item: any }) => (
    <Card style={styles.vehicleCard}>
      <View style={styles.vehicleHeader}>
        <View style={styles.vehicleInfo}>
          <View style={styles.vehicleTitleRow}>
            <ThemedText style={styles.vehiclePatent}>{item.patent}</ThemedText>
            {selectedVehicle?.id === item.id && (
              <Badge text="SELECCIONADO" variant="success" />
            )}
          </View>
          <ThemedText style={[styles.vehicleDescription, { color: iconColor }]}>
            {item.description ||
              (item.type === "car" ? "Automóvil" : "Motocicleta")}
          </ThemedText>
          <ThemedText style={[styles.vehicleType, { color: iconColor }]}>
            {item.type === "car" ? "🚗 Automóvil" : "🏍️ Motocicleta"}
          </ThemedText>
        </View>

        <View style={[styles.vehicleIcon, { backgroundColor: surfaceColor }]}>
          <Ionicons
            name={item.type === "car" ? "car" : "bicycle"}
            size={24}
            color={
              selectedVehicle?.id === item.id
                ? colors.success
                : iconColor
            }
          />
        </View>
      </View>

      <View style={styles.vehicleActions}>
        {selectedVehicle?.id !== item.id && (
          <Button
            title="Seleccionar"
            onPress={() => handleSelectVehicle(item)}
            style={styles.actionButton}
          />
        )}

        <Button
          title="Editar"
          variant="outline"
          onPress={() => {
            // Navigate to edit vehicle screen
            Alert.alert("Info", "Función de edición próximamente");
          }}
          style={styles.actionButton}
        />

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleRemoveVehicle(item)}
        >
          <Ionicons name="trash-outline" size={16} color={colors.error} />
        </TouchableOpacity>
      </View>
    </Card>
  );

  if (vehicles.length === 0) {
    return (
      <ThemedView style={[styles.container, { backgroundColor }]}>
        {/* Custom Header */}
        <View style={[styles.headerBar, { 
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
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={24} color={iconColor} />
            </TouchableOpacity>
            <ThemedText style={styles.headerTitle}>Mis Vehículos</ThemedText>
            <View style={styles.headerSpace} />
          </View>
        </View>
        
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.emptyContainer}>
              <Ionicons name="car-outline" size={80} color={iconColor} />
              <ThemedText style={styles.emptyTitle}>No tienes vehículos registrados</ThemedText>
              <ThemedText style={[styles.emptyDescription, { color: iconColor }]}>
                Agrega tu primer vehículo para comenzar a usar el estacionamiento
                medido
              </ThemedText>
              <Button
                title="Agregar Vehículo"
                onPress={() => router.push("/add-vehicle")}
                style={styles.addButton}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      {/* Custom Header */}
      <View style={[styles.headerBar, { 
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
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color={iconColor} />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>Mis Vehículos</ThemedText>
          <View style={styles.headerSpace} />
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <FlatList
            data={vehicles}
            renderItem={renderVehicle}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/add-vehicle")}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  listContainer: {
    paddingBottom: 80, // Space for FAB
  },
  vehicleCard: {
    marginBottom: 16,
  },
  vehicleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  vehiclePatent: {
    fontSize: 20,
    fontWeight: "bold",
    marginRight: 12,
  },
  vehicleDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  vehicleType: {
    fontSize: 12,
  },
  vehicleIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 16,
  },
  vehicleActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    flex: 1,
    marginRight: 8,
    paddingVertical: 8,
  },
  deleteButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: `${colors.error}10`,
    alignItems: "center",
    justifyContent: "center",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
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
    lineHeight: 22,
  },
  addButton: {
    paddingHorizontal: 32,
  },
});
