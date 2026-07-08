import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

// Turn Pinata's raw error body into a clean response. Auth/scope problems are a
// key-configuration issue, so we return 503 and let the client degrade
// gracefully (keep the local preview, prompt for a hosted URL) instead of
// dumping raw JSON into the UI.
function pinataError(status: number, raw: string): NextResponse {
  console.error(`[ipfs] Pinata pin failed (${status}): ${raw}`);

  let reason = "";
  try {
    const parsed = JSON.parse(raw);
    reason = parsed?.error?.reason ?? parsed?.error?.details ?? parsed?.error ?? "";
  } catch {
    reason = raw;
  }

  const isAuth =
    status === 401 ||
    status === 403 ||
    /NO_SCOPES_FOUND|scopes|unauthorized|invalid/i.test(String(reason));

  if (isAuth) {
    return NextResponse.json(
      { error: "Image hosting is temporarily unavailable — paste a hosted image URL instead." },
      { status: 503 },
    );
  }

  return NextResponse.json(
    { error: "Could not upload image right now. Please try again or paste a hosted image URL." },
    { status: 502 },
  );
}

export async function POST(req: NextRequest) {
  const jwt = process.env.PINATA_JWT;
  if (!jwt) {
    return NextResponse.json(
      { error: "PINATA_JWT not configured — use image URL or set PINATA_JWT in .env.local" },
      { status: 503 }
    );
  }

  const contentType = req.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = await req.json();
    const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pinataContent: body,
        pinataMetadata: { name: body.name ?? "furnace-token-metadata" },
      }),
    });

    if (!res.ok) {
      return pinataError(res.status, await res.text());
    }

    const data = (await res.json()) as { IpfsHash: string };
    return NextResponse.json({ uri: `ipfs://${data.IpfsHash}` });
  }

  const formData = await req.formData();
  const file = formData.get("file");
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: "file required" }, { status: 400 });
  }

  const pinataForm = new FormData();
  pinataForm.append("file", file, (file as File).name || "image.png");

  const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}` },
    body: pinataForm,
  });

  if (!res.ok) {
    return pinataError(res.status, await res.text());
  }

  const data = (await res.json()) as { IpfsHash: string };
  return NextResponse.json({
    uri: `ipfs://${data.IpfsHash}`,
    url: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`,
  });
}
