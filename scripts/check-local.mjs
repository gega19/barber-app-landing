// HTTP regression checks; complements visual checks without claiming browser coverage.
import assert from 'node:assert/strict';
const origin = process.env.TEST_SITE_URL || 'http://localhost:3002';
assert(['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname), 'Use a local landing');
async function get(path) {
  const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path);
  return response.text();
}
(async () => {
  const html = await get('/');
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, 'One main heading');
  assert(html.includes('href="#main-content"') && html.includes('id="main-content"'), 'Skip navigation destination');
  assert(html.includes('rel="canonical"'), 'Canonical metadata');
  assert(html.includes('imageSrcSet=') || html.includes('imagesrcset='), 'Responsive image preload');
  assert(html.includes('aria-label="Escenas de la portada"'), 'Scene navigation');
  assert(html.includes('aria-orientation="vertical"'), 'Tab orientation');
  const robots = await get('/robots.txt');
  assert(robots.includes('Disallow: /booking/'));
  const sitemap = await get('/sitemap.xml');
  assert(sitemap.includes('/download</loc>') && !sitemap.includes('/booking/'));
  console.log('PASS home, main heading, skip link, canonical, responsive preload, scene controls, tab semantics, robots and sitemap.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
