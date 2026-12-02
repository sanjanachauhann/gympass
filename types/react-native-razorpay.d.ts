declare module "react-native-razorpay" {
  export interface RazorpayOptions {
    description?: string;
    image?: string;
    currency?: string;
    key: string;
    amount: number;
    name: string;
    order_id?: string;

    prefill?: {
      name?: string;
      email?: string;
      contact?: string;
    };

    notes?: {
      [key: string]: string;
    };

    theme?: {
      color?: string;
    };

    modal?: {
      ondismiss?: () => void;
      confirm_close?: boolean;
      animation?: boolean;
    };
  }

  export interface RazorpayPaymentResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }

  const RazorpayCheckout: {
    open(options: RazorpayOptions): Promise<RazorpayPaymentResponse>;

    on(event: string, callback: (data: any) => void): void;

    clear(): void;
  };

  export default RazorpayCheckout;
}
