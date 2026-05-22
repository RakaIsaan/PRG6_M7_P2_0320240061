import React from 'react';
import { View, Text, SafeAreaView, StyleSheet } from 'react-native';
// ✅ Hapus import setGestureState yang tidak terpakai

export default function DetailScreen({ route }) {
  const { dataPresensi } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View>
        {/* ✅ FIX: pakai styles.title bukan styles.row */}
        <Text style={styles.title}>{dataPresensi.course}</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Tanggal:</Text>
          <Text style={styles.value}>{dataPresensi.date}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Jam Presensi:</Text>
          <Text style={styles.value}>{dataPresensi.jamPresensi}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Ruangan:</Text>
          <Text style={styles.value}>{dataPresensi.ruangan}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Kode MK:</Text>
          <Text style={styles.value}>{dataPresensi.kodeMk}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Pertemuan Ke:</Text>
          <Text style={styles.value}>{dataPresensi.pertemuanKe}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Status:</Text>
          <Text style={[styles.value, dataPresensi.status === 'Present' ? styles.present : styles.absent]}>
            {dataPresensi.status}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Dosen Pengampu:</Text>
          {/* ✅ FIX: lecturer → dosenPengampu */}
          <Text style={styles.value}>{dataPresensi.dosenPengampu}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', padding: 20 },
  card: { backgroundColor: 'white', padding: 20, borderRadius: 10, elevation: 3 },
  title: { fontSize: 22, fontWeight: 'bold', borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 15, marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  label: { fontSize: 16, color: 'gray' },
  value: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  present: { color: 'green' },
  absent: { color: 'red' },
});