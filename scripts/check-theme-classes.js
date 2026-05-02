const { execSync } = require("node:child_process");

const targets = ["app/dashboard", "app/login", "app/signup", "app/forgot-password", "app/gallery", "components/ui", "components/layout"];
const banned = ["bg-slate-", "text-white/", "border-white/", "bg-white/", "bg-white/["];

let found = [];
for (const t of targets) {
  for (const token of banned) {
    try {
      const out = execSync(`rg -n "${token}" ${t}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
      if (out.trim()) {
        found.push(`# ${token} in ${t}\n${out.trim()}`);
      }
    } catch {
      // no matches
    }
  }
}

if (found.length > 0) {
  console.error("Design token guard failed. Found banned utility classes in product workspace:\n");
  console.error(found.join("\n\n"));
  process.exit(1);
}

console.log("Design token guard passed.");
