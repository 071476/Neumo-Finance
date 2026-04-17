import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function BilleteraScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>FronteraPay</Text>

      {/* Tarjeta de Saldo Total - Efecto 3D */}
      <LinearGradient
        colors={['#4facfe', '#00f2fe']}
        style={styles.card}
      >
        <Text style={styles.label}>Saldo Disponible</Text>
        <View style={styles.row}>
          <View style={styles.col}>
            <Text style={styles.moneda}>MXN</Text>
            <Text style={styles.monto}>$2,500.00</Text>
          </View>
          <View style={styles.divisor} />
          <View style={styles.col}>
            <Text style={styles.moneda}>USD</Text>
            <Text style={styles.monto}>$125.50</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Botones de Acción Rápidos */}
      <View style={styles.acciones}>
        <TouchableOpacity style={styles.btnAccion}>
          <Text style={styles.btnTexto}>➕ Comprar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnAccion}>
          <Text style={styles.btnTexto}>💸 Enviar</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnAccion}>
          <Text style={styles.btnTexto}>📩 Recibir</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitulo}>Movimientos Recientes</Text>
      <View style={styles.itemMovimiento}>
        <Text style={styles.movTxt}>Compra de Dólares</Text>
        <Text style={[styles.movMonto, {color: '#2ecc71'}]}>+$50.00 USD</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', padding: 20, paddingTop: 50 },
  titulo: { fontSize: 28, fontWeight: 'bold', color: '#2c3e50', marginBottom: 20, textAlign: 'center' },
  card: { borderRadius: 20, padding: 25, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 5 },
  label: { color: 'white', fontSize: 16, opacity: 0.9, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  col: { alignItems: 'center', flex: 1 },
  moneda: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  monto: { color: 'white', fontSize: 22, fontWeight: '800' },
  divisor: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.3)' },
  acciones: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 30 },
  btnAccion: { backgroundColor: 'white', padding: 15, borderRadius: 15, width: '30%', alignItems: 'center', elevation: 3 },
  btnTexto: { fontWeight: 'bold', color: '#4facfe', fontSize: 12 },
  subtitulo: { fontSize: 18, fontWeight: 'bold', color: '#7f8c8d', marginBottom: 15 },
  itemMovimiento: { backgroundColor: 'white', padding: 15, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  movTxt: { color: '#34495e', fontWeight: '500' },
  movMonto: { fontWeight: 'bold' }
});