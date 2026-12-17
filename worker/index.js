// The only server code on the site. Everything else is static files from ./out.
// It receives files students attach on the "Share a resource" page and stores them in a
// private R2 bucket (binding UPLOADS). Files are never served back to the public: the owner
// opens them from the Cloudflare dashboard (R2 > ramanujan-uploads).
//
// PUT /api/upload?id=<submission id>&name=<file name>   body = the file
// Limits: 100 MB and 10 files per submission, study-material file types only.

const MAX_TOTAL = 100 * 1024 * 1024;
const MAX_FILES = 10;
const TYPES = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  txt: "text/plain",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  zip: "application/zip",
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function upload(request, env) {
  if (request.method !== "PUT") return json({ error: "Use PUT." }, 405);
  if (!env.UPLOADS) return json({ error: "Uploads are not set up yet." }, 503);

  // Only accept uploads sent from this site's own pages.
  const url = new URL(request.url);
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== url.host) return json({ error: "Not allowed from this site." }, 403);

  const id = url.searchParams.get("id") ?? "";
  if (!/^[a-z0-9]{12,40}$/.test(id)) return json({ error: "Bad submission id." }, 400);

  // Keep the student's file name readable but safe to use as a storage key.
  const raw = (url.searchParams.get("name") ?? "").normalize("NFC");
  const name = raw.replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(-120);
  const ext = name.includes(".") ? name.split(".").pop().toLowerCase() : "";
  if (!name || !TYPES[ext]) return json({ error: "This file type is not accepted." }, 415);

  const size = Number(request.headers.get("Content-Length"));
  if (!Number.isFinite(size) || size <= 0) return json({ error: "Empty file." }, 400);
  if (size > MAX_TOTAL) return json({ error: "File is larger than 100 MB." }, 413);

  // Folder per submission, dated so the newest are easy to find in the dashboard.
  const day = new Date().toISOString().slice(0, 10);
  const mine = await env.UPLOADS.list({ prefix: `${day}_${id}/`, limit: MAX_FILES + 1 });
  if (mine.objects.length >= MAX_FILES) return json({ error: "Too many files in one submission." }, 413);
  const used = mine.objects.reduce((n, o) => n + o.size, 0);
  if (used + size > MAX_TOTAL) return json({ error: "This submission is over 100 MB in total." }, 413);

  const key = `${day}_${id}/${name}`;
  await env.UPLOADS.put(key, request.body, { httpMetadata: { contentType: TYPES[ext] } });
  return json({ ok: true, key, size });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/upload") {
      try {
        return await upload(request, env);
      } catch {
        return json({ error: "Upload failed. Please try again." }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
