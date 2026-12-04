import { KomaVitrine25d } from './KomaVitrine25d';

// Decorative because the neighboring name already identifies the restaurant.
// Callers must use a verified venue photo or a clearly labeled synthetic preview.
export function RestaurantAvatar({ photoUrl, warm = false }: { photoUrl?: string | null; warm?: boolean }) {
  return <div aria-hidden="true" className={`local-restaurant-art home-list-art ${warm ? 'local-facade-warm' : 'local-facade-mint'}`}>
    {photoUrl ? <img src={photoUrl} alt="" loading="lazy" width={48} height={48} /> : <KomaVitrine25d name="restaurant" size={34} />}
  </div>;
}
