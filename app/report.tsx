import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { addDoc, collection } from 'firebase/firestore';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { CLOUDINARY_CONFIG } from '../config/cloudinary';
import { db } from '../config/firebase';
import { useAuth } from '../context/AuthContext';

/* 🔴 CHANGE ONLY IF IP CHANGES */
const AI_BACKEND_URL = 'http://172.20.10.2:8000/detect-animal';

type Concern = 'injured' | 'needs_food' | 'custom';
type Animal = 'dog' | 'cat' | 'other';

export default function ReportAnimalScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { user } = useAuth();

  // Track if this is the first render
  const isFirstRender = useRef(true);

  console.log('🔄 ReportAnimalScreen rendered');

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [animalType, setAnimalType] = useState<Animal>('other');
  const [aiLabel, setAiLabel] = useState('');
  const [concernType, setConcernType] = useState<Concern>('injured');
  const [customMessage, setCustomMessage] = useState('');
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [useManualLocation, setUseManualLocation] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  /* 🔄 RESET FORM WHEN TAB BECOMES FOCUSED */
  useFocusEffect(
    useCallback(() => {
      // Skip reset on first render (when app loads)
      if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
      }

      console.log('🔄 Report tab focused - resetting form');
      
      // Reset all form state
      setSelectedImage(null);
      setAnimalType('other');
      setAiLabel('');
      setConcernType('injured');
      setCustomMessage('');
      setUseManualLocation(false);
      setUploading(false);
      setIsProcessingImage(false);
      
      // Don't reset location - keep GPS location for convenience
      
      return () => {
        console.log('🔄 Report tab unfocused');
      };
    }, [])
  );

  /* 📍 GET GPS LOCATION ON MOUNT */
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        try {
          const loc = await Location.getCurrentPositionAsync({});
          setLocation({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
          console.log('📍 GPS location set:', loc.coords);
        } catch (error) {
          console.error('Error getting location:', error);
        }
      }
    })();
  }, []);

  /* 📍 MAP PICKER RETURN */
  useEffect(() => {
    const lat = params.pickedLatitude ? Number(params.pickedLatitude) : null;
    const lng = params.pickedLongitude ? Number(params.pickedLongitude) : null;
    
    if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
      console.log('📍 Applying location from map picker:', { lat, lng });
      console.log('📍 Timestamp:', params.timestamp);
      setLocation({ latitude: lat, longitude: lng });
      setUseManualLocation(true);
    }
  }, [params.timestamp]); // Only depend on timestamp so it updates on new picks

  /* 🧠 AI DETECTION */
  const detectAnimalWithAI = async (uri: string) => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        name: 'animal.jpg',
        type: 'image/jpeg',
      } as any);

      const res = await fetch(AI_BACKEND_URL, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' },
      });

      if (!res.ok) {
        throw new Error(`AI backend returned status ${res.status}`);
      }

      const data = await res.json();
      console.log('AI Response:', data);
      return data;
    } catch (error) {
      console.error('AI Detection Error:', error);
      throw error;
    }
  };

  /* 🐕 ANIMAL TYPE CLASSIFICATION */
  const classifyAnimalType = (label: string): Animal => {
    const normalizedLabel = label.toLowerCase().trim();
    
    const dogKeywords = [
      'dog', 'puppy', 'canine',
      'retriever', 'labrador', 'golden',
      'terrier', 'bulldog', 'poodle',
      'shepherd', 'german', 'husky',
      'beagle', 'pug', 'chihuahua',
      'corgi', 'dachshund', 'boxer',
      'doberman', 'rottweiler', 'pitbull',
      'spaniel', 'collie', 'maltese',
      'pomeranian', 'shih', 'tzu',
      'hound', 'mastiff', 'schnauzer',
      'dalmatian', 'greyhound', 'pointer',
      'setter', 'cocker', 'springer'
    ];

    const catKeywords = [
      'cat', 'kitten', 'feline',
      'tabby', 'persian', 'siamese',
      'maine', 'coon', 'bengal',
      'ragdoll', 'sphynx', 'british',
      'shorthair', 'abyssinian', 'tiger'
    ];

    for (const keyword of dogKeywords) {
      if (normalizedLabel.includes(keyword)) {
        return 'dog';
      }
    }

    for (const keyword of catKeywords) {
      if (normalizedLabel.includes(keyword)) {
        return 'cat';
      }
    }

    return 'other';
  };

  /* 📸 PROCESS IMAGE */
  const processImage = async (uri: string) => {
    setIsProcessingImage(true);

    try {
      const aiResult = await detectAnimalWithAI(uri);

      if (!aiResult?.success) {
        Alert.alert('Detection Failed', 'Unable to process image. Please try again.');
        setIsProcessingImage(false);
        return;
      }

      if (!aiResult.is_animal) {
        Alert.alert('No Animal Detected', 'Please upload a clear photo of an animal.');
        setIsProcessingImage(false);
        return;
      }

      const detectedType = classifyAnimalType(aiResult.label);
      
      console.log('Classification:', {
        original: aiResult.label,
        classified: detectedType
      });

      setAnimalType(detectedType);
      setAiLabel(aiResult.label);
      setSelectedImage(uri);
      
    } catch (error) {
      console.error('Image processing error:', error);
      Alert.alert('AI Error', 'Could not analyze image. Please try again.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  /* 📸 CAMERA */
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera permission is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: false,
    });
    
    if (!result.canceled && result.assets[0]) {
      await processImage(result.assets[0].uri);
    }
  };

  /* 🖼️ GALLERY */
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Gallery permission is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
      allowsEditing: false,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    
    if (!result.canceled && result.assets[0]) {
      await processImage(result.assets[0].uri);
    }
  };

  /* ☁️ CLOUDINARY UPLOAD */
  const uploadImageToCloudinary = async (uri: string): Promise<string> => {
    const formData = new FormData();
    formData.append('file', {
      uri,
      type: 'image/jpeg',
      name: 'upload.jpg',
    } as any);
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
      { method: 'POST', body: formData }
    );

    if (!response.ok) {
      throw new Error('Failed to upload image');
    }

    const data = await response.json();
    return data.secure_url;
  };

  /* ✅ SUBMIT REPORT */
  const handleSubmit = async () => {
    // Prevent double submission
    if (uploading) {
      console.log('⚠️ Already uploading, ignoring click');
      return;
    }

    console.log('=== SUBMIT CLICKED ===');
    console.log('Image:', !!selectedImage);
    console.log('Location:', location);
    console.log('User:', !!user);

    if (!selectedImage) {
      Alert.alert('Missing Image', 'Please select an animal photo.');
      return;
    }

    if (!location) {
      Alert.alert('Missing Location', 'Please enable location or pick one on the map.');
      return;
    }

    if (!user) {
      Alert.alert('Not Logged In', 'Please log in to submit a report.');
      return;
    }

    if (concernType === 'custom' && !customMessage.trim()) {
      Alert.alert('Missing Message', 'Please describe the concern.');
      return;
    }

    setUploading(true);

    try {
      console.log('📤 Uploading image...');
      const imageUrl = await uploadImageToCloudinary(selectedImage);
      console.log('✅ Image uploaded:', imageUrl);

      const reportData = {
        userId: user.uid,
        imageUrl,
        animalType,
        aiLabel,
        concernType,
        customMessage: concernType === 'custom' ? customMessage : '',
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
        timestamp: new Date(),
        status: 'pending',
      };

      console.log('📝 Submitting to Firestore:', reportData);
      await addDoc(collection(db, 'reports'), reportData);
      console.log('✅ Report saved to Firestore!');

      // Show success alert and navigate to map
      Alert.alert(
        'Success!', 
        'Report submitted successfully. Check the map to see your report!', 
        [
          {
            text: 'View on Map',
            onPress: () => {
              // Navigate to map - the form will auto-reset when you come back
              router.push('/map');
            },
          },
        ],
        { cancelable: false }
      );

    } catch (error: any) {
      console.error('❌ Error:', error);
      setUploading(false); // Reset on error
      Alert.alert('Error', error.message || 'Failed to submit. Please try again.');
    }
  };

  return (
    <ImageBackground
      source={require('../assets/background-pattern.png')}
      style={styles.background}
      resizeMode="repeat"
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Report Animal</Text>

        {/* IMAGE SELECTION */}
        {!selectedImage && !isProcessingImage ? (
          <View style={styles.row}>
            <TouchableOpacity style={styles.btn} onPress={takePhoto} disabled={uploading}>
              <Ionicons name="camera" size={24} color="#5B7C99" />
              <Text style={styles.btnText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btn} onPress={pickImage} disabled={uploading}>
              <Ionicons name="images" size={24} color="#5B7C99" />
              <Text style={styles.btnText}>Gallery</Text>
            </TouchableOpacity>
          </View>
        ) : isProcessingImage ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#5B7C99" />
            <Text style={styles.loadingText}>Analyzing image...</Text>
          </View>
        ) : (
          <>
            <Image source={{ uri: selectedImage! }} style={styles.image} />
            <View style={styles.detectionInfo}>
              <Text style={styles.aiText}>
                Type: <Text style={styles.animalTypeBold}>{animalType.toUpperCase()}</Text>
              </Text>
              <Text style={styles.aiLabel}>AI: {aiLabel}</Text>
            </View>
            <TouchableOpacity
              style={styles.changeImageBtn}
              onPress={() => {
                setSelectedImage(null);
                setAnimalType('other');
                setAiLabel('');
              }}
              disabled={uploading}
            >
              <Ionicons name="camera-reverse" size={18} color="#5B7C99" />
              <Text style={styles.changeImageText}>Change Photo</Text>
            </TouchableOpacity>
          </>
        )}

        {/* LOCATION */}
        <TouchableOpacity
          style={styles.pickLocation}
          onPress={() => router.push('/map-picker')}
          disabled={uploading}
        >
          <Ionicons name="map-outline" size={22} color="#5B7C99" />
          <Text style={styles.pickLocationText}>
            {location 
              ? `📍 Location: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
              : 'Pick location on map'}
          </Text>
        </TouchableOpacity>

        {/* CONCERN TYPE */}
        <Text style={styles.sectionTitle}>What's wrong?</Text>
        
        <TouchableOpacity
          style={[styles.concern, concernType === 'injured' && styles.concernSelected]}
          onPress={() => setConcernType('injured')}
          disabled={uploading}
        >
          <Ionicons name="medkit" size={20} color={concernType === 'injured' ? '#fff' : '#5B7C99'} />
          <Text style={[styles.concernText, concernType === 'injured' && styles.concernTextSelected]}>
            Injured
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.concern, concernType === 'needs_food' && styles.concernSelected]}
          onPress={() => setConcernType('needs_food')}
          disabled={uploading}
        >
          <Ionicons name="restaurant" size={20} color={concernType === 'needs_food' ? '#fff' : '#5B7C99'} />
          <Text style={[styles.concernText, concernType === 'needs_food' && styles.concernTextSelected]}>
            Needs Food
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.concern, concernType === 'custom' && styles.concernSelected]}
          onPress={() => setConcernType('custom')}
          disabled={uploading}
        >
          <Ionicons name="create" size={20} color={concernType === 'custom' ? '#fff' : '#5B7C99'} />
          <Text style={[styles.concernText, concernType === 'custom' && styles.concernTextSelected]}>
            Custom Message
          </Text>
        </TouchableOpacity>

        {concernType === 'custom' && (
          <TextInput
            placeholder="Describe the issue..."
            value={customMessage}
            onChangeText={setCustomMessage}
            style={styles.input}
            multiline
            numberOfLines={4}
            editable={!uploading}
          />
        )}

        {/* SUBMIT */}
        <TouchableOpacity
          style={[
            styles.submit,
            (!selectedImage || !location || uploading) && styles.submitDisabled
          ]}
          onPress={handleSubmit}
          disabled={!selectedImage || !location || uploading}
        >
          {uploading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>
              {!selectedImage ? 'Select Image First' : !location ? 'Set Location First' : 'Submit Report'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  container: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#2C3E50' },
  row: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  btn: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    gap: 8,
    elevation: 3,
  },
  btnText: { fontSize: 14, fontWeight: '600', color: '#2C3E50' },
  loadingContainer: {
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: { fontSize: 14, color: '#5B7C99' },
  image: { width: '100%', height: 250, borderRadius: 12, marginBottom: 12 },
  detectionInfo: {
    backgroundColor: '#E8F4F8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  aiText: { fontSize: 16, textAlign: 'center', color: '#2C3E50' },
  animalTypeBold: { fontWeight: 'bold', color: '#5B7C99' },
  aiLabel: { fontSize: 12, textAlign: 'center', color: '#7F8C8D', marginTop: 4 },
  changeImageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 10,
    marginBottom: 16,
  },
  changeImageText: { color: '#5B7C99', fontWeight: '600' },
  pickLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
  },
  pickLocationText: { color: '#5B7C99', fontWeight: '600', fontSize: 14, flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#2C3E50', marginBottom: 12 },
  concern: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  concernSelected: { backgroundColor: '#5B7C99', borderColor: '#5B7C99' },
  concernText: { fontSize: 15, fontWeight: '500', color: '#2C3E50' },
  concernTextSelected: { color: '#fff' },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
    minHeight: 100,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  submit: {
    backgroundColor: '#5B7C99',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    elevation: 4,
  },
  submitDisabled: { backgroundColor: '#95A5A6' },
  submitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});



//python -m uvicorn ai.api:app --host 0.0.0.0 --port 8000
//backend start 
