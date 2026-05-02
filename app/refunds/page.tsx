import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund Policy | Proofly",
  description: "Refund and cancellation policy for Proofly plans and event packs.",
};

const supportEmail = process.env.NEXT_PUBLIC_LEGAL_SUPPORT_EMAIL || "support@proofly.app";

export default function RefundsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12 text-slate-100">
      <h1 className="text-3xl font-bold">Refund & Cancellation Policy</h1>
      <p className="mt-3 text-sm text-slate-400">Effective date: May 2, 2026</p>

      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-200">
        <p>
          Trial access is free. Paid event packs and subscriptions become active immediately after successful payment verification.
        </p>
        <p>
          Monthly subscriptions can be canceled to stop future renewals. Current billing period access remains active until the end of the paid term.
        </p>
        <p>
          Event-pack purchases are generally non-refundable once capacity is provisioned, except where required by applicable law.
        </p>
        <p>
          For payment disputes or exceptional refund requests, contact {supportEmail} with your order ID and organization name.
        </p>
      </section>
    </main>
  );
}
