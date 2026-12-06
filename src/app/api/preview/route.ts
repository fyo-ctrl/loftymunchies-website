import { redirectToPreviewURL } from "@prismicio/next";
import { NextRequest } from "next/server";
import { createClient } from "@/prismicio";
import { documentUrl } from "@/lib/routes";

export async function GET(request: NextRequest) {
  const client = createClient();
  return redirectToPreviewURL({
    client,
    request,
    linkResolver: (doc) => documentUrl(doc.type, "uid" in doc ? doc.uid ?? null : null, doc.lang),
  });
}
