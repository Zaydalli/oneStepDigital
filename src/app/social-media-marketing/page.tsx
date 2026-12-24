import SocialMarketingPage from "@/components/SocialMarketingPage";
import { marketingMetadata } from "@/lib/social-marketing";
export const metadata = marketingMetadata("en");
export default function Page() { return <SocialMarketingPage lang="en"/>; }
