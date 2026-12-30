// Keep the control outside <pre> so scrolling, selection and copying only affect code.
export function withCopyButtons(html, ru) {
  const label = ru ? 'Скопировать код' : 'Copy code';
  const button = `<button type="button" class="copy-code" title="${label}" aria-label="${label}">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      <g><rect x="9" y="3" width="12" height="12" rx="2"/><path d="M15 18v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1"/></g>
      <path class="check" d="m4 12 5 5L20 6"/>
    </svg>
  </button><span class="copy-result" role="status"></span>`;
  return html.replaceAll('<pre>', button + '<pre>');
}

const resets = new WeakMap();
export async function copyCode(button, ru) {
  const block = button.parentElement;
  const status = block.querySelector('.copy-result');
  clearTimeout(resets.get(button));
  try {
    await navigator.clipboard.writeText(block.querySelector('pre').textContent);
    button.dataset.state = 'copied';
    status.textContent = ru ? 'Скопировано' : 'Copied';
  } catch {
    button.dataset.state = 'error';
    status.textContent = ru ? 'Не удалось скопировать' : 'Copy failed';
  }
  resets.set(button, setTimeout(() => {
    delete button.dataset.state;
    status.textContent = '';
    resets.delete(button);
  }, 2000));
}
