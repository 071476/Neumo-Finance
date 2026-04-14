import React, { createContext, useContext, useState, useCallback } from "react";
import { Alert } from "react-native";
import type { Transaction } from "@/components/TransactionItem";

interface UserProfile {
  name: string;
  email: string;
  cardNumber: string;
  accountNumber: string;
  notificationsEnabled: boolean;
}

interface AppState {
  usdBalance: number;
  mxnBalance: number;
  usdToMxn: number;
  mxnToUsd: number;
  transactions: Transaction[];
  user: UserProfile;
  isLoggedIn: boolean;
}

interface AppContextType extends AppState {
  buyUsd: (amountMxn: number) => void;
  sellUsd: (amountUsd: number) => void;
  depositMxn: (amount: number) => void;
  sendMoney: (amount: number, currency: "USD" | "MXN") => void;
  login: () => void;
  logout: () => void;
  toggleNotifications: () => void;
}

const defaultTransactions: Transaction[] = [
  {
    id: "1",
    type: "deposit",
    amount: 5000,
    currency: "MXN",
    description: "Deposito bancario",
    date: "13 Abr",
  },
  {
    id: "2",
    type: "buy_usd",
    amount: 100,
    currency: "USD",
    description: "Compra de dolares",
    date: "12 Abr",
  },
  {
    id: "3",
    type: "deposit",
    amount: 10000,
    currency: "MXN",
    description: "Transferencia recibida",
    date: "10 Abr",
  },
  {
    id: "4",
    type: "sell_usd",
    amount: 50,
    currency: "USD",
    description: "Venta de dolares",
    date: "8 Abr",
  },
  {
    id: "5",
    type: "purchase",
    amount: 35.99,
    currency: "USD",
    description: "Amazon USA",
    date: "7 Abr",
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    usdBalance: 1250.75,
    mxnBalance: 22045.5,
    usdToMxn: 17.62,
    mxnToUsd: 0.057,
    transactions: defaultTransactions,
    user: {
      name: "MATAMOROS TÉCNICO",
      email: "matamoros@fronterapay.mx",
      cardNumber: "4412000000008892",
      accountNumber: "1234567890",
      notificationsEnabled: true,
    },
    isLoggedIn: true,
  });

  const addTransaction = useCallback(
    (tx: Omit<Transaction, "id" | "date">) => {
      const newTx: Transaction = {
        ...tx,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        date: new Date().toLocaleDateString("es-MX", {
          day: "numeric",
          month: "short",
        }),
      };
      setState((prev) => ({
        ...prev,
        transactions: [newTx, ...prev.transactions],
      }));
    },
    []
  );

  const buyUsd = useCallback(
    (amountMxn: number) => {
      if (amountMxn > state.mxnBalance) {
        Alert.alert("Saldo insuficiente", "No tienes suficientes MXN.");
        return;
      }
      const usdAmount = amountMxn * state.mxnToUsd;
      setState((prev) => ({
        ...prev,
        mxnBalance: prev.mxnBalance - amountMxn,
        usdBalance: prev.usdBalance + usdAmount,
      }));
      addTransaction({
        type: "buy_usd",
        amount: usdAmount,
        currency: "USD",
        description: `Compra de $${usdAmount.toFixed(2)} USD`,
      });
    },
    [state.mxnBalance, state.mxnToUsd, addTransaction]
  );

  const sellUsd = useCallback(
    (amountUsd: number) => {
      if (amountUsd > state.usdBalance) {
        Alert.alert("Saldo insuficiente", "No tienes suficientes USD.");
        return;
      }
      const mxnAmount = amountUsd * state.usdToMxn;
      setState((prev) => ({
        ...prev,
        usdBalance: prev.usdBalance - amountUsd,
        mxnBalance: prev.mxnBalance + mxnAmount,
      }));
      addTransaction({
        type: "sell_usd",
        amount: amountUsd,
        currency: "USD",
        description: `Venta de $${amountUsd.toFixed(2)} USD`,
      });
    },
    [state.usdBalance, state.usdToMxn, addTransaction]
  );

  const depositMxn = useCallback(
    (amount: number) => {
      setState((prev) => ({
        ...prev,
        mxnBalance: prev.mxnBalance + amount,
      }));
      addTransaction({
        type: "deposit",
        amount,
        currency: "MXN",
        description: `Deposito de $${amount.toFixed(2)} MXN`,
      });
    },
    [addTransaction]
  );

  const sendMoney = useCallback(
    (amount: number, currency: "USD" | "MXN") => {
      if (currency === "USD" && amount > state.usdBalance) {
        Alert.alert("Saldo insuficiente", "No tienes suficientes USD.");
        return;
      }
      if (currency === "MXN" && amount > state.mxnBalance) {
        Alert.alert("Saldo insuficiente", "No tienes suficientes MXN.");
        return;
      }
      setState((prev) => ({
        ...prev,
        usdBalance:
          currency === "USD" ? prev.usdBalance - amount : prev.usdBalance,
        mxnBalance:
          currency === "MXN" ? prev.mxnBalance - amount : prev.mxnBalance,
      }));
      addTransaction({
        type: "send",
        amount,
        currency,
        description: `Envio de $${amount.toFixed(2)} ${currency}`,
      });
    },
    [state.usdBalance, state.mxnBalance, addTransaction]
  );

  const login = useCallback(() => {
    setState((prev) => ({ ...prev, isLoggedIn: true }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, isLoggedIn: false }));
  }, []);

  const toggleNotifications = useCallback(() => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        notificationsEnabled: !prev.user.notificationsEnabled,
      },
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...state,
        buyUsd,
        sellUsd,
        depositMxn,
        sendMoney,
        login,
        logout,
        toggleNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}
