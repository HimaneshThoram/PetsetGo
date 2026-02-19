import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

export default function MapPickerScreen() {
  const router = useRouter();
  
  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    getUserLocation();
  }, []);

  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        const coords = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };
        setUserLocation(coords);
        setSelectedLocation(coords);
      }
    } catch (error) {
      console.log('Error getting location:', error);
      const defaultCoords = { latitude: 17.385, longitude: 78.4867 };
      setUserLocation(defaultCoords);
      setSelectedLocation(defaultCoords);
    }
  };

  const handleMapPress = (event: any) => {
    const { coordinate } = event.nativeEvent;
    console.log('Location selected:', coordinate);
    setSelectedLocation(coordinate);
  };

  const confirmLocation = () => {
    if (!selectedLocation) {
      Alert.alert('Error', 'Please select a location on the map');
      return;
    }

    console.log('Confirming location:', selectedLocation);

    // Use push instead of replace to properly navigate back
    router.push({
      pathname: '/report',
      params: {
        pickedLatitude: selectedLocation.latitude.toString(),
        pickedLongitude: selectedLocation.longitude.toString(),
        timestamp: Date.now().toString(),
      },
    });
  };

  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.webFallback}>
          <Ionicons name="phone-portrait-outline" size={64} color="#5B7C99" />
          <Text style={styles.webFallbackTitle}>Map Picker Unavailable</Text>
          <Text style={styles.webFallbackText}>
            This feature is only available on mobile devices.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const initialRegion = userLocation || { latitude: 17.385, longitude: 78.4867 };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButtonContainer} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pick Location</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.instructionBar}>
        <Ionicons name="information-circle" size={20} color="#5B7C99" />
        <Text style={styles.instructionText}>Tap on the map to select location</Text>
      </View>

      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: initialRegion.latitude,
          longitude: initialRegion.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        onPress={handleMapPress}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {selectedLocation && (
          <Marker
            coordinate={selectedLocation}
            pinColor="#5B7C99"
          >
            <View style={styles.customMarker}>
              <Ionicons name="location" size={40} color="#FF6B6B" />
            </View>
          </Marker>
        )}
      </MapView>

      {selectedLocation && (
        <View style={styles.confirmContainer}>
          <View style={styles.coordinatesContainer}>
            <Text style={styles.coordinatesLabel}>Selected Location:</Text>
            <Text style={styles.coordinatesText}>
              Lat: {selectedLocation.latitude.toFixed(6)}
            </Text>
            <Text style={styles.coordinatesText}>
              Lng: {selectedLocation.longitude.toFixed(6)}
            </Text>
          </View>
          <TouchableOpacity style={styles.confirmButton} onPress={confirmLocation}>
            <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
            <Text style={styles.confirmButtonText}>Confirm Location</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 48,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  backButtonContainer: {
    padding: 8,
  },
  backButton: {
    padding: 12,
    backgroundColor: '#5B7C99',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  instructionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8EEF2',
    padding: 12,
    paddingHorizontal: 16,
  },
  instructionText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#5B7C99',
    fontWeight: '500',
  },
  map: {
    flex: 1,
  },
  customMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  coordinatesContainer: {
    marginBottom: 16,
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
  },
  coordinatesLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    fontWeight: '600',
  },
  coordinatesText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 2,
  },
  confirmButton: {
    flexDirection: 'row',
    backgroundColor: '#5B7C99',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#5B7C99',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  webFallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  webFallbackTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 12,
  },
  webFallbackText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
});   