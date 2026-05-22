import React, { useState } from "react";
import {
  Button, View, Text, StyleSheet, TouchableOpacity, Alert
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';

const BASE_URL = "http://10.1.17.119:8080/api/presensi";

export default function HomeScreen() {
  const navigation = useNavigation();
  const { userData } = useContext(AuthContext);
  const [permissions, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(true);

  if (!permissions) {
    return (
      <View style={styles.container}>
        <Text style={styles.infoText}>Loading camera...</Text>
      </View>
    );
  }

  if (!permissions.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.infoText}>We need permission to access camera</Text>
        <TouchableOpacity style={styles.buttonRequest} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleBarCodeScanned = ({ data }) => {
    if (!isScanning) return;
    setIsScanning(false);
    try {
      const qrData = JSON.parse(data);
      Alert.alert(
        "QR Code Terdeteksi",
        `Mata Kuliah: ${qrData.kodeMk}\nPertemuan: ${qrData.pertemuanKe}\nRuangan: ${qrData.ruangan}\n\nLanjutkan Presensi (Check-In)?`,
        [
          {
            text: "Batal",
            onPress: () => {
              setIsScanning(true);
            },
            style: "cancel"
          },
          {
            text: "Ya, Check-In",
            onPress: () => handleSubmitPresensi(qrData)
          },
        ]
      );
    } catch {
      Alert.alert("QR Tidak Valid", "Pastikan Anda memindai QR Code Presensi Dosen.");
      setIsScanning(true);
    }
  };

  const handleSubmitPresensi = async (qrData) => {
    const payload = {
      kodeMk: qrData.kodeMk,
      // ✅ FIX: pakai userData dari AuthContext, bukan hardcode
      nimMhs: userData.mhsNim,
      course: qrData.course,
      dosenPengampu: qrData.dosenPengampu,
      pertemuanKe: qrData.pertemuanKe,
      date: new Date().toISOString().split('T')[0],
      jamPresensi: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      status: "Present",
      ruangan: qrData.ruangan,
    };
    try {
      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (response.ok) {
        Alert.alert("Berhasil!", "Presensi sukses dicatat ke Database", [
          { text: "Lihat Riwayat", onPress: () => navigation.navigate('History') }
        ]);
      } else {
        Alert.alert("Gagal!", result.message || "Terjadi kesalahan di Server.");
      }
    } catch (error) {
      Alert.alert("Error!", "Pastikan IP Laptop benar dan API berjalan.");
      console.error(error);
    } finally {
      setIsScanning(true);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={isScanning ? handleBarCodeScanned : undefined}
        barCodeScannerSettings={{ barCodeTypes: ["qr"] }}
      />

      {/* ✅ FIX: Overlay dipisah dari CameraView, struktur sandwich yang benar */}
      <View style={styles.overlay}>

        {/* Bagian ATAS — gelap */}
        <View style={styles.overlayTop} />

        {/* Bagian TENGAH — kotak bening + border sudut */}
        <View style={styles.overlayMiddle}>
          <View style={styles.overlaySide} />
          <View style={styles.scanBox}>
            <View style={styles.borderCornerTopLeft} />
            <View style={styles.borderCornerTopRight} />
            <View style={styles.borderCornerBottomLeft} />
            <View style={styles.borderCornerBottomRight} />
          </View>
          <View style={styles.overlaySide} />
        </View>

        {/* Bagian BAWAH — gelap + teks */}
        <View style={styles.overlayBottom}>
          <Text style={styles.scanText}>Arahkan Kamera ke QR Code Dosen</Text>
          {!isScanning && (
            <Button title="Scan Lagi" onPress={() => setIsScanning(true)} color="#ffc107" />
          )}
        </View>

      </View>
    </View>
  );
}

const SCAN_BOX_SIZE = 250;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },

  infoText: {
    color: 'white',
    textAlign: 'center',
    margin: 30,
    fontSize: 16,
  },

  buttonRequest: {
    backgroundColor: '#0056b3',
    padding: 15,
    borderRadius: 10,
    alignSelf: 'center',
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },

  // ✅ Overlay penuh di atas kamera
  overlay: {
    flex: 1,
  },

  // Gelap atas (flex:1 = mengisi sisa ruang)
  overlayTop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },

  // Baris tengah: sisi kiri gelap | kotak bening | sisi kanan gelap
  overlayMiddle: {
    flexDirection: 'row',
    height: SCAN_BOX_SIZE,
  },

  overlaySide: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },

  // Kotak scan transparan
  scanBox: {
    width: SCAN_BOX_SIZE,
    height: SCAN_BOX_SIZE,
    backgroundColor: 'transparent',
  },

  // Gelap bawah + teks instruksi
  overlayBottom: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    paddingTop: 24,
    gap: 16,
  },

  scanText: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },

  // Sudut biru
  borderCornerTopLeft: {
    position: 'absolute', top: 0, left: 0,
    width: 40, height: 40,
    borderTopWidth: 5, borderLeftWidth: 5,
    borderColor: '#007bff',
  },
  borderCornerTopRight: {
    position: 'absolute', top: 0, right: 0,
    width: 40, height: 40,
    borderTopWidth: 5, borderRightWidth: 5,
    borderColor: '#007bff',
  },
  borderCornerBottomLeft: {
    position: 'absolute', bottom: 0, left: 0,
    width: 40, height: 40,
    borderBottomWidth: 5, borderLeftWidth: 5,
    borderColor: '#007bff',
  },
  borderCornerBottomRight: {
    position: 'absolute', bottom: 0, right: 0,
    width: 40, height: 40,
    borderBottomWidth: 5, borderRightWidth: 5,
    borderColor: '#007bff',
  },
});