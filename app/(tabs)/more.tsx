// app/(tabs)/more.tsx - Updated
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { colors } from "@/src/theme/colors";
import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { useThemeColor } from "../../hooks/use-theme-color";
import { useTheme } from "../../src/context/ThemeContext";
import { useUser } from "../../src/context/UserContext";
import { Button } from "../../src/ui";

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const { user, selectedVehicle, logout } = useUser();
  const { theme, colorScheme, setTheme } = useTheme();
  
  // Get themed colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  // const tintColor = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  const surfaceColor = useThemeColor({ 
    light: '#F5F5F5', 
    dark: '#1F1F1F' 
  }, 'background');
  const cardBackgroundColor = useThemeColor({
    light: '#FFFFFF',
    dark: '#2A2A2A'
  }, 'background');
  const borderColor = useThemeColor({
    light: '#E5E5E5',
    dark: '#404040'
  }, 'background');
  const secondaryTextColor = useThemeColor({
    light: '#666666',
    dark: '#AAAAAA'
  }, 'text');

  const menuSections = [
    {
      title: "CUENTA",
      items: [
        {
          title: "Mi Cuenta",
          icon: "person-outline",
          route: "/account",
          description: "Editar datos personales",
        },
        {
          title: "Notificaciones",
          icon: "notifications-outline",
          route: "/notifications",
          description: "Configurar alertas",
        },
        {
          title: "Seguridad",
          icon: "lock-closed-outline",
          route: "/security",
          description: "Cambiar contraseña",
        },
      ],
    },
    {
      title: "SERVICIOS",
      items: [
        {
          title: "Mis Vehículos",
          icon: "car-outline",
          route: "/my-vehicles",
          description: "Gestionar vehículos",
        },
        {
          title: "Historial",
          icon: "time-outline",
          route: "/history",
          description: "Ver actividad completa",
        },
        {
          title: "Suscripciones",
          icon: "card-outline",
          route: "/subscriptions",
          description: "Planes y pagos",
        },
      ],
    },
    {
      title: "SOPORTE",
      items: [
        {
          title: "Centro de Ayuda",
          icon: "help-circle-outline",
          route: "/help",
          description: "Preguntas frecuentes",
        },
        {
          title: "Contactanos",
          icon: "mail-outline",
          route: "/contact",
          description: "Enviar consulta",
        },
        {
          title: "Términos y Condiciones",
          icon: "document-text-outline",
          route: "/terms",
          description: "Políticas de uso",
        },
      ],
    },
  ];

  const getThemeDescription = () => {
    switch (theme) {
      case 'light':
        return 'Siempre claro';
      case 'dark':
        return 'Siempre oscuro';
      case 'system':
        return `Automático (${colorScheme === 'dark' ? 'oscuro' : 'claro'})`;
      default:
        return 'Automático';
    }
  };

  const configurationItems = [
    {
      title: "Tema de la App",
      icon: colorScheme === 'dark' ? "moon" : "sunny",
      description: getThemeDescription(),
      isThemeToggle: true,
    },
  ];

  // Dynamic styles based on theme
  const dynamicStyles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: surfaceColor,
    },
    header: {
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: backgroundColor,
      borderBottomWidth: 1,
      borderBottomColor: borderColor,
    },
    profileCard: {
      backgroundColor: cardBackgroundColor,
      marginBottom: 16,
      borderRadius: 12,
      padding: 16,
      shadowColor: colorScheme === 'dark' ? '#000' : '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: colorScheme === 'dark' ? 0.3 : 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    sectionCard: {
      backgroundColor: cardBackgroundColor,
      borderRadius: 12,
      overflow: 'hidden',
      shadowColor: colorScheme === 'dark' ? '#000' : '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: colorScheme === 'dark' ? 0.3 : 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    menuItemBorder: {
      borderBottomWidth: 1,
      borderBottomColor: borderColor,
    },
    themeButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colorScheme === 'dark' ? '#3A3A3A' : '#F0F0F0',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    themeButtonActive: {
      backgroundColor: colorScheme === 'dark' ? '#4A90E2' : '#007AFF',
      borderColor: colorScheme === 'dark' ? '#6BB6FF' : '#0051D5',
      shadowColor: colorScheme === 'dark' ? '#4A90E2' : '#007AFF',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 4,
    },
    themeControls: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 4,
    },
  });

  const handleLogout = () => {
    Alert.alert("Cerrar Sesión", "¿Estás seguro que deseas cerrar sesión?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar Sesión",
        style: "destructive",
        onPress: () => {
          logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ThemedView style={dynamicStyles.container}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        
        {/* Header */}
        <ThemedView style={[dynamicStyles.header, { paddingTop: insets.top + 8 }]}>
          <View style={styles.titleWrap}>
            <ThemedText style={styles.title}>Más</ThemedText>
            <ThemedText style={[styles.subtitle, { color: secondaryTextColor }]}>Perfil y configuración</ThemedText>
          </View>
        </ThemedView>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Profile Card */}
          <View style={dynamicStyles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={[styles.avatar, { backgroundColor: borderColor }]}>
                <Ionicons name="person" size={32} color={colors.primary} />
              </View>
              <View style={styles.profileInfo}>
                <ThemedText style={styles.userName}>{user?.name}</ThemedText>
                <ThemedText style={[styles.userEmail, { color: secondaryTextColor }]}>{user?.email}</ThemedText>
                <ThemedText style={[styles.userDni, { color: secondaryTextColor }]}>DNI: {user?.dni}</ThemedText>
              </View>
            </View>
          </View>

          {/* Current Vehicle */}
          {selectedVehicle && (
            <View style={dynamicStyles.profileCard}>
              <View style={styles.vehicleHeader}>
                <ThemedText style={styles.vehicleTitle}>Vehículo Seleccionado</ThemedText>
                <TouchableOpacity
                  style={styles.addVehicleButton}
                  onPress={() => router.push("/add-vehicle")}
                >
                  <Ionicons name="add" size={20} color={colors.primary} />
                  <ThemedText style={[styles.addVehicleText, { color: colors.primary }]}>Agregar</ThemedText>
                </TouchableOpacity>
              </View>
              <View style={styles.vehicleInfo}>
                <View style={[styles.vehicleIcon, { backgroundColor: surfaceColor }]}>
                  <Ionicons
                    name={selectedVehicle.type === "car" ? "car" : "bicycle"}
                    size={24}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.vehicleDetails}>
                  <ThemedText style={styles.vehiclePatent}>
                    {selectedVehicle.patent}
                  </ThemedText>
                  <ThemedText style={[styles.vehicleDescription, { color: secondaryTextColor }]}>
                    {selectedVehicle.description ||
                      (selectedVehicle.type === "car"
                        ? "Automóvil"
                        : "Motocicleta")}
                  </ThemedText>
                </View>
              </View>
            </View>
          )}

          {/* Menu Sections */}
          {menuSections.map((section, sectionIndex) => (
            <View key={sectionIndex} style={styles.menuSection}>
              <ThemedText style={[styles.sectionTitle, { color: secondaryTextColor }]}>{section.title}</ThemedText>
              <View style={dynamicStyles.sectionCard}>
                {section.items.map((item, itemIndex) => (
                  <TouchableOpacity
                    key={itemIndex}
                    style={[
                      styles.menuItem,
                      itemIndex < section.items.length - 1 && dynamicStyles.menuItemBorder,
                    ]}
                    onPress={() => router.push(item.route as any)}
                  >
                    <View style={styles.menuItemLeft}>
                      <Ionicons
                        name={item.icon as any}
                        size={20}
                        color={iconColor}
                      />
                      <View style={styles.menuItemText}>
                        <ThemedText style={styles.menuItemTitle}>{item.title}</ThemedText>
                        <ThemedText style={styles.menuItemDescription}>
                          {item.description}
                        </ThemedText>
                      </View>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={iconColor}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          {/* Configuration Section */}
          <View style={styles.menuSection}>
            <ThemedText style={[styles.sectionTitle, { color: secondaryTextColor }]}>CONFIGURACIÓN</ThemedText>
            <View style={dynamicStyles.sectionCard}>
              {configurationItems.map((item, itemIndex) => (
                <View
                  key={itemIndex}
                  style={[
                    styles.menuItem,
                    itemIndex < configurationItems.length - 1 && dynamicStyles.menuItemBorder,
                  ]}
                >
                  <View style={styles.menuItemLeft}>
                    <Ionicons
                      name={item.icon as any}
                      size={20}
                      color={iconColor}
                    />
                    <View style={styles.menuItemText}>
                      <ThemedText style={styles.menuItemTitle}>{item.title}</ThemedText>
                      <ThemedText style={styles.menuItemDescription}>
                        {item.description}
                      </ThemedText>
                    </View>
                  </View>
                  {item.isThemeToggle ? (
                    <View style={dynamicStyles.themeControls}>
                      <TouchableOpacity
                        style={[
                          dynamicStyles.themeButton,
                          theme === 'light' && dynamicStyles.themeButtonActive
                        ]}
                        onPress={() => setTheme('light')}
                      >
                        <Ionicons 
                          name="sunny" 
                          size={18} 
                          color={theme === 'light' ? '#fff' : (colorScheme === 'dark' ? '#CCCCCC' : '#666666')} 
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          dynamicStyles.themeButton,
                          theme === 'system' && dynamicStyles.themeButtonActive
                        ]}
                        onPress={() => setTheme('system')}
                      >
                        <Ionicons 
                          name="phone-portrait" 
                          size={18} 
                          color={theme === 'system' ? '#fff' : (colorScheme === 'dark' ? '#CCCCCC' : '#666666')} 
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          dynamicStyles.themeButton,
                          theme === 'dark' && dynamicStyles.themeButtonActive
                        ]}
                        onPress={() => setTheme('dark')}
                      >
                        <Ionicons 
                          name="moon" 
                          size={18} 
                          color={theme === 'dark' ? '#fff' : (colorScheme === 'dark' ? '#CCCCCC' : '#666666')} 
                        />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={iconColor}
                    />
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* App Info */}
          <View style={[dynamicStyles.profileCard, styles.appInfoCard]}>
            <View style={styles.appInfo}>
              <ThemedText style={styles.appName}>FEM Formosa</ThemedText>
              <ThemedText style={[styles.appVersion, { color: secondaryTextColor }]}>Versión 1.0.0</ThemedText>
            </View>
          </View>

          {/* Logout Button */}
          <Button
            title="Cerrar Sesión"
            style={[styles.logoutButton, { backgroundColor: '#DC3545' }]}
            tint="#fff"
            onPress={handleLogout}
          />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  titleWrap: {
    flexShrink: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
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
  profileCard: {
    marginBottom: 16,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    marginBottom: 2,
  },
  userDni: {
    fontSize: 12,
  },
  vehicleCard: {
    marginBottom: 16,
  },
  vehicleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  vehicleTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  addVehicleButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  addVehicleText: {
    fontSize: 14,
    fontWeight: "600",
  },
  vehicleInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  vehicleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  vehicleDetails: {
    flex: 1,
  },
  vehiclePatent: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 2,
  },
  vehicleDescription: {
    fontSize: 12,
  },
  menuSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
    letterSpacing: 0.5,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },

  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuItemText: {
    marginLeft: 16,
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  menuItemDescription: {
    fontSize: 12,
  },


  appInfoCard: {
    marginBottom: 24,
  },
  appInfo: {
    alignItems: "center",
  },
  appName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 12,
  },
  logoutButton: {
    marginBottom: 16,
  },
});