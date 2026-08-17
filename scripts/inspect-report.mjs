import fs from 'node:fs';
import path from 'node:path';
import { inflateSync } from 'node:zlib';

const reportRoot = path.resolve('rsdoctor/client/.rsdoctor');
const manifestPath = path.join(reportRoot, 'manifest.json');

if (!fs.existsSync(manifestPath)) {
  throw new Error('Report not found. Run `npm run build:report` first.');
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const shardPaths = manifest.data?.loader;

if (!Array.isArray(shardPaths) || shardPaths.length === 0) {
  throw new Error('The report does not contain loader shards.');
}

const compressed = shardPaths
  .map((shardPath) => fs.readFileSync(shardPath, 'utf8'))
  .join('');
const loaderData = JSON.parse(
  inflateSync(Buffer.from(compressed, 'base64')).toString('utf8'),
);
const page = loaderData.find(({ resource }) =>
  resource.path.includes('/src/pages/index.tsx'),
);

if (!page) {
  throw new Error('No loader records were found for src/pages/index.tsx.');
}

const swcExecutions = page.loaders.filter(({ loader }) =>
  loader.includes('next-swc-loader'),
);
const pitch = swcExecutions.find(({ isPitch }) => isPitch);
const normal = swcExecutions.find(({ isPitch }) => !isPitch);

if (!pitch || !normal || pitch.loaderIndex !== normal.loaderIndex) {
  throw new Error('Expected matching pitch and normal next-swc-loader records.');
}

console.table(
  swcExecutions.map(({ loaderIndex, isPitch, input, result }) => ({
    phase: isPitch ? 'pitch' : 'normal',
    loaderIndex,
    inputLength: input?.length ?? 0,
    outputLength: result?.length ?? 0,
  })),
);

// This is the lookup used before the fix: it cannot distinguish pitch from
// normal execution and therefore returns whichever matching record is first.
const oldLookup = page.loaders.find(
  ({ loader, loaderIndex }) =>
    loader === normal.loader && loaderIndex === normal.loaderIndex,
);

console.log('Old lookup for the selected normal execution:', {
  matchedPhase: oldLookup.isPitch ? 'pitch' : 'normal',
  inputLength: oldLookup.input?.length ?? 0,
  outputLength: oldLookup.result?.length ?? 0,
});
console.log('Expected normal execution:', {
  matchedPhase: 'normal',
  inputLength: normal.input?.length ?? 0,
  outputLength: normal.result?.length ?? 0,
});

if (!oldLookup.isPitch || !normal.input || !normal.result) {
  throw new Error('The expected Rsdoctor lookup bug was not reproduced.');
}

console.log('\nReproduced: the old lookup returns pitch data for a normal loader execution.');
