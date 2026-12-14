import { ComponentRef, createContext, Ref, useContext } from "react";
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  TextInputProps,
  TextProps,
  TextStyle,
} from "react-native";

import {
  colors,
  DISPLAY_MIN_SIZE,
  fontFamilies,
  MAX_FONT_MULTIPLIER,
  scale,
} from "@/constants/design";

type Weight = 300 | 400 | 500 | 600 | 700;

const toWeight = (value: TextStyle["fontWeight"]): Weight => {
  switch (String(value ?? "400")) {
    case "100":
    case "200":
    case "300":
      return 300;
    case "bold":
    case "700":
    case "800":
    case "900":
      return 700;
    case "600":
      return 600;
    case "500":
      return 500;
    default:
      return 400;
  }
};

/**
 * Turns whatever fontSize / fontWeight a screen asked for into the right
 * custom font, scaled for this screen. Screens keep using fontSize and
 * fontWeight exactly as before.
 *
 * A <Text> nested inside another <Text> that sets no font properties of its
 * own is left alone, so it inherits size and font from its parent.
 */
const resolveTextStyle = (
  style: TextProps["style"],
  nested = false,
): TextStyle => {
  const flat = (StyleSheet.flatten(style) || {}) as TextStyle;
  const { fontWeight, fontSize, lineHeight, ...rest } = flat;

  const setsFont =
    fontSize !== undefined ||
    fontWeight !== undefined ||
    rest.fontFamily !== undefined;

  if (nested && !setsFont) {
    return flat;
  }

  const size = fontSize ?? (nested ? undefined : 14);
  let weight = toWeight(fontWeight);

  // Large text goes one step lighter, which reads as calm and premium.
  if ((size ?? 0) >= DISPLAY_MIN_SIZE && weight >= 600) {
    weight = (weight - 100) as Weight;
  }

  return {
    ...rest,
    fontFamily: rest.fontFamily ?? fontFamilies.sans[weight],
    ...(size !== undefined ? { fontSize: scale(size) } : null),
    ...(lineHeight ? { lineHeight: scale(lineHeight) } : null),
  };
};

const NestedTextContext = createContext(false);

export function Text({ style, ...props }: TextProps) {
  const nested = useContext(NestedTextContext);

  return (
    <NestedTextContext.Provider value>
      <RNText
        maxFontSizeMultiplier={MAX_FONT_MULTIPLIER}
        {...props}
        style={resolveTextStyle(style, nested)}
      />
    </NestedTextContext.Provider>
  );
}

type RNTextInputRef = ComponentRef<typeof RNTextInput>;

type AppTextInputProps = TextInputProps & { ref?: Ref<RNTextInputRef> };

export function TextInput({
  style,
  placeholderTextColor,
  ...props
}: AppTextInputProps) {
  const resolved = resolveTextStyle(style);

  return (
    <RNTextInput
      maxFontSizeMultiplier={MAX_FONT_MULTIPLIER}
      placeholderTextColor={placeholderTextColor ?? colors.textDim}
      selectionColor={colors.accent}
      {...props}
      style={{ ...resolved, fontFamily: fontFamilies.sans[400] }}
    />
  );
}

// Lets screens keep using `TextInput` as a type (e.g. for refs).
export type TextInput = RNTextInputRef;
