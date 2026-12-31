import { Icon } from './Icon';
interface ScreenHeaderProps {
  title: string;
  backHref: string;
}

export function ScreenHeader({ title, backHref }: ScreenHeaderProps) {
  return (
    <header className="screen-header">
      <a className="back-link" href={backHref}>
        <Icon name="back" />
        Voltar
      </a>
      <h1>{title}</h1>
    </header>
  );
}
