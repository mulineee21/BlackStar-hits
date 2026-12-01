import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1];

  return {
    base:
      process.env.GITHUB_ACTIONS === 'true' && repositoryName
        ? `/${repositoryName}/`
        : '/',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          const siteContent = JSON.parse(
            fs.readFileSync(path.resolve(__dirname, 'data/siteContent.json'), 'utf8')
          ) as {
            heroImage?: unknown;
            band?: { members?: Array<{ image?: unknown }> };
            gallery?: Array<{ src?: unknown }>;
          };
          const contentImages = [
            siteContent.heroImage,
            ...(siteContent.band?.members ?? []).map((member) => member.image),
            ...(siteContent.gallery ?? []).map((photo) => photo.src),
          ].filter(
            (imagePath): imagePath is string =>
              typeof imagePath === 'string' && imagePath.startsWith('img/')
          );
          const distImageDirectory = path.resolve(distDir, 'img');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          if (fs.existsSync(distDir)) {
            fs.mkdirSync(distImageDirectory, {recursive: true});
            for (const imagePath of new Set(contentImages)) {
              const source = path.resolve(__dirname, imagePath);
              if (!source.startsWith(`${path.resolve(__dirname, 'img')}${path.sep}`)) {
                throw new Error(`Invalid site image path: ${imagePath}`);
              }
              if (!fs.existsSync(source)) {
                throw new Error(`Missing site image: ${imagePath}`);
              }
              fs.copyFileSync(source, path.join(distDir, imagePath));
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
