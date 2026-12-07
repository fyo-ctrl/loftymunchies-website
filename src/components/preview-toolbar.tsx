import { draftMode } from "next/headers";
import { PrismicPreview } from "@prismicio/next";
import { repositoryName } from "@/prismicio";

/**
 * Prismic toolbar, only during a preview session (draft mode).
 * <PrismicPreview> always injects the toolbar script (lazyOnload), so rendering it only in draft mode keeps
 * it off normal visits: no extra script, no prismic.io request, nothing for Cookiebot to classify.
 * draftMode() is not a dynamic API, so static pages stay static (isEnabled is false at build time).
 * Previews always start at /api/preview (Page Builder preview, share links), which turns draft mode on
 * before the first page renders, so the toolbar is there from the first preview page.
 */
export async function PreviewToolbar() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return <PrismicPreview repositoryName={repositoryName} />;
}
