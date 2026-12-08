import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { createPass } from "../backend/middleware/passMiddleware";

const formatPeriod = (period?: string) => {
  if (!period) return "Pass";
  return period.charAt(0).toUpperCase() + period.slice(1);
};

export default function Payment() {
  const params = useLocalSearchParams<{
    gym?: string;
    planName?: string;
    price?: string;
  }>();

  const gym = typeof params.gym === "string" ? JSON.parse(params.gym) : {};

  const [isCreating, setIsCreating] = useState(false);

  const gymName = gym?.gymName || "Selected Gym";
  const passPeriod = formatPeriod(params.planName);
  const price = params.price || "0";

  const createMyPass = async () => {
    if (isCreating) return;

    if (!gym?._id || !params.planName) {
      Alert.alert("Missing details", "Gym or pass details are missing.");
      return;
    }

    try {
      setIsCreating(true);

      const pass = await createPass({
        gymId: gym._id,
        passType: params.planName.toLowerCase(),
      });

      if (!pass?._id) {
        throw new Error("Pass could not be created");
      }

      router.replace({
        pathname: "/qr-pass",
        params: {
          passId: pass._id,
        },
      });
    } catch (error) {
      console.error("Pass creation error:", error);

      Alert.alert("Unable to create pass", "Please try again.");
    } finally {
      setIsCreating(false);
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
          Your Pass
        </Text>

        <Text
          style={{
            color: "#777",
            marginTop: 8,
            fontSize: 15,
          }}
        >
          Review your selected gym and pass.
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

        <Text
          style={{
            color: "#777",
            marginTop: 8,
            fontSize: 15,
          }}
        >
          {passPeriod} pass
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
            ₹{price}
          </Text>
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <TouchableOpacity
        onPress={createMyPass}
        disabled={isCreating}
        style={{
          backgroundColor: isCreating ? "#1A1A1A" : "#00F5D4",
          paddingVertical: 18,
          borderRadius: 20,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
        }}
      >
        {isCreating ? (
          <ActivityIndicator color="#777" />
        ) : (
          <Ionicons name="qr-code" size={20} color="#050505" />
        )}

        <Text
          style={{
            color: isCreating ? "#777" : "#050505",
            fontWeight: "bold",
            marginLeft: 8,
            fontSize: 16,
          }}
        >
          {isCreating ? "Creating Pass..." : "Generate My Pass"}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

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
// // import { SafeAreaView } from "react-native-safe-area-context";
// // import { createPass } from "../backend/middleware/passMiddleware";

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

// //       const pass = await createPass({
// //         gymId: gym._id,
// //         passType: params.planName?.toLowerCase(),
// //       });

// //       console.log("pass is", pass);
// //       if (pass) {
// //         router.replace({
// //           pathname: "/qr-pass",
// //           params: {
// //             passId: pass?._id,
// //           },
// //         });
// //       } else {
// //         Alert.alert("We could not create your pass. Please try again.");
// //       }
// //     } catch (error) {
// //       console.log(error);

// //       Alert.alert(
// //         "Payment failed",
// //         "We could not create your pass. Please try again.",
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
// //           {isPaying ? "Creating Pass..." : `Pay ₹${price}`}
// //         </Text>
// //       </TouchableOpacity>
// //     </SafeAreaView>
// //   );
// // }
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
// import RazorpayCheckout from "react-native-razorpay";

// import { SafeAreaView } from "react-native-safe-area-context";

// import { createPass } from "../backend/middleware/passMiddleware";
// import {
//   createPaymentOrder,
//   verifyPayment,
// } from "../backend/services/paymentService";

// const formatPeriod = (period?: string) => {
//   if (!period) {
//     return "Pass";
//   }

//   return period.charAt(0).toUpperCase() + period.slice(1);
// };

// export default function Payment() {
//   const params = useLocalSearchParams<{
//     gym?: string;
//     planId?: string;
//     planName?: string;
//     price?: string;
//   }>();

//   const gym = typeof params.gym === "string" ? JSON.parse(params.gym) : {};

//   console.log("Entire gym object:", gym);

//   const [isPaying, setIsPaying] = useState(false);

//   const gymName =
//     typeof gym.gymName === "string" && gym.gymName.trim()
//       ? gym.gymName
//       : "Selected Gym";

//   const passPeriod =
//     typeof params.planName === "string"
//       ? formatPeriod(params.planName)
//       : "Pass";

//   const price = typeof params.price === "string" ? params.price : "0";

//   const completePayment = async () => {
//     if (isPaying) {
//       return;
//     }

//     try {
//       setIsPaying(true);

//       const amount = Number(price);

//       if (!amount || amount <= 0) {
//         Alert.alert("Invalid amount", "The pass price is invalid.");
//         return;
//       }

//       if (!gym?._id) {
//         Alert.alert("Gym missing", "We could not identify the selected gym.");
//         return;
//       }

//       if (!params.planName) {
//         Alert.alert("Pass missing", "We could not identify the selected pass.");
//         return;
//       }

//       // ------------------------------------------------
//       // STEP 1: CREATE RAZORPAY ORDER
//       // ------------------------------------------------

//       console.log("Creating Razorpay order...");

//       const orderResponse = await createPaymentOrder(amount);

//       console.log("Razorpay order:", orderResponse);

//       if (!orderResponse?.success || !orderResponse?.order) {
//         throw new Error("Could not create payment order");
//       }

//       const order = orderResponse.order;

//       // ------------------------------------------------
//       // STEP 2: OPEN RAZORPAY CHECKOUT
//       // ------------------------------------------------

//       const razorpayOptions = {
//         description: `${passPeriod} pass - ${gymName}`,
//         // image: "https://your-domain.com/logo.png",

//         currency: "INR",

//         key: orderResponse.keyId,

//         amount: order.amount,

//         name: "GymPass",

//         order_id: order.id,

//         prefill: {
//           name: "",
//           email: "",
//           contact: "",
//         },

//         theme: {
//           color: "#00F5D4",
//         },
//       };

//       console.log("Opening Razorpay checkout...");

//       const paymentResponse = await RazorpayCheckout.open(razorpayOptions);

//       console.log("Razorpay payment response:", paymentResponse);

//       // ------------------------------------------------
//       // STEP 3: VERIFY PAYMENT ON BACKEND
//       // ------------------------------------------------

//       const verification = await verifyPayment({
//         razorpay_order_id: paymentResponse.razorpay_order_id,

//         razorpay_payment_id: paymentResponse.razorpay_payment_id,

//         razorpay_signature: paymentResponse.razorpay_signature,
//       });

//       console.log("Payment verification:", verification);

//       if (!verification?.success) {
//         throw new Error("Payment verification failed");
//       }

//       // ------------------------------------------------
//       // STEP 4: ONLY NOW CREATE THE PASS
//       // ------------------------------------------------

//       console.log("Payment successful. Creating pass...");

//       const pass = await createPass({
//         gymId: gym._id,
//         passType: params.planName?.toLowerCase(),
//       });

//       console.log("Created pass:", pass);

//       if (!pass) {
//         Alert.alert(
//           "Payment successful",
//           "Your payment was successful, but we could not create your pass. Please contact support.",
//         );
//         return;
//       }

//       // ------------------------------------------------
//       // STEP 5: GO TO QR SCREEN
//       // ------------------------------------------------

//       router.replace({
//         pathname: "/qr-pass",
//         params: {
//           passId: pass._id,
//         },
//       });
//     } catch (error: any) {
//       console.log("Payment error:", error);

//       // User closed Razorpay
//       if (error?.code === 0 || error?.description === "Payment cancelled") {
//         Alert.alert("Payment cancelled", "Your pass was not created.");
//         return;
//       }

//       Alert.alert(
//         "Payment failed",
//         error?.description ||
//           "We could not complete your payment. Your pass was not created.",
//       );
//     } finally {
//       setIsPaying(false);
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
//         activeOpacity={0.85}
//         style={{
//           width: 46,
//           height: 46,
//           borderRadius: 23,
//           backgroundColor: "#111",
//           alignItems: "center",
//           justifyContent: "center",
//           borderWidth: 1,
//           borderColor: "rgba(255,255,255,0.06)",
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
//           Payment
//         </Text>

//         <Text
//           style={{
//             color: "#777",
//             marginTop: 8,
//             fontSize: 15,
//           }}
//         >
//           Review your pass before completing payment.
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
//           numberOfLines={1}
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
//             textTransform: "capitalize",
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
//           <Text
//             style={{
//               color: "#777",
//               fontSize: 15,
//             }}
//           >
//             Amount
//           </Text>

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
//         onPress={completePayment}
//         disabled={isPaying}
//         activeOpacity={isPaying ? 1 : 0.85}
//         style={{
//           backgroundColor: isPaying ? "#1A1A1A" : "#00F5D4",
//           paddingVertical: 18,
//           borderRadius: 20,
//           alignItems: "center",
//           justifyContent: "center",
//           flexDirection: "row",
//         }}
//       >
//         {isPaying ? (
//           <ActivityIndicator size="small" color="#777" />
//         ) : (
//           <Ionicons name="lock-closed" size={20} color="#050505" />
//         )}

//         <Text
//           style={{
//             color: isPaying ? "#777" : "#050505",
//             fontWeight: "bold",
//             marginLeft: 8,
//             fontSize: 16,
//           }}
//         >
//           {isPaying ? "Processing Payment..." : `Pay ₹${price}`}
//         </Text>
//       </TouchableOpacity>
//     </SafeAreaView>
//   );
// }
