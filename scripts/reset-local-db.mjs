import fs from "node:fs";
import path from "node:path";

const target = path.join(process.cwd(), "data", "local-store.json");
if (fs.existsSync(target)) {
  fs.unlinkSync(target);
  console.log("Removed data/local-store.json — next server request will re-seed cleanly.");
} else {
  console.log("No existing data/local-store.json found; store will initialize automatically.");
}
