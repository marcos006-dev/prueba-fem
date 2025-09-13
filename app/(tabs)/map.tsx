import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import {
  useSafeAreaInsets
} from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import { colors } from "../../src/theme/colors";
import { Card } from "../../src/ui";

const { width, height } = Dimensions.get("window");

// (Opcional) Polígonos: dejé tu ejemplo original
const parkingZones = [
  {
    id: "1",
    name: "Centro - Cuadra 1",
    coordinates: [
      { latitude: -26.184, longitude: -58.172 },
      { latitude: -26.184, longitude: -58.171 },
      { latitude: -26.185, longitude: -58.171 },
      { latitude: -26.185, longitude: -58.172 },
    ],
    availability: "high",
    cost: 100,
    timeLimit: 120,
  },
  {
    id: "2",
    name: "Centro - Cuadra 2",
    coordinates: [
      { latitude: -26.185, longitude: -58.174 },
      { latitude: -26.185, longitude: -58.173 },
      { latitude: -26.186, longitude: -58.173 },
      { latitude: -26.186, longitude: -58.174 },
    ],
    availability: "medium",
    cost: 100,
    timeLimit: 120,
  },
  {
    id: "3",
    name: "Plaza San Martín",
    coordinates: [
      { latitude: -26.183, longitude: -58.175 },
      { latitude: -26.183, longitude: -58.174 },
      { latitude: -26.184, longitude: -58.174 },
      { latitude: -26.184, longitude: -58.175 },
    ],
    availability: "low",
    cost: 150,
    timeLimit: 90,
  },
];

// ✅ Segmentos tipo Leaflet (uno por disponibilidad) usando tus coords de Belgrano 200–299
const streetSegments = [
  {
    id: "seg-high",
    name: "Belgrano 200-299 (1)",
    availability: "high",
    cost: 100,
    timeLimit: 120,
    coords: [
      { latitude: -26.1859911027167, longitude: -58.17259669303895 },
      { latitude: -26.185639691289026, longitude: -58.17151308059693 },
    ],
  },
  {
    id: "seg-medium",
    name: "Belgrano 200-299 (2)",
    availability: "medium",
    cost: 100,
    timeLimit: 120,
    coords: [
      { latitude: -26.18564450515137, longitude: -58.17151308059693 },
      { latitude: -26.186616901264927, longitude: -58.171126842498786 },
    ],
  },
  {
    id: "seg-low",
    name: "Belgrano 200-299 (3)",
    availability: "low",
    cost: 150,
    timeLimit: 90,
    coords: [
      { latitude: -26.186616901264927, longitude: -58.171126842498786 },
      { latitude: -26.186977937359902, longitude: -58.17221581935883 },
    ],
  },
  {
    id: "seg-none",
    name: "Belgrano 200-299 (4)",
    availability: "none",
    cost: 100,
    timeLimit: 120,
    coords: [
      { latitude: -26.18695386832172, longitude: -58.17222118377686 },
      { latitude: -26.18599591656453, longitude: -58.172607421875 },
    ],
  },
];

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  
  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<any>(null); // reuso para segmento también
  
  // Dynamic styles
  const shadowColor = useThemeColor({
    light: '#000',
    dark: '#000'
  }, 'background');

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }
      let location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    })();
  }, []);

  const getZoneColor = (availability: string) => {
    switch (availability) {
      case "high":
        return colors.highAvailability;
      case "medium":
        return colors.medAvailability;
      case "low":
        return colors.lowAvailability;
      case "none":
        return colors.noAvailability;
      default:
        return colors.primary;
    }
  };

  const getAvailabilityText = (availability: string) => {
    switch (availability) {
      case "high":
        return "Alta disponibilidad";
      case "medium":
        return "Disponibilidad media";
      case "low":
        return "Poca disponibilidad";
      case "none":
        return "No disponible";
      default:
        return "Disponibilidad desconocida";
    }
  };

  const initialRegion = {
    latitude: location?.coords.latitude || -26.1862,
    longitude: location?.coords.longitude || -58.172,
    latitudeDelta: 0.012,
    longitudeDelta: 0.012,
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar style="auto" />
      {/* Header */}
      <View style={[styles.header, { 
        paddingTop: insets.top + 8, 
        backgroundColor: backgroundColor,
        borderBottomColor: iconColor + '20'
      }]}>
        <View style={styles.titleWrap}>
          <ThemedText style={styles.title}>Mapa de Estacionamiento</ThemedText>
          <ThemedText style={[styles.subtitle, { color: iconColor }]}>Encuentra espacios disponibles</ThemedText>
        </View>
        <TouchableOpacity
          style={styles.locationButton}
          onPress={async () => {
            try {
              let newLocation = await Location.getCurrentPositionAsync({});
              setLocation(newLocation);
            } catch (error) {
              Alert.alert("Error", "No se pudo obtener la ubicación actual");
            }
          }}
        >
          <Ionicons name="locate" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={initialRegion}
          region={
            location
              ? {
                  ...initialRegion,
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                }
              : initialRegion
          }
          showsUserLocation
          showsMyLocationButton={false}
        >
          {/* Marcador posición usuario */}
          {location && (
            <Marker
              coordinate={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              }}
              title="Mi ubicación"
              description="Estás aquí"
            />
          )}

          {/* 🔴 POLYLINES (tramos) */}
          {streetSegments.map((seg) => (
            <Polyline
              key={seg.id}
              coordinates={seg.coords}
              strokeColor={getZoneColor(seg.availability)}
              strokeWidth={8}
              lineCap="round"
              lineJoin="round"
              tappable
              onPress={() => setSelectedZone(seg)}
            />
          ))}

          {/* (Opcional) Polígonos – si querés mantenerlos, descomentá */}
          {/* {parkingZones.map((zone) => (
            <Polygon
              key={zone.id}
              coordinates={zone.coordinates}
              fillColor={`${getZoneColor(zone.availability)}40`}
              strokeColor={getZoneColor(zone.availability)}
              strokeWidth={2}
              tappable
              onPress={() => setSelectedZone(zone)}
            />
          ))} */}
        </MapView>

        {/* Leyenda */}
        <View style={[styles.legend, { backgroundColor: backgroundColor, shadowColor: shadowColor }]}>
          <ThemedText style={styles.legendTitle}>Disponibilidad</ThemedText>
          <View style={styles.legendItems}>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: colors.highAvailability },
                ]}
              />
                            <ThemedText style={styles.legendText}>Alta</ThemedText>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: colors.medAvailability },
                ]}
              />
              <ThemedText style={styles.legendText}>Media</ThemedText>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: colors.lowAvailability },
                ]}
              />
              <ThemedText style={styles.legendText}>Baja</ThemedText>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: colors.noAvailability },
                ]}
              />
              <ThemedText style={styles.legendText}>Lleno</ThemedText>
            </View>
          </View>
        </View>
      </View>

      {/* Card de info (reutilizo para segmento/polígono) */}
      {selectedZone && (
        <Card style={styles.zoneInfoCard}>
          <View style={styles.zoneInfoHeader}>
            <ThemedText style={styles.zoneInfoTitle}>{selectedZone.name}</ThemedText>
            <TouchableOpacity onPress={() => setSelectedZone(null)}>
              <Ionicons name="close" size={20} color={iconColor} />
            </TouchableOpacity>
          </View>

          <View style={styles.zoneInfoContent}>
            <View style={styles.zoneInfoRow}>
              <Ionicons
                name="car"
                size={16}
                color={iconColor}
                style={{ marginRight: 8 }}
              />
              <ThemedText style={styles.zoneInfoText}>
                {getAvailabilityText(selectedZone.availability)}
              </ThemedText>
            </View>

            {"cost" in selectedZone && (
              <View style={styles.zoneInfoRow}>
                <Ionicons
                  name="cash"
                  size={16}
                  color={iconColor}
                  style={{ marginRight: 8 }}
                />
                <ThemedText style={styles.zoneInfoText}>
                  ${selectedZone.cost} por hora
                </ThemedText>
              </View>
            )}

            {"timeLimit" in selectedZone && (
              <View style={styles.zoneInfoRow}>
                <Ionicons
                  name="time"
                  size={16}
                  color={iconColor}
                  style={{ marginRight: 8 }}
                />
                <ThemedText style={styles.zoneInfoText}>
                  Límite: {selectedZone.timeLimit} minutos
                </ThemedText>
              </View>
            )}
          </View>

          {selectedZone.availability !== "none" && (
            <TouchableOpacity
              style={styles.activateButton}
              onPress={() => {
                Alert.alert(
                  "Activar Estacionamiento",
                  `¿Deseas activar el estacionamiento en ${selectedZone.name}?`,
                  [
                    { text: "Cancelar", style: "cancel" },
                    { text: "Activar", onPress: () => setSelectedZone(null) },
                  ],
                );
              }}
            >
              <Text style={styles.activateButtonText}>
                Activar Estacionamiento
              </Text>
            </TouchableOpacity>
          )}
        </Card>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  titleWrap: {
    flexShrink: 1,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
  },
  locationButton: { padding: 8 },
  mapContainer: { flex: 1, position: "relative" },
  map: { flex: 1 },
  legend: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 8,
    padding: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  legendItems: { flexDirection: "row", justifyContent: "space-between" },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  legendColor: { width: 12, height: 12, borderRadius: 6, marginRight: 4 },
  legendText: { fontSize: 10 },
  zoneInfoCard: {
    position: "absolute",
    top: 80,
    left: 16,
    right: 16,
  },
  zoneInfoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  zoneInfoTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  zoneInfoContent: { marginBottom: 16 },
  zoneInfoRow: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  zoneInfoText: { fontSize: 14 },
  activateButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  activateButtonText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  titleContainer: { flexDirection: "row", gap: 8 },
});
