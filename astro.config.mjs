import { createReadStream, cpSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, passthroughImageService } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const contentDir = path.join(rootDir, 'content');

function isRelativeAssetUrl(url) {
  return url && !url.startsWith('/') && !url.startsWith('#') && !/^[a-z]+:/i.test(url);
}

function rewriteWpImages() {
  return (tree, file) => {
    const sourcePath = file.path || file.history?.[0];
    if (!sourcePath) return;

    const entryDir = path.dirname(sourcePath);
    const relativeEntryDir = path.relative(rootDir, entryDir).split(path.sep).join('/');

    function walk(node) {
      if (!node || typeof node !== 'object') return;

      if (node.type === 'image' && isRelativeAssetUrl(node.url)) {
        node.url = `/content-assets/${relativeEntryDir}/${node.url}`;
      }

      if (Array.isArray(node.children)) {
        node.children.forEach(walk);
      }
    }

    walk(tree);
  };
}

function legacyContentAssets() {
  return {
    name: 'legacy-content-assets',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const destination = fileURLToPath(new URL('./content-assets/content', dir));

        cpSync(contentDir, destination, {
          recursive: true,
          filter: (source) => {
            if (statSync(source).isDirectory()) return true;
            return !source.endsWith('index.md') && !source.endsWith('.DS_Store');
          },
        });
      },
    },
  };
}

function serveLegacyContentAssets() {
  return {
    name: 'serve-legacy-content-assets',
    configureServer(server) {
      server.middlewares.use('/content-assets/', (request, response, next) => {
        if (!request.url) return next();

        const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        const relativePath = pathname.replace(/^\/content-assets\//, '').replace(/^\/+/, '');
        const requestedPath = path.resolve(rootDir, relativePath);

        if (!requestedPath.startsWith(contentDir) || !existsSync(requestedPath) || statSync(requestedPath).isDirectory()) {
          return next();
        }

        createReadStream(requestedPath).pipe(response);
      });
    },
  };
}

export default defineConfig({
  integrations: [legacyContentAssets()],
  image: {
    service: passthroughImageService(),
  },
  markdown: {
    remarkPlugins: [rewriteWpImages],
  },
  vite: {
    plugins: [tailwindcss(), serveLegacyContentAssets()],
  },
});
