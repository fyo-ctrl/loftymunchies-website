import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { allPagePaths } from "@/lib/routes";
import { seedBrands } from "@/content/seed";
import { brandPath } from "@/lib/routes";

export const dynamic = "force-dynamic";

async function sameSecret(given: string, expected: string) {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(given)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) diff |= left[i] ^ right[i];
  return diff === 0;
}

export async function POST(request: NextRequest) {
  const expected = process.env.PRISMIC_REVALIDATE_SECRET;
  if (!expected) return NextResponse.json({ ok: false, error: "Missing secret" }, { status: 500 });
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 1_000_000) return NextResponse.json({ ok: false }, { status: 413 });

  let body: { secret?: string; documents?: string[] } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const header = request.headers.get("x-prismic-secret") || request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
  const given = header || body.secret || "";
  if (!given || !(await sameSecret(given, expected))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  revalidateTag("prismic");
  const paths = new Set<string>(allPagePaths());
  for (const brand of seedBrands("en-gb")) {
    if (brand.uid) {
      paths.add(brandPath("en-gb", brand.uid));
      paths.add(brandPath("pt-pt", brand.uid));
    }
  }
  for (const path of paths) revalidatePath(path);
  return NextResponse.json({ ok: true, revalidated: paths.size, documents: body.documents?.length ?? 0 });
}
