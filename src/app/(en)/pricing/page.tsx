import { PricingScreen, pricingMetadata } from "@/components/pricing";

export const revalidate = false;
export const generateMetadata = () => pricingMetadata("en-gb");
export default function Page() {
  return <PricingScreen locale="en-gb" />;
}
