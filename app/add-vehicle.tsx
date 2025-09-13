// app/add-vehicle.tsx
import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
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
import { VehicleForm, vehicleSchema } from "../src/lib/validators";
import { colors } from "../src/theme/colors";
import { Button, Card, Input } from "../src/ui";

export default function AddVehicleScreen() {
  const insets = useSafeAreaInsets();
  const [selectedType, setSelectedType] = useState<"car" | "motorcycle" | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const { addVehicle } = useUser();

  // Theme colors
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const surfaceColor = useThemeColor({
    light: colors.surface,
    dark: '#1A1A1A'
  }, 'background');

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<VehicleForm>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      patent: "",
      type: "car",
      description: "",
    },
  });

  const watchedType = watch("type");

  const handleTypeSelection = (type: "car" | "motorcycle") => {
    setSelectedType(type);
    setValue("type", type);
  };

  const onSubmit = async (data: VehicleForm) => {
    setLoading(true);
    try {
      // Mock API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      addVehicle({
        patent: data.patent.toUpperCase(),
        type: data.type,
        description: data.description,
      });

      Alert.alert("Éxito", "Vehículo agregado correctamente", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert("Error", "No se pudo agregar el vehículo");
    } finally {
      setLoading(false);
    }
  };

  const vehicleTypes = [
    {
      key: "car",
      label: "Automóvil",
      icon: "car",
      description: "Auto, camioneta, SUV",
    },
    {
      key: "motorcycle",
      label: "Motocicleta",
      icon: "bicycle",
      description: "Moto, scooter, ciclomotor",
    },
  ];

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
          <ThemedText style={styles.headerTitle}>Agregar Vehículo</ThemedText>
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
          <ThemedView style={styles.header}>
            <ThemedText style={styles.subtitle}>
              Completa los datos de tu vehículo para agregarlo a tu cuenta
            </ThemedText>
          </ThemedView>

          <ThemedView style={styles.form}>
            {/* Vehicle Type Selection */}
            <ThemedText style={styles.sectionTitle}>Tipo de Vehículo</ThemedText>
            <View style={styles.typeSelection}>
              {vehicleTypes.map((type) => (
                <TouchableOpacity
                  key={type.key}
                  style={[
                    styles.typeCard,
                    { backgroundColor: surfaceColor },
                    (selectedType || watchedType) === type.key && {
                      ...styles.selectedTypeCard,
                      backgroundColor: `${colors.primary}10`,
                    },
                  ]}
                  onPress={() => handleTypeSelection(type.key as any)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.typeIcon, { backgroundColor }]}>
                    <Ionicons
                      name={type.icon as any}
                      size={32}
                      color={
                        (selectedType || watchedType) === type.key
                          ? colors.primary
                          : iconColor
                      }
                    />
                  </View>
                  <ThemedText
                    style={[
                      styles.typeLabel,
                      (selectedType || watchedType) === type.key && {
                        color: colors.primary,
                      },
                    ]}
                  >
                    {type.label}
                  </ThemedText>
                  <ThemedText style={styles.typeDescription}>{type.description}</ThemedText>
                  {(selectedType || watchedType) === type.key && (
                    <View style={styles.typeSelected}>
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Patent Input */}
            <Controller
              control={control}
              name="patent"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Patente"
                  placeholder="Ej: ABC123 o AB123CD"
                  value={value}
                  onChangeText={(text) => onChange(text.toUpperCase())}
                  onBlur={onBlur}
                  autoCapitalize="characters"
                  maxLength={7}
                  error={errors.patent?.message}
                />
              )}
            />

            {/* Description Input */}
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Descripción (Opcional)"
                  placeholder="Ej: Toyota Corolla 2020, Honda CB600F"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                />
              )}
            />

            {/* Info Card */}
            <Card style={styles.infoCard}>
              <View style={styles.infoContent}>
                <Ionicons
                  name="information-circle"
                  size={20}
                  color={colors.info}
                />
                <ThemedText style={styles.infoText}>
                  La patente debe seguir el formato argentino. Los datos son
                  verificados automáticamente con las bases de datos oficiales.
                </ThemedText>
              </View>
            </Card>

            {/* Submit Button */}
            <Button
              title="Guardar Vehículo"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              disabled={!selectedType && !watchedType}
              style={styles.submitButton}
            />
          </ThemedView>
        </ScrollView>
      </KeyboardAvoidingView>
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
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  form: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  typeSelection: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  typeCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
    position: "relative",
  },
  selectedTypeCard: {
    borderColor: colors.primary,
  },
  typeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 4,
    textAlign: "center",
  },
  typeDescription: {
    fontSize: 11,
    textAlign: "center",
  },
  typeSelected: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  infoCard: {
    backgroundColor: `${colors.info}10`,
    borderLeftColor: colors.info,
    borderLeftWidth: 4,
    marginBottom: 24,
  },
  infoContent: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 12,
    lineHeight: 20,
  },
  submitButton: {
    marginTop: 16,
    paddingVertical: 16,
  },
});
