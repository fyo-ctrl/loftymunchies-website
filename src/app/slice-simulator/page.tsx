import { SliceSimulator, getSlices } from "@slicemachine/adapter-next/simulator";
import { SliceZone } from "@prismicio/react";
import { components } from "../../../slices";
import { withLinkedData } from "@/lib/simulator";

// Live slice previews in the Prismic Page Builder load this route in an iframe and pass the slice as `state`.
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function SliceSimulatorPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  const slices = (await withLinkedData(getSlices(state))) as ReturnType<typeof getSlices>;
  return (
    <SliceSimulator>
      <SliceZone slices={slices} components={components} context={{}} />
    </SliceSimulator>
  );
}
