import './restaurant-continuity.css';

/** Render only when the catalog request is pending, never in front of a cache hit. */
export function RestaurantMenuSkeleton() {
  return <div role="status" aria-label="Carregando cardápio" className="komi-menu-skeleton">
    <div aria-hidden="true" className="komi-menu-skeleton-layout">
      <div className="komi-menu-preview-identity">
        <i className="komi-menu-skeleton-avatar" />
        <div><i /><i /></div>
      </div>
      <i className="komi-menu-skeleton-meta" />
      <div className="komi-menu-skeleton-tools"><i /><i /><i /></div>
      <i className="komi-menu-skeleton-search" />
      <div className="komi-menu-skeleton-tools"><i /><i /><i /></div>
      {[0, 1, 2].map(row => <div className="komi-menu-preview-row" key={row}>
        <i className="komi-menu-skeleton-thumbnail" /><div><i /><i /></div>
      </div>)}
    </div>
  </div>;
}
