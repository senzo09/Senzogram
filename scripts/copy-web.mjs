import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const webDir = resolve(root, 'www');
await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });
for (const file of ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
  await cp(resolve(root, file), resolve(webDir, file));
}
await cp(resolve(root, 'scripts'), resolve(webDir, 'scripts'), { recursive: true });
console.log(`Copied Senzogram web app to ${webDir}`);
