import type { Metadata } from "next";
import { HowItWorksPage } from "@/components/site/marketing-pages";

export const metadata: Metadata = {
  title: "How it works | Proofly",
  description: "See the full photo proofing workflow from preview upload to ready folder creation.",
};

export default function Page() {
  return <HowItWorksPage />;
}
