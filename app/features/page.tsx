import type { Metadata } from "next";
import { FeaturesPage } from "@/components/site/marketing-pages";

export const metadata: Metadata = {
  title: "Features | Proofly",
  description: "Explore the features that remove WhatsApp chaos from the photographer selection workflow.",
};

export default function Page() {
  return <FeaturesPage />;
}
