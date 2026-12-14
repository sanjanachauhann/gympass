import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { Text, TextInput } from "@/components/ui/AppText";

import { useEffect, useRef, useState } from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { router } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "@/context/AuthContext";
import { SafeAreaView } from "react-native-safe-area-context";
import { signupUser } from "../backend/services/authService";

type FieldName = "name" | "email" | "phone" | "password";

const getSignupErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response &&
    typeof error.response.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message;
  }

  return "We could not create your account right now. Please check your details and try again.";
};

export default function Signup() {
  // INPUT STATES
  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [phone, setPhone] = useState("");

  const [password, setPassword] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const { setUser, setToken } = useAuth();

  const scrollViewRef = useRef<ScrollView>(null);

  const inputRefs = useRef<Record<FieldName, TextInput | null>>({
    name: null,
    email: null,
    phone: null,
    password: null,
  });

  // ANIMATIONS
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),

      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

  }, []);

  const focusInputInView = (field: FieldName) => {
    const input = inputRefs.current[field];

    if (!input) {
      return;
    }

    setTimeout(() => {
      scrollViewRef.current?.scrollResponderScrollNativeHandleToKeyboard(
        input,
        120,
        true,
      );
    }, 80);
  };

  // SIGNUP FUNCTION
  const signup = async () => {
    if (isSubmitting) {
      return;
    }

    setErrorMessage("");

    // VALIDATION
    if (!name || !email || !phone || !password) {
      setErrorMessage(
        "Please fill in all fields before creating your account.",
      );

      return;
    }

    try {
      setIsSubmitting(true);

      const data = await signupUser(name, email, phone, password);

      // SAVE TOKEN
      await AsyncStorage.setItem("token", data.token);

      // SAVE USER
      await AsyncStorage.setItem("user", JSON.stringify(data.user));

      //set user in Auth provider
      setUser(data.user);
      setToken(data.token);

      // NAVIGATE
      router.replace("/(tabs)");
    } catch (error) {
      console.log(error);

      setErrorMessage(getSignupErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#E9F0ED" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollViewRef}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: "#E9F0ED",
              justifyContent: "center",
              paddingHorizontal: 20,
              paddingVertical: 24,
            }}
          >
            {/* CARD */}
            <Animated.View
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 34,
                padding: 28,

                borderWidth: 1,
                borderColor: "rgba(17,19,21,0.07)",

                opacity: fadeAnim,

                transform: [
                  {
                    translateY: slideAnim,
                  },
                ],
              }}
            >
              {/* TITLE */}
              <Text
                style={{
                  color: "#111315",
                  fontSize: 34,
                  fontWeight: "bold",
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                Create Account
              </Text>

              {/* SUBTITLE */}
              <Text
                style={{
                  color: "#66736E",
                  textAlign: "center",
                  marginTop: 10,
                  lineHeight: 22,
                  fontSize: 15,
                }}
              >
                Join GymPass and access gyms{"\n"}
                around you instantly.
              </Text>

              {/* NAME */}
              <View style={{ marginTop: 34 }}>
                <Text
                  style={{
                    color: "#66736E",
                    marginBottom: 10,
                    fontSize: 14,
                  }}
                >
                  Full Name
                </Text>

                <View
                  style={{
                    backgroundColor: "#EFF5F2",
                    borderRadius: 18,
                    paddingHorizontal: 18,
                    paddingVertical: 16,

                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Ionicons name="person-outline" size={20} color="#111315" />

                  <TextInput
                    ref={(ref) => {
                      inputRefs.current.name = ref;
                    }}
                    value={name}
                    editable={!isSubmitting}
                    onFocus={() => focusInputInView("name")}
                    onChangeText={(text) => {
                      setName(text);
                      setErrorMessage("");
                      focusInputInView("name");
                    }}
                    placeholder="Enter your full name"
                    placeholderTextColor="#99A5A0"
                    returnKeyType="next"
                    onSubmitEditing={() => inputRefs.current.email?.focus()}
                    style={{
                      flex: 1,
                      color: "#111315",
                      marginLeft: 12,
                      fontSize: 16,
                    }}
                  />
                </View>
              </View>

              {/* EMAIL */}
              <View style={{ marginTop: 22 }}>
                <Text
                  style={{
                    color: "#66736E",
                    marginBottom: 10,
                    fontSize: 14,
                  }}
                >
                  Email Address
                </Text>

                <View
                  style={{
                    backgroundColor: "#EFF5F2",
                    borderRadius: 18,
                    paddingHorizontal: 18,
                    paddingVertical: 16,

                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Ionicons name="mail-outline" size={20} color="#111315" />

                  <TextInput
                    ref={(ref) => {
                      inputRefs.current.email = ref;
                    }}
                    value={email}
                    editable={!isSubmitting}
                    onFocus={() => focusInputInView("email")}
                    onChangeText={(text) => {
                      setEmail(text);
                      setErrorMessage("");
                      focusInputInView("email");
                    }}
                    placeholder="Enter your email"
                    placeholderTextColor="#99A5A0"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    returnKeyType="next"
                    onSubmitEditing={() => inputRefs.current.phone?.focus()}
                    style={{
                      flex: 1,
                      color: "#111315",
                      marginLeft: 12,
                      fontSize: 16,
                    }}
                  />
                </View>
              </View>

              {/* PHONE */}
              <View style={{ marginTop: 22 }}>
                <Text
                  style={{
                    color: "#66736E",
                    marginBottom: 10,
                    fontSize: 14,
                  }}
                >
                  Phone Number
                </Text>

                <View
                  style={{
                    backgroundColor: "#EFF5F2",
                    borderRadius: 18,
                    paddingHorizontal: 18,
                    paddingVertical: 16,

                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Ionicons name="call-outline" size={20} color="#111315" />

                  <TextInput
                    ref={(ref) => {
                      inputRefs.current.phone = ref;
                    }}
                    value={phone}
                    editable={!isSubmitting}
                    onFocus={() => focusInputInView("phone")}
                    onChangeText={(text) => {
                      setPhone(text);
                      setErrorMessage("");
                      focusInputInView("phone");
                    }}
                    placeholder="Enter your phone number"
                    placeholderTextColor="#99A5A0"
                    keyboardType="phone-pad"
                    returnKeyType="next"
                    onSubmitEditing={() => inputRefs.current.password?.focus()}
                    style={{
                      flex: 1,
                      color: "#111315",
                      marginLeft: 12,
                      fontSize: 16,
                    }}
                  />
                </View>
              </View>

              {/* PASSWORD */}
              <View style={{ marginTop: 22 }}>
                <Text
                  style={{
                    color: "#66736E",
                    marginBottom: 10,
                    fontSize: 14,
                  }}
                >
                  Password
                </Text>

                <View
                  style={{
                    backgroundColor: "#EFF5F2",
                    borderRadius: 18,
                    paddingHorizontal: 18,
                    paddingVertical: 16,

                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#111315"
                  />

                  <TextInput
                    ref={(ref) => {
                      inputRefs.current.password = ref;
                    }}
                    value={password}
                    editable={!isSubmitting}
                    onFocus={() => focusInputInView("password")}
                    onChangeText={(text) => {
                      setPassword(text);
                      setErrorMessage("");
                      focusInputInView("password");
                    }}
                    placeholder="Enter password"
                    placeholderTextColor="#99A5A0"
                    secureTextEntry
                    returnKeyType="done"
                    onSubmitEditing={signup}
                    style={{
                      flex: 1,
                      color: "#111315",
                      marginLeft: 12,
                      fontSize: 16,
                    }}
                  />
                </View>
              </View>

              {errorMessage ? (
                <Animated.View
                  style={{
                    marginTop: 24,
                    backgroundColor: "#FBE9E5",
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: "rgba(194,80,63,0.30)",
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    flexDirection: "row",
                    alignItems: "flex-start",
                  }}
                >
                  <View
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 15,
                      backgroundColor: "#FBE9E5",
                      justifyContent: "center",
                      alignItems: "center",
                      marginRight: 12,
                    }}
                  >
                    <Ionicons name="alert-circle" size={18} color="#C2503F" />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        color: "#111315",
                        fontSize: 14,
                        fontWeight: "700",
                      }}
                    >
                      Signup failed
                    </Text>

                    <Text
                      style={{
                        color: "#B5402F",
                        fontSize: 13,
                        lineHeight: 19,
                        marginTop: 4,
                      }}
                    >
                      {errorMessage}
                    </Text>
                  </View>
                </Animated.View>
              ) : null}

              {/* SIGNUP BUTTON */}
              <TouchableOpacity
                onPress={signup}
                disabled={isSubmitting}
                activeOpacity={0.85}
                style={{
                  marginTop: 34,
                  backgroundColor: "#111315",
                  opacity: isSubmitting ? 0.72 : 1,

                  paddingVertical: 18,
                  borderRadius: 22,

                  justifyContent: "center",
                  alignItems: "center",

                  flexDirection: "row",
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Ionicons name="sparkles-outline" size={20} color="#FFFFFF" />
                )}

                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 17,
                    fontWeight: "bold",
                    marginLeft: 10,
                  }}
                >
                  {isSubmitting ? "Creating Account..." : "Create Account"}
                </Text>
              </TouchableOpacity>

              {/* LOGIN LINK */}
              <TouchableOpacity
                onPress={() => router.push("/login")}
                activeOpacity={0.8}
                style={{
                  marginTop: 22,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    color: "#66736E",
                    fontSize: 14,
                  }}
                >
                  Already have an account?{" "}
                  <Text
                    style={{
                      color: "#111315",
                      fontWeight: "600",
                    }}
                  >
                    Login
                  </Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
