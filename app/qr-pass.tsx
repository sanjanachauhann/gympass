import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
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
        backgroundColor: "#050505",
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
            color: "white",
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
          backgroundColor: "#00F5D4",
          paddingVertical: 18,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
        }}
      >
        <Ionicons name="home" size={20} color="#050505" />

        <Text
          style={{
            color: "#050505",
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
