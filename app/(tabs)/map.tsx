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
import MapView, { Marker, Polyline, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { colors } from '../../src/theme/colors';
import { Card } from '../../src/ui';

// Map Display Configuration - Visual settings only
const MAP_DISPLAY_CONFIG = {
  camera3D: {
    pitch: 90,           // 3D viewing angle (0-90°)
    altitude: 700,        // Camera height (lower = closer zoom)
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

// Función para calcular el ángulo de rotación de la línea
const getLineRotation = (
  startCoord: { latitude: number; longitude: number },
  endCoord: { latitude: number; longitude: number }
): number => {
  const deltaLat = endCoord.latitude - startCoord.latitude;
  const deltaLng = endCoord.longitude - startCoord.longitude;
  
  // Calcular ángulo en radianes y convertir a grados
  const angleRad = Math.atan2(deltaLat, deltaLng);
  const angleDeg = (angleRad * 180) / Math.PI;
  
  // Ajustar para que 0° sea hacia arriba (norte)
  return angleDeg + 90;
};

// Componente de Auto Estacionado con rotación
const ParkedCarIcon = ({ color, rotation }: { color: string; rotation: number }) => (
  <View style={[
    styles.parkedCar, 
    { 
      backgroundColor: color,
      transform: [{ rotate: `${rotation}deg` }]
    }
  ]}>
    <Ionicons name="car" size={12} color="white" />
  </View>
);

// Función para obtener la cantidad de autos según disponibilidad
const getCarCountByAvailability = (availability: string): number => {
  switch (availability) {
    case 'high': return 2;    // Pocos autos = alta disponibilidad
    case 'medium': return 4;  // Algunos autos = media disponibilidad  
    case 'low': return 6;     // Muchos autos = poca disponibilidad
    case 'none': return 8;    // Lleno de autos = no disponible
    default: return 0;
  }
};

// Función para calcular posiciones a lo largo de una línea (evitando esquinas)
const getPositionsAlongLine = (
  startCoord: { latitude: number; longitude: number },
  endCoord: { latitude: number; longitude: number },
  count: number
): { latitude: number; longitude: number; rotation: number }[] => {
  if (count <= 0) return [];
  
  const positions: { latitude: number; longitude: number; rotation: number }[] = [];
  const rotation = getLineRotation(startCoord, endCoord);
  
  // Margen desde las esquinas (20% del segmento desde cada extremo)
  const margin = 0.2;
  const usableLength = 1 - (2 * margin); // 60% de la línea es utilizable
  
  if (count === 1) {
    // Un solo auto en el centro
    positions.push({
      latitude: startCoord.latitude + (endCoord.latitude - startCoord.latitude) * 0.5,
      longitude: startCoord.longitude + (endCoord.longitude - startCoord.longitude) * 0.5,
      rotation,
    });
    return positions;
  }
  
  // Distribuir los autos en la zona utilizable (evitando esquinas)
  for (let i = 0; i < count; i++) {
    // Posición dentro del área utilizable (entre margin y 1-margin)
    const positionInUsableArea = i / (count - 1); // De 0 a 1 en el área utilizable
    const actualPosition = margin + (positionInUsableArea * usableLength);
    
    // Pequeña variación perpendicular a la línea para realismo
    const perpOffset = (Math.random() - 0.5) * 0.00002;
    
    // Calcular vector perpendicular normalizado
    const deltaLat = endCoord.latitude - startCoord.latitude;
    const deltaLng = endCoord.longitude - startCoord.longitude;
    const length = Math.sqrt(deltaLat * deltaLat + deltaLng * deltaLng);
    const perpLat = -deltaLng / length * perpOffset;
    const perpLng = deltaLat / length * perpOffset;
    
    positions.push({
      latitude: startCoord.latitude + (deltaLat * actualPosition) + perpLat,
      longitude: startCoord.longitude + (deltaLng * actualPosition) + perpLng,
      rotation,
    });
  }
  
  return positions;
};

// Segmentos con datos de autos estacionados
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
  const iconColor = useThemeColor({}, 'icon');

  const [location, setLocation] = useState<Location.LocationObject | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<any>(null);

  // Permission and loading states
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(
    null
  );
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);

  // Navigation mode states
  const [navigationMode, setNavigationMode] = useState(true);
  const [heading, setHeading] = useState(0);
  const [mapRef, setMapRef] = useState<MapView | null>(null);
  const [isToggling, setIsToggling] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  
  // Guardar la región actual del mapa
  const [currentMapRegion, setCurrentMapRegion] = useState<Region | null>(null);

  // Estado para generar posiciones de autos
  const [carPositions, setCarPositions] = useState<{
    [segmentId: string]: { latitude: number; longitude: number; color: string; rotation: number }[]
  }>({});

  // Generar posiciones de autos cuando se monta el componente
  useEffect(() => {
    const positions: typeof carPositions = {};
    
    streetSegments.forEach((segment) => {
      const carCount = getCarCountByAvailability(segment.availability);
      const color = getZoneColor(segment.availability);
      
      if (carCount > 0 && segment.coords.length >= 2) {
        const carPositionsForSegment = getPositionsAlongLine(
          segment.coords[0],
          segment.coords[segment.coords.length - 1],
          carCount
        );
        
        positions[segment.id] = carPositionsForSegment.map(pos => ({
          ...pos,
          color
        }));
      }
    });
    
    setCarPositions(positions);
  }, []);

  // Dynamic styles
  const shadowColor = useThemeColor(
    {
      light: '#000000',
      dark: '#FFFFFF',
    },
    'text'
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

      // Establecer región inicial
      const initialRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: navigationMode 
          ? MAP_DISPLAY_CONFIG.zoom.navigation.latitudeDelta 
          : MAP_DISPLAY_CONFIG.zoom.normal.latitudeDelta,
        longitudeDelta: navigationMode 
          ? MAP_DISPLAY_CONFIG.zoom.navigation.longitudeDelta 
          : MAP_DISPLAY_CONFIG.zoom.normal.longitudeDelta,
      };
      setCurrentMapRegion(initialRegion);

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
            const newRegion = {
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude,
              latitudeDelta: MAP_DISPLAY_CONFIG.zoom.navigation.latitudeDelta,
              longitudeDelta: MAP_DISPLAY_CONFIG.zoom.navigation.longitudeDelta,
            };
            setCurrentMapRegion(newRegion);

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

  // Handle location update with 3D camera - usar ubicación fija
  const updateLocationAndCamera = async () => {
    try {
      // ✅ USAR UBICACIÓN FIJA EN LUGAR DE GPS
      const fixedLocation = {
        coords: {
          latitude: -26.187095,
          longitude: -58.172167,
          heading: 0,
        }
      } as Location.LocationObject;
      
      setLocation(fixedLocation);

      // Reset user interaction to resume following
      setUserInteracted(false);

      // Actualizar región a la ubicación fija
      const userRegion = {
        latitude: fixedLocation.coords.latitude,
        longitude: fixedLocation.coords.longitude,
        latitudeDelta: navigationMode 
          ? MAP_DISPLAY_CONFIG.zoom.navigation.latitudeDelta 
          : MAP_DISPLAY_CONFIG.zoom.normal.latitudeDelta,
        longitudeDelta: navigationMode 
          ? MAP_DISPLAY_CONFIG.zoom.navigation.longitudeDelta 
          : MAP_DISPLAY_CONFIG.zoom.normal.longitudeDelta,
      };
      setCurrentMapRegion(userRegion);

      // If navigation mode is active, update camera to 3D view
      if (navigationMode && mapRef) {
        mapRef.animateCamera(
          {
            center: {
              latitude: fixedLocation.coords.latitude,
              longitude: fixedLocation.coords.longitude,
            },
            pitch: MAP_DISPLAY_CONFIG.camera3D.pitch,
            heading: fixedLocation.coords.heading || heading,
            altitude: MAP_DISPLAY_CONFIG.camera3D.altitude,
          },
          { duration: MAP_DISPLAY_CONFIG.animations.manual }
        );
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo obtener la ubicación actual');
    }
  };

  // Handle region change to track current map position
  const handleRegionChangeComplete = (region: Region) => {
    setCurrentMapRegion(region);
    
    // Reset user interaction after some time to resume following
    setTimeout(() => {
      if (navigationMode) {
        setUserInteracted(false);
      }
    }, MAP_DISPLAY_CONFIG.ui.userInteractionTimeout);
  };

  // Handle navigation mode toggle with debounce - usa región actual
  const toggleNavigationMode = () => {
    if (isToggling) return;

    setIsToggling(true);
    const newMode = !navigationMode;
    setNavigationMode(newMode);

    // Reset user interaction when toggling modes
    setUserInteracted(false);

    if (mapRef && currentMapRegion) {
      if (newMode) {
        // Entering navigation mode - set 3D camera EN LA REGIÓN ACTUAL
        mapRef.animateCamera(
          {
            center: {
              latitude: currentMapRegion.latitude,
              longitude: currentMapRegion.longitude,
            },
            pitch: MAP_DISPLAY_CONFIG.camera3D.pitch,
            heading: location?.coords.heading || heading,
            altitude: MAP_DISPLAY_CONFIG.camera3D.altitude,
          },
          { duration: MAP_DISPLAY_CONFIG.animations.modeToggle }
        );
      } else {
        // Exiting navigation mode - return to normal view EN LA REGIÓN ACTUAL
        mapRef.animateCamera(
          {
            center: {
              latitude: currentMapRegion.latitude,
              longitude: currentMapRegion.longitude,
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
    latitude: -26.187095,  // ✅ UBICACIÓN FIJA
    longitude: -58.172167, // ✅ UBICACIÓN FIJA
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
          onRegionChangeComplete={handleRegionChangeComplete}
        >
                    {/* Marcador posición usuario - Triángulo en modo navegación */}
          {location && navigationMode && (
            <Marker
              coordinate={{
                latitude: -26.187095, // CORREGIDO - MISMA UBICACIÓN FIJA
                longitude: -58.172167, // CORREGIDO - MISMA UBICACIÓN FIJA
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
                latitude: -26.187095, // CORREGIDO - MISMA UBICACIÓN FIJA
                longitude: -58.172167, // CORREGIDO - MISMA UBICACIÓN FIJA
              }}
              title="Mi ubicación"
              description="Estás aquí"
            />
          )}

          {/* POLYLINES (tramos) */}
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

          {/* Iconos de autos estacionados con rotación */}
          {Object.entries(carPositions).map(([segmentId, cars]) =>
            cars.map((car, index) => (
              <Marker
                key={`car-${segmentId}-${index}`}
                coordinate={{
                  latitude: car.latitude,
                  longitude: car.longitude,
                }}
                anchor={{ x: 0.5, y: 0.5 }}
                zIndex={100} // Para que aparezcan sobre las líneas
              >
                <ParkedCarIcon color={car.color} rotation={car.rotation} />
              </Marker>
            ))
          )}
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

      {/* Card de info */}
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

            {/* Mostrar cantidad de autos estacionados */}
            <View style={styles.zoneInfoRow}>
              <Ionicons
                name="people"
                size={16}
                color={iconColor}
                style={{ marginRight: 8 }}
              />
              <ThemedText style={styles.zoneInfoText}>
                {getCarCountByAvailability(selectedZone.availability)} autos estacionados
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
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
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

  // Estilos para autos estacionados
  parkedCar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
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