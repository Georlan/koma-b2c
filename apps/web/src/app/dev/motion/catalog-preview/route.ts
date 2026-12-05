import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  if (process.env.NODE_ENV === 'production' && process.env.KOMA_ALLOW_DEV_HUB !== 'true') {
    return new Response(null, { status: 404 });
  }
  const store = SYNTHETIC_RESTAURANTS.find(({ id }) => id === 'rest-01')!;
  const empty = new URL(request.url).searchParams.get('catalogo') === 'vazio';
  const payload = {
    name: store.name,
    location: `${store.category} · ${store.neighborhood}, ${store.city}`,
    items: empty ? [] : store.menu.slice(0, 3).map(({ id, name, category, imageUrl }) => ({ id, name, category, imageUrl })),
  };
  return Response.json(payload, { headers: { 'Cache-Control': 'no-store' } });
}
