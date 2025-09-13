// app/(tabs)/violations.tsx
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  TextInput,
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
import { colors } from "../../src/theme/colors";
import { Badge, Button, Card } from "../../src/ui";

export default function ViolationsScreen() {
  const insets = useSafeAreaInsets();
  const { violations, payViolation, appealViolation } = useParking();
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "paid">("all");
  const [searchText, setSearchText] = useState("");

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const surfaceColor = useThemeColor({
    light: colors.surface,
    dark: '#1A1A1A'
  }, 'background');

  const filteredViolations = violations.filter((violation) => {
    const matchesTab = activeTab === "all" || violation.status === activeTab;
    const matchesSearch =
      violation.vehicle.toLowerCase().includes(searchText.toLowerCase()) ||
      violation.location.toLowerCase().includes(searchText.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const totalPending = violations
    .filter((v) => v.status === "pending")
    .reduce((sum, v) => sum + v.amount, 0);

  const handlePayViolation = (violationId: string, amount: number) => {
    Alert.alert("Pagar Infracción", `¿Confirmas el pago de $${amount}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Pagar",
        onPress: () => {
          payViolation(violationId);
          Alert.alert("Éxito", "Infracción pagada correctamente");
        },
      },
    ]);
  };

  const handleAppealViolation = (violationId: string) => {
    Alert.alert("Apelar Infracción", "¿Deseas apelar esta infracción?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Apelar",
        onPress: () => {
          appealViolation(violationId);
          Alert.alert("Éxito", "Apelación enviada correctamente");
        },
      },
    ]);
  };

  const renderViolation = ({ item }: { item: any }) => (
    <Card style={styles.violationCard}>
      <View style={styles.violationHeader}>
        <View>
          <ThemedText style={styles.violationVehicle}>{item.vehicle}</ThemedText>
          <Badge
            text={
              item.status === "pending"
                ? "PENDIENTE"
                : item.status === "paid"
                  ? "PAGADA"
                  : "APELADA"
            }
            variant={
              item.status === "pending"
                ? "error"
                : item.status === "paid"
                  ? "success"
                  : "warning"
            }
          />
        </View>
        <ThemedText style={styles.violationAmount}>${item.amount}</ThemedText>
      </View>

      <ThemedText style={styles.violationDescription}>{item.description}</ThemedText>
      <ThemedText style={[styles.violationLocation, { color: iconColor }]}>📍 {item.location}</ThemedText>
      <ThemedText style={[styles.violationDate, { color: iconColor }]}>
        📅 {new Date(item.date).toLocaleDateString()}
      </ThemedText>

      {item.status === "pending" && (
        <View style={styles.violationActions}>
          <Button
            title="Pagar"
            onPress={() => handlePayViolation(item.id, item.amount)}
            style={styles.payButton}
          />
          <Button
            title="Apelar"
            variant="outline"
            onPress={() => handleAppealViolation(item.id)}
            style={styles.appealButton}
          />
        </View>
      )}
    </Card>
  );

  return (
    <ThemedView style={styles.container}>
      <StatusBar style="auto" />
      {/* Header */}
      <View style={[styles.header, { 
        paddingTop: insets.top + 8,
        backgroundColor: backgroundColor,
        borderBottomColor: surfaceColor
      }]}>
        <View style={styles.titleWrap}>
          <ThemedText style={styles.title}>Infracciones</ThemedText>
          <ThemedText style={[styles.subtitle, { color: iconColor }]}>Gestiona tus multas y pagos</ThemedText>
        </View>
      </View>

      {/* Pending Total */}
      {totalPending > 0 && (
        <View style={[styles.pendingTotal, { backgroundColor: backgroundColor }]}>
          <ThemedText style={styles.pendingText}>Pendiente: ${totalPending}</ThemedText>
          <Button
            title="Pagar Todas"
            style={[styles.payAllButton, { backgroundColor: colors.primary }]}
            tint="#fff"
            onPress={() => {
              Alert.alert(
                "Pagar Todas las Infracciones",
                `¿Confirmas el pago de $${totalPending}?`,
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Pagar Todo",
                    onPress: () => {
                      violations
                        .filter((v) => v.status === "pending")
                        .forEach((v) => payViolation(v.id));
                      Alert.alert(
                        "Éxito",
                        "Todas las infracciones han sido pagadas",
                      );
                    },
                  },
                ],
              );
            }}
          />
        </View>
      )}

      {/* Tabs */}
      <View style={styles.tabs}>
        {[
          { key: "all", label: "Todas" },
          { key: "pending", label: "Pendientes" },
          { key: "paid", label: "Pagadas" },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key as any)}
          >
            <ThemedText
              style={[
                styles.tabText,
                activeTab === tab.key && styles.activeTabText,
                activeTab !== tab.key && { color: iconColor }
              ]}
            >
              {tab.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search */}
      <View style={[styles.searchContainer, { backgroundColor: backgroundColor }]}>
        <Ionicons
          name="search"
          size={20}
          color={iconColor}
          style={styles.searchIcon}
        />
        <TextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder="Buscar por patente o ubicación..."
          value={searchText}
          onChangeText={setSearchText}
          placeholderTextColor={iconColor}
        />
      </View>

      {/* Violations List */}
      <FlatList
        data={filteredViolations}
        renderItem={renderViolation}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Card style={styles.emptyCard}>
            <ThemedText style={[styles.emptyText, { color: iconColor }]}>No se encontraron infracciones</ThemedText>
          </Card>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  titleWrap: {
    flexShrink: 1,
    marginBottom: 8,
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
  pendingTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.error,
  },
  payAllButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
    marginHorizontal: 4,
  },
  activeTab: {
    backgroundColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
  },
  activeTabText: {
    color: "#fff",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  violationCard: {
    marginBottom: 12,
  },
  violationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  violationVehicle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  violationAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.error,
  },
  violationDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  violationLocation: {
    fontSize: 12,
    marginBottom: 2,
  },
  violationDate: {
    fontSize: 12,
    marginBottom: 12,
  },
  violationActions: {
    flexDirection: "row",
    gap: 8,
  },
  payButton: {
    flex: 1,
  },
  appealButton: {
    flex: 1,
  },
  emptyCard: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
  },
});
