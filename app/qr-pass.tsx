import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import {
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "@/components/ui/AppText";
import QRCode from "react-native-qrcode-svg";
import { SafeAreaView } from "react-native-safe-area-context";

export default function QRPass() {
  const params = useLocalSearchParams<{ passId?: string }>();
  console.log(params);
  const qrValue =
    typeof params.passId === "string"
      ? JSON.stringify({
          type: "gympass",
          version: 1,
          passId: params.passId,
        })
      : "";

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: "#E9F0ED",
        padding: 24,
      }}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            color: "#111315",
            fontSize: 28,
            marginBottom: 40,
          }}
        >
          Your Gym QR
        </Text>

        {qrValue ? (
          <View
            style={{
              backgroundColor: "white",
              padding: 20,
              borderRadius: 20,
            }}
          >
            <QRCode value={qrValue} size={280} />
          </View>
        ) : (
          <Text style={{ color: "red" }}>No Pass ID Found</Text>
        )}
      </View>

      <TouchableOpacity
        onPress={() => router.replace("/(tabs)")}
        activeOpacity={0.85}
        style={{
          backgroundColor: "#111315",
          paddingVertical: 18,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
        }}
      >
        <Ionicons name="home" size={20} color="#FFFFFF" />

        <Text
          style={{
            color: "#FFFFFF",
            fontWeight: "bold",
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
