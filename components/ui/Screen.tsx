import { colors, spacing } from "@/constants/design";
import { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";
import { Edge, SafeAreaView } from "react-native-safe-area-context";

type ScreenProps = {
  children: ReactNode;
  /** Scrollable content (default). Turn off for fixed layouts. */
  scroll?: boolean;
  /** Vertically centre the content when it is shorter than the screen. */
  center?: boolean;
  /** Horizontal page padding (default true). */
  padded?: boolean;
  /** Safe-area edges to respect. Tab screens use ["top"] because the tab bar handles the bottom. */
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * One wrapper that makes a screen fit every phone:
 * safe areas, keyboard avoidance, scrolling, and consistent page padding.
 */
export function Screen({
  children,
  scroll = true,
  center = false,
  padded = true,
  edges = ["top", "bottom"],
  style,
  contentStyle,
}: ScreenProps) {
  const content: ViewStyle = {
    flexGrow: 1,
    paddingHorizontal: padded ? spacing.lg : 0,
    paddingBottom: spacing.lg,
    justifyContent: center ? "center" : undefined,
  };

  return (
    <SafeAreaView
      edges={edges}
      style={[{ flex: 1, backgroundColor: colors.bg }, style]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={[content, contentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, content, contentStyle]}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
