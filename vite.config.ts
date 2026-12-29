import { readFileSync } from 'node:fs';
import { solidStart } from '@solidjs/start/config';
import { default as tailwindcss } from '@tailwindcss/vite';
import { nitro } from 'nitro/vite';
import { defineConfig, type Plugin } from 'vite';

type License = {
  name: string;
  version?: string;
  identifier?: string;
  text?: string;
  repository?: string;
};
const read = (path: string) => readFileSync(path, 'utf8');
const github = (repository: string | { url: string }) => {
  const url = (typeof repository === 'string' ? repository : repository.url)
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/\.git$/, '');
  return url.startsWith('https://') ? url : `https://github.com/${url}`;
};
const licenses: Plugin = {
  name: 'licenses',
  applyToEnvironment: (environment) => environment.name === 'client',
  configEnvironment(name) {
    if (name === 'client')
      return { build: { license: { fileName: 'licenses/packages.json' } } };
  },
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      const asset = bundle['licenses/packages.json'] as { source: string };
      const packages = JSON.parse(read('package-lock.json')).packages;
      const entries: License[] = JSON.parse(String(asset.source)).map(
        (entry: License) => {
          const directory = Object.keys(packages).find(
            (path) =>
              path.endsWith(`node_modules/${entry.name}`) &&
              packages[path].version === entry.version,
          );
          const { repository } = JSON.parse(read(`${directory}/package.json`));
          return {
            ...entry,
            text:
              entry.name === '@solidjs/meta' &&
              entry.version === '0.29.4' &&
              !entry.text?.trim()
                ? read('licenses/solid-meta.txt')
                : entry.text,
            identifier:
              entry.identifier ??
              (entry.name === '@solidjs/start' ? 'MIT' : undefined),
            repository: github(repository),
          };
        },
      );
      for (const name of ['tailwindcss', 'daisyui']) {
        const { version, license, repository } = JSON.parse(
          read(`node_modules/${name}/package.json`),
        );
        entries.push({
          name,
          version,
          identifier: license,
          text: read(`node_modules/${name}/LICENSE`),
          repository: github(repository),
        });
      }
      entries.unshift(
        {
          name: 'Boardgamegallery',
          identifier: 'MPL-2.0',
          text: read('LICENSE'),
          repository: 'https://github.com/progamesigner/boardgamegallery',
        },
        {
          name: 'Boardgamegallery (legacy)',
          identifier: 'MIT',
          text: `Previously distributed under MIT: https://github.com/progamesigner/boardgamegallery/tree/aaa417123ccdf637ec3b95d96ca31d2a0acbe74f\n\n${read('LICENSE-MIT')}`,
          repository: 'https://github.com/progamesigner/boardgamegallery',
        },
      );
      const missing = entries.find((entry) => !entry.text?.trim());
      if (missing)
        throw new Error(
          `Missing license text: ${missing.name}@${missing.version}`,
        );
      asset.source = JSON.stringify(entries);
    },
  },
};

export default defineConfig({
  define: {
    PAPA_BROWSER_CONTEXT: 'true',
  },
  plugins: [
    licenses,
    solidStart(),
    nitro({ preset: 'cloudflare_module' }),
    tailwindcss(),
  ],
});
