import { SafeAreaView } from "react-native-safe-area-context";
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const DONATION_AMOUNTS = [100, 250, 500, 1000, 2500, 5000];

const DONATION_PURPOSES = [
  {
    id: 'medical',
    title: 'Medical Treatment',
    description: 'Help cover veterinary costs for injured animals',
    icon: 'medical',
    color: '#FF6B6B',
  },
  {
    id: 'food',
    title: 'Food & Shelter',
    description: 'Provide meals and safe housing for rescued animals',
    icon: 'fast-food',
    color: '#4ECDC4',
  },
  {
    id: 'rescue',
    title: 'Rescue Operations',
    description: 'Support our team in rescuing animals in need',
    icon: 'car',
    color: '#FFD93D',
  },
  {
    id: 'general',
    title: 'General Fund',
    description: 'Support overall animal welfare activities',
    icon: 'heart',
    color: '#5B7C99',
  },
];

export default function DonationsScreen() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [selectedPurpose, setSelectedPurpose] = useState('general');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleDonate = () => {
    const amount = selectedAmount || parseFloat(customAmount);

    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please select or enter a valid donation amount');
      return;
    }

    if (!isAnonymous && (!donorName || !donorEmail)) {
      Alert.alert('Missing Information', 'Please provide your name and email, or donate anonymously');
      return;
    }

    // Here you would integrate with payment gateway (Razorpay, Stripe, etc.)
    Alert.alert(
      'Thank You!',
      `Your donation of ₹${amount.toFixed(2)} will help save animals in need. Payment gateway integration coming soon!`,
      [
        { text: 'OK' }
      ]
    );
  };

  const finalAmount = selectedAmount || (customAmount ? parseFloat(customAmount) : 0);

  return (
    <ImageBackground
      source={require('../assets/background-pattern.png')}
      style={styles.backgroundImage}
      resizeMode="repeat"
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Donations</Text>
          <Ionicons name="gift" size={24} color="#5B7C99" />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.contentContainer}>
            {/* Hero Section */}
            <View style={styles.heroCard}>
              <Ionicons name="heart-circle" size={60} color="#FF6B6B" />
              <Text style={styles.heroTitle}>Make a Difference</Text>
              <Text style={styles.heroSubtitle}>
                Your donation helps rescue, rehabilitate, and rehome animals in need
              </Text>
            </View>

            {/* Purpose Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Choose a Purpose</Text>
              <View style={styles.purposeGrid}>
                {DONATION_PURPOSES.map((purpose) => (
                  <TouchableOpacity
                    key={purpose.id}
                    style={[
                      styles.purposeCard,
                      selectedPurpose === purpose.id && styles.purposeCardSelected,
                    ]}
                    onPress={() => setSelectedPurpose(purpose.id)}
                  >
                    <View style={[styles.purposeIcon, { backgroundColor: purpose.color + '20' }]}>
                      <Ionicons name={purpose.icon as any} size={24} color={purpose.color} />
                    </View>
                    <Text style={styles.purposeTitle}>{purpose.title}</Text>
                    <Text style={styles.purposeDescription}>{purpose.description}</Text>
                    {selectedPurpose === purpose.id && (
                      <View style={styles.checkmark}>
                        <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Amount Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Select Amount (₹)</Text>
              <View style={styles.amountGrid}>
                {DONATION_AMOUNTS.map((amount) => (
                  <TouchableOpacity
                    key={amount}
                    style={[
                      styles.amountButton,
                      selectedAmount === amount && styles.amountButtonSelected,
                    ]}
                    onPress={() => {
                      setSelectedAmount(amount);
                      setCustomAmount('');
                    }}
                  >
                    <Text
                      style={[
                        styles.amountText,
                        selectedAmount === amount && styles.amountTextSelected,
                      ]}
                    >
                      ₹{amount}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.orText}>or enter custom amount</Text>

              <View style={styles.customAmountContainer}>
                <Text style={styles.currencySymbol}>₹</Text>
                <TextInput
                  style={styles.customAmountInput}
                  placeholder="Enter amount"
                  keyboardType="numeric"
                  value={customAmount}
                  onChangeText={(text) => {
                    setCustomAmount(text);
                    setSelectedAmount(null);
                  }}
                  placeholderTextColor="#999"
                />
              </View>
            </View>

            {/* Donor Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Donor Information</Text>
              
              <TouchableOpacity
                style={styles.anonymousToggle}
                onPress={() => setIsAnonymous(!isAnonymous)}
              >
                <Ionicons
                  name={isAnonymous ? 'checkbox' : 'square-outline'}
                  size={24}
                  color="#5B7C99"
                />
                <Text style={styles.anonymousText}>Donate Anonymously</Text>
              </TouchableOpacity>

              {!isAnonymous && (
                <>
                  <View style={styles.inputContainer}>
                    <Ionicons name="person-outline" size={20} color="#5B7C99" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Full Name"
                      value={donorName}
                      onChangeText={setDonorName}
                      placeholderTextColor="#999"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons name="mail-outline" size={20} color="#5B7C99" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Email Address"
                      value={donorEmail}
                      onChangeText={setDonorEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholderTextColor="#999"
                    />
                  </View>
                </>
              )}
            </View>

            {/* Summary Card */}
            {finalAmount > 0 && (
              <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Donation Amount:</Text>
                  <Text style={styles.summaryValue}>₹{finalAmount.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Purpose:</Text>
                  <Text style={styles.summaryValue}>
                    {DONATION_PURPOSES.find(p => p.id === selectedPurpose)?.title}
                  </Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryTotal}>Total:</Text>
                  <Text style={styles.summaryTotalValue}>₹{finalAmount.toFixed(2)}</Text>
                </View>
              </View>
            )}

            {/* Donate Button */}
            <TouchableOpacity
              style={[styles.donateButton, finalAmount <= 0 && styles.donateButtonDisabled]}
              onPress={handleDonate}
              disabled={finalAmount <= 0}
            >
              <Ionicons name="heart" size={24} color="#FFFFFF" />
              <Text style={styles.donateButtonText}>
                Donate {finalAmount > 0 ? `₹${finalAmount.toFixed(2)}` : 'Now'}
              </Text>
            </TouchableOpacity>

            {/* Info Section */}
            <View style={styles.infoCard}>
              <Ionicons name="information-circle" size={24} color="#5B7C99" />
              <Text style={styles.infoText}>
                All donations are tax-deductible. You will receive a receipt via email.
              </Text>
            </View>

            {/* Impact Stats */}
            <View style={styles.statsContainer}>
              <Text style={styles.statsTitle}>Our Impact</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>500+</Text>
                  <Text style={styles.statLabel}>Animals Rescued</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>350+</Text>
                  <Text style={styles.statLabel}>Adoptions</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>1000+</Text>
                  <Text style={styles.statLabel}>Meals Provided</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(245, 245, 245, 0.35)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(245, 245, 245, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  purposeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  purposeCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    margin: 6,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  purposeCardSelected: {
    borderColor: '#4CAF50',
  },
  purposeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  purposeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  purposeDescription: {
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  amountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  amountButton: {
    width: '30%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    margin: 6,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  amountButtonSelected: {
    backgroundColor: '#5B7C99',
    borderColor: '#5B7C99',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  amountTextSelected: {
    color: '#FFFFFF',
  },
  orText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginVertical: 16,
  },
  customAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    paddingHorizontal: 16,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5B7C99',
    marginRight: 8,
  },
  customAmountInput: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#333',
  },
  anonymousToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  anonymousText: {
    marginLeft: 12,
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#333',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12,
  },
  summaryTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  summaryTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5B7C99',
  },
  donateButton: {
    flexDirection: 'row',
    backgroundColor: '#5B7C99',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  donateButtonDisabled: {
    opacity: 0.5,
  },
  donateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#E8EEF2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 13,
    color: '#5B7C99',
    lineHeight: 18,
  },
  statsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statCard: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#5B7C99',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});