import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { db } from './firebaseConfig';
import { doc, onSnapshot } from "firebase/firestore";

export default function BilleteraScreen() {
  const [saldo, setSaldo] = useState(777);

  useEffect(() => {
    // Conectamos con la colección 'usuarios' y el documento 'cuenta_principal'
    const docRef = doc(db, "usuarios", "cuenta_principal");
    
    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        // Traemos el campo 'saldo_usd' de Firebase
        setSaldo(snapshot.data().saldo_usd);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>FronteraPay</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Saldo Total (USD)</Text>
        {/* Aquí es donde ocurre la magia */}
        <Text style={styles.monto}>$ {saldo}</Text>
        <Text style={styles.montoMXN}>Equivalente en MXN: ${(saldo * 17.5).toFixed(2)}</Text>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Comprar</Text></TouchableOpacity>
        <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Enviar</Text></TouchableOpacity>
        <TouchableOpacity style={styles.button}><Text style={styles.buttonText}>Recibir</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  header: { marginBottom: 30, alignItems: 'center' },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#1e3a8a' },
  card: {
    backgroundColor: '#1e40af',
    borderRadius: 20,
    padding: 30,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  cardLabel: { color: '#bfdbfe', fontSize: 16, marginBottom: 10 },
  monto: { color: '#ffffff', fontSize: 42, fontWeight: 'bold' },
  montoMXN: { color: '#93c5fd', fontSize: 16, marginTop: 10 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 40 },
  button: { backgroundColor: '#1e3a8a', paddingVertical: 15, paddingHorizontal: 20, borderRadius: 12, width: '30%', alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});
