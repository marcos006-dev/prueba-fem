import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { colors } from '../../src/theme/colors';
import { Card } from '../../src/ui';

// Map Display Configuration - Visual settings only
const MAP_DISPLAY_CONFIG = {
  camera3D: {
    pitch: 60,           // 3D viewing angle (0-90°)
    altitude: 300,        // Camera height (lower = closer zoom)
  },
  camera2D: {
    pitch: 0,            // Flat 2D view
    heading: 0,          // North up
    altitude: 15000,     // High overview
  },
  zoom: {
    navigation: {
      latitudeDelta: 0.0003,    // Street level detail
      longitudeDelta: 0.0003,
    },
    normal: {
      latitudeDelta: 0.012,     // City overview
      longitudeDelta: 0.012,
    },
  },
  animations: {
    initial: 1500,       // App startup camera setup
    follow: 600,         // Smooth following during navigation
    manual: 1200,        // User button press (locate me)
    modeToggle: 1200,    // Switch between 2D/3D modes
  },
  ui: {
    userInteractionTimeout: 5000,  // Resume auto-follow after manual interaction
    buttonLockDelay: 1300,         // Prevent rapid button presses
  },
};

// Device Location Configuration - Separate from display
const LOCATION_CONFIG = {
  accuracy: Location.Accuracy.BestForNavigation,
  updateInterval: 1000,     // GPS update frequency (ms)
  distanceFilter: 1,        // Minimum movement to trigger update (meters)
};

// Custom Vehicle Triangle Component
const VehicleTriangle = ({
  heading,
  color = colors.primary,
}: {
  heading: number;
  color?: string;
}) => (
  <View
    style={[
      styles.vehicleTriangle,
      {
        transform: [{ rotate: `${heading}deg` }],
      },
    ]}
  >
    <View style={[styles.triangle, { borderBottomColor: color }]} />
    <View style={[styles.triangleCenter, { backgroundColor: color }]} />
  </View>
);

// (Opcional) Polígonos: dejé tu ejemplo original
const parkingZones = [
  {
    id: '1',
    name: 'Centro - Cuadra 1',
    coordinates: [
      { latitude: -26.184, longitude: -58.172 },
      { latitude: -26.184, longitude: -58.171 },
      { latitude: -26.185, longitude: -58.171 },
      { latitude: -26.185, longitude: -58.172 },
    ],
    availability: 'high',
    cost: 100,
    timeLimit: 120,
  },
  {
    id: '2',
    name: 'Centro - Cuadra 2',
    coordinates: [
      { latitude: -26.185, longitude: -58.174 },
      { latitude: -26.185, longitude: -58.173 },
      { latitude: -26.186, longitude: -58.173 },
      { latitude: -26.186, longitude: -58.174 },
    ],
    availability: 'medium',
    cost: 100,
    timeLimit: 120,
  },
  {
    id: '3',
    name: 'Plaza San Martín',
    coordinates: [
      { latitude: -26.183, longitude: -58.175 },
      { latitude: -26.183, longitude: -58.174 },
      { latitude: -26.184, longitude: -58.174 },
      { latitude: -26.184, longitude: -58.175 },
    ],
    availability: 'low',
    cost: 150,
    timeLimit: 90,
  },
];

// ✅ Segmentos tipo Leaflet (uno por disponibilidad) usando tus coords de Belgrano 200–299
const streetSegments = [
  {
    id: 'seg-high',
    name: 'Belgrano 200-299 (1)',
    availability: 'high',
    cost: 100,
    timeLimit: 120,
    coords: [
      { latitude: -26.1859911027167, longitude: -58.17259669303895 },
      { latitude: -26.185639691289026, longitude: -58.17151308059693 },
    ],
  },
  {
    id: 'seg-medium',
    name: 'Belgrano 200-299 (2)',
    availability: 'medium',
    cost: 100,
    timeLimit: 120,
    coords: [
      { latitude: -26.18564450515137, longitude: -58.17151308059693 },
      { latitude: -26.186616901264927, longitude: -58.171126842498786 },
    ],
  },
  {
    id: 'seg-low',
    name: 'Belgrano 200-299 (3)',
    availability: 'low',
    cost: 150,
    timeLimit: 90,
    coords: [
      { latitude: -26.186616901264927, longitude: -58.171126842498786 },
      { latitude: -26.186977937359902, longitude: -58.17221581935883 },
    ],
  },
  {
    id: 'seg-none',
    name: 'Belgrano 200-299 (4)',
    availability: 'none',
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
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<any>(null); // reuso para segmento también

  // Permission and loading states
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(
    null
  );
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);

  // Navigation mode states
  const [navigationMode, setNavigationMode] = useState(true); // Default to navigation mode
  const [heading, setHeading] = useState(0);
  const [mapRef, setMapRef] = useState<MapView | null>(null);
  const [isToggling, setIsToggling] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);

  // Dynamic styles
  const shadowColor = useThemeColor(
    {
      light: '#000000',    // Black shadow for light mode
      dark: '#FFFFFF',     // White shadow for dark mode
    },
    'text'  // Use text color as fallback for better contrast
  );

  const requestLocationPermissions = async () => {
    try {
      setIsLoadingLocation(true);
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setPermissionGranted(false);
        setErrorMsg('Permission to access location was denied');
        setIsLoadingLocation(false);
        return;
      }

      setPermissionGranted(true);

      // Get initial location
      let location = await Location.getCurrentPositionAsync({});
      setLocation(location);
      setIsLoadingLocation(false);

      // Set initial 3D camera view if navigation mode is enabled
      setTimeout(() => {
        if (navigationMode && mapRef && location?.coords) {
          mapRef.animateCamera(
            {
              center: {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              },
              pitch: MAP_DISPLAY_CONFIG.camera3D.pitch,
              heading: location.coords.heading || 0,
              altitude: MAP_DISPLAY_CONFIG.camera3D.altitude,
            },
            { duration: MAP_DISPLAY_CONFIG.animations.initial }
          );
        }
      }, 1000);

      // Start watching position for navigation mode
      const watchPosition = await Location.watchPositionAsync(
        {
          accuracy: LOCATION_CONFIG.accuracy,
          timeInterval: LOCATION_CONFIG.updateInterval,
          distanceInterval: LOCATION_CONFIG.distanceFilter,
        },
        (newLocation) => {
          setLocation(newLocation);

          // Update heading if available
          if (
            newLocation.coords.heading !== null &&
            newLocation.coords.heading !== undefined
          ) {
            setHeading(newLocation.coords.heading);
          }

          // If navigation mode is active and user hasn't manually moved the map, follow user
          if (
            navigationMode &&
            !userInteracted &&
            mapRef &&
            newLocation.coords
          ) {
            mapRef.animateCamera(
              {
                center: {
                  latitude: newLocation.coords.latitude,
                  longitude: newLocation.coords.longitude,
                },
                pitch: MAP_DISPLAY_CONFIG.camera3D.pitch,
                heading: newLocation.coords.heading || heading,
                altitude: MAP_DISPLAY_CONFIG.camera3D.altitude,
              },
              { duration: MAP_DISPLAY_CONFIG.animations.follow }
            );
          }
        }
      );

      return () => {
        watchPosition.remove();
      };
    } catch (error) {
      setPermissionGranted(false);
      setIsLoadingLocation(false);
      setErrorMsg('Error requesting location permissions');
    }
  };

  useEffect(() => {
    requestLocationPermissions();
  }, []);

  const getZoneColor = (availability: string) => {
    switch (availability) {
      case 'high':
        return colors.highAvailability;
      case 'medium':
        return colors.medAvailability;
      case 'low':
        return colors.lowAvailability;
      case 'none':
        return colors.noAvailability;
      default:
        return colors.primary;
    }
  };

  const getAvailabilityText = (availability: string) => {
    switch (availability) {
      case 'high':
        return 'Alta disponibilidad';
      case 'medium':
        return 'Disponibilidad media';
      case 'low':
        return 'Poca disponibilidad';
      case 'none':
        return 'No disponible';
      default:
        return 'Disponibilidad desconocida';
    }
  };

  // Handle location update with 3D camera
  const updateLocationAndCamera = async () => {
    try {
      let newLocation = await Location.getCurrentPositionAsync({});
      setLocation(newLocation);

      // Reset user interaction to resume following
      setUserInteracted(false);

      // If navigation mode is active, update camera to 3D view
      if (navigationMode && mapRef && newLocation.coords) {
        mapRef.animateCamera(
          {
            center: {
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
            },
            pitch: MAP_DISPLAY_CONFIG.camera3D.pitch,
            heading: newLocation.coords.heading || heading,
            altitude: MAP_DISPLAY_CONFIG.camera3D.altitude,
          },
          { duration: MAP_DISPLAY_CONFIG.animations.manual }
        );
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo obtener la ubicación actual');
    }
  };

  // Handle navigation mode toggle with debounce
  const toggleNavigationMode = () => {
    if (isToggling) return; // Prevent multiple rapid toggles

    setIsToggling(true);
    const newMode = !navigationMode;
    setNavigationMode(newMode);

    // Reset user interaction when toggling modes
    setUserInteracted(false);

    if (mapRef && location?.coords) {
      if (newMode) {
        // Entering navigation mode - set 3D camera
        mapRef.animateCamera(
          {
            center: {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            },
            pitch: MAP_DISPLAY_CONFIG.camera3D.pitch,
            heading: location.coords.heading || heading,
            altitude: MAP_DISPLAY_CONFIG.camera3D.altitude,
          },
          { duration: MAP_DISPLAY_CONFIG.animations.modeToggle }
        );
      } else {
        // Exiting navigation mode - return to normal view
        mapRef.animateCamera(
          {
            center: {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            },
            pitch: MAP_DISPLAY_CONFIG.camera2D.pitch,
            heading: MAP_DISPLAY_CONFIG.camera2D.heading,
            altitude: MAP_DISPLAY_CONFIG.camera2D.altitude,
          },
          { duration: MAP_DISPLAY_CONFIG.animations.modeToggle }
        );
      }
    }

    // Reset toggle lock after animation completes
    setTimeout(() => setIsToggling(false), MAP_DISPLAY_CONFIG.ui.buttonLockDelay);
  };

  const initialRegion = {
    latitude: location?.coords.latitude || -26.1862,
    longitude: location?.coords.longitude || -58.172,
    latitudeDelta: navigationMode 
      ? MAP_DISPLAY_CONFIG.zoom.navigation.latitudeDelta 
      : MAP_DISPLAY_CONFIG.zoom.normal.latitudeDelta,
    longitudeDelta: navigationMode 
      ? MAP_DISPLAY_CONFIG.zoom.navigation.longitudeDelta 
      : MAP_DISPLAY_CONFIG.zoom.normal.longitudeDelta,
  };

  // Show loading or permission request screen
  if (isLoadingLocation) {
    return (
      <ThemedView style={styles.container}>
        <StatusBar style="auto" />
        <View style={styles.loadingContainer}>
          <Ionicons name="location-outline" size={80} color={iconColor} />
          <ThemedText style={styles.loadingTitle}>
            Cargando ubicación...
          </ThemedText>
          <ThemedText style={[styles.loadingSubtitle, { color: iconColor }]}>
            Por favor, permite el acceso a tu ubicación
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  if (permissionGranted === false) {
    return (
      <ThemedView style={styles.container}>
        <StatusBar style="auto" />
        <View style={styles.loadingContainer}>
          <Ionicons name="location-outline" size={80} color={iconColor} />
          <ThemedText style={styles.loadingTitle}>
            Ubicación requerida
          </ThemedText>
          <ThemedText style={[styles.loadingSubtitle, { color: iconColor }]}>
            Para usar el mapa necesitamos acceso a tu ubicación
          </ThemedText>
          <TouchableOpacity
            style={[
              styles.enableLocationButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={requestLocationPermissions}
          >
            <ThemedText style={styles.enableLocationText}>
              Habilitar ubicación
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <StatusBar style="auto" />
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 8,
            backgroundColor: backgroundColor,
            borderBottomColor: iconColor + '20',
          },
        ]}
      >
        <View style={styles.titleWrap}>
          <ThemedText style={styles.title}>Mapa de Estacionamiento</ThemedText>
          <ThemedText style={[styles.subtitle, { color: iconColor }]}>
            Encuentra espacios disponibles
          </ThemedText>
        </View>
        <View style={styles.headerControls}>
          <TouchableOpacity
            style={[
              styles.navigationButton,
              {
                backgroundColor: navigationMode
                  ? colors.primary
                  : 'transparent',
                borderColor: colors.primary,
              },
            ]}
            onPress={toggleNavigationMode}
          >
            <Ionicons
              name="navigate"
              size={20}
              color={navigationMode ? '#fff' : colors.primary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.locationButton}
            onPress={updateLocationAndCamera}
          >
            <Ionicons name="locate" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          ref={(ref) => setMapRef(ref)}
          style={styles.map}
          initialRegion={initialRegion}
          region={
            !navigationMode && location
              ? {
                  ...initialRegion,
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude,
                }
              : initialRegion
          }
          showsUserLocation={!navigationMode}
          showsMyLocationButton={false}
          pitchEnabled={true}
          rotateEnabled={true}
          onPanDrag={() => setUserInteracted(true)}
          onRegionChangeComplete={() => {
            // Reset user interaction after some time to resume following
            setTimeout(() => {
              if (navigationMode) {
                setUserInteracted(false);
              }
            }, MAP_DISPLAY_CONFIG.ui.userInteractionTimeout);
          }}
        >
          {/* Marcador posición usuario - Triángulo en modo navegación */}
          {location && navigationMode && (
            <Marker
              coordinate={{
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              }}
              title="Mi vehículo"
              description="Navegando"
              anchor={{ x: 0.5, y: 0.5 }}
              flat={true}
            >
              <VehicleTriangle heading={heading} />
            </Marker>
          )}

          {/* Marcador posición usuario normal */}
          {location && !navigationMode && (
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
        <View
          style={[
            styles.legend,
            { backgroundColor: backgroundColor, shadowColor: shadowColor },
          ]}
        >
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
            <ThemedText style={styles.zoneInfoTitle}>
              {selectedZone.name}
            </ThemedText>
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

            {'cost' in selectedZone && (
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

            {'timeLimit' in selectedZone && (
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

          {selectedZone.availability !== 'none' && (
            <TouchableOpacity
              style={styles.activateButton}
              onPress={() => {
                Alert.alert(
                  'Activar Estacionamiento',
                  `¿Deseas activar el estacionamiento en ${selectedZone.name}?`,
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Activar', onPress: () => setSelectedZone(null) },
                  ]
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 13,
  },
  locationButton: { padding: 8 },
  mapContainer: { flex: 1, position: 'relative' },
  map: { flex: 1 },
  legend: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    borderRadius: 8,
    padding: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,  // Slightly more visible shadow
    shadowRadius: 6,      // Softer shadow
    elevation: 4,         // Better Android elevation
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  legendItems: { flexDirection: 'row', justifyContent: 'space-between' },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  legendColor: { width: 12, height: 12, borderRadius: 6, marginRight: 4 },
  legendText: { fontSize: 10 },
  zoneInfoCard: {
    position: 'absolute',
    top: 80,
    left: 16,
    right: 16,
  },
  zoneInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  zoneInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  zoneInfoContent: { marginBottom: 16 },
  zoneInfoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  zoneInfoText: { fontSize: 14 },
  activateButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  activateButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  titleContainer: { flexDirection: 'row', gap: 8 },

  // Vehicle triangle styles
  vehicleTriangle: {
    position: 'relative',
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  triangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderBottomWidth: 20,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  triangleCenter: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
    top: 10,
  },

  // Navigation controls
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navigationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Loading and permission styles
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  enableLocationButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  enableLocationText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
