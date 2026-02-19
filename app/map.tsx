import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';

interface Report {
  id: string;
  userId: string;
  imageUrl: string;
  animalType: string;
  aiLabel: string;
  concernType: string;
  customMessage?: string;
  location: {
    latitude: number;
    longitude: number;
  };
  timestamp: any;
  status: string;
  aiConfidence?: number;
}

export default function MapScreen() {
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  /* 📍 GET USER LOCATION */
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({});
          setUserLocation({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
        } else {
          // Default to Hyderabad if permission denied
          setUserLocation({ latitude: 17.385, longitude: 78.4867 });
        }
      } catch (error) {
        console.error('Location error:', error);
        setUserLocation({ latitude: 17.385, longitude: 78.4867 });
      }
    })();
  }, []);

  /* 🔥 REAL-TIME FIRESTORE REPORTS */
  useEffect(() => {
    console.log('Setting up Firestore listener...');
    
    const unsub = onSnapshot(
      collection(db, 'reports'),
      (snapshot) => {
        console.log(`Received ${snapshot.docs.length} reports from Firestore`);
        
        const items = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            userId: data.userId,
            imageUrl: data.imageUrl,
            animalType: data.animalType,
            aiLabel: data.aiLabel,
            concernType: data.concernType,
            customMessage: data.customMessage,
            location: data.location,
            timestamp: data.timestamp,
            status: data.status,
            aiConfidence: data.aiConfidence,
          } as Report;
        });

        // Filter out reports without valid locations
        const validReports = items.filter(report => {
          const hasLocation = report.location?.latitude && report.location?.longitude;
          if (!hasLocation) {
            console.warn('Report missing location:', report.id);
          }
          return hasLocation;
        });

        console.log(`Valid reports with location: ${validReports.length}`);
        console.log('Reports:', validReports);

        setReports(validReports);
        setLoading(false);
      },
      (error) => {
        console.error('Firestore error:', error);
        Alert.alert('Error', 'Failed to load reports');
        setLoading(false);
      }
    );

    return () => {
      console.log('Cleaning up Firestore listener');
      unsub();
    };
  }, []);

  /* 🎨 AI-BASED COLOR */
  const getPinColor = (report: Report) => {
    const type = report.animalType?.toLowerCase() || '';
    const label = report.aiLabel?.toLowerCase() || '';
    
    // Check animalType first (more reliable)
    if (type === 'dog' || label.includes('dog')) return '#5B7C99';
    if (type === 'cat' || label.includes('cat')) return '#FF6B6B';
    return '#FFA500';
  };

  /* 🐾 AI-BASED ICON */
  const getAnimalIcon = (report: Report) => {
    const type = report.animalType?.toLowerCase() || '';
    const label = report.aiLabel?.toLowerCase() || '';
    
    if (type === 'dog' || label.includes('dog')) return 'paw';
    if (type === 'cat' || label.includes('cat')) return 'paw';
    return 'help-circle';
  };

  const initialRegion = userLocation || { latitude: 17.385, longitude: 78.4867 };

  return (
    <ImageBackground
      source={require('../assets/images/background-pattern.png')}
      style={styles.background}
      resizeMode="repeat"
    >
      <View style={styles.overlay}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reported Animals Map</Text>
          <View style={styles.headerRight}>
            <Text style={styles.reportCount}>{reports.length} reports</Text>
            <TouchableOpacity 
              onPress={() => {
                setLoading(true);
                setTimeout(() => setLoading(false), 500);
                Alert.alert('Map refreshed', `Showing ${reports.length} reports`);
              }}
            >
              <Ionicons name="refresh" size={24} color="#5B7C99" />
            </TouchableOpacity>
          </View>
        </View>

        {/* MAP */}
        <View style={styles.mapContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#5B7C99" />
              <Text style={styles.loadingText}>Loading reports...</Text>
            </View>
          ) : (
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              initialRegion={{
                latitude: initialRegion.latitude,
                longitude: initialRegion.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
              showsUserLocation
              showsMyLocationButton
            >
              {reports.map((report) => {
                // Double-check location exists
                if (!report.location?.latitude || !report.location?.longitude) {
                  return null;
                }

                return (
                  <Marker
                    key={report.id}
                    coordinate={{
                      latitude: report.location.latitude,
                      longitude: report.location.longitude,
                    }}
                    onPress={() => {
                      console.log('Marker pressed:', report.id);
                      setSelectedReport(report);
                      setModalVisible(true);
                    }}
                  >
                    <View
                      style={[
                        styles.marker,
                        { backgroundColor: getPinColor(report) },
                      ]}
                    >
                      <Ionicons
                        name={getAnimalIcon(report) as any}
                        size={18}
                        color="#fff"
                      />
                    </View>
                  </Marker>
                );
              })}
            </MapView>
          )}
        </View>

        {/* LEGEND */}
        <View style={styles.legend}>
          <Text style={styles.legendTitle}>Legend</Text>
          <View style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: '#5B7C99' }]} />
            <Text style={styles.legendText}>Dog</Text>
          </View>
          <View style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: '#FF6B6B' }]} />
            <Text style={styles.legendText}>Cat</Text>
          </View>
          <View style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: '#FFA500' }]} />
            <Text style={styles.legendText}>Other</Text>
          </View>
        </View>

        {/* MODAL */}
        {modalVisible && selectedReport && (
          <View style={styles.modalOverlay}>
            <TouchableOpacity 
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => setModalVisible(false)}
            />
            <View style={styles.modalBox}>
              <Image
                source={{ uri: selectedReport.imageUrl }}
                style={styles.modalImage}
                resizeMode="cover"
              />

              <Text style={styles.modalTitle}>
                {selectedReport.animalType?.toUpperCase() || 'Unknown'}
              </Text>

              <Text style={styles.modalSubtitle}>
                AI Label: {selectedReport.aiLabel || 'N/A'}
              </Text>

              {selectedReport.aiConfidence && (
                <Text style={styles.modalText}>
                  Confidence: {selectedReport.aiConfidence.toFixed(2)}%
                </Text>
              )}

              <Text style={styles.modalText}>
                Concern: {selectedReport.concernType?.replace('_', ' ').toUpperCase()}
              </Text>

              {selectedReport.customMessage && (
                <Text style={styles.modalMessage}>
                  "{selectedReport.customMessage}"
                </Text>
              )}

              <Text style={styles.modalDate}>
                Reported: {selectedReport.timestamp?.toDate?.()?.toLocaleDateString() || 'Unknown'}
              </Text>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(245,245,245,0.9)' },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 48,
  },
  headerTitle: { 
    fontSize: 20, 
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reportCount: {
    fontSize: 14,
    color: '#5B7C99',
    fontWeight: '600',
  },

  mapContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  map: { flex: 1 },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#5B7C99',
  },

  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },

  legend: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendTitle: { 
    fontWeight: 'bold', 
    marginBottom: 8,
    fontSize: 14,
    color: '#2C3E50',
  },
  legendRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 6,
  },
  legendText: {
    fontSize: 13,
    color: '#2C3E50',
  },
  dot: { 
    width: 12, 
    height: 12, 
    borderRadius: 6, 
    marginRight: 8,
  },

  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBox: {
    width: '85%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    marginBottom: 4,
    color: '#2C3E50',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#7F8C8D',
    marginBottom: 8,
  },
  modalText: { 
    fontSize: 14, 
    color: '#555',
    marginBottom: 4,
  },
  modalMessage: {
    fontSize: 14,
    color: '#5B7C99',
    fontStyle: 'italic',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  modalDate: {
    fontSize: 12,
    color: '#95A5A6',
    marginTop: 8,
  },
  closeBtn: {
    marginTop: 16,
    backgroundColor: '#5B7C99',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  closeBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});