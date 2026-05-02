import { apiClient } from "@/lib/api";
import type { BillingPlansResponse, CheckoutOrder, PaymentStatus, UsageSummary } from "@/types";

export const billingClient = {
  getPlans(): Promise<BillingPlansResponse> {
    return apiClient.get<BillingPlansResponse>("/v1/billing/plans");
  },
  getUsage(): Promise<UsageSummary> {
    return apiClient.get<UsageSummary>("/v1/billing/usage");
  },
  createOrder(planCode: string): Promise<CheckoutOrder> {
    return apiClient.post<CheckoutOrder>("/v1/billing/checkout/order", { plan_code: planCode, period: "one_time" });
  },
  verifyPayment(payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    plan_code: string;
  }): Promise<PaymentStatus> {
    return apiClient.post<PaymentStatus>("/v1/billing/checkout/verify", payload);
  },
};
