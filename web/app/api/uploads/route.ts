import { AwsClient } from "aws4fetch";

// Signed R2 upload URL: browser PUTs the video directly to Cloudflare R2,
// bypassing Vercel's 4.5 MB function body limit.
// Env (Vercel, server-only): R2_ACCOUNT_ID, R2_ACCESS_KEY_ID,
// R2_SECRET_ACCESS_KEY, R2_BUCKET
export async function POST(request: Request) {
  const { fileName, sizeBytes, contentType } = await request
    .json()
    .catch(() => ({}));
  if (!fileName || typeof sizeBytes !== "number") {
    return Response.json(
      { error: "fileName and sizeBytes required" },
      { status: 400 }
    );
  }
  if (sizeBytes > 50 * 1024 * 1024) {
    return Response.json({ error: "Video over 50 MB limit" }, { status: 413 });
  }
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    return Response.json(
      { error: "Storage not configured yet", code: "R2_NOT_CONFIGURED" },
      { status: 503 }
    );
  }
  const safeName = String(fileName).replace(/[^a-zA-Z0-9._-]/g, "_");
  const key = `uploads/${crypto.randomUUID()}-${safeName}`;
  const url = new URL(
    `https://${accountId}.r2.cloudflarestorage.com/${bucket}/${key}`
  );
  url.searchParams.set("X-Amz-Expires", "3600");
  const client = new AwsClient({
    accessKeyId,
    secretAccessKey,
    service: "s3",
    region: "auto",
  });
  const signed = await client.sign(
    new Request(url.toString(), {
      method: "PUT",
      headers: contentType ? { "Content-Type": contentType } : undefined,
    }),
    { aws: { signQuery: true } }
  );
  return Response.json({ uploadUrl: signed.url, key });
}
