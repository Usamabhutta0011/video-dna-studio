// Creates a signed R2 upload URL so the browser uploads the video directly
// to Cloudflare R2 (bypasses Vercel's 4.5 MB function body limit).
// Required env vars (Vercel, server-only — never NEXT_PUBLIC_):
//   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
// Implementation uses AWS Signature V4 presigning via aws4fetch (to add).
export async function POST(request: Request) {
  const { fileName, sizeBytes } = await request.json().catch(() => ({}));
  if (!fileName || typeof sizeBytes !== "number") {
    return Response.json({ error: "fileName and sizeBytes required" }, { status: 400 });
  }
  if (sizeBytes > 50 * 1024 * 1024) {
    return Response.json({ error: "Video over 50 MB limit" }, { status: 413 });
  }
  const configured =
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET;
  if (!configured) {
    return Response.json(
      { error: "Storage not configured yet", code: "R2_NOT_CONFIGURED" },
      { status: 503 }
    );
  }
  // TODO: presign PUT URL for key `uploads/${crypto.randomUUID()}-${fileName}`
  // and create project + job rows after upload completes.
  return Response.json({ error: "Presigning not implemented yet" }, { status: 501 });
}
