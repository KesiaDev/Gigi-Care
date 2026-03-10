/**
 * Sincroniza o manifest.json com appName e shortAppName do src/config/sitter.ts
 * Executado automaticamente antes do build (prebuild)
 */
import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

// Extrai appName e shortAppName do sitter.ts via regex
const sitterPath = join(root, "src", "config", "sitter.ts");
const sitterContent = readFileSync(sitterPath, "utf-8");

const appNameMatch = sitterContent.match(/appName:\s*["']([^"']+)["']/);
const shortAppNameMatch = sitterContent.match(/shortAppName:\s*["']([^"']+)["']/);

const appName = appNameMatch ? appNameMatch[1] : "Pet Sitter";
const shortAppName = shortAppNameMatch ? shortAppNameMatch[1] : "PetSitter";

// Atualiza o manifest
const manifestPath = join(root, "public", "manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf-8"));

manifest.name = appName;
manifest.short_name = shortAppName;
manifest.description = `${appName} - Cuidado profissional para seu pet`;

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf-8");
console.log(`✓ Manifest atualizado: "${appName}" / "${shortAppName}"`);
