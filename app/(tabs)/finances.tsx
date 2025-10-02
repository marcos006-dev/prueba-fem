// app/(tabs)/finances.tsx
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  useSafeAreaInsets
} from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useThemeColor } from "@/hooks/use-theme-color";
import { useUser } from "../../src/context/UserContext";
import { colors } from "../../src/theme/colors";
import { Badge, Button, Card } from "../../src/ui";

export default function FinancesScreen() {
  const insets = useSafeAreaInsets();
  const { balance, setBalance } = useUser();
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [autoRecharge, setAutoRecharge] = useState(false);
  const [searchText, setSearchText] = useState("");

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  // const tintColor = useThemeColor({}, 'tint');
  const iconColor = useThemeColor({}, 'icon');
  const surfaceColor = useThemeColor({
    light: colors.surface,
    dark: '#1A1A1A'
  }, 'background');

  // Mock transaction history
  const transactions = [
    {
      id: "1",
      type: "parking",
      amount: -150,
      description: "Estacionamiento ABC123",
      date: "2025-09-12",
      location: "Av. 25 de Mayo",
    },
    {
      id: "2",
      type: "recharge",
      amount: +2000,
      description: "Recarga de saldo",
      date: "2025-09-11",
      method: "Tarjeta de crédito",
    },
    {
      id: "3",
      type: "parking",
      amount: -200,
      description: "Estacionamiento XYZ789",
      date: "2025-09-11",
      location: "Calle San Martín",
    },
    {
      id: "4",
      type: "violation",
      amount: -1500,
      description: "Infracción ABC123",
      date: "2025-09-10",
      location: "Av. 25 de Mayo",
    },
    {
      id: "5",
      type: "recharge",
      amount: +1000,
      description: "Auto-recarga",
      date: "2025-09-09",
      method: "Débito automático",
    },
  ];

  const quickRechargeAmounts = [500, 1000, 2000, 5000];

  const handleQuickRecharge = (amount: number) => {
    Alert.alert("Recargar Saldo", `¿Confirmas la recarga de $${amount}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Confirmar",
        onPress: () => {
          setBalance(balance + amount);
          Alert.alert("Éxito", `Se han agregado $${amount} a tu saldo`);
        },
      },
    ]);
  };

  const renderTransaction = ({ item }: { item: any }) => (
    <Card style={styles.transactionCard}>
      <View style={styles.transactionHeader}>
        <View style={styles.transactionInfo}>
          <View style={styles.transactionTitleRow}>
            <Ionicons
              name={
                item.type === "parking"
                  ? "car"
                  : item.type === "recharge"
                    ? "add-circle"
                    : "warning"
              }
              size={16}
              color={
                item.type === "parking"
                  ? colors.info
                  : item.type === "recharge"
                    ? colors.success
                    : colors.error
              }
            />
            <ThemedText style={styles.transactionDescription}>
              {item.description}
            </ThemedText>
          </View>
          <ThemedText style={[styles.transactionDate, { color: iconColor }]}>
            {new Date(item.date).toLocaleDateString()}
          </ThemedText>
          {item.location && (
            <ThemedText style={[styles.transactionLocation, { color: iconColor }]}>📍 {item.location}</ThemedText>
          )}
          {item.method && (
            <ThemedText style={[styles.transactionMethod, { color: iconColor }]}>💳 {item.method}</ThemedText>
          )}
        </View>
        <View style={styles.transactionAmount}>
          <Text
            style={[
              styles.amountText,
              { color: item.amount > 0 ? colors.success : colors.error },
            ]}
          >
            {item.amount > 0 ? "+" : ""}${Math.abs(item.amount)}
          </Text>
        </View>
      </View>
    </Card>
  );

  const filteredTransactions = transactions.filter(
    (transaction) =>
      transaction.description
        .toLowerCase()
        .includes(searchText.toLowerCase()) ||
      (transaction.location &&
        transaction.location.toLowerCase().includes(searchText.toLowerCase())),
  );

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
          <ThemedText style={styles.title}>Finanzas</ThemedText>
          <ThemedText style={[styles.subtitle, { color: iconColor }]}>Gestiona tu saldo y transacciones</ThemedText>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Balance Card */}
        <Card style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
          <View style={styles.balanceContent}>
            <Text style={styles.balanceLabel}>Saldo Disponible</Text>
            <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
            <Button
              title="+ Recargar Saldo"
              variant="outline"
              tint="#fff"
              style={[styles.rechargeButton, { borderColor: "#fff" }]}
              onPress={() => {
                /* Navigate to recharge flow */
              }}
            />
          </View>
        </Card>

        {/* Quick Recharge */}
        <Card style={styles.quickRechargeCard}>
          <ThemedText style={[styles.cardTitle, { marginBottom: 12 }]}>Recarga Rápida</ThemedText>
          <View style={styles.quickRechargeGrid}>
            {quickRechargeAmounts.map((amount) => (
              <TouchableOpacity
                key={amount}
                style={[styles.quickRechargeButton, { backgroundColor: surfaceColor }]}
                onPress={() => handleQuickRecharge(amount)}
              >
                <ThemedText style={styles.quickRechargeText}>${amount}</ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Auto Recharge */}
        <Card style={styles.autoRechargeCard}>
          <View style={styles.autoRechargeHeader}>
            <View>
              <ThemedText style={styles.cardTitle}>Auto-recarga</ThemedText>
              <ThemedText style={[styles.cardSubtitle, { color: iconColor }]}>
                Recarga automática cuando el saldo es bajo
              </ThemedText>
            </View>
            <TouchableOpacity
              style={[styles.toggle, { backgroundColor: surfaceColor }, autoRecharge && styles.toggleActive]}
              onPress={() => setAutoRecharge(!autoRecharge)}
            >
              <View
                style={[
                  styles.toggleThumb,
                  autoRecharge && styles.toggleThumbActive,
                ]}
              />
            </TouchableOpacity>
          </View>
        </Card>

        {/* Payment Methods */}
        <Card style={styles.paymentMethodsCard}>
          <TouchableOpacity
            style={styles.paymentMethodsHeader}
            onPress={() => setShowPaymentMethods(!showPaymentMethods)}
          >
            <ThemedText style={styles.cardTitle}>Métodos de Pago</ThemedText>
            <Ionicons
              name={showPaymentMethods ? "chevron-up" : "chevron-down"}
              size={20}
              color={iconColor}
            />
          </TouchableOpacity>

          {showPaymentMethods && (
            <View style={styles.paymentMethods}>
              <TouchableOpacity style={[styles.paymentMethod, { backgroundColor: surfaceColor }]}>
                <Ionicons name="card" size={20} color={colors.primary} />
                <ThemedText style={styles.paymentMethodText}>Tarjeta de Crédito</ThemedText>
                <Badge text="Principal" variant="primary" />
              </TouchableOpacity>

              <TouchableOpacity style={[styles.paymentMethod, { backgroundColor: surfaceColor }]}>
                <Ionicons
                  name="card-outline"
                  size={20}
                  color={iconColor}
                />
                <ThemedText style={styles.paymentMethodText}>Tarjeta de Débito</ThemedText>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.addPaymentMethod, { backgroundColor: surfaceColor }]}>
                <Ionicons name="add" size={20} color={colors.primary} />
                <ThemedText style={[styles.addPaymentMethodText, { color: colors.primary }]}>
                  Agregar Método de Pago
                </ThemedText>
              </TouchableOpacity>
            </View>
          )}
        </Card>

        {/* Transaction History */}
        <View style={styles.historySection}>
          <ThemedText style={styles.sectionTitle}>Historial de Transacciones</ThemedText>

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
              placeholder="Buscar transacciones..."
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor={iconColor}
            />
          </View>

          {/* Transactions List */}
          <FlatList
            data={filteredTransactions}
            renderItem={renderTransaction}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Card style={styles.emptyCard}>
                <ThemedText style={[styles.emptyText, { color: iconColor }]}>
                  No se encontraron transacciones
                </ThemedText>
              </Card>
            }
          />
        </View>
      </ScrollView>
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
  balanceCard: {
    marginBottom: 16,
  },
  balanceContent: {
    alignItems: "center",
  },
  balanceLabel: {
    color: "#fff",
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 8,
  },
  balanceAmount: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 16,
  },
  rechargeButton: {
    paddingHorizontal: 24,
  },
  quickRechargeCard: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  cardSubtitle: {
    fontSize: 14,
  },
  quickRechargeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quickRechargeButton: {
    width: "48%",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.primary,
  },
  quickRechargeText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  autoRechargeCard: {
    marginBottom: 16,
  },
  autoRechargeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggle: {
    width: 50,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: colors.primary,
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbActive: {
    alignSelf: "flex-end",
  },
  paymentMethodsCard: {
    marginBottom: 24,
  },
  paymentMethodsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  paymentMethods: {
    marginTop: 16,
    gap: 12,
  },
  paymentMethod: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    gap: 12,
  },
  paymentMethodText: {
    flex: 1,
    fontSize: 16,
  },
  addPaymentMethod: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    borderStyle: "dashed",
    gap: 12,
  },
  addPaymentMethodText: {
    fontSize: 16,
    color: colors.primary,
  },
  historySection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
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
  transactionCard: {
    marginBottom: 8,
  },
  transactionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  transactionDescription: {
    fontSize: 14,
    fontWeight: "600",
  },
  transactionDate: {
    fontSize: 12,
    marginBottom: 2,
  },
  transactionLocation: {
    fontSize: 12,
    marginBottom: 2,
  },
  transactionMethod: {
    fontSize: 12,
  },
  transactionAmount: {
    alignItems: "flex-end",
  },
  amountText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyCard: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});
