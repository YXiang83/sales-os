export function PageHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return <header style={{ marginBottom: 18 }}>
    {eyebrow && <div className="eyebrow">{eyebrow}</div>}
    <h1 style={{ margin: "5px 0 4px", fontSize: 27, letterSpacing: "-.03em" }}>{title}</h1>
    {subtitle && <div className="muted" style={{ fontSize: 14 }}>{subtitle}</div>}
  </header>;
}
