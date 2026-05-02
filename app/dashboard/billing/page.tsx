"use client";

import { useState } from "react";
import useSWR, { mutate } from "swr";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { billingClient } from "@/lib/billing";
import { ApiError } from "@/lib/api";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function formatPrice(amount: number): string {
  if (amount === 0) return "₹0";
  return `₹${amount.toLocaleString("en-IN")}`;
}

async function ensureRazorpayLoaded(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Unable to load Razorpay Checkout"));
    document.body.appendChild(script);
  });

  return Boolean(window.Razorpay);
}

export default function DashboardBillingPage() {
  const { data: usage, isLoading: usageLoading, error: usageError } = useSWR("billing-usage", () => billingClient.getUsage());
  const { data: plans, isLoading: plansLoading } = useSWR("billing-plans", () => billingClient.getPlans());
  const [checkingOut, setCheckingOut] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const currentPlan = plans?.plans.find((plan) => plan.code === usage?.plan_code) ?? null;

  async function handleCheckout(planCode: string) {
    setCheckoutError(null);
    setCheckingOut(planCode);
    try {
      const loaded = await ensureRazorpayLoaded();
      if (!loaded || !window.Razorpay) {
        throw new Error("Razorpay Checkout failed to load. Please refresh and try again.");
      }

      const order = await billingClient.createOrder(planCode);
      const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!key) {
        throw new Error("Missing NEXT_PUBLIC_RAZORPAY_KEY_ID for checkout.");
      }

      const checkout = new window.Razorpay({
        key,
        amount: order.amount_paise,
        currency: order.currency,
        name: "Proofly",
        description: `Upgrade to ${planCode}`,
        order_id: order.order_id,
        handler: async (response: Record<string, string>) => {
          await billingClient.verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            plan_code: planCode,
          });
          await mutate("billing-usage");
        },
        theme: { color: "#6366f1" },
      });

      checkout.open();
    } catch (error) {
      if (error instanceof ApiError) {
        setCheckoutError(error.message);
      } else {
        setCheckoutError(error instanceof Error ? error.message : "Checkout failed. Please try again.");
      }
    } finally {
      setCheckingOut(null);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Plan</h1>
        <p className="text-sm text-muted-foreground">Plan controls for your studio only. Client galleries never show pricing or upgrade prompts.</p>
      </div>

      {usageError ? (
        <Card className="border-red-500/30 bg-red-500/10 text-foreground">
          <CardContent className="p-5 text-sm">We could not load billing usage right now. Please refresh.</CardContent>
        </Card>
      ) : null}

      {checkoutError ? (
        <Card className="border-red-500/30 bg-red-500/10 text-foreground">
          <CardContent className="p-5 text-sm">{checkoutError}</CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border bg-card text-foreground">
          <CardContent className="space-y-2 p-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Current Plan</p>
            <p className="text-xl font-semibold">{usageLoading ? "Loading..." : currentPlan?.name ?? usage?.plan_code ?? "Trial"}</p>
            <p className="text-sm text-muted-foreground">{currentPlan?.best_for ?? "Built for photographer workflows."}</p>
            <p className="text-xs text-muted-foreground">{plans?.trial_policy ?? "14 days or 1 event, whichever comes first."}</p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card text-foreground">
          <CardContent className="space-y-2 p-5">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Usage Snapshot</p>
            <ul className="space-y-1 text-sm text-foreground/80">
              <li>Active events: {usage?.active_events ?? 0}</li>
              <li>Total images: {usage?.total_images ?? 0}</li>
              <li>Invites created: {usage?.total_invites ?? 0}</li>
              <li>
                Selector sessions: {usage?.used_selector_sessions ?? 0}
                {usage ? ` / ${usage.selector_session_limit}` : ""}
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border bg-card text-foreground">
        <CardContent className="space-y-3 p-5">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Upgrade Options (+18% GST)</p>
          {plansLoading ? (
            <p className="text-sm text-muted-foreground">Loading plans...</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {plans?.plans
                .filter((plan) => plan.code !== usage?.plan_code && plan.price_inr > 0)
                .slice(0, 3)
                .map((plan) => (
                  <div key={plan.code} className="rounded-xl border border-border bg-muted/30 p-4">
                    <p className="text-sm font-semibold">{plan.name}</p>
                    <p className="text-lg font-bold">{formatPrice(plan.price_inr)}</p>
                    <p className="text-xs text-muted-foreground">{plan.best_for}</p>
                    <Button
                      className="mt-3 h-9 w-full rounded-lg"
                      disabled={checkingOut === plan.code}
                      onClick={() => handleCheckout(plan.code)}
                    >
                      {checkingOut === plan.code ? "Opening checkout..." : "Upgrade"}
                    </Button>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
