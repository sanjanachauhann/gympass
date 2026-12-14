import { Alert, Animated, TouchableOpacity, View } from "react-native";

import { Text, TextInput } from "@/components/ui/AppText";
import { Screen } from "@/components/ui/Screen";
import { colors } from "@/constants/design";

import { useEffect, useRef, useState } from "react";

import { loginUser } from "../backend/services/authService";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { router } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

export default function Login() {
  // INPUT STATES
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  // ANIMATIONS
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    // FADE + SLIDE
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),

      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // LOGIN FUNCTION
  const loginFunction = async () => {
    // VALIDATION
    if (!email || !password) {
      Alert.alert("Missing Fields", "Please enter email and password");

      return;
    }

    try {
      const data = await loginUser(email, password);

      // SAVE TOKEN
      await AsyncStorage.setItem("token", data.token);

      // SAVE USER
      await AsyncStorage.setItem("user", JSON.stringify(data.user));

      router.replace("/(tabs)");
    } catch (error) {
      console.log(error);

      Alert.alert("Login Failed", "Invalid email or password");
    }
  };

  const inputRow = {
    marginTop: 16,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    borderWidth: 1,
    borderColor: colors.hairline,
  };

  return (
    <Screen center>
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}
      >
        {/* BRAND */}
        <View style={{ alignItems: "center" }}>
          <Ionicons name="barbell-outline" size={34} color={colors.accent} />

          <Text
            style={{
              color: colors.ink,
              fontSize: 44,
              fontWeight: "600",
              textAlign: "center",
              marginTop: 18,
            }}
          >
            GymPass
          </Text>

          <Text
            style={{
              color: colors.textMuted,
              fontSize: 15,
              textAlign: "center",
              marginTop: 10,
              lineHeight: 22,
            }}
          >
            Discover gyms near you, buy passes instantly and scan to enter.
          </Text>
        </View>

        {/* EMAIL INPUT */}
        <View style={[inputRow, { marginTop: 40 }]}>
          <Ionicons name="mail-outline" size={20} color={colors.textMuted} />

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              flex: 1,
              color: colors.ink,
              marginLeft: 12,
              fontSize: 16,
            }}
          />
        </View>

        {/* PASSWORD INPUT */}
        <View style={inputRow}>
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color={colors.textMuted}
          />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            style={{
              flex: 1,
              color: colors.ink,
              marginLeft: 12,
              fontSize: 16,
            }}
          />
        </View>

        {/* LOGIN BUTTON */}
        <TouchableOpacity
          onPress={loginFunction}
          activeOpacity={0.85}
          style={{
            backgroundColor: colors.accent,
            marginTop: 28,
            paddingVertical: 17,
            borderRadius: 18,
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "row",
          }}
        >
          <Text
            style={{
              color: colors.onAccent,
              fontSize: 16,
              fontWeight: "700",
              letterSpacing: 0.6,
            }}
          >
            Sign in
          </Text>
        </TouchableOpacity>

        {/* SIGNUP BUTTON */}
        <TouchableOpacity
          onPress={() => router.push("/signup")}
          activeOpacity={0.85}
          style={{
            marginTop: 14,
            paddingVertical: 17,
            borderRadius: 18,
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "row",
            borderWidth: 1,
            borderColor: colors.hairlineStrong,
          }}
        >
          <Text
            style={{
              color: colors.ink,
              fontSize: 16,
              fontWeight: "600",
              letterSpacing: 0.6,
            }}
          >
            Create account
          </Text>
        </TouchableOpacity>

        {/* FOOTER */}
        <Text
          style={{
            color: colors.textDim,
            marginTop: 32,
            fontSize: 12,
            textAlign: "center",
            letterSpacing: 0.4,
          }}
        >
          Your digital gym membership experience
        </Text>
      </Animated.View>
    </Screen>
  );
}
