const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "..", "lib", "helper-app.ts");
const contents = fs.readFileSync(filePath, "utf8");

const forbiddenMarkers = ["access_token", "refresh_token", "accessToken", "refreshToken"];
const hit = forbiddenMarkers.find((marker) => contents.includes(marker));

if (hit) {
  console.error(`Unsafe helper connect payload detected (${hit}) in lib/helper-app.ts.`);
  process.exit(1);
}

process.exit(0);
