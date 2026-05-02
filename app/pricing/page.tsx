import type { Metadata } from "next";
import { PricingPage } from "@/components/site/marketing-pages";

export const metadata: Metadata = {
  title: "Pricing | Proofly",
  description: "Simple pricing for photographers, studios, and agencies.",
};

export default function Page() {
  return <PricingPage />;
}
