import type { Metadata } from "next";
import { SecurityPage } from "@/components/site/marketing-pages";

export const metadata: Metadata = {
  title: "Security | Proofly",
  description: "Private galleries, local originals, and watermark-first proofing for photographers.",
};

export default function Page() {
  return <SecurityPage />;
}
