import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..', '..');
const distDir = path.join(rootDir, 'dist');
const frontendDir = path.join(rootDir, 'frontend');
const srcAssetsDir = path.join(rootDir, 'src', 'assets');

if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });

if (fs.existsSync(frontendDir)) {
  fs.cpSync(frontendDir, distDir, { recursive: true, force: true });
}
if (fs.existsSync(srcAssetsDir)) {
  fs.cpSync(srcAssetsDir, path.join(distDir, 'src', 'assets'), { recursive: true, force: true });
}

console.log('[Build] Prepared dist/ with frontend HTML/CSS/JS and assets.');
