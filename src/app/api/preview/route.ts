import * as prismic from "@prismicio/client";
import { redirectToPreviewURL } from "@prismicio/next";
import { unstable_rethrow } from "next/navigation";
import { NextRequest } from "next/server";
import { repositoryName } from "@/prismicio";
import { previewUrl } from "@/lib/routes";

// Prismic opens /api/preview?token=…&documentId=… (Page Builder preview, toolbar, share links).
// redirectToPreviewURL stores the preview ref cookie, enables draft mode (SameSite=None; Secure so it works
// inside the Page Builder iframe) and redirects to the document's EN or PT URL.
export const dynamic = "force-dynamic";

// no-store: every preview token is unique, so a cached lookup would only add writes to the KV fetch cache.
const client = () => prismic.createClient(repositoryName, { fetchOptions: { cache: "no-store" } });

const linkResolver = (doc: prismic.FilledContentRelationshipField | prismic.PrismicDocument) =>
  previewUrl(doc.type, "uid" in doc ? doc.uid ?? null : null, doc.lang);

export async function GET(request: NextRequest) {
  try {
    return await redirectToPreviewURL({ client: client(), request, linkResolver });
  } catch (error) {
    unstable_rethrow(error); // the redirect itself
    // Document not found in that ref (deleted, or a bad link): still start the session, on the home page.
    const url = request.nextUrl.clone();
    url.searchParams.delete("documentId");
    url.searchParams.set("path", "/");
    return redirectToPreviewURL({ client: client(), request: new NextRequest(url, request) });
  }
}
