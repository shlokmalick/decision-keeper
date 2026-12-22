// Bundles the two screens into static/log and static/panel.
// "node build.mjs --preview" builds them into preview/ with sample data, to open in a normal browser.
import { build } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';

const preview = process.argv.includes('--preview');
const page = (title) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <link rel="stylesheet" href="./main.css" />
  </head>
  <body>
    <div id="root"></div>
    <script src="./main.js"></script>
  </body>
</html>
`;

for (const [name, title] of [['log', 'Decision Log'], ['panel', 'Decision Keeper']]) {
  const dir = `${preview ? 'preview' : 'static'}/${name}`;
  await mkdir(dir, { recursive: true });
  await build({
    entryPoints: { main: `ui/${name}.jsx` },
    outdir: dir,
    bundle: true,
    minify: !preview,
    target: 'es2020',
    define: { 'process.env.NODE_ENV': '"production"' },
    alias: preview ? { '@forge/bridge': './ui/preview-bridge.js' } : {},
  });
  await writeFile(`${dir}/index.html`, page(title));
}
console.log(preview ? 'Preview built in preview/' : 'Screens built in static/');
