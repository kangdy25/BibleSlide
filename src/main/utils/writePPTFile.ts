import { randomUUID } from 'node:crypto';
import { rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export async function writePPTFile(destination: string, bytes: Buffer) {
  const tempPath = join(dirname(destination), '.worshipslide-' + randomUUID() + '.tmp');
  try {
    await writeFile(tempPath, bytes, { flag: 'wx' });
    await rename(tempPath, destination);
  } finally {
    await rm(tempPath, { force: true }).catch(() => undefined);
  }
}
