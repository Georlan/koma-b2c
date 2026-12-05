'use client';

import { useState } from 'react';
import { KomaVitrine25d } from './KomaVitrine25d';

// Decorative because the neighboring name already identifies the restaurant.
// Callers must use a verified venue photo or a clearly labeled synthetic preview.
export function RestaurantAvatar({ photoUrl, warm = false }: { photoUrl?: string | null; warm?: boolean }) {
  const [loaded, setLoaded] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const showPhoto = Boolean(photoUrl && photoUrl === loaded && photoUrl !== failed);

  return <div aria-hidden="true" className={`local-restaurant-art home-list-art ${warm ? 'local-facade-warm' : 'local-facade-mint'}`}>
    {!showPhoto && <KomaVitrine25d name="restaurant" size={34} />}
    {photoUrl && photoUrl !== failed && <img src={photoUrl} alt="" loading="lazy" decoding="async" width={48} height={48}
      data-avatar-photo data-loaded={showPhoto || undefined} onLoad={() => setLoaded(photoUrl)} onError={() => setFailed(photoUrl)} />}
  </div>;
}
