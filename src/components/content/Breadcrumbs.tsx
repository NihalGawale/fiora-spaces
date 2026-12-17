/** Visible breadcrumb trail; mirrors the BreadcrumbList structured data on the same page. */
export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="eyebrow text-charcoal/70">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {trail.map((t, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={t.path} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-olive">{t.name}</span>
              ) : (
                <>
                  <a href={t.path} className="underline-offset-4 hover:text-olive hover:underline">{t.name}</a>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
