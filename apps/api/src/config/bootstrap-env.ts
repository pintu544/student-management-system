import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';

const currentDirectory = dirname(fileURLToPath(import.meta.url));

let searchDirectory = currentDirectory;
let loaded = false;

for (let depth = 0; depth < 6; depth += 1) {
  const candidatePath = resolve(searchDirectory, '.env');

  if (existsSync(candidatePath)) {
    dotenv.config({ path: candidatePath });
    loaded = true;
    break;
  }

  searchDirectory = resolve(searchDirectory, '..');
}

if (!loaded) {
  dotenv.config();
}
