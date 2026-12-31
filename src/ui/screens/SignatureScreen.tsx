import { Icon } from '../components/Icon';
import { useState, type PointerEvent } from 'react';
import { signaturePath } from '../../application/signatureSvg';
import type { Point, Signature } from '../../domain/signature';
import { ScreenHeader } from '../components/ScreenHeader';
import { ROUTES } from '../routes';

const PAD_WIDTH = 320;
const PAD_HEIGHT = 200;

interface SignatureScreenProps {
  title: string;
  onConfirm: (signature: Signature) => void;
  onCancel: () => void;
}

function toPadPoint(event: PointerEvent<SVGSVGElement>): Point {
  const box = event.currentTarget.getBoundingClientRect();
  const round = (value: number) => Math.round(value * 10) / 10;
  return [
    round(((event.clientX - box.left) * PAD_WIDTH) / (box.width || PAD_WIDTH)),
    round(((event.clientY - box.top) * PAD_HEIGHT) / (box.height || PAD_HEIGHT)),
  ];
}

/** T07: draw, clear, confirm or cancel a signature (US-06). */
export function SignatureScreen({ title, onConfirm, onCancel }: SignatureScreenProps) {
  const [strokes, setStrokes] = useState<Signature>([]);
  const [isDrawing, setIsDrawing] = useState(false);

  const start = (event: PointerEvent<SVGSVGElement>) => {
    const point = toPadPoint(event);
    setIsDrawing(true);
    setStrokes((current) => [...current, [point]]);
  };

  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (!isDrawing) return;
    const point = toPadPoint(event);
    setStrokes((current) => [...current.slice(0, -1), [...(current.at(-1) ?? []), point]]);
  };

  const stop = () => setIsDrawing(false);

  return (
    <div className="screen">
      <ScreenHeader title="Assinatura" backHref={ROUTES.review} />

      <main className="screen-content fields">
        <h2>{title}</h2>
        <p>Assine com o dedo no quadro abaixo.</p>
        <svg
          className="signature-pad"
          viewBox={`0 0 ${PAD_WIDTH} ${PAD_HEIGHT}`}
          role="img"
          aria-label="Quadro de assinatura"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={stop}
          onPointerCancel={stop}
          // A finger stays bound to the pad; this ends a mouse stroke that leaves it.
          onPointerLeave={stop}
        >
          <line x1="20" x2={PAD_WIDTH - 20} y1="150" y2="150" />
          <path d={signaturePath(strokes)} />
        </svg>
        <p>É um registro simples, não uma assinatura digital certificada.</p>
      </main>

      <footer className="screen-actions">
        <button
          type="button"
          className="button-primary"
          disabled={strokes.length === 0}
          onClick={() => onConfirm(strokes)}
        >
          <Icon name="check" />
          Confirmar
        </button>
        <button type="button" className="button-secondary" onClick={() => setStrokes([])}>
          <Icon name="eraser" />
          Limpar
        </button>
        <button type="button" className="text-button" onClick={onCancel}>
          <Icon name="close" />
          Cancelar
        </button>
      </footer>
    </div>
  );
}
