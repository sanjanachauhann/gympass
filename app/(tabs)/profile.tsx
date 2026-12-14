import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { Text, TextInput } from "@/components/ui/AppText";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  deleteAccount,
  updateProfile,
} from "../../backend/middleware/userMiddleware";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [profileImage, setProfileImage] = useState(
    user?.photo || "https://i.pravatar.cc/300",
  );

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPhone(user.phone);
    }
  }, [user]);

  const logout = async () => {
    await AsyncStorage.removeItem("token");
    router.replace("/login");
  };

  const saveProfile = async () => {
    try {
      const response = await updateProfile({
        name,
        email,
        phone,
      });

      setUser(response.user);

      Alert.alert("Success", "Profile updated successfully.");
    } catch (err) {
      console.log(err);

      Alert.alert("Error", "Failed to update profile.");
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This action cannot be undone. Are you sure you want to delete your account?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: confirmDelete,
        },
      ],
    );
  };

  const confirmDelete = async () => {
    try {
      await deleteAccount();

      await AsyncStorage.multiRemove(["token", "user"]);

      router.replace("/login");
    } catch (err) {
      console.log(err);

      Alert.alert("Error", "Failed to delete account.");
    }
  };
  const changePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow access to your photo library.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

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
        <View style={{ marginTop: 10 }}>
          <Text
            style={{
              color: "#111315",
              fontSize: 34,
              fontWeight: "bold",
            }}
          >
            Profile
          </Text>

          <Text
            style={{
              color: "#66736E",
              marginTop: 8,
              fontSize: 15,
            }}
          >
            Manage your personal information
          </Text>
        </View>

        {/* PROFILE CARD */}
        <View
          style={{
            marginTop: 30,
            backgroundColor: "#FFFFFF",
            borderRadius: 32,
            padding: 24,
            borderWidth: 1,
            borderColor: "rgba(17,19,21,0.07)",
          }}
        >
          {/* PROFILE TOP */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            {/* PROFILE IMAGE */}
            <View
              style={{
                width: 90,
                height: 90,
                borderRadius: 45,
                overflow: "hidden",
                borderWidth: 2,
                borderColor: "#111315",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Ionicons name="person" size={40} color="#111315" />
            </View>

            {/* USER INFO */}
            <View style={{ marginLeft: 18 }}>
              <Text
                style={{
                  color: "#111315",
                  fontSize: 24,
                  fontWeight: "700",
                }}
              >
                {user?.name}
              </Text>

              <Text
                style={{
                  color: "#66736E",
                  marginTop: 6,
                  fontSize: 14,
                }}
              >
                Premium Member
              </Text>
              {/* CHANGE PHOTO */}
              <TouchableOpacity
                activeOpacity={0.85}
                style={{
                  marginTop: 14,
                  backgroundColor: "#D9EAE4",
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  alignSelf: "flex-start",
                }}
                onPress={changePhoto}
              >
                <Ionicons name="camera" size={16} color="#111315" />

                <Text
                  style={{
                    color: "#111315",
                    fontWeight: "600",
                    marginLeft: 8,
                  }}
                >
                  Change Photo
                </Text>
              </TouchableOpacity>
              {/* LOGOUT BUTTON */}
              <TouchableOpacity
                onPress={logout}
                activeOpacity={0.85}
                style={{
                  marginTop: 12,
                  backgroundColor: "#FBE9E5",
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  alignSelf: "flex-start",
                  borderWidth: 1,
                  borderColor: "rgba(194,80,63,0.30)",
                }}
              >
                <Ionicons name="log-out-outline" size={16} color="#C2503F" />

                <Text
                  style={{
                    color: "#C2503F",
                    fontWeight: "600",
                    marginLeft: 8,
                  }}
                >
                  Logout
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          {/* FORM */}
          <View style={{ marginTop: 35 }}>
            {/* NAME */}
            <View style={{ marginBottom: 24 }}>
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
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter name"
                  placeholderTextColor="#66736E"
                  style={{
                    flex: 1,
                    color: "#111315",
                    marginLeft: 14,
                    fontSize: 16,
                  }}
                />
              </View>
            </View>

            {/* EMAIL */}
            <View style={{ marginBottom: 24 }}>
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
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter email"
                  placeholderTextColor="#66736E"
                  keyboardType="email-address"
                  style={{
                    flex: 1,
                    color: "#111315",
                    marginLeft: 14,
                    fontSize: 16,
                  }}
                />
              </View>
            </View>

            {/* PHONE */}
            <View>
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
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Enter phone"
                  placeholderTextColor="#66736E"
                  keyboardType="phone-pad"
                  style={{
                    flex: 1,
                    color: "#111315",
                    marginLeft: 14,
                    fontSize: 16,
                  }}
                />
              </View>
            </View>
          </View>

          {/* SAVE BUTTON */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={{
              marginTop: 34,
              backgroundColor: "#111315",
              paddingVertical: 18,
              borderRadius: 22,
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "row",
            }}
            onPress={saveProfile}
          >
            <Ionicons name="save-outline" size={20} color="#FFFFFF" />

            <Text
              style={{
                color: "#FFFFFF",
                fontWeight: "bold",
                fontSize: 16,
                marginLeft: 10,
              }}
            >
              Save Changes
            </Text>
          </TouchableOpacity>

          {/* DELETE ACCOUNT */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={{
              marginTop: 18,
              backgroundColor: "#FBE9E5",
              paddingVertical: 18,
              borderRadius: 22,
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "row",
              borderWidth: 1,
              borderColor: "rgba(194,80,63,0.30)",
            }}
            onPress={handleDeleteAccount}
          >
            <Ionicons name="trash-outline" size={20} color="#C2503F" />

            <Text
              style={{
                color: "#C2503F",
                fontWeight: "bold",
                fontSize: 16,
                marginLeft: 10,
              }}
            >
              Delete Account
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 120 }} />
      </SafeAreaView>
    </ScrollView>
  );
}
