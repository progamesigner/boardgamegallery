import { Title } from '@solidjs/meta';
import { For, Show, createSignal, onMount } from 'solid-js';
import { Footer } from '~/components/Footer';
import { Header } from '~/components/Header';

type Entry = {
  name: string;
  version?: string;
  identifier: string;
  text: string;
  repository: string;
};

export default function Licenses() {
  const [entries, setEntries] = createSignal<Entry[]>();
  const [failed, setFailed] = createSignal(false);
  onMount(async () => {
    try {
      const response = await fetch('/licenses/packages.json');
      if (!response.ok) throw new Error('Licenses unavailable');
      setEntries(await response.json());
    } catch {
      setFailed(true);
    }
  });
  return (
    <div class="flex min-h-screen flex-col">
      <header class="container mx-auto">
        <Header />
      </header>
      <main lang="zh-Hant" class="container mx-auto flex-1 px-4 py-8">
        <Title>授權說明｜桌遊清單</Title>
        <div class="mx-auto max-w-3xl">
          <a class="link link-hover" href="/">
            回到桌遊清單
          </a>
          <h2 class="mt-6 mb-4 font-bold text-3xl">授權說明</h2>
          <Show when={failed()}>
            <p aria-live="polite">無法載入授權內容，請確認網路連線後再試。</p>
          </Show>
          <Show when={!entries() && !failed()}>
            <p>載入中…</p>
          </Show>
          <ul class="space-y-3" aria-label="授權項目">
            <For each={entries()}>
              {(entry) => (
                <li class="relative rounded border border-gray-600 bg-gray-700 px-3 py-4">
                  <details>
                    <summary class="license-summary relative flex min-h-6 cursor-pointer flex-wrap items-baseline gap-1.5 pr-19 pl-3.5">
                      <span lang="en" class="min-w-0 font-semibold">
                        {entry.name}
                      </span>
                      <span class="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                        <Show when={entry.version}>
                          <span class="text-sm">{entry.version}</span>
                        </Show>
                        <span class="badge h-6 rounded bg-gray-600 py-2 text-gray-100">
                          {entry.identifier}
                        </span>
                      </span>
                    </summary>
                    <pre
                      lang="en"
                      class="mt-4 min-w-0 whitespace-pre-wrap font-sans text-sm leading-relaxed [overflow-wrap:anywhere]"
                    >
                      {entry.text}
                    </pre>
                  </details>
                  <a
                    class="link link-hover absolute top-4 right-3"
                    href={entry.repository}
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub ↗
                  </a>
                </li>
              )}
            </For>
          </ul>
        </div>
      </main>
      <footer class="footer footer-center mt-auto bg-gray-700 p-4">
        <Footer />
      </footer>
    </div>
  );
}
