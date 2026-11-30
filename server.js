const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "change-this-password";
const DATA_FILE = path.join(__dirname, "requests.json");
const PUBLIC_DIR = path.join(__dirname, "public");

function readRequests() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return []; }
}
function saveRequests(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}
function send(res, status, data, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "X-Content-Type-Options": "nosniff" });
  res.end(type.startsWith("application/json") ? JSON.stringify(data) : data);
}
function getBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 20000) { reject(new Error("Payload too large")); req.destroy(); }
    });
    req.on("end", () => {
      try { resolve(JSON.parse(raw || "{}")); } catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, "index.html"));
    return send(res, 200, html, "text/html; charset=utf-8");
  }

  if (req.method === "POST" && url.pathname === "/api/requests") {
    try {
      const body = await getBody(req);
      const allowedPlatforms = ["Instagram", "TikTok", "Snapchat"];
      const allowedTypes = ["حروف وأرقام", "حروف فقط", "حروف وشرطات"];
      const length = Number(body.length);
      if (!allowedPlatforms.includes(body.platform) ||
          !allowedTypes.includes(body.usernameType) ||
          !Number.isInteger(length) || length < 3 || length > 15) {
        return send(res, 400, { error: "تحقق من بيانات الطلب." });
      }
      const item = {
        id: crypto.randomUUID(),
        platform: body.platform,
        length,
        usernameType: body.usernameType,
        quantity: Math.min(100, Math.max(1, Number(body.quantity) || 10)),
        note: String(body.note || "").slice(0, 500),
        createdAt: new Date().toISOString(),
        // لا يُحفظ عنوان IP إلا بعد موافقة صريحة من صاحب الجهاز.
        ip: body.ipConsent === true ? (req.socket.remoteAddress || "غير متاح") : null,
        ipConsent: body.ipConsent === true
      };
      const items = readRequests();
      items.unshift(item);
      saveRequests(items.slice(0, 1000));
      return send(res, 201, { ok: true, message: "وصل طلبك بنجاح." });
    } catch {
      return send(res, 400, { error: "تعذر معالجة الطلب." });
    }
  }

  if (req.method === "POST" && url.pathname === "/api/admin") {
    try {
      const body = await getBody(req);
      const supplied = String(body.password || "");
      const a = Buffer.from(supplied);
      const b = Buffer.from(ADMIN_PASSWORD);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return send(res, 401, { error: "كلمة مرور الإدارة غير صحيحة." });
      }
      return send(res, 200, { requests: readRequests() });
    } catch {
      return send(res, 400, { error: "طلب غير صالح." });
    }
  }

  return send(res, 404, { error: "Not found" });
});

server.listen(PORT, () => console.log(`A7 site running at http://localhost:${PORT}`));
