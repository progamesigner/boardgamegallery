import { bindings, defineConfig } from 'cf/config';

const name = 'boardgamegallery';

// cf preserves secrets, but replaces plain text and JSON variables on upload.
async function dashboardVars() {
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } =
    process.env;
  if (!account || !token)
    throw new Error(
      'Cloudflare credentials required to preserve Worker variables',
    );
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/workers/scripts/${name}/settings`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!response.ok)
    throw new Error(`Cannot read Worker settings (${response.status})`);
  const { result } = await response.json();
  const vars: Record<
    string,
    ReturnType<typeof bindings.text> | ReturnType<typeof bindings.json>
  > = {};
  for (const binding of result.bindings) {
    if (binding.type === 'plain_text')
      vars[binding.name] = bindings.text(binding.text);
    if (binding.type === 'json')
      vars[binding.name] = bindings.json(binding.json);
  }
  return vars;
}

export default defineConfig(async ({ mode }) => ({
  worker: {
    name,
    entrypoint: '../.output/server/index.mjs',
    compatibilityDate: '2026-10-16',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: false,
    previewUrls: true,
    domains: [
      { hostname: 'boardgames.0x148.com', production: true, previews: false },
    ],
    observability: { enabled: true },
    env: {
      ...(mode === 'development' || mode === 'test'
        ? {}
        : await dashboardVars()),
      ASSETS: bindings.assets(),
      SERVER_ENABLE_NOTION_QUERY: bindings.text('1'),
    },
  },
}));
