import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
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
import { Badge, Button, Card } from "../../src/ui";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user, balance, selectedVehicle } = useUser();
  const { activeSession, inspectorAlert, endParkingSession, recentActivity } =
    useParking();
  const [alertTimer, setAlertTimer] = useState<number | null>(null);

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  // const textColor = useThemeColor({}, 'text');
  // const tintColor = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  const surfaceColor = useThemeColor({
    light: colors.surface,
    dark: '#1A1A1A'
  }, 'background');

  // Dynamic styles
  const dynamicStyles = StyleSheet.create({
    container: {
      backgroundColor: backgroundColor,
    },
    header: {
      backgroundColor: backgroundColor,
      borderBottomColor: surfaceColor,
    },
    quickAction: {
      backgroundColor: surfaceColor,
    },
    avatar: {
      backgroundColor: surfaceColor,
    },
  });

  // Format timer display
  const formatTimer = (minutes: number) => {
    const mins = Math.floor(minutes);
    const secs = Math.floor((minutes - mins) * 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle inspector alert countdown
  useEffect(() => {
    if (inspectorAlert) {
      setAlertTimer(inspectorAlert.timeRemaining);
      const interval = setInterval(() => {
        setAlertTimer((prev) => {
          if (prev && prev > 0) {
            return prev - 1;
          }
          clearInterval(interval);
          return null;
        });
      }, 60000); // Update every minute

      return () => clearInterval(interval);
    }
  }, [inspectorAlert]);

  const quickActions = [
    { id: 1, title: "Mis Vehículos", icon: "car", route: "/my-vehicles" },
    { id: 2, title: "Historial", icon: "time", route: "/history" },
    { id: 3, title: "Mi Cuenta", icon: "person", route: "/account" },
    { id: 4, title: "Recargar", icon: "add-circle", route: "/(tabs)/finances" },
  ];

  const statsData = [
    { title: "Sesiones Hoy", value: "3", icon: "time", color: colors.primary },
    {
      title: "Tiempo Total",
      value: "2.5h",
      icon: "speedometer",
      color: colors.info,
    },
    { title: "Gasto Hoy", value: "$450", icon: "cash", color: colors.warning },
    {
      title: "Disponible",
      value: "15 min",
      icon: "location",
      color: colors.success,
    },
  ];

  return (
    <ThemedView style={[styles.container, dynamicStyles.container]}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={[styles.header, dynamicStyles.header, { paddingTop: insets.top + 8 }]}>
          <View style={styles.titleWrap}>
            <ThemedText style={styles.greeting}>
              ¡Hola,{" "}
              <ThemedText style={[styles.greetingName, { color: colors.primary }]}>
                {user?.name || "Usuario Demo"}
              </ThemedText>
              !
            </ThemedText>
            <ThemedText style={[styles.subGreeting, { color: iconColor }]}>Bienvenido de vuelta</ThemedText>
          </View>
          <TouchableOpacity style={styles.avatarBtn}>
            <Ionicons name="person-circle" size={28} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Content with padding */}
        <View style={styles.content}>
          {/* Balance Card */}
          <Card
            style={[styles.balanceCard, { backgroundColor: colors.primary }]}
          >
            <View style={styles.balanceContent}>
              <Text style={[styles.balanceLabel, { color: '#FFFFFF' }]}>Saldo Disponible</Text>
              <Text style={[styles.balanceAmount, { color: '#FFFFFF' }]}>${balance.toFixed(2)}</Text>
              <Button
                title="+ Recargar Saldo"
                variant="outline"
                tint="#fff"
                style={styles.rechargeButton}
                onPress={() => router.push("/(tabs)/finances")}
              />
            </View>
          </Card>

          {/* Active Session */}
          {activeSession && (
            <Card
              style={[
                styles.sessionCard,
                { borderLeftColor: colors.success, borderLeftWidth: 4 },
              ]}
            >
              <View style={styles.sessionHeader}>
                <ThemedText style={styles.sessionTitle}>Sesión Activa</ThemedText>
                <Badge text="EN CURSO" variant="success" />
              </View>
              <ThemedText style={[styles.sessionDetails, { color: iconColor }]}>
                {activeSession.patent} • {activeSession.location}
              </ThemedText>
              <ThemedText style={[styles.sessionTime, { color: iconColor }]}>
                Inicio: {new Date(activeSession.startTime).toLocaleTimeString()}
              </ThemedText>
              <Button
                title="Finalizar Sesión"
                variant="outline"
                onPress={() => {
                  Alert.alert(
                    "Finalizar Sesión",
                    "¿Estás seguro que deseas finalizar la sesión de estacionamiento?",
                    [
                      { text: "Cancelar", style: "cancel" },
                      { text: "Finalizar", onPress: endParkingSession },
                    ],
                  );
                }}
                style={styles.endSessionButton}
              />
            </Card>
          )}

          {/* Inspector Alert */}
          {inspectorAlert && alertTimer && (
            <Card style={[styles.alertCard, { backgroundColor: colors.error }]}>
              <View style={styles.alertContent}>
                <Ionicons name="warning" size={24} color="#fff" />
                <View style={styles.alertText}>
                  <Text style={styles.alertTitle}>¡Inspector Detectado!</Text>
                  <Text style={styles.alertMessage}>
                    Tiempo restante: {formatTimer(alertTimer)} min
                  </Text>
                  <Text style={styles.alertLocation}>
                    {inspectorAlert.location}
                  </Text>
                </View>
              </View>
            </Card>
          )}

          {/* Main Action Button */}
          {!activeSession && (
            <Button
              title="ACTIVAR ESTACIONAMIENTO"
              onPress={() => router.push("/(modal)/select-vehicle")}
              style={styles.mainButton}
            />
          )}

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            {statsData.map((stat, index) => (
              <Card key={index} style={styles.statCard}>
                <View style={styles.statContent}>
                  <Ionicons
                    name={stat.icon as any}
                    size={20}
                    color={stat.color}
                  />
                  <ThemedText style={styles.statValue}>{stat.value}</ThemedText>
                  <ThemedText style={[styles.statTitle, { color: iconColor }]}>{stat.title}</ThemedText>
                </View>
              </Card>
            ))}
          </View>

          {/* Quick Actions */}
          <ThemedText style={styles.sectionTitle}>Accesos Rápidos</ThemedText>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.quickActions}
          >
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={[styles.quickAction, dynamicStyles.quickAction]}
                onPress={() => router.push(action.route as any)}
              >
                <Ionicons
                  name={action.icon as any}
                  size={24}
                  color={colors.primary}
                />
                <ThemedText style={styles.quickActionText}>{action.title}</ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Recent Activity */}
          <ThemedText style={styles.sectionTitle}>Actividad Reciente</ThemedText>
          {recentActivity.length > 0 ? (
            <FlatList
              data={recentActivity.slice(0, 3)}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <Card style={styles.activityCard}>
                  <View style={styles.activityItem}>
                    <View>
                      <ThemedText style={styles.activityPatent}>{item.patent}</ThemedText>
                      <ThemedText style={[styles.activityLocation, { color: iconColor }]}>
                        {item.location}
                      </ThemedText>
                      <ThemedText style={[styles.activityTime, { color: iconColor }]}>
                        {new Date(item.startTime).toLocaleDateString()} •
                        {item.endTime ? ` Finalizada` : " En curso"}
                      </ThemedText>
                    </View>
                    <ThemedText style={[styles.activityCost, { color: colors.primary }]}>${item.cost}</ThemedText>
                  </View>
                </Card>
              )}
            />
          ) : (
            <Card style={styles.emptyActivity}>
              <ThemedText style={[styles.emptyActivityText, { color: iconColor }]}>
                No hay actividad reciente
              </ThemedText>
            </Card>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 0,
    paddingBottom: 32,
  },
  content: {
    padding: 16,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    marginBottom: 20,
  },
  titleWrap: {
    flexShrink: 1,
  },
  greeting: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800",
  },
  greetingName: {
    fontSize: 22,
    fontWeight: "800",
  },
  subGreeting: {
    marginTop: 2,
    fontSize: 13,
  },
  avatarBtn: {
    padding: 6,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  balanceCard: {
    marginBottom: 16,
  },
  balanceContent: {
    alignItems: "center",
  },
  balanceLabel: {
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 16,
  },
  rechargeButton: {
    paddingHorizontal: 24,
  },
  sessionCard: {
    marginBottom: 16,
  },
  sessionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  sessionDetails: {
    fontSize: 14,
    marginBottom: 4,
  },
  sessionTime: {
    fontSize: 12,
    marginBottom: 12,
  },
  endSessionButton: {
    alignSelf: "flex-start",
  },
  alertCard: {
    marginBottom: 16,
  },
  alertContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  alertText: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  alertMessage: {
    color: "#fff",
    fontSize: 14,
    marginTop: 2,
  },
  alertLocation: {
    color: "#fff",
    fontSize: 12,
    opacity: 0.9,
    marginTop: 2,
  },
  mainButton: {
    marginBottom: 24,
    paddingVertical: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  statCard: {
    width: "48%",
    padding: 12,
  },
  statContent: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 8,
  },
  statTitle: {
    fontSize: 12,
    marginTop: 4,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  quickActions: {
    marginBottom: 24,
  },
  quickAction: {
    alignItems: "center",
    marginRight: 20,
    padding: 16,
    borderRadius: 12,
    minWidth: 80,
  },
  quickActionText: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
  },
  activityCard: {
    marginBottom: 8,
  },
  activityItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  activityPatent: {
    fontSize: 14,
    fontWeight: "600",
  },
  activityLocation: {
    fontSize: 12,
    marginTop: 2,
  },
  activityTime: {
    fontSize: 10,
    marginTop: 2,
  },
  activityCost: {
    fontSize: 14,
    fontWeight: "600",
  },
  emptyActivity: {
    padding: 24,
    alignItems: "center",
  },
  emptyActivityText: {
    fontSize: 14,
  },
});
