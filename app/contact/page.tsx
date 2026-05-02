import type { Metadata } from "next";
import { ContactPage } from "@/components/site/marketing-pages";

export const metadata: Metadata = {
  title: "Contact | Proofly",
  description: "Book a demo or start free to see how Proofly removes selection chaos.",
};

export default function Page() {
  return <ContactPage />;
}
