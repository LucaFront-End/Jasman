import assert from 'node:assert/strict';
import test from 'node:test';
import handler from '../api/sitemap.js';
import { paquetes, servicios } from '../src/data/serviciosData.js';

async function sitemap(type) {
  const response = {
    setHeader() {},
    status(code) {
      assert.equal(code, 200);
      return this;
    },
    send(xml) {
      return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);
    },
  };
  return handler({ method: 'GET', query: { type } }, response);
}

test('the index lists one zone sitemap and preserves the dynamic landings', async (t) => {
  const slugs = ['taller-en-leon', 'mecanico-en-leon'];
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    const data = url.endsWith('/get_servicios_sitemap_slugs') ? slugs : [];
    return Response.json(data.slice(0, JSON.parse(body).p_limit));
  });
  const index = await sitemap('index');
  assert.deepEqual(index.filter(path => path.includes('servicios-por-zona')), [
    '/sitemap-servicios-por-zona.xml',
  ]);
  assert.ok(index.includes('/sitemap-servicios-dinamicos.xml'));
  assert.deepEqual(await sitemap('servicios-dinamicos'), slugs.map(s => '/servicios/' + s));
});

test('each city/state gets one URL per service and follows live changes across pages', async (t) => {
  const rows = [
    { Slug: 'taller-centro', 'Ciudad o Zona': 'Centro', Estado: 'Puebla' },
    { Slug: 'invalido/ruta', 'Ciudad o Zona': 'Sur', Estado: 'Puebla' },
    { Slug: 'mecanico-centro', 'Ciudad o Zona': ' CENTRO ', Estado: 'puebla' },
    { Slug: 'otro-centro', 'Ciudad o Zona': 'Centro', Estado: 'Jalisco' },
  ];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const params = new URL(url).searchParams;
    assert.equal(params.get('order'), 'id.asc');
    const start = Number(params.get('offset'));
    const limit = Math.min(2, Number(params.get('limit')));
    const page = rows.slice(start, start + limit);
    const count = options.headers.Prefer === 'count=exact' ? rows.length : '*';
    return Response.json(page, {
      headers: { 'Content-Range': `${start}-${start + page.length - 1}/${count}` },
    });
  });
  const services = [...new Set([...servicios, ...paquetes].map(s => s.slug))];
  const expected = (...zones) => zones.flatMap(zone =>
    services.map(service => `/servicios/${zone}/${service}`)
  );
  assert.deepEqual(await sitemap('servicios-por-zona'), expected('taller-centro', 'otro-centro'));

  rows.shift();
  rows.pop();
  rows.push({ Slug: 'norte', 'Ciudad o Zona': 'Norte', Estado: 'Puebla' });
  assert.deepEqual(await sitemap('servicios-por-zona'), expected('mecanico-centro', 'norte'));
});
