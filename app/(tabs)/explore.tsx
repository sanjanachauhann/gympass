import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocationStore } from '../../store/locationStore';

type PlaceSuggestion = {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text?: string;
    secondary_text?: string;
  };
};

type Gym = {
  name: string;
  area: string;
  distance: string;
  dailyPrice: number;
};

const GOOGLE_PLACES_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ||
  Constants.expoConfig?.extra?.googleMapsApiKey;

const gymsNearby: Gym[] = [
  {
    name: "Gold's Gym",
    area: 'Bandra West',
    distance: '1.2 km away',
    dailyPrice: 199,
  },
  {
    name: 'Cult Fit',
    area: 'Khar Road',
    distance: '1.8 km away',
    dailyPrice: 249,
  },
  {
    name: 'Anytime Fitness',
    area: 'Santacruz',
    distance: '2.4 km away',
    dailyPrice: 299,
  },
];

export default function Explore() {
  const [selectedDistance, setSelectedDistance] =
  useState('1.5 KM');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [isSuggestionsVisible, setIsSuggestionsVisible] = useState(false);

  const {
    latitude,
    longitude,
    setLocation,
  } = useLocationStore();

  const openGymDetails = (gymName: string) => {
    const trimmedGymName = gymName.trim();

    if (!trimmedGymName) {
      return;
    }

    router.push({
      pathname: '/gym-details',
      params: {
        gymName: trimmedGymName,
      },
    });
  };

  const filteredGyms = gymsNearby.filter((gym) => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return true;
    }

    return (
      gym.name.toLowerCase().includes(normalizedQuery) ||
      gym.area.toLowerCase().includes(normalizedQuery)
    );
  });

  useEffect(() => {
    const trimmedQuery = searchQuery.trim();

    if (trimmedQuery.length < 2) {
      setSuggestions([]);
      setIsSearchingPlaces(false);
      return;
    }

    if (!GOOGLE_PLACES_API_KEY) {
      setSuggestions([]);
      setIsSearchingPlaces(false);
      return;
    }

    setIsSearchingPlaces(true);

    const timeout = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          input: trimmedQuery,
          key: GOOGLE_PLACES_API_KEY,
          types: 'geocode',
          components: 'country:in',
        });

        if (latitude && longitude) {
          params.append('location', `${latitude},${longitude}`);
          params.append('radius', '50000');
        }

        const response = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?${params.toString()}`
        );
        const data = await response.json();

        setSuggestions(Array.isArray(data.predictions) ? data.predictions : []);
      } catch (error) {
        console.log(error);
        setSuggestions([]);
      } finally {
        setIsSearchingPlaces(false);
      }
    }, 350);

    return () => clearTimeout(timeout);
  }, [latitude, longitude, searchQuery]);

  const selectSuggestion = async (suggestion: PlaceSuggestion) => {
    setSearchQuery(suggestion.description);
    setSuggestions([]);
    setIsSuggestionsVisible(false);

    if (!GOOGLE_PLACES_API_KEY) {
      return;
    }

    try {
      const params = new URLSearchParams({
        place_id: suggestion.place_id,
        key: GOOGLE_PLACES_API_KEY,
        fields: 'formatted_address,geometry',
      });

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?${params.toString()}`
      );
      const data = await response.json();
      const selectedLocation = data.result;
      const selectedLatitude = selectedLocation?.geometry?.location?.lat;
      const selectedLongitude = selectedLocation?.geometry?.location?.lng;
      const selectedAddress =
        selectedLocation?.formatted_address || suggestion.description;

      if (
        typeof selectedAddress === 'string' &&
        typeof selectedLatitude === 'number' &&
        typeof selectedLongitude === 'number'
      ) {
        setLocation(selectedAddress, selectedLatitude, selectedLongitude);

        await AsyncStorage.setItem(
          'selected_location',
          JSON.stringify({
            location: selectedAddress,
            latitude: selectedLatitude,
            longitude: selectedLongitude,
          })
        );
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: '#050505',
      }}
      showsVerticalScrollIndicator={false}
    >
      <SafeAreaView style={{ paddingHorizontal: 20 }}>
        
        {/* HEADER */}
        <View style={{ marginTop: 10 }}>
          <Text
            style={{
              color: 'white',
              fontSize: 34,
              fontWeight: 'bold',
            }}
          >
            Explore
          </Text>

          <Text
            style={{
              color: '#777',
              marginTop: 8,
              fontSize: 15,
            }}
          >
            Find gyms near your location
          </Text>
        </View>

        <View
          style={{
            marginTop: 28,
          }}
        >
          <View
            style={{
              backgroundColor: '#0F0F0F',
              borderRadius: 22,
              paddingHorizontal: 18,
              paddingVertical: 16,
              flexDirection: 'row',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: isSuggestionsVisible
                ? 'rgba(0,245,212,0.3)'
                : 'rgba(255,255,255,0.05)',
            }}
          >
            <Ionicons
              name="search"
              size={22}
              color={isSuggestionsVisible ? '#00F5D4' : '#777'}
            />

            <TextInput
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                setIsSuggestionsVisible(true);
              }}
              onFocus={() => setIsSuggestionsVisible(true)}
              onSubmitEditing={() => openGymDetails(searchQuery)}
              returnKeyType="search"
              placeholder="Search gym or area..."
              placeholderTextColor="#777"
              style={{
                flex: 1,
                color: 'white',
                marginLeft: 12,
                fontSize: 16,
              }}
            />

            {isSearchingPlaces ? (
              <ActivityIndicator size="small" color="#00F5D4" />
            ) : searchQuery.length > 0 ? (
              <TouchableOpacity
                onPress={() => {
                  setSearchQuery('');
                  setSuggestions([]);
                }}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="close-circle"
                  size={22}
                  color="#777"
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => openGymDetails(searchQuery)}>
                <Ionicons
                  name="options-outline"
                  size={22}
                  color="#00F5D4"
                />
              </TouchableOpacity>
            )}
          </View>

          {isSuggestionsVisible && searchQuery.trim().length >= 2 && (
            <View
              style={{
                marginTop: 10,
                backgroundColor: '#0D0D0D',
                borderRadius: 22,
                borderWidth: 1,
                borderColor: 'rgba(0,245,212,0.14)',
                overflow: 'hidden',
              }}
            >
              {!GOOGLE_PLACES_API_KEY ? (
                <Text
                  style={{
                    color: '#777',
                    padding: 18,
                    fontSize: 14,
                  }}
                >
                  Add EXPO_PUBLIC_GOOGLE_MAPS_API_KEY to enable suggestions.
                </Text>
              ) : suggestions.length > 0 ? (
                <>
                  {suggestions.map((suggestion, index) => {
                    const mainText =
                      suggestion.structured_formatting?.main_text ||
                      suggestion.description;
                    const secondaryText =
                      suggestion.structured_formatting?.secondary_text;

                    return (
                      <TouchableOpacity
                        key={suggestion.place_id}
                        onPress={() => selectSuggestion(suggestion)}
                        activeOpacity={0.82}
                        style={{
                          paddingHorizontal: 18,
                          paddingVertical: 15,
                          flexDirection: 'row',
                          alignItems: 'center',
                          borderBottomWidth:
                            index === suggestions.length - 1 ? 0 : 1,
                          borderBottomColor: 'rgba(255,255,255,0.06)',
                        }}
                      >
                        <View
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 17,
                            backgroundColor: 'rgba(0,245,212,0.1)',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 12,
                          }}
                        >
                          <Ionicons
                            name="location"
                            size={17}
                            color="#00F5D4"
                          />
                        </View>

                        <View style={{ flex: 1 }}>
                          <Text
                            numberOfLines={1}
                            style={{
                              color: 'white',
                              fontSize: 15,
                              fontWeight: '600',
                            }}
                          >
                            {mainText}
                          </Text>

                          {secondaryText ? (
                            <Text
                              numberOfLines={1}
                              style={{
                                color: '#777',
                                marginTop: 4,
                                fontSize: 13,
                              }}
                            >
                              {secondaryText}
                            </Text>
                          ) : null}
                        </View>

                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color="#444"
                        />
                      </TouchableOpacity>
                    );
                  })}

                  <Text
                    style={{
                      color: '#555',
                      fontSize: 11,
                      paddingHorizontal: 18,
                      paddingVertical: 10,
                      textAlign: 'right',
                    }}
                  >
                    Powered by Google
                  </Text>
                </>
              ) : !isSearchingPlaces ? (
                <Text
                  style={{
                    color: '#777',
                    padding: 18,
                    fontSize: 14,
                  }}
                >
                  No address suggestions found.
                </Text>
              ) : null}
            </View>
          )}
        </View>

        {/* DISTANCE FILTER */}
        <View style={{ marginTop: 30 }}>
          
          {/* TOP TEXT */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: 'white',
                fontSize: 18,
                fontWeight: '600',
              }}
            >
              Distance Radius
            </Text>

            <TouchableOpacity
              style={{
                backgroundColor: 'rgba(0,245,212,0.12)',
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 16,
              }}
            >
              <Text
                style={{
                  color: '#00F5D4',
                  fontWeight: '600',
                }}
              >
                {selectedDistance}
              </Text>
            </TouchableOpacity>
          </View>

          {/* DISTANCE BAR */}
          <View
            style={{
              marginTop: 20,
              height: 6,
              backgroundColor: '#151515',
              borderRadius: 10,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: '45%',
                height: '100%',
                backgroundColor: '#00F5D4',
                borderRadius: 10,
              }}
            />
          </View>

          {/* DISTANCE OPTIONS */}
          {/* DISTANCE OPTIONS */}
<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  style={{ marginTop: 20 }}
>
  {['0.5 KM', '1 KM', '1.5 KM', '3 KM', '5 KM' , '10 KM'].map(
    (item, index) => {

      const isSelected =
        selectedDistance === item;

      return (
        <TouchableOpacity
          key={index}
          onPress={() =>
            setSelectedDistance(item)
          }
          activeOpacity={0.85}
          style={{
            marginRight: 12,

            backgroundColor: isSelected
              ? '#00F5D4'
              : '#111',

            paddingHorizontal: 18,
            paddingVertical: 12,

            borderRadius: 18,

            borderWidth: 1,
            borderColor: isSelected
              ? '#00F5D4'
              : 'rgba(255,255,255,0.05)',
          }}
        >
          <Text
            style={{
              color: isSelected
                ? '#050505'
                : 'white',

              fontWeight: '600',
            }}
          >
            {item}
          </Text>
        </TouchableOpacity>
      );
    }
  )}
</ScrollView>
        </View>

        {/* SECTION TITLE */}
        <View
          style={{
            marginTop: 35,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: 'white',
              fontSize: 24,
              fontWeight: 'bold',
            }}
          >
            Gyms Nearby
          </Text>

          <Text
            style={{
              color: '#777',
              fontSize: 14,
            }}
          >
            {filteredGyms.length} Gyms
          </Text>
        </View>

        {/* GYM LIST */}
        {filteredGyms.length === 0 ? (
          <View
            style={{
              marginTop: 22,
              backgroundColor: '#111',
              borderRadius: 24,
              padding: 22,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.06)',
            }}
          >
            <Text
              style={{
                color: 'white',
                fontSize: 20,
                fontWeight: '700',
              }}
            >
              No gyms found
            </Text>

            <TouchableOpacity
              onPress={() => openGymDetails(searchQuery)}
              activeOpacity={0.85}
              style={{
                marginTop: 16,
                backgroundColor: '#00F5D4',
                paddingVertical: 14,
                borderRadius: 16,
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  color: '#050505',
                  fontWeight: 'bold',
                }}
              >
                Continue with {searchQuery.trim()}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredGyms.map((gym) => (
          <TouchableOpacity
            key={gym.name}
            onPress={() => openGymDetails(gym.name)}
            activeOpacity={0.85}
            style={{
              marginTop: 22,
              backgroundColor: '#111',
              borderRadius: 28,
              padding: 20,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.04)',
            }}
          >
            {/* TOP */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View>
                <Text
                  style={{
                    color: 'white',
                    fontSize: 22,
                    fontWeight: '700',
                  }}
                >
                  {gym.name}
                </Text>

                <Text
                  style={{
                    color: '#777',
                    marginTop: 6,
                    fontSize: 14,
                  }}
                >
                  {gym.area} • {gym.distance}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: 'rgba(0,245,212,0.12)',
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 14,
                }}
              >
                <Text
                  style={{
                    color: '#00F5D4',
                    fontWeight: '600',
                  }}
                >
                  OPEN
                </Text>
              </View>
            </View>

            {/* PRICE */}
            <View
              style={{
                marginTop: 22,
                flexDirection: 'row',
                alignItems: 'flex-end',
              }}
            >
              <Text
                style={{
                  color: '#00F5D4',
                  fontSize: 30,
                  fontWeight: 'bold',
                }}
              >
                ₹{gym.dailyPrice}
              </Text>

              <Text
                style={{
                  color: '#777',
                  marginLeft: 8,
                  marginBottom: 4,
                }}
              >
                / daily pass
              </Text>
            </View>
          </TouchableOpacity>
          ))
        )}

        <View style={{ height: 120 }} />
      </SafeAreaView>
    </ScrollView>
  );
}
