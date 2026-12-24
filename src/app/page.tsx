import type { Metadata } from "next";
import HomePage from "@/components/HomePage";
import JsonLd from "@/components/JsonLd";
import { organization, siteUrl } from "@/lib/portfolio";

const title = "Social Media Marketing & AI Video Agency in Mogadishu, Somalia | OneStep Digital";
const description = "OneStep Digital helps Somali businesses grow with social media management, posters, filmed and AI videos, paid advertising and website development.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: siteUrl },
  openGraph: { title, description, url: siteUrl, siteName: "OneStep Digital", type: "website", images: ["/logo.webp"] },
  twitter: { card: "summary_large_image", title, description, images: ["/logo.webp"] },
};

export default function Page() {
  return (
    <>
      <JsonLd data={organization} />
      <HomePage />
    </>
  );
}
