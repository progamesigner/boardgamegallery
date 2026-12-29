import type { JSX } from 'solid-js';

export function Footer(): JSX.Element {
  return (
    <div class="text-center">
      <p>
        <a class="link link-hover" href="/licenses/">
          授權說明
        </a>
      </p>
      <p>
        Made with <span class="text-red-600">♥</span> by{' '}
        <a class="link link-hover" href="https://progamesigner.com">
          progamesigner
        </a>
      </p>
    </div>
  );
}
