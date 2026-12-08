import { exitPreview } from "@prismicio/next";

// Called by the Prismic toolbar's close button: clears draft mode and the preview cookies.
export const dynamic = "force-dynamic";

export function GET() {
  return exitPreview();
}
