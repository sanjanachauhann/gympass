import { colors, fontFamilies, scale } from "@/constants/design";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabsLayout() {
  // The system navigation bar height varies by phone. Using the real inset
  // keeps the tab bar fully visible on gesture and 3-button navigation.
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopWidth: 0,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          height: scale(68) + bottomInset,
          paddingTop: scale(12),
          paddingBottom: bottomInset,
        },
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: {
          fontFamily: fontFamilies.sans[600],
          fontSize: scale(11),
          letterSpacing: 0.2,
        },
        tabBarAllowFontScaling: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <Ionicons name="home-outline" size={scale(21)} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ color }) => (
            <Ionicons name="search-outline" size={scale(21)} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="passes"
        options={{
          title: "Passes",
          tabBarIcon: ({ color }) => (
            <Ionicons name="qr-code-outline" size={scale(21)} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => (
            <Ionicons name="person-outline" size={scale(21)} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
