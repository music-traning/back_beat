/**
 * Prebundle react-i18next CJS into a single flat ESM file
 * that Rollup can directly use without needing @rollup/plugin-commonjs
 */
const { build } = require('esbuild');
const fs = require('fs');
const path = require('path');

async function main() {
  // Use esbuild to bundle react-i18next commonjs into a single ESM file
  const result = await build({
    entryPoints: ['node_modules/react-i18next/dist/commonjs/index.js'],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    packages: 'external', // keep react etc as external
    external: ['react', 'react-dom', 'i18next'],
    outfile: 'node_modules/react-i18next/dist/es/index.js',
    write: true,
    minify: false,
    // Preserve all named exports
  });
  
  console.log('esbuild result:', result.errors.length === 0 ? 'SUCCESS' : result.errors);
  
  // Check that the file was written
  const content = fs.readFileSync('node_modules/react-i18next/dist/es/index.js', 'utf8');
  console.log('Output file first 200 chars:');
  console.log(content.substring(0, 200));
}

main().catch(console.error);
