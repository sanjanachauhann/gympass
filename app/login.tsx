import {
  Alert,
  Animated,
  Dimensions,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useEffect, useRef, useState } from "react";

import { loginUser } from "../backend/services/authService";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { router } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function Login() {
  // INPUT STATES
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  // ANIMATIONS
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const slideAnim = useRef(new Animated.Value(50)).current;

  const glowAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    // FADE + SLIDE
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),

      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start();

    // GLOW LOOP
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),

        Animated.timing(glowAnim, {
          toValue: 0.5,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    ).start();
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

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#050505",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
      }}
    >
      {/* BACKGROUND GLOW */}
      <Animated.View
        style={{
          position: "absolute",
          width: 320,
          height: 320,
          borderRadius: 200,
          backgroundColor: "#00F5D4",

          opacity: glowAnim.interpolate({
            inputRange: [0.5, 1],
            outputRange: [0.08, 0.18],
          }),
        }}
      />

      {/* CARD */}
      <Animated.View
        style={{
          width: "100%",
          backgroundColor: "#0D0D0D",
          borderRadius: 36,
          padding: 30,

          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.05)",

          opacity: fadeAnim,

          transform: [
            {
              translateY: slideAnim,
            },
          ],
        }}
      >
        {/* ICON */}
        <View
          style={{
            width: 95,
            height: 95,
            borderRadius: 48,
            backgroundColor: "rgba(0,245,212,0.12)",
            justifyContent: "center",
            alignItems: "center",
            alignSelf: "center",
          }}
        >
          <Ionicons name="barbell" size={44} color="#00F5D4" />
        </View>

        {/* TITLE */}
        <Text
          style={{
            color: "white",
            fontSize: 38,
            fontWeight: "bold",
            textAlign: "center",
            marginTop: 30,
          }}
        >
          GymPass
        </Text>

        {/* SUBTITLE */}
        <Text
          style={{
            color: "#777",
            fontSize: 16,
            textAlign: "center",
            marginTop: 12,
            lineHeight: 24,
          }}
        >
          Discover gyms near you,{"\n"}
          buy passes instantly and scan to enter.
        </Text>

        {/* EMAIL INPUT */}
        <View
          style={{
            marginTop: 35,
            backgroundColor: "#111",
            borderRadius: 22,
            paddingHorizontal: 18,
            paddingVertical: 16,

            flexDirection: "row",
            alignItems: "center",

            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.05)",
          }}
        >
          <Ionicons name="mail-outline" size={20} color="#00F5D4" />

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter email"
            placeholderTextColor="#666"
            keyboardType="email-address"
            autoCapitalize="none"
            style={{
              flex: 1,
              color: "white",
              marginLeft: 12,
              fontSize: 16,
            }}
          />
        </View>

        {/* PASSWORD INPUT */}
        <View
          style={{
            marginTop: 18,
            backgroundColor: "#111",
            borderRadius: 22,
            paddingHorizontal: 18,
            paddingVertical: 16,

            flexDirection: "row",
            alignItems: "center",

            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.05)",
          }}
        >
          <Ionicons name="lock-closed-outline" size={20} color="#00F5D4" />

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            placeholderTextColor="#666"
            secureTextEntry
            style={{
              flex: 1,
              color: "white",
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
            backgroundColor: "#00F5D4",
            marginTop: 32,
            paddingVertical: 18,
            borderRadius: 22,

            justifyContent: "center",
            alignItems: "center",

            flexDirection: "row",
          }}
        >
          <Ionicons name="log-in-outline" size={20} color="#050505" />

          <Text
            style={{
              color: "#050505",
              fontSize: 17,
              fontWeight: "bold",
              marginLeft: 10,
            }}
          >
            Login
          </Text>
        </TouchableOpacity>

        {/* SIGNUP BUTTON */}
        <TouchableOpacity
          onPress={() => router.push("/signup")}
          activeOpacity={0.85}
          style={{
            marginTop: 18,
            paddingVertical: 18,
            borderRadius: 22,

            justifyContent: "center",
            alignItems: "center",

            flexDirection: "row",

            borderWidth: 1,
            borderColor: "rgba(0,245,212,0.25)",

            backgroundColor: "rgba(0,245,212,0.06)",
          }}
        >
          <Ionicons name="person-add-outline" size={20} color="#00F5D4" />

          <Text
            style={{
              color: "#00F5D4",
              fontSize: 17,
              fontWeight: "bold",
              marginLeft: 10,
            }}
          >
            Create Account
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {/* FOOTER */}
      <Text
        style={{
          color: "#555",
          marginTop: 30,
          fontSize: 13,
          textAlign: "center",
        }}
      >
        Your digital gym membership experience
      </Text>
    </View>
  );
}
