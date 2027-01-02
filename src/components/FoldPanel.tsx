export function FoldPanel({
  title,
  hint,
  open = false,
  children,
}: {
  title: string;
  hint?: string;
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="fold" open={open}>
      <summary>
        <span>{title}</span>
        {hint ? <span className="chip">{hint}</span> : null}
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
