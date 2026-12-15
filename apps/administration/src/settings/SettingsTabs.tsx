/**
 * Figma Settings "Second navigation Tab" across the top of a section (User Management: Users | Roles and
 * permisions): 180 x 36 text tabs, the current one with a Candy Apple line under it. Each tab is a page with its own
 * address, so they are links with `aria-current`, not a tablist.
 */
export function SettingsTabs<T extends string>({ label, items, current }: {
  label: string;
  items: Array<{ id: T; label: string; href: string }>;
  current: T;
}) {
  return (
    <nav className="ad-tabs" aria-label={label}>
      {items.map((t) => (
        <a key={t.id} className="ad-tabs__tab syn-title-text" href={t.href} aria-current={t.id === current ? 'page' : undefined}>{t.label}</a>
      ))}
    </nav>
  );
}
