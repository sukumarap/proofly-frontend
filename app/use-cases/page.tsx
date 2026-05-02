import type { Metadata } from "next";
import { UseCasesPage } from "@/components/site/marketing-pages";

export const metadata: Metadata = {
  title: "Use cases | Proofly",
  description: "Proofly for weddings, baby shoots, corporate work, fashion, and studios.",
};

export default function Page() {
  return <UseCasesPage />;
}
