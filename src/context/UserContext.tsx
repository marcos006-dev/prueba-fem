// src/context/UserContext.tsx
import React, { createContext, ReactNode, useContext, useState } from "react";

export type Vehicle = {
  id: string;
  patent: string;
  type: "car" | "motorcycle";
  description?: string;
  isSelected?: boolean;
};

export type User = {
  name: string;
  dni: string;
  email: string;
};

type UserContextType = {
  user: User | null;
  isAuthenticated: boolean;
  vehicles: Vehicle[];
  balance: number;
  setUser: (u: User | null) => void;
  setVehicles: (v: Vehicle[]) => void;
  setBalance: (n: number) => void;
  selectedVehicle: Vehicle | null;
  setSelectedVehicle: (v: Vehicle | null) => void;
  login: (dni: string, password: string) => Promise<boolean>;
  logout: () => void;
  addVehicle: (vehicle: Omit<Vehicle, "id">) => void;
  removeVehicle: (vehicleId: string) => void;
};

const UserContext = createContext<UserContextType>({
  user: null,
  isAuthenticated: false,
  vehicles: [],
  balance: 0,
  selectedVehicle: null,
  setUser: () => {},
  setVehicles: () => {},
  setBalance: () => {},
  setSelectedVehicle: () => {},
  login: async () => false,
  logout: () => {},
  addVehicle: () => {},
  removeVehicle: () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const login = async (dni: string, password: string): Promise<boolean> => {
    // Mock login implementation
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock user data
      const userData: User = {
        name: "Usuario Demo",
        dni: dni,
        email: "usuario@example.com",
      };

      // Mock vehicles
      const userVehicles: Vehicle[] = [
        {
          id: "1",
          patent: "ABC123",
          type: "car",
          description: "Toyota Corolla",
          isSelected: true,
        },
        {
          id: "2",
          patent: "XYZ789",
          type: "motorcycle",
          description: "Honda CB600F",
        },
      ];

      setUser(userData);
      setVehicles(userVehicles);
      setSelectedVehicle(userVehicles[0]);
      setBalance(2500.0);

      return true;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setVehicles([]);
    setSelectedVehicle(null);
    setBalance(0);
  };

  const addVehicle = (vehicleData: Omit<Vehicle, "id">) => {
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: Date.now().toString(),
    };
    setVehicles((prev) => [...prev, newVehicle]);
  };

  const removeVehicle = (vehicleId: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
    if (selectedVehicle?.id === vehicleId) {
      setSelectedVehicle(null);
    }
  };

  const value: UserContextType = {
    user,
    isAuthenticated: !!user,
    vehicles,
    balance,
    selectedVehicle,
    setUser,
    setVehicles,
    setBalance,
    setSelectedVehicle,
    login,
    logout,
    addVehicle,
    removeVehicle,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
