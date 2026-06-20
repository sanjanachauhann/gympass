import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type PassPeriod = 'day' | 'week' | 'month' | 'quarterly' | 'yearly';

const passOptions: {
  label: string;
  value: PassPeriod;
  duration: number;
  price: number;
}[] = [
  { label: 'Day', value: 'day', duration: 1, price: 199 },
  { label: 'Week', value: 'week', duration: 7, price: 999 },
  { label: 'Month', value: 'month', duration: 30, price: 2999 },
  { label: 'Quarterly', value: 'quarterly', duration: 90, price: 7499 },
  { label: 'Yearly', value: 'yearly', duration: 365, price: 24999 },
];

export default function GymDetails() {
  const params = useLocalSearchParams<{ gymId?: string; gymName?: string }>();
  const [selectedPeriod, setSelectedPeriod] = useState<PassPeriod | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const gymName =
    typeof params.gymName === 'string' && params.gymName.trim()
      ? params.gymName
      : 'Selected Gym';

  const selectedPass = useMemo(
    () => passOptions.find((option) => option.value === selectedPeriod),
    [selectedPeriod]
  );

  const payForPass = () => {
    if (!selectedPass) {
      return;
    }

    router.push({
      pathname: '/payment',
      params: {
        gymName,
        gymId: params.gymId,
        passPeriod: selectedPass.value,
        duration: String(selectedPass.duration),
        price: String(selectedPass.price),
      },
    });
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: '#050505',
      }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 130,
        }}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.85}
          style={{
            width: 46,
            height: 46,
            borderRadius: 23,
            backgroundColor: '#111',
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.06)',
          }}
        >
          <Ionicons name="chevron-back" size={24} color="white" />
        </TouchableOpacity>

        <View style={{ marginTop: 26 }}>
          <Text
            style={{
              color: 'white',
              fontSize: 34,
              fontWeight: 'bold',
            }}
          >
            Create Pass
          </Text>

          <Text
            style={{
              color: '#777',
              marginTop: 8,
              fontSize: 15,
            }}
          >
            Choose the duration for your gym access.
          </Text>
        </View>

        <View style={{ marginTop: 34 }}>
          <Text style={{ color: '#777', marginBottom: 10, fontSize: 13 }}>
            Gym Name
          </Text>

          <View
            style={{
              backgroundColor: '#111',
              borderRadius: 20,
              paddingHorizontal: 18,
              paddingVertical: 18,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.06)',
            }}
          >
            <Text
              numberOfLines={1}
              style={{ color: 'white', fontSize: 17, fontWeight: '700' }}
            >
              {gymName}
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={{ color: '#777', marginBottom: 10, fontSize: 13 }}>
            Time Period
          </Text>

          <TouchableOpacity
            onPress={() => setIsDropdownOpen((value) => !value)}
            activeOpacity={0.85}
            style={{
              backgroundColor: '#111',
              borderRadius: 20,
              paddingHorizontal: 18,
              paddingVertical: 18,
              borderWidth: 1,
              borderColor: isDropdownOpen
                ? 'rgba(0,245,212,0.35)'
                : 'rgba(255,255,255,0.06)',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: selectedPass ? 'white' : '#777',
                fontSize: 17,
                fontWeight: '700',
              }}
            >
              {selectedPass?.label || 'Select duration'}
            </Text>

            <Ionicons
              name={isDropdownOpen ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#00F5D4"
            />
          </TouchableOpacity>

          {isDropdownOpen ? (
            <View
              style={{
                marginTop: 10,
                backgroundColor: '#0D0D0D',
                borderRadius: 20,
                borderWidth: 1,
                borderColor: 'rgba(0,245,212,0.14)',
                overflow: 'hidden',
              }}
            >
              {passOptions.map((option, index) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    setSelectedPeriod(option.value);
                    setIsDropdownOpen(false);
                  }}
                  activeOpacity={0.85}
                  style={{
                    paddingHorizontal: 18,
                    paddingVertical: 16,
                    borderBottomWidth: index === passOptions.length - 1 ? 0 : 1,
                    borderBottomColor: 'rgba(255,255,255,0.06)',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: 'white',
                      fontSize: 16,
                      fontWeight: '600',
                    }}
                  >
                    {option.label}
                  </Text>

                  <Text
                    style={{
                      color: '#00F5D4',
                      fontSize: 15,
                      fontWeight: '700',
                    }}
                  >
                    ₹{option.price}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={{ color: '#777', marginBottom: 10, fontSize: 13 }}>
            Price
          </Text>

          <View
            style={{
              backgroundColor: '#111',
              borderRadius: 20,
              paddingHorizontal: 18,
              paddingVertical: 18,
              borderWidth: 1,
              borderColor: selectedPass
                ? 'rgba(0,245,212,0.35)'
                : 'rgba(255,255,255,0.06)',
            }}
          >
            <Text
              style={{
                color: selectedPass ? '#00F5D4' : '#777',
                fontSize: 24,
                fontWeight: 'bold',
              }}
            >
              {selectedPass ? `₹${selectedPass.price}` : 'Select a duration'}
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={{ color: '#777', marginBottom: 10, fontSize: 13 }}>
            Payment Method
          </Text>

          <View
            style={{
              backgroundColor: '#111',
              borderRadius: 20,
              paddingHorizontal: 18,
              paddingVertical: 18,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.06)',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Ionicons name="card" size={21} color="#00F5D4" />

            <Text
              style={{
                color: 'white',
                marginLeft: 12,
                fontSize: 17,
                fontWeight: '700',
              }}
            >
              Online payment
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: 20,
          backgroundColor: '#050505',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.06)',
        }}
      >
        <TouchableOpacity
          onPress={payForPass}
          disabled={!selectedPass}
          activeOpacity={selectedPass ? 0.85 : 1}
          style={{
            backgroundColor: selectedPass ? '#00F5D4' : '#1A1A1A',
            paddingVertical: 18,
            borderRadius: 20,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
          }}
        >
          <Ionicons
            name="card-outline"
            size={21}
            color={selectedPass ? '#050505' : '#666'}
          />

          <Text
            style={{
              color: selectedPass ? '#050505' : '#666',
              fontWeight: 'bold',
              marginLeft: 8,
              fontSize: 16,
            }}
          >
            Pay
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
