import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | Proofly",
  description: "Proofly terms and conditions for photographer subscriptions and event packs.",
};

const businessName = process.env.NEXT_PUBLIC_LEGAL_BUSINESS_NAME || "Proofly";
const supportEmail = process.env.NEXT_PUBLIC_LEGAL_SUPPORT_EMAIL || "support@proofly.app";
const businessAddress = process.env.NEXT_PUBLIC_LEGAL_BUSINESS_ADDRESS || "Address will be updated before production launch.";

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12 text-slate-100">
      <h1 className="text-3xl font-bold">Terms & Conditions</h1>
      <p className="mt-3 text-sm text-slate-400">Effective date: May 2, 2026</p>

      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-200">
        <p>
          These Terms govern your use of {businessName}. Proofly is purchased by photographers/studios. Clients who open gallery links are access recipients and are not billed by us.
        </p>
        <p>
          You are responsible for lawful image rights, client communications, and invite distribution. You agree not to share abusive, illegal, or harmful content through the service.
        </p>
        <p>
          Pricing is displayed in INR and billed as base price + applicable taxes (including GST, where applicable). Event packs and subscription limits are described in the Pricing and Billing pages.
        </p>
        <p>
          Account-level limits may restrict new gallery sessions or uploads when capacity is reached. Client-facing error messages are intentionally limited to access guidance.
        </p>
        <p>
          For support, billing, or legal requests, contact {supportEmail}. Registered address: {businessAddress}
        </p>
      </section>
    </main>
  );
}
