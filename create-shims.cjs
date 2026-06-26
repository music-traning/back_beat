/**
 * Creates proper ESM shim files for ALL problematic CJS/ESM packages.
 * Bundles CJS -> ESM using esbuild and appends named exports.
 */
const { buildSync } = require('esbuild');
const fs = require('fs');
const path = require('path');

const shimDir = path.resolve(__dirname, 'node_modules/.vite-shims');
if (!fs.existsSync(shimDir)) fs.mkdirSync(shimDir, { recursive: true });

function getCJSExports(packageNameOrPath, isPath = false) {
  try {
    const resolvedPath = isPath 
      ? require.resolve(path.resolve(__dirname, packageNameOrPath))
      : require.resolve(packageNameOrPath);
    delete require.cache[resolvedPath];
    const mod = require(resolvedPath);
    if (typeof mod !== 'object' || mod === null) return [];
    return Object.keys(mod).filter(
      k => k !== 'default' && k !== '__esModule' && /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k)
    );
  } catch (e) {
    // For packages that can't be required in node (e.g., browser-only), return empty
    return [];
  }
}

function buildShim(packageName, entryFile, shimFileName, options = {}) {
  const outFile = path.join(shimDir, shimFileName);
  const entryPath = path.resolve(__dirname, entryFile);
  
  if (!fs.existsSync(entryPath)) {
    console.warn(`[shims] SKIP ${shimFileName}: entry not found: ${entryFile}`);
    return;
  }

  // Bundle as ESM
  try {
    buildSync({
      entryPoints: [entryPath],
      bundle: true,
      format: 'esm',
      platform: 'browser',
      external: options.external || [],
      outfile: outFile,
      minify: false,
      logLevel: 'silent',
      define: { 
        'process.env.NODE_ENV': '"production"',
      },
    });
  } catch (e) {
    console.warn(`[shims] BUILD FAILED for ${shimFileName}:`, e.message.substring(0, 100));
    return;
  }

  let content = fs.readFileSync(outFile, 'utf8');
  
  // Get named exports
  const namedExportsList = options.namedExports || getCJSExports(packageName);
  
  if (namedExportsList.length > 0) {
    const defaultExportMatch = content.match(/^(export default )(.+);$/m);
    if (defaultExportMatch) {
      const defaultExpr = defaultExportMatch[2];
      const insertPos = content.indexOf(defaultExportMatch[0]);
      const uniqueId = '_shim_' + shimFileName.replace(/\W/g, '_');
      
      const namedExports = namedExportsList
        .map(name => `export const ${name} = ${uniqueId}.${name};`)
        .join('\n');
      
      const replacement = 
        `const ${uniqueId} = ${defaultExpr};\n` +
        `export { ${uniqueId} as default };\n` +
        `\n// Named ESM exports\n` +
        namedExports;
      
      content = content.substring(0, insertPos) + replacement + content.substring(insertPos + defaultExportMatch[0].length);
      fs.writeFileSync(outFile, content);
    }
  }
  
  console.log(`[shims] ${shimFileName}: ${namedExportsList.length} named exports`);
}

// ── Core React packages ────────────────────────────────────────────────────────
buildShim('react', 'node_modules/react/index.js', 'react.mjs');
buildShim('react/jsx-runtime', 'node_modules/react/jsx-runtime.js', 'react-jsx-runtime.mjs', {
  namedExports: ['Fragment', 'jsx', 'jsxs']
});
buildShim('react-dom', 'node_modules/react-dom/index.js', 'react-dom.mjs');

// ── Router ────────────────────────────────────────────────────────────────────
buildShim('react-router-dom', 'node_modules/react-router-dom/dist/main.js', 'react-router-dom.mjs');

// ── idb-keyval (uses indexedDB, browser-only - can't getCJSExports in node) ──
buildShim('idb-keyval', 'node_modules/idb-keyval/dist/index.cjs', 'idb-keyval.mjs', {
  namedExports: ['clear', 'createStore', 'del', 'delMany', 'entries', 'get', 'getMany', 'keys', 'set', 'setMany', 'update', 'values', 'promisifyRequest']
});

// ── Zustand ───────────────────────────────────────────────────────────────────
buildShim('zustand', 'node_modules/zustand/index.js', 'zustand.mjs', {
  namedExports: ['create', 'createStore', 'useStore']
});

// ── react-is (required by recharts) ──────────────────────────────────────────
buildShim('react-is', 'node_modules/react-is/index.js', 'react-is.mjs');

// ── recharts ──────────────────────────────────────────────────────────────────
// recharts has many dependencies, build with external react/react-dom/react-is
buildShim('recharts', 'node_modules/recharts/lib/index.js', 'recharts.mjs', {
  external: ['react', 'react-dom', 'react-is'],
  namedExports: [
    'Area', 'AreaChart', 'Bar', 'BarChart', 'Brush', 'CartesianAxis',
    'CartesianGrid', 'Cell', 'ComposedChart', 'Cross', 'Curve', 'CustomizedDot',
    'Customized', 'DefaultLegendContent', 'DefaultTooltipContent',
    'DotProps', 'ErrorBar', 'Funnel', 'FunnelChart', 'Legend',
    'Line', 'LineChart', 'Pie', 'PieChart', 'PolarAngleAxis',
    'PolarGrid', 'PolarRadiusAxis', 'Radar', 'RadarChart',
    'RadialBar', 'RadialBarChart', 'Rectangle', 'ReferenceArea',
    'ReferenceDot', 'ReferenceLine', 'ResponsiveContainer', 'Sankey',
    'Scatter', 'ScatterChart', 'Sector', 'Surface', 'Symbols',
    'Text', 'Tooltip', 'Treemap', 'XAxis', 'YAxis', 'ZAxis',
    'generateCategoricalChart', 'getValueByDataKey', 'BarProps',
    'Label', 'LabelList',
  ]
});

// ── framer-motion ─────────────────────────────────────────────────────────────
// framer-motion is ESM-only, but may have resolution issues
// Try to find the CJS build
const fmCJS = 'node_modules/framer-motion/dist/cjs/framer-motion.cjs';
const fmCJSDev = 'node_modules/framer-motion/dist/cjs/index.cjs';
const fmEntry = fs.existsSync(path.resolve(__dirname, fmCJS)) ? fmCJS 
             : fs.existsSync(path.resolve(__dirname, fmCJSDev)) ? fmCJSDev
             : null;

if (fmEntry) {
  buildShim('framer-motion', fmEntry, 'framer-motion.mjs', {
    external: ['react', 'react-dom'],
    namedExports: ['motion', 'AnimatePresence', 'animate', 'spring', 'useAnimation', 
                   'useMotionValue', 'useSpring', 'useTransform', 'useInView',
                   'm', 'LazyMotion', 'domAnimation', 'domMax']
  });
} else {
  console.log('[shims] framer-motion: no CJS build found, skipping shim');
}

console.log('\nAll shims created!');
