import type { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';

export function RestaurantAvailability({ state, label }: {
  state: ReturnType<typeof getHomeRestaurantRow>['availability'];
  label: string;
}) {
  return <span className="komi-availability" data-state={state}><i aria-hidden="true" />{label}</span>;
}
