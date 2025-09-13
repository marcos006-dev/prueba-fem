// src/context/ParkingContext.tsx
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export type Session = {
  patent: string;
  location: string;
  startTime: string;
  cost: number;
  id: string;
  endTime?: string;
};

export type Alert = {
  patent: string;
  location: string;
  timeRemaining: number;
  id: string;
};

export type Violation = {
  id: string;
  amount: number;
  status: "pending" | "paid" | "appealed";
  vehicle: string;
  date: string;
  location: string;
  description: string;
};

type ParkingContextType = {
  activeSession: Session | null;
  inspectorAlert: Alert | null;
  violations: Violation[];
  recentActivity: Session[];
  setActiveSession: (s: Session | null) => void;
  setViolations: (v: Violation[]) => void;
  setInspectorAlert: (a: Alert | null) => void;
  startParkingSession: (patent: string, location: string) => void;
  endParkingSession: () => void;
  payViolation: (violationId: string) => void;
  appealViolation: (violationId: string) => void;
};

const ParkingContext = createContext<ParkingContextType>({
  activeSession: null,
  inspectorAlert: null,
  violations: [],
  recentActivity: [],
  setActiveSession: () => {},
  setViolations: () => {},
  setInspectorAlert: () => {},
  startParkingSession: () => {},
  endParkingSession: () => {},
  payViolation: () => {},
  appealViolation: () => {},
});

export function ParkingProvider({ children }: { children: ReactNode }) {
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [inspectorAlert, setInspectorAlert] = useState<Alert | null>(null);
  const [violations, setViolations] = useState<Violation[]>([
    {
      id: "1",
      amount: 1500,
      status: "pending",
      vehicle: "ABC123",
      date: "2025-09-10",
      location: "Av. 25 de Mayo 1234",
      description: "Estacionamiento en zona prohibida",
    },
    {
      id: "2",
      amount: 2000,
      status: "pending",
      vehicle: "ABC123",
      date: "2025-09-08",
      location: "Calle San Martín 567",
      description: "Exceso de tiempo permitido",
    },
  ]);
  const [recentActivity, setRecentActivity] = useState<Session[]>([]);

  const startParkingSession = (patent: string, location: string) => {
    const session: Session = {
      id: Date.now().toString(),
      patent,
      location,
      startTime: new Date().toISOString(),
      cost: 100, // Base cost per hour
    };
    setActiveSession(session);

    // Simulate inspector alert after 45 minutes
    setTimeout(
      () => {
        if (activeSession?.id === session.id) {
          const alert: Alert = {
            id: Date.now().toString(),
            patent,
            location,
            timeRemaining: 15, // 15 minutes remaining
          };
          setInspectorAlert(alert);
        }
      },
      45 * 60 * 1000,
    ); // 45 minutes
  };

  const endParkingSession = () => {
    if (activeSession) {
      const endedSession: Session = {
        ...activeSession,
        endTime: new Date().toISOString(),
      };
      setRecentActivity((prev) => [endedSession, ...prev.slice(0, 9)]); // Keep last 10
      setActiveSession(null);
      setInspectorAlert(null);
    }
  };

  const payViolation = (violationId: string) => {
    setViolations((prev) =>
      prev.map((v) =>
        v.id === violationId ? { ...v, status: "paid" as const } : v,
      ),
    );
  };

  const appealViolation = (violationId: string) => {
    setViolations((prev) =>
      prev.map((v) =>
        v.id === violationId ? { ...v, status: "appealed" as const } : v,
      ),
    );
  };

  // Clear inspector alert when time runs out
  useEffect(() => {
    if (inspectorAlert && inspectorAlert.timeRemaining > 0) {
      const timer = setTimeout(() => {
        setInspectorAlert((prev) =>
          prev ? { ...prev, timeRemaining: prev.timeRemaining - 1 } : null,
        );
      }, 60000); // Update every minute

      return () => clearTimeout(timer);
    } else if (inspectorAlert && inspectorAlert.timeRemaining <= 0) {
      setInspectorAlert(null);
    }
  }, [inspectorAlert]);

  const value: ParkingContextType = {
    activeSession,
    inspectorAlert,
    violations,
    recentActivity,
    setActiveSession,
    setViolations,
    setInspectorAlert,
    startParkingSession,
    endParkingSession,
    payViolation,
    appealViolation,
  };

  return (
    <ParkingContext.Provider value={value}>{children}</ParkingContext.Provider>
  );
}

export function useParking() {
  const context = useContext(ParkingContext);
  if (!context) {
    throw new Error("useParking must be used within a ParkingProvider");
  }
  return context;
}
