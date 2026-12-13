import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  CFErrorResponse,
  CFPaymentGatewayService,
} from "react-native-cashfree-pg-sdk";

import {
  CFDropCheckoutPayment,
  CFEnvironment,
  CFPaymentComponentBuilder,
  CFPaymentModes,
  CFSession,
  CFThemeBuilder,
} from "cashfree-pg-api-contract";

const API_BASE_URL =
  `${process.env.EXPO_PUBLIC_API_BASE_URL}:` +
  `${process.env.EXPO_PUBLIC_PORT}/api`;

type CreatedOrder = {
  orderId: string;
  paymentSessionId: string;
  amount: number;
  gymName: string;
  passType: string;
  environment: "SANDBOX" | "PRODUCTION";
};

export default function Payment() {
  const params = useLocalSearchParams<{
    gym?: string;
    planName?: string;
    price?: string;
  }>();

  const gym = (() => {
    try {
      return typeof params.gym === "string" ? JSON.parse(params.gym) : {};
    } catch {
      return {};
    }
  })();

  const passType =
    typeof params.planName === "string" ? params.planName.toLowerCase() : "";

  const [isPaying, setIsPaying] = useState(false);
  const [displayPrice, setDisplayPrice] = useState(params.price || "0");

  const [pendingVerification, setPendingVerification] = useState(false);

  // Keep the current order available to the native SDK callbacks.
  const orderRef = useRef<CreatedOrder | null>(null);
  const processingRef = useRef(false);

  const gymName = gym?.gymName || "Selected Gym";

  const goToPass = useCallback((passId: string) => {
    router.replace({
      pathname: "/qr-pass",
      params: { passId },
    });
  }, []);

  const verifyPayment = useCallback(
    async (orderId: string) => {
      if (processingRef.current) return;

      processingRef.current = true;
      setIsPaying(true);

      try {
        const token = await AsyncStorage.getItem("token");

        if (!token) {
          throw new Error("Please log in again to verify your payment.");
        }

        const response = await fetch(`${API_BASE_URL}/payment/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId }),
        });

        const result = await response.json();

        if (result.success && result.pass?._id) {
          orderRef.current = null;
          setPendingVerification(false);
          goToPass(result.pass._id);
          return;
        }

        if (result.paymentStatus === "PENDING") {
          setPendingVerification(true);

          Alert.alert(
            "Payment processing",
            "Cashfree is still processing your payment. Please check the payment status again shortly. Do not make another payment yet.",
          );

          return;
        }

        if (result.paymentStatus === "FAILED") {
          orderRef.current = null;
          setPendingVerification(false);

          Alert.alert(
            "Payment not completed",
            "Cashfree has not confirmed a successful payment. Your pass has not been created. You can try again.",
          );

          return;
        }

        throw new Error(result.message || "We could not verify your payment.");
      } catch (error: any) {
        console.error("Payment verification error:", error);

        setPendingVerification(true);

        Alert.alert(
          "Unable to verify payment",
          "Your payment may still be processing. Please use Check Payment Status before trying to pay again.",
        );
      } finally {
        processingRef.current = false;
        setIsPaying(false);
      }
    },
    [goToPass],
  );

  // Register Cashfree callbacks.
  useEffect(() => {
    CFPaymentGatewayService.setCallback({
      onVerify(orderId: string) {
        console.log("Cashfree payment callback:", orderId);

        const currentOrder = orderRef.current;

        if (!currentOrder || currentOrder.orderId !== orderId) {
          console.warn("Received an unexpected Cashfree order ID.");
          return;
        }

        verifyPayment(orderId);
      },

      onError(error: CFErrorResponse, orderId: string) {
        console.log("Cashfree checkout error:", error, orderId);

        const currentOrder = orderRef.current;

        if (currentOrder && currentOrder.orderId === orderId) {
          // Verify with Cashfree anyway. A checkout callback error
          // does not conclusively prove that payment failed.
          verifyPayment(orderId);
        } else {
          Alert.alert(
            "Payment error",
            "Cashfree could not complete the checkout.",
          );
        }
      },
    });

    return () => {
      CFPaymentGatewayService.removeCallback();
    };
  }, [verifyPayment]);

  const startCashfreeCheckout = (order: CreatedOrder) => {
    const environment =
      order.environment === "PRODUCTION"
        ? CFEnvironment.PRODUCTION
        : CFEnvironment.SANDBOX;

    const session = new CFSession(
      order.paymentSessionId,
      order.orderId,
      environment,
    );

    const paymentModes = new CFPaymentComponentBuilder()
      .add(CFPaymentModes.CARD)
      .add(CFPaymentModes.UPI)
      .add(CFPaymentModes.NB)
      .add(CFPaymentModes.WALLET)
      .add(CFPaymentModes.PAY_LATER)
      .build();

    // const theme = new CFThemeBuilder()
    //   .setNavigationBarBackgroundColor("#050505")
    //   .setNavigationBarTextColor("#FFFFFF")
    //   .setButtonBackgroundColor("#00F5D4")
    //   .setButtonTextColor("#050505")
    //   .setPrimaryTextColor("#FFFFFF")
    //   .setSecondaryTextColor("#777777")
    //   .build();
    const theme = new CFThemeBuilder()
      .setNavigationBarBackgroundColor("#050505")
      .setNavigationBarTextColor("#FFFFFF")
      .setButtonBackgroundColor("#00F5D4")
      .setButtonTextColor("#050505")
      .setPrimaryTextColor("#111111")
      .setSecondaryTextColor("#666666")
      .build();

    const dropPayment = new CFDropCheckoutPayment(session, paymentModes, theme);

    CFPaymentGatewayService.doPayment(dropPayment);
  };

  const handlePay = async () => {
    if (isPaying || processingRef.current) return;

    // If a previous payment is pending, verify that order first.
    if (orderRef.current) {
      await verifyPayment(orderRef.current.orderId);
      return;
    }

    if (!gym?._id || !passType) {
      Alert.alert("Missing details", "Gym or pass details are missing.");
      return;
    }

    try {
      setIsPaying(true);

      const token = await AsyncStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in before making a payment.");
      }

      // Do not send price or vendor ID from the app.
      // The backend reads both from the database.
      const response = await fetch(`${API_BASE_URL}/payment/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          environment:
            process.env.CASHFREE_ENV?.toLowerCase() === "production"
              ? "PRODUCTION"
              : "SANDBOX",
        },
        body: JSON.stringify({
          gymId: gym._id,
          passType,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not create Cashfree order.");
      }

      const order: CreatedOrder = {
        orderId: result.orderId,
        paymentSessionId: result.paymentSessionId,
        amount: Number(result.amount),
        gymName: result.gymName,
        passType: result.passType,
        environment: result.environment,
      };

      if (
        !order.orderId ||
        !order.paymentSessionId ||
        !Number.isFinite(order.amount)
      ) {
        throw new Error("Cashfree returned incomplete order details.");
      }

      orderRef.current = order;
      setDisplayPrice(String(order.amount));

      startCashfreeCheckout(order);
    } catch (error: any) {
      console.error("Cashfree checkout error:", error);

      Alert.alert(
        "Unable to start payment",
        error.message || "Please try again.",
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
        disabled={isPaying}
        style={{
          width: 46,
          height: 46,
          borderRadius: 23,
          backgroundColor: "#111",
          alignItems: "center",
          justifyContent: "center",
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
          style={{
            color: "white",
            fontSize: 24,
            fontWeight: "bold",
            marginTop: 20,
          }}
        >
          {gymName}
        </Text>

        <Text style={{ color: "#777", marginTop: 8, fontSize: 15 }}>
          {passType.charAt(0).toUpperCase() + passType.slice(1)} pass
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
          <Text style={{ color: "#777", fontSize: 15 }}>Pass price</Text>

          <Text
            style={{
              color: "#00F5D4",
              fontSize: 30,
              fontWeight: "bold",
            }}
          >
            ₹{displayPrice}
          </Text>
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <TouchableOpacity
        onPress={handlePay}
        disabled={isPaying}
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
          <ActivityIndicator color="#777" />
        ) : (
          <Ionicons name="card-outline" size={20} color="#050505" />
        )}

        <Text
          style={{
            color: isPaying ? "#777" : "#050505",
            fontWeight: "bold",
            marginLeft: 8,
            fontSize: 16,
          }}
        >
          {isPaying
            ? "Checking..."
            : pendingVerification
              ? "Check Payment Status"
              : `Pay ₹${displayPrice}`}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// import { Ionicons } from "@expo/vector-icons";
// import { router, useLocalSearchParams } from "expo-router";
// import { useState } from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// import { createPass } from "../backend/middleware/passMiddleware";

// const formatPeriod = (period?: string) => {
//   if (!period) return "Pass";
//   return period.charAt(0).toUpperCase() + period.slice(1);
// };

// export default function Payment() {
//   const params = useLocalSearchParams<{
//     gym?: string;
//     planName?: string;
//     price?: string;
//   }>();

//   const gym = typeof params.gym === "string" ? JSON.parse(params.gym) : {};

//   const [isCreating, setIsCreating] = useState(false);

//   const gymName = gym?.gymName || "Selected Gym";
//   const passPeriod = formatPeriod(params.planName);
//   const price = params.price || "0";

//   const createMyPass = async () => {
//     if (isCreating) return;

//     if (!gym?._id || !params.planName) {
//       Alert.alert("Missing details", "Gym or pass details are missing.");
//       return;
//     }

//     try {
//       setIsCreating(true);

//       const pass = await createPass({
//         gymId: gym._id,
//         passType: params.planName.toLowerCase(),
//       });

//       if (!pass?._id) {
//         throw new Error("Pass could not be created");
//       }

//       router.replace({
//         pathname: "/qr-pass",
//         params: {
//           passId: pass._id,
//         },
//       });
//     } catch (error) {
//       console.error("Pass creation error:", error);

//       Alert.alert("Unable to create pass", "Please try again.");
//     } finally {
//       setIsCreating(false);
//     }
//   };

//   return (
//     <SafeAreaView
//       style={{
//         flex: 1,
//         backgroundColor: "#050505",
//         padding: 20,
//       }}
//     >
//       <TouchableOpacity
//         onPress={() => router.back()}
//         style={{
//           width: 46,
//           height: 46,
//           borderRadius: 23,
//           backgroundColor: "#111",
//           alignItems: "center",
//           justifyContent: "center",
//         }}
//       >
//         <Ionicons name="chevron-back" size={24} color="white" />
//       </TouchableOpacity>

//       <View style={{ marginTop: 32 }}>
//         <Text
//           style={{
//             color: "white",
//             fontSize: 34,
//             fontWeight: "bold",
//           }}
//         >
//           Your Pass
//         </Text>

//         <Text
//           style={{
//             color: "#777",
//             marginTop: 8,
//             fontSize: 15,
//           }}
//         >
//           Review your selected gym and pass.
//         </Text>
//       </View>

//       <View
//         style={{
//           marginTop: 34,
//           backgroundColor: "#111",
//           borderRadius: 28,
//           padding: 22,
//           borderWidth: 1,
//           borderColor: "rgba(0,245,212,0.16)",
//         }}
//       >
//         <View
//           style={{
//             width: 54,
//             height: 54,
//             borderRadius: 27,
//             backgroundColor: "rgba(0,245,212,0.12)",
//             alignItems: "center",
//             justifyContent: "center",
//           }}
//         >
//           <Ionicons name="fitness" size={25} color="#00F5D4" />
//         </View>

//         <Text
//           style={{
//             color: "white",
//             fontSize: 24,
//             fontWeight: "bold",
//             marginTop: 20,
//           }}
//         >
//           {gymName}
//         </Text>

//         <Text
//           style={{
//             color: "#777",
//             marginTop: 8,
//             fontSize: 15,
//           }}
//         >
//           {passPeriod} pass
//         </Text>

//         <View
//           style={{
//             marginTop: 28,
//             paddingTop: 22,
//             borderTopWidth: 1,
//             borderTopColor: "rgba(255,255,255,0.08)",
//             flexDirection: "row",
//             justifyContent: "space-between",
//             alignItems: "center",
//           }}
//         >
//           <Text style={{ color: "#777", fontSize: 15 }}>Pass price</Text>

//           <Text
//             style={{
//               color: "#00F5D4",
//               fontSize: 30,
//               fontWeight: "bold",
//             }}
//           >
//             ₹{price}
//           </Text>
//         </View>
//       </View>

//       <View style={{ flex: 1 }} />

//       <TouchableOpacity
//         onPress={createMyPass}
//         disabled={isCreating}
//         style={{
//           backgroundColor: isCreating ? "#1A1A1A" : "#00F5D4",
//           paddingVertical: 18,
//           borderRadius: 20,
//           alignItems: "center",
//           justifyContent: "center",
//           flexDirection: "row",
//         }}
//       >
//         {isCreating ? (
//           <ActivityIndicator color="#777" />
//         ) : (
//           <Ionicons name="qr-code" size={20} color="#050505" />
//         )}

//         <Text
//           style={{
//             color: isCreating ? "#777" : "#050505",
//             fontWeight: "bold",
//             marginLeft: 8,
//             fontSize: 16,
//           }}
//         >
//           {isCreating ? "Creating Pass..." : "Generate My Pass"}
//         </Text>
//       </TouchableOpacity>
//     </SafeAreaView>
//   );
// }

// // // import { Ionicons } from "@expo/vector-icons";
// // // import { router, useLocalSearchParams } from "expo-router";
// // // import { useState } from "react";
// // // import {
// // //   ActivityIndicator,
// // //   Alert,
// // //   Text,
// // //   TouchableOpacity,
// // //   View,
// // // } from "react-native";
// // // import { SafeAreaView } from "react-native-safe-area-context";
// // // import { createPass } from "../backend/middleware/passMiddleware";

// // // const formatPeriod = (period?: string) => {
// // //   if (!period) {
// // //     return "Pass";
// // //   }

// // //   return period.charAt(0).toUpperCase() + period.slice(1);
// // // };

// // // export default function Payment() {
// // //   const params = useLocalSearchParams<{
// // //     gym?: string;
// // //     planId?: string;
// // //     planName?: string;
// // //     price?: string;
// // //   }>();

// // //   const gym = typeof params.gym === "string" ? JSON.parse(params.gym) : {};

// // //   console.log("Entire gym object:", gym);

// // //   const [isPaying, setIsPaying] = useState(false);

// // //   const gymName =
// // //     typeof gym.gymName === "string" && gym.gymName.trim()
// // //       ? gym.gymName
// // //       : "Selected Gym";

// // //   const passPeriod =
// // //     typeof params.planName === "string"
// // //       ? formatPeriod(params.planName)
// // //       : "Pass";

// // //   const price = typeof params.price === "string" ? params.price : "0";

// // //   const completePayment = async () => {
// // //     if (isPaying) {
// // //       return;
// // //     }
// // //     try {
// // //       setIsPaying(true);

// // //       const pass = await createPass({
// // //         gymId: gym._id,
// // //         passType: params.planName?.toLowerCase(),
// // //       });

// // //       console.log("pass is", pass);
// // //       if (pass) {
// // //         router.replace({
// // //           pathname: "/qr-pass",
// // //           params: {
// // //             passId: pass?._id,
// // //           },
// // //         });
// // //       } else {
// // //         Alert.alert("We could not create your pass. Please try again.");
// // //       }
// // //     } catch (error) {
// // //       console.log(error);

// // //       Alert.alert(
// // //         "Payment failed",
// // //         "We could not create your pass. Please try again.",
// // //       );
// // //     } finally {
// // //       setIsPaying(false);
// // //     }
// // //   };

// // //   return (
// // //     <SafeAreaView
// // //       style={{
// // //         flex: 1,
// // //         backgroundColor: "#050505",
// // //         padding: 20,
// // //       }}
// // //     >
// // //       <TouchableOpacity
// // //         onPress={() => router.back()}
// // //         activeOpacity={0.85}
// // //         style={{
// // //           width: 46,
// // //           height: 46,
// // //           borderRadius: 23,
// // //           backgroundColor: "#111",
// // //           alignItems: "center",
// // //           justifyContent: "center",
// // //           borderWidth: 1,
// // //           borderColor: "rgba(255,255,255,0.06)",
// // //         }}
// // //       >
// // //         <Ionicons name="chevron-back" size={24} color="white" />
// // //       </TouchableOpacity>

// // //       <View style={{ marginTop: 32 }}>
// // //         <Text
// // //           style={{
// // //             color: "white",
// // //             fontSize: 34,
// // //             fontWeight: "bold",
// // //           }}
// // //         >
// // //           Payment
// // //         </Text>

// // //         <Text
// // //           style={{
// // //             color: "#777",
// // //             marginTop: 8,
// // //             fontSize: 15,
// // //           }}
// // //         >
// // //           Review your pass before completing payment.
// // //         </Text>
// // //       </View>

// // //       <View
// // //         style={{
// // //           marginTop: 34,
// // //           backgroundColor: "#111",
// // //           borderRadius: 28,
// // //           padding: 22,
// // //           borderWidth: 1,
// // //           borderColor: "rgba(0,245,212,0.16)",
// // //         }}
// // //       >
// // //         <View
// // //           style={{
// // //             width: 54,
// // //             height: 54,
// // //             borderRadius: 27,
// // //             backgroundColor: "rgba(0,245,212,0.12)",
// // //             alignItems: "center",
// // //             justifyContent: "center",
// // //           }}
// // //         >
// // //           <Ionicons name="fitness" size={25} color="#00F5D4" />
// // //         </View>

// // //         <Text
// // //           numberOfLines={1}
// // //           style={{
// // //             color: "white",
// // //             fontSize: 24,
// // //             fontWeight: "bold",
// // //             marginTop: 20,
// // //           }}
// // //         >
// // //           {gymName}
// // //         </Text>

// // //         <Text
// // //           style={{
// // //             color: "#777",
// // //             marginTop: 8,
// // //             fontSize: 15,
// // //             textTransform: "capitalize",
// // //           }}
// // //         >
// // //           {passPeriod} pass
// // //         </Text>

// // //         <View
// // //           style={{
// // //             marginTop: 28,
// // //             paddingTop: 22,
// // //             borderTopWidth: 1,
// // //             borderTopColor: "rgba(255,255,255,0.08)",
// // //             flexDirection: "row",
// // //             justifyContent: "space-between",
// // //             alignItems: "center",
// // //           }}
// // //         >
// // //           <Text
// // //             style={{
// // //               color: "#777",
// // //               fontSize: 15,
// // //             }}
// // //           >
// // //             Amount
// // //           </Text>

// // //           <Text
// // //             style={{
// // //               color: "#00F5D4",
// // //               fontSize: 30,
// // //               fontWeight: "bold",
// // //             }}
// // //           >
// // //             ₹{price}
// // //           </Text>
// // //         </View>
// // //       </View>

// // //       <View style={{ flex: 1 }} />

// // //       <TouchableOpacity
// // //         onPress={completePayment}
// // //         disabled={isPaying}
// // //         activeOpacity={isPaying ? 1 : 0.85}
// // //         style={{
// // //           backgroundColor: isPaying ? "#1A1A1A" : "#00F5D4",
// // //           paddingVertical: 18,
// // //           borderRadius: 20,
// // //           alignItems: "center",
// // //           justifyContent: "center",
// // //           flexDirection: "row",
// // //         }}
// // //       >
// // //         {isPaying ? (
// // //           <ActivityIndicator size="small" color="#777" />
// // //         ) : (
// // //           <Ionicons name="lock-closed" size={20} color="#050505" />
// // //         )}

// // //         <Text
// // //           style={{
// // //             color: isPaying ? "#777" : "#050505",
// // //             fontWeight: "bold",
// // //             marginLeft: 8,
// // //             fontSize: 16,
// // //           }}
// // //         >
// // //           {isPaying ? "Creating Pass..." : `Pay ₹${price}`}
// // //         </Text>
// // //       </TouchableOpacity>
// // //     </SafeAreaView>
// // //   );
// // // }
// // import { Ionicons } from "@expo/vector-icons";
// // import { router, useLocalSearchParams } from "expo-router";
// // import { useState } from "react";
// // import {
// //   ActivityIndicator,
// //   Alert,
// //   Text,
// //   TouchableOpacity,
// //   View,
// // } from "react-native";
// // import RazorpayCheckout from "react-native-razorpay";

// // import { SafeAreaView } from "react-native-safe-area-context";

// // import { createPass } from "../backend/middleware/passMiddleware";
// // import {
// //   createPaymentOrder,
// //   verifyPayment,
// // } from "../backend/services/paymentService";

// // const formatPeriod = (period?: string) => {
// //   if (!period) {
// //     return "Pass";
// //   }

// //   return period.charAt(0).toUpperCase() + period.slice(1);
// // };

// // export default function Payment() {
// //   const params = useLocalSearchParams<{
// //     gym?: string;
// //     planId?: string;
// //     planName?: string;
// //     price?: string;
// //   }>();

// //   const gym = typeof params.gym === "string" ? JSON.parse(params.gym) : {};

// //   console.log("Entire gym object:", gym);

// //   const [isPaying, setIsPaying] = useState(false);

// //   const gymName =
// //     typeof gym.gymName === "string" && gym.gymName.trim()
// //       ? gym.gymName
// //       : "Selected Gym";

// //   const passPeriod =
// //     typeof params.planName === "string"
// //       ? formatPeriod(params.planName)
// //       : "Pass";

// //   const price = typeof params.price === "string" ? params.price : "0";

// //   const completePayment = async () => {
// //     if (isPaying) {
// //       return;
// //     }

// //     try {
// //       setIsPaying(true);

// //       const amount = Number(price);

// //       if (!amount || amount <= 0) {
// //         Alert.alert("Invalid amount", "The pass price is invalid.");
// //         return;
// //       }

// //       if (!gym?._id) {
// //         Alert.alert("Gym missing", "We could not identify the selected gym.");
// //         return;
// //       }

// //       if (!params.planName) {
// //         Alert.alert("Pass missing", "We could not identify the selected pass.");
// //         return;
// //       }

// //       // ------------------------------------------------
// //       // STEP 1: CREATE RAZORPAY ORDER
// //       // ------------------------------------------------

// //       console.log("Creating Razorpay order...");

// //       const orderResponse = await createPaymentOrder(amount);

// //       console.log("Razorpay order:", orderResponse);

// //       if (!orderResponse?.success || !orderResponse?.order) {
// //         throw new Error("Could not create payment order");
// //       }

// //       const order = orderResponse.order;

// //       // ------------------------------------------------
// //       // STEP 2: OPEN RAZORPAY CHECKOUT
// //       // ------------------------------------------------

// //       const razorpayOptions = {
// //         description: `${passPeriod} pass - ${gymName}`,
// //         // image: "https://your-domain.com/logo.png",

// //         currency: "INR",

// //         key: orderResponse.keyId,

// //         amount: order.amount,

// //         name: "GymPass",

// //         order_id: order.id,

// //         prefill: {
// //           name: "",
// //           email: "",
// //           contact: "",
// //         },

// //         theme: {
// //           color: "#00F5D4",
// //         },
// //       };

// //       console.log("Opening Razorpay checkout...");

// //       const paymentResponse = await RazorpayCheckout.open(razorpayOptions);

// //       console.log("Razorpay payment response:", paymentResponse);

// //       // ------------------------------------------------
// //       // STEP 3: VERIFY PAYMENT ON BACKEND
// //       // ------------------------------------------------

// //       const verification = await verifyPayment({
// //         razorpay_order_id: paymentResponse.razorpay_order_id,

// //         razorpay_payment_id: paymentResponse.razorpay_payment_id,

// //         razorpay_signature: paymentResponse.razorpay_signature,
// //       });

// //       console.log("Payment verification:", verification);

// //       if (!verification?.success) {
// //         throw new Error("Payment verification failed");
// //       }

// //       // ------------------------------------------------
// //       // STEP 4: ONLY NOW CREATE THE PASS
// //       // ------------------------------------------------

// //       console.log("Payment successful. Creating pass...");

// //       const pass = await createPass({
// //         gymId: gym._id,
// //         passType: params.planName?.toLowerCase(),
// //       });

// //       console.log("Created pass:", pass);

// //       if (!pass) {
// //         Alert.alert(
// //           "Payment successful",
// //           "Your payment was successful, but we could not create your pass. Please contact support.",
// //         );
// //         return;
// //       }

// //       // ------------------------------------------------
// //       // STEP 5: GO TO QR SCREEN
// //       // ------------------------------------------------

// //       router.replace({
// //         pathname: "/qr-pass",
// //         params: {
// //           passId: pass._id,
// //         },
// //       });
// //     } catch (error: any) {
// //       console.log("Payment error:", error);

// //       // User closed Razorpay
// //       if (error?.code === 0 || error?.description === "Payment cancelled") {
// //         Alert.alert("Payment cancelled", "Your pass was not created.");
// //         return;
// //       }

// //       Alert.alert(
// //         "Payment failed",
// //         error?.description ||
// //           "We could not complete your payment. Your pass was not created.",
// //       );
// //     } finally {
// //       setIsPaying(false);
// //     }
// //   };

// //   return (
// //     <SafeAreaView
// //       style={{
// //         flex: 1,
// //         backgroundColor: "#050505",
// //         padding: 20,
// //       }}
// //     >
// //       <TouchableOpacity
// //         onPress={() => router.back()}
// //         activeOpacity={0.85}
// //         style={{
// //           width: 46,
// //           height: 46,
// //           borderRadius: 23,
// //           backgroundColor: "#111",
// //           alignItems: "center",
// //           justifyContent: "center",
// //           borderWidth: 1,
// //           borderColor: "rgba(255,255,255,0.06)",
// //         }}
// //       >
// //         <Ionicons name="chevron-back" size={24} color="white" />
// //       </TouchableOpacity>

// //       <View style={{ marginTop: 32 }}>
// //         <Text
// //           style={{
// //             color: "white",
// //             fontSize: 34,
// //             fontWeight: "bold",
// //           }}
// //         >
// //           Payment
// //         </Text>

// //         <Text
// //           style={{
// //             color: "#777",
// //             marginTop: 8,
// //             fontSize: 15,
// //           }}
// //         >
// //           Review your pass before completing payment.
// //         </Text>
// //       </View>

// //       <View
// //         style={{
// //           marginTop: 34,
// //           backgroundColor: "#111",
// //           borderRadius: 28,
// //           padding: 22,
// //           borderWidth: 1,
// //           borderColor: "rgba(0,245,212,0.16)",
// //         }}
// //       >
// //         <View
// //           style={{
// //             width: 54,
// //             height: 54,
// //             borderRadius: 27,
// //             backgroundColor: "rgba(0,245,212,0.12)",
// //             alignItems: "center",
// //             justifyContent: "center",
// //           }}
// //         >
// //           <Ionicons name="fitness" size={25} color="#00F5D4" />
// //         </View>

// //         <Text
// //           numberOfLines={1}
// //           style={{
// //             color: "white",
// //             fontSize: 24,
// //             fontWeight: "bold",
// //             marginTop: 20,
// //           }}
// //         >
// //           {gymName}
// //         </Text>

// //         <Text
// //           style={{
// //             color: "#777",
// //             marginTop: 8,
// //             fontSize: 15,
// //             textTransform: "capitalize",
// //           }}
// //         >
// //           {passPeriod} pass
// //         </Text>

// //         <View
// //           style={{
// //             marginTop: 28,
// //             paddingTop: 22,
// //             borderTopWidth: 1,
// //             borderTopColor: "rgba(255,255,255,0.08)",
// //             flexDirection: "row",
// //             justifyContent: "space-between",
// //             alignItems: "center",
// //           }}
// //         >
// //           <Text
// //             style={{
// //               color: "#777",
// //               fontSize: 15,
// //             }}
// //           >
// //             Amount
// //           </Text>

// //           <Text
// //             style={{
// //               color: "#00F5D4",
// //               fontSize: 30,
// //               fontWeight: "bold",
// //             }}
// //           >
// //             ₹{price}
// //           </Text>
// //         </View>
// //       </View>

// //       <View style={{ flex: 1 }} />

// //       <TouchableOpacity
// //         onPress={completePayment}
// //         disabled={isPaying}
// //         activeOpacity={isPaying ? 1 : 0.85}
// //         style={{
// //           backgroundColor: isPaying ? "#1A1A1A" : "#00F5D4",
// //           paddingVertical: 18,
// //           borderRadius: 20,
// //           alignItems: "center",
// //           justifyContent: "center",
// //           flexDirection: "row",
// //         }}
// //       >
// //         {isPaying ? (
// //           <ActivityIndicator size="small" color="#777" />
// //         ) : (
// //           <Ionicons name="lock-closed" size={20} color="#050505" />
// //         )}

// //         <Text
// //           style={{
// //             color: isPaying ? "#777" : "#050505",
// //             fontWeight: "bold",
// //             marginLeft: 8,
// //             fontSize: 16,
// //           }}
// //         >
// //           {isPaying ? "Processing Payment..." : `Pay ₹${price}`}
// //         </Text>
// //       </TouchableOpacity>
// //     </SafeAreaView>
// //   );
// // }
