import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createPass } from "../backend/middleware/passMiddleware";

const formatPeriod = (period?: string) => {
  if (!period) {
    return "Pass";
  }

  return period.charAt(0).toUpperCase() + period.slice(1);
};

export default function Payment() {
  const params = useLocalSearchParams<{
    gymId?: string;
    gymName?: string;
    passPeriod?: string;
    duration?: string;
    price?: string;
  }>();

  const [isPaying, setIsPaying] = useState(false);

  const gymName =
    typeof params.gymName === "string" && params.gymName.trim()
      ? params.gymName
      : "Selected Gym";
  const passPeriod =
    typeof params.passPeriod === "string"
      ? formatPeriod(params.passPeriod)
      : "Pass";
  const price = typeof params.price === "string" ? params.price : "0";
  const passType =
    typeof params.passPeriod === "string" ? params.passPeriod : "day";

  const completePayment = async () => {
    if (isPaying) {
      return;
    }

    try {
      setIsPaying(true);

      const pass = await createPass({
        gymId: params.gymId,
        gymName,
        passType,
        price: Number(price),
      });

      router.replace({
        pathname: "/qr-pass",
        params: {
          passId: pass?._id,
        },
      });
    } catch (error) {
      console.log(error);

      Alert.alert(
        "Payment failed",
        "We could not create your pass. Please try again.",
      );
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#050505",
        padding: 20,
      }}
    >
      <TouchableOpacity
        onPress={() => router.back()}
        activeOpacity={0.85}
        style={{
          width: 46,
          height: 46,
          borderRadius: 23,
          backgroundColor: "#111",
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.06)",
        }}
      >
        <Ionicons name="chevron-back" size={24} color="white" />
      </TouchableOpacity>

      <View style={{ marginTop: 32 }}>
        <Text
          style={{
            color: "white",
            fontSize: 34,
            fontWeight: "bold",
          }}
        >
          Payment
        </Text>

        <Text
          style={{
            color: "#777",
            marginTop: 8,
            fontSize: 15,
          }}
        >
          Review your pass before completing payment.
        </Text>
      </View>

      <View
        style={{
          marginTop: 34,
          backgroundColor: "#111",
          borderRadius: 28,
          padding: 22,
          borderWidth: 1,
          borderColor: "rgba(0,245,212,0.16)",
        }}
      >
        <View
          style={{
            width: 54,
            height: 54,
            borderRadius: 27,
            backgroundColor: "rgba(0,245,212,0.12)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Ionicons name="fitness" size={25} color="#00F5D4" />
        </View>

        <Text
          numberOfLines={1}
          style={{
            color: "white",
            fontSize: 24,
            fontWeight: "bold",
            marginTop: 20,
          }}
        >
          {gymName}
        </Text>

        <Text
          style={{
            color: "#777",
            marginTop: 8,
            fontSize: 15,
            textTransform: "capitalize",
          }}
        >
          {passPeriod} pass
        </Text>

        <View
          style={{
            marginTop: 28,
            paddingTop: 22,
            borderTopWidth: 1,
            borderTopColor: "rgba(255,255,255,0.08)",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "#777",
              fontSize: 15,
            }}
          >
            Amount
          </Text>

          <Text
            style={{
              color: "#00F5D4",
              fontSize: 30,
              fontWeight: "bold",
            }}
          >
            ₹{price}
          </Text>
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <TouchableOpacity
        onPress={completePayment}
        disabled={isPaying}
        activeOpacity={isPaying ? 1 : 0.85}
        style={{
          backgroundColor: isPaying ? "#1A1A1A" : "#00F5D4",
          paddingVertical: 18,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
        }}
      >
        {isPaying ? (
          <ActivityIndicator size="small" color="#777" />
        ) : (
          <Ionicons name="lock-closed" size={20} color="#050505" />
        )}

        <Text
          style={{
            color: isPaying ? "#777" : "#050505",
            fontWeight: "bold",
            marginLeft: 8,
            fontSize: 16,
          }}
        >
          {isPaying ? "Creating Pass..." : `Pay ₹${price}`}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
