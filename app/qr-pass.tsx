import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function QRPass() {
  const params = useLocalSearchParams<{ passId?: string }>();
  const qrValue =
    typeof params.passId === 'string' && params.passId.trim()
      ? `gympass-${params.passId}`
      : 'gympass-user-123';

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: '#050505',
        padding: 24,
      }}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text
          style={{
            color: 'white',
            fontSize: 28,
            marginBottom: 40,
          }}
        >
          Your Gym QR
        </Text>

        <QRCode
          value={qrValue}
          size={220}
        />
      </View>

      <TouchableOpacity
        onPress={() => router.replace('/(tabs)')}
        activeOpacity={0.85}
        style={{
          backgroundColor: '#00F5D4',
          paddingVertical: 18,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
        }}
      >
        <Ionicons name="home" size={20} color="#050505" />

        <Text
          style={{
            color: '#050505',
            fontWeight: 'bold',
            marginLeft: 8,
            fontSize: 16,
          }}
        >
          Return Home
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
