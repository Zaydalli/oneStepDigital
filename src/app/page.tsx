import type { Metadata } from "next";
import HomePage from "@/components/HomePage";
import JsonLd from "@/components/JsonLd";
import { organization, siteUrl } from "@/lib/portfolio";

export const metadata: Metadata = {
  alternates: { canonical: siteUrl },
};

export default function Page() {
  return (
    <>
      <JsonLd data={organization} />
      <HomePage />
    </>
  );
}
