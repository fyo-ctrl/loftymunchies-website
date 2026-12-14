import { PricingScreen, pricingMetadata } from "@/components/pricing";

export const revalidate = false;
export const generateMetadata = () => pricingMetadata("pt-pt");
export default function Page() {
  return <PricingScreen locale="pt-pt" />;
}
