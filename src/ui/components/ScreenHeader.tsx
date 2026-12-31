interface ScreenHeaderProps {
  title: string;
  backHref: string;
}

export function ScreenHeader({ title, backHref }: ScreenHeaderProps) {
  return (
    <header className="screen-header">
      <a className="back-link" href={backHref}>
        Voltar
      </a>
      <h1>{title}</h1>
    </header>
  );
}
