import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "@/components/ui/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
// import { getNearbyGyms } from "../../backend/middleware/gymMiddleware";
import { getPasses } from "../../backend/middleware/passMiddleware";
import { useLocationStore } from "../../store/locationStore";

type SavedLocation = {
  location: string;
  latitude: number;
  longitude: number;
};

type ActivePass = {
  _id?: string;
  id?: string;
  gymName?: string;
  price?: number | string;
  passType?: string;
  purchaseDate?: string;
  expiryDate?: string;
};

type NearbyGym = {
  _id?: string;
  id?: string;
  gymName?: string;
  address?: string;
  rating?: number;
  distanceKm?: number;
};

const fallbackLocation = "Choose location";
const distanceOptions = [1, 3, 5, 10, 25];

const formatAddress = (place: Location.LocationGeocodedAddress) =>
  [place.name, place.street, place.city, place.region]
    .filter(Boolean)
    .join(", ");

const formatPassDate = (date?: string) => {
  if (!date) {
    return "Not available";
  }

  const passDate = new Date(date);

  if (Number.isNaN(passDate.getTime())) {
    return "Not available";
  }

  return passDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

const readSavedLocation = async () => {
  const savedLocation = await AsyncStorage.getItem("selected_location");

  if (!savedLocation) {
    return null;
  }

  try {
    const parsed = JSON.parse(savedLocation);

    if (
      typeof parsed.location === "string" &&
      typeof parsed.latitude === "number" &&
      typeof parsed.longitude === "number"
    ) {
      return parsed as SavedLocation;
    }
  } catch {
    return {
      location: savedLocation,
      latitude: 0,
      longitude: 0,
    };
  }

  return null;
};

export default function Home() {
  const [activePasses, setActivePasses] = useState<ActivePass[]>([]);
  const [isLoadingPasses, setIsLoadingPasses] = useState(true);
  const [nearbyGyms, setNearbyGyms] = useState<NearbyGym[]>([]);
  const [selectedRadius, setSelectedRadius] = useState(5);
  const [isLoadingGyms, setIsLoadingGyms] = useState(false);

  const loadPasses = useCallback(async () => {
    try {
      setIsLoadingPasses(true);

      const data = await getPasses();

      setActivePasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log(error);
      setActivePasses([]);
    } finally {
      setIsLoadingPasses(false);
    }
  }, []);

  useEffect(() => {
    loadPasses();
  }, [loadPasses]);

  const { currentLocation, latitude, longitude, setLocation } =
    useLocationStore();

  // const loadNearbyGyms = useCallback(async () => {
  //   if (!latitude || !longitude) {
  //     setNearbyGyms([]);
  //     return;
  //   }

  //   try {
  //     setIsLoadingGyms(true);
  //     const data = await getNearbyGyms(latitude, longitude, selectedRadius);
  //     setNearbyGyms(Array.isArray(data) ? data : []);
  //   } catch (error) {
  //     console.log(error);
  //     setNearbyGyms([]);
  //   } finally {
  //     setIsLoadingGyms(false);
  //   }
  // }, [latitude, longitude, selectedRadius]);

  // useEffect(() => {
  //   loadNearbyGyms();
  // }, [loadNearbyGyms]);

  // GET DEVICE LOCATION
  const getCurrentLocation = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location permission is required. You can still choose a location manually.",
        );

        setLocation(fallbackLocation, 0, 0);

        return;
      }

      const location = await Location.getCurrentPositionAsync({});

      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (address.length > 0) {
        const place = address[0];

        const formatted = formatAddress(place) || fallbackLocation;

        const selectedLocation = {
          location: formatted,
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        };

        // SAVE LOCATION
        await AsyncStorage.setItem(
          "selected_location",
          JSON.stringify(selectedLocation),
        );

        setLocation(
          formatted,
          location.coords.latitude,
          location.coords.longitude,
        );
      }
    } catch (error) {
      console.log(error);

      Alert.alert(
        "Error",
        "Could not fetch location. Please choose a location manually.",
      );

      setLocation(fallbackLocation, 0, 0);
    }
  }, [setLocation]);

  // LOAD SAVED LOCATION
  const loadSavedLocation = useCallback(async () => {
    const savedLocation = await readSavedLocation();

    // IF USER ALREADY SELECTED LOCATION
    if (savedLocation) {
      setLocation(
        savedLocation.location,
        savedLocation.latitude,
        savedLocation.longitude,
      );
    } else {
      // OTHERWISE GET DEVICE LOCATION
      getCurrentLocation();
    }
  }, [getCurrentLocation, setLocation]);

  // RUN ON FIRST LOAD
  useEffect(() => {
    loadSavedLocation();
  }, [loadSavedLocation]);

  // WHEN USER RETURNS FROM LOCATION PICKER
  useFocusEffect(
    useCallback(() => {
      loadPasses();
      // loadNearbyGyms();

      const loadLocation = async () => {
        const savedLocation = await readSavedLocation();

        if (savedLocation) {
          setLocation(
            savedLocation.location,
            savedLocation.latitude,
            savedLocation.longitude,
          );
        }
      };

      loadLocation();
      // }, [loadNearbyGyms, loadPasses, setLocation]),
    }, [loadPasses, setLocation]),
  );
  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: "#E9F0ED",
      }}
      showsVerticalScrollIndicator={false}
    >
      <SafeAreaView style={{ paddingHorizontal: 20 }}>
        {/* HEADER */}
        <View
          style={{
            marginTop: 10,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* LOCATION BUTTON */}
          <TouchableOpacity
            onPress={() => router.push("/location-picker")}
            activeOpacity={0.85}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#FFFFFF",
              paddingHorizontal: 18,
              paddingVertical: 14,
              borderRadius: 22,
              borderWidth: 1,
              borderColor: "rgba(17,19,21,0.16)",

              shadowColor: "#1B2B26",
              shadowOpacity: 0.15,
              shadowRadius: 20,

              shadowOffset: {
                width: 0,
                height: 0,
              },

              elevation: 5,
              flex: 1,
              marginRight: 14,
            }}
          >
            {/* ICON */}
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: "#D9EAE4",
                justifyContent: "center",
                alignItems: "center",
                marginRight: 12,
              }}
            >
              <Ionicons name="location-sharp" size={18} color="#111315" />
            </View>

            {/* LOCATION TEXT */}
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: "#66736E",
                  fontSize: 12,
                  marginBottom: 2,
                }}
              >
                Current Location
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={{
                    color: "#111315",
                    fontSize: 16,
                    fontWeight: "600",
                    marginRight: 6,
                    flexShrink: 1,
                  }}
                >
                  {currentLocation}
                </Text>

                <Ionicons name="chevron-down" size={15} color="#111315" />
              </View>
            </View>
          </TouchableOpacity>

          {/* PROFILE */}
          <TouchableOpacity
            style={{
              width: 50,
              height: 50,
              borderRadius: 25,
              backgroundColor: "#FFFFFF",
              justifyContent: "center",
              alignItems: "center",
              borderWidth: 1,
              borderColor: "rgba(17,19,21,0.07)",
            }}
          >
            <Ionicons name="person" size={22} color="#111315" />
          </TouchableOpacity>
        </View>

        {/* ACTIVE PASSES */}
        <View style={{ marginTop: 34 }}>
          {/* TOP */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#111315",
                fontSize: 26,
                fontWeight: "bold",
              }}
            >
              Active Passes
            </Text>

            <TouchableOpacity>
              <Text
                style={{
                  color: "#111315",
                  fontWeight: "600",
                }}
              >
                View All
              </Text>
            </TouchableOpacity>
          </View>

          {isLoadingPasses ? (
            <View
              style={{
                marginTop: 22,
                backgroundColor: "#FFFFFF",
                borderRadius: 24,
                padding: 22,
                borderWidth: 1,
                borderColor: "rgba(17,19,21,0.07)",
              }}
            >
              <Text style={{ color: "#66736E", fontSize: 15 }}>
                Checking active passes...
              </Text>
            </View>
          ) : activePasses.length === 0 ? (
            <View
              style={{
                marginTop: 22,
                backgroundColor: "#FFFFFF",
                borderRadius: 24,
                padding: 22,
                borderWidth: 1,
                borderColor: "rgba(17,19,21,0.16)",
              }}
            >
              <Text
                style={{
                  color: "#111315",
                  fontSize: 20,
                  fontWeight: "700",
                }}
              >
                No active passes
              </Text>

              <Text
                style={{
                  color: "#66736E",
                  marginTop: 8,
                  fontSize: 14,
                  lineHeight: 20,
                }}
              >
                Add a gym pass to start using nearby gyms.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 22 }}
            >
              {activePasses.map((pass) => (
                <View
                  key={pass._id || pass.id}
                  style={{
                    width: 300,
                    backgroundColor: "#FFFFFF",
                    borderRadius: 30,
                    padding: 22,
                    marginRight: 18,
                    borderWidth: 1,
                    borderColor: "rgba(17,19,21,0.16)",
                    shadowColor: "#1B2B26",
                    shadowOpacity: 0.18,
                    shadowRadius: 20,
                    shadowOffset: {
                      width: 0,
                      height: 0,
                    },
                    elevation: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <View style={{ flex: 1, paddingRight: 12 }}>
                      <Text
                        numberOfLines={1}
                        style={{
                          color: "#111315",
                          fontSize: 24,
                          fontWeight: "700",
                        }}
                      >
                        {pass.gymName || "Gym Pass"}
                      </Text>

                      <Text
                        style={{
                          color: "#66736E",
                          marginTop: 6,
                          fontSize: 14,
                          textTransform: "capitalize",
                        }}
                      >
                        {pass.passType || "daily"} pass
                      </Text>
                    </View>

                    <View
                      style={{
                        backgroundColor: "#D9EAE4",
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        borderRadius: 14,
                      }}
                    >
                      <Text
                        style={{
                          color: "#111315",
                          fontWeight: "700",
                          fontSize: 12,
                        }}
                      >
                        ACTIVE
                      </Text>
                    </View>
                  </View>

                  <View
                    style={{
                      marginTop: 28,
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <View>
                      <Text
                        style={{
                          color: "#66736E",
                          fontSize: 13,
                        }}
                      >
                        Price
                      </Text>

                      <Text
                        style={{
                          color: "#111315",
                          fontSize: 26,
                          fontWeight: "bold",
                          marginTop: 6,
                        }}
                      >
                        ₹{pass.price ?? 0}
                      </Text>
                    </View>

                    <View>
                      <Text
                        style={{
                          color: "#66736E",
                          fontSize: 13,
                        }}
                      >
                        Purchased
                      </Text>

                      <Text
                        style={{
                          color: "#111315",
                          fontSize: 18,
                          fontWeight: "bold",
                          marginTop: 10,
                        }}
                      >
                        {formatPassDate(pass.purchaseDate)}
                      </Text>
                    </View>

                    <View>
                      <Text
                        style={{
                          color: "#66736E",
                          fontSize: 13,
                        }}
                      >
                        Expires
                      </Text>

                      <Text
                        style={{
                          color: "#111315",
                          fontSize: 18,
                          fontWeight: "bold",
                          marginTop: 10,
                        }}
                      >
                        {formatPassDate(pass.expiryDate)}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() =>
                      router.push({
                        pathname: "/qr-pass",
                        params: {
                          passId: pass?._id,
                        },
                      })
                    }
                    activeOpacity={0.85}
                    style={{
                      marginTop: 26,
                      backgroundColor: "#111315",
                      paddingVertical: 16,
                      borderRadius: 18,
                      justifyContent: "center",
                      alignItems: "center",
                      flexDirection: "row",
                    }}
                  >
                    <Ionicons name="flash" size={18} color="#FFFFFF" />

                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontWeight: "bold",
                        marginLeft: 8,
                        fontSize: 15,
                      }}
                    >
                      Use Pass
                    </Text>
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* CREATE PASS */}

        {!isLoadingPasses && (
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/explore")}
            activeOpacity={0.85}
            style={{
              marginTop: 26,
              backgroundColor: "#111315",
              paddingVertical: 18,
              borderRadius: 20,
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "row",
              shadowColor: "#1B2B26",
              shadowOpacity: 0.18,
              shadowRadius: 18,
              shadowOffset: {
                width: 0,
                height: 0,
              },
              elevation: 6,
            }}
          >
            <Ionicons name="add-circle" size={22} color="#FFFFFF" />

            <Text
              style={{
                color: "#FFFFFF",
                fontWeight: "bold",
                marginLeft: 8,
                fontSize: 16,
              }}
            >
              Create Pass
            </Text>
          </TouchableOpacity>
        )}
        <View style={{ height: 120 }} />
      </SafeAreaView>
    </ScrollView>
  );
}
