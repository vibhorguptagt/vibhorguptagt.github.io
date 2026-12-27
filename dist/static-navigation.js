// Serve the exported Next.js route data from ordinary static files.
const fetchFromHost = window.fetch.bind(window);
window.fetch = async (input, options) => {
  const url = new URL(input instanceof Request ? input.url : input, location.href);
  if (url.origin !== location.origin || !url.searchParams.has('_rsc')) {
    return fetchFromHost(input, options);
  }

  const path = url.pathname.replace(/\/$/, '');
  const exported = await fetchFromHost('/_flight' + path + '/index.txt', {
    signal: options?.signal,
  });
  if (!exported.ok) return fetchFromHost(input, options);

  const response = new Response(exported.body, {
    headers: { 'Content-Type': 'text/x-component' },
  });
  Object.defineProperty(response, 'url', { value: url.href });
  return response;
};


// These pages use independent layouts and enter through document navigation.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href="/"], a[href="/about"], a[href="/about/"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  location.assign(link.getAttribute('href'));
}, true);
