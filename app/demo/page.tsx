import type { Metadata } from "next";
import { DemoPage } from "@/components/site/marketing-pages";

export const metadata: Metadata = {
  title: "Demo gallery | Proofly",
  description: "Preview the Proofly workflow with uploads, selections, comments, exports, and folder creation.",
};

export default function Page() {
  return <DemoPage />;
}
