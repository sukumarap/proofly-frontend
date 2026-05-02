import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Proofly",
  description: "How Proofly handles photographer and client data.",
};

const businessName = process.env.NEXT_PUBLIC_LEGAL_BUSINESS_NAME || "Proofly";
const supportEmail = process.env.NEXT_PUBLIC_LEGAL_SUPPORT_EMAIL || "support@proofly.app";

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12 text-slate-100">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="mt-3 text-sm text-slate-400">Effective date: May 2, 2026</p>

      <section className="mt-8 space-y-4 text-sm leading-7 text-slate-200">
        <p>
          {businessName} processes photographer account data, project metadata, invite metadata, and preview object keys required to run photo-selection workflows.
        </p>
        <p>
          We do not store RAW originals in backend databases. Upload and delivery workflows rely on storage keys and presigned URLs.
        </p>
        <p>
          Client viewers are not billed by Proofly. Their access activity may be logged for gallery/session security and service reliability.
        </p>
        <p>
          You can request data export or deletion by contacting {supportEmail}. Operational logs may be retained for security, fraud prevention, and legal compliance.
        </p>
      </section>
    </main>
  );
}
