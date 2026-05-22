import React, { useState, useCallback, useRef, useContext } from 'react';
import {
  View, Text, SafeAreaView, StyleSheet,
  FlatList, TouchableOpacity, ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';

// ✅ FIX: pindah ke luar komponen
const BASE_URL = 'http://10.1.17.119:8080/api/presensi';

export default function HistoryScreen({ navigation }) {
  const { userData } = useContext(AuthContext);

  const [historyData, setHistoryData] = useState([]);
  const [isLoading, setIsLoading]       = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage]                 = useState(0);
  const [isLastPage, setIsLastPage]     = useState(false);

  // ✅ FIX: ref untuk cegah race condition
  const isFetchingRef = useRef(false);

  const fetchAttendanceData = async (targetPage = 0) => {
    if (isFetchingRef.current) return;
    if (isLastPage && targetPage !== 0) return;

    isFetchingRef.current = true;
    setIsLoading(true);

    try {
      const response = await fetch(
        `${BASE_URL}/history/${userData.mhsNim}?page=${targetPage}&size=10`
      );
      const json = await response.json();
      const newItems = json.content ?? [];

      if (targetPage === 0) {
        setHistoryData(newItems);
      } else {
        setHistoryData(prev => [...prev, ...newItems]);
      }

      setPage(targetPage);
      setIsLastPage(json.last);

    } catch (error) {
      console.error('Gagal tarik data:', error);
    } finally {
      isFetchingRef.current = false;
      setIsLoading(false);
      // ✅ FIX: selalu reset di finally biar tidak stuck
      setIsRefreshing(false);
    }
  };

  // ✅ FIX: tambah userData?.mhsNim ke dependency
  useFocusEffect(
    useCallback(() => {
      fetchAttendanceData(0);
    }, [userData?.mhsNim])
  );

  const onRefresh = () => {
    // ✅ FIX: reset pagination state sebelum fetch ulang
    setIsRefreshing(true);
    setIsLastPage(false);
    setPage(0);
    fetchAttendanceData(0);
  };

  const handleLoadMore = () => {
    if (!isLastPage && !isFetchingRef.current) {
      fetchAttendanceData(page + 1);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate('Detail', { dataPresensi: item })}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.course}>{item.course}</Text>
        <Text style={styles.date}>{item.date} | {item.jamPresensi}</Text>
      </View>

      <Text style={item.status === 'Present' ? styles.present : styles.absent}>
        {item.status}
      </Text>

      <MaterialIcons name="chevron-right" size={24} color="#999" style={{ marginLeft: 10 }} />
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#0056A0" />
        <Text style={styles.loaderText}>Menarik data dari server...</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={historyData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        refreshing={isRefreshing}
        onRefresh={onRefresh}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          !isLoading && <Text style={styles.emptyText}>Tidak ada riwayat absensi.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#F5F5F5' },
  content:     { padding: 20 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
  },
  course:     { fontSize: 16, fontWeight: 'bold', color: '#333' },
  date:       { fontSize: 12, color: 'gray', marginTop: 4 },
  present:    { color: 'green', fontWeight: 'bold' },
  absent:     { color: 'red', fontWeight: 'bold' },
  footerLoader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  loaderText: { fontSize: 13, color: '#888' },
  emptyText:  { textAlign: 'center', marginTop: 40, color: 'gray' },
});