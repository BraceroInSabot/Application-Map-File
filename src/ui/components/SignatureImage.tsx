import { signatureSvg } from '../../application/signatureSvg';
import type { Signature } from '../../domain/signature';

export function SignatureImage({ signature, label }: { signature: Signature; label: string }) {
  return (
    <img
      className="signature-image"
      src={`data:image/svg+xml,${encodeURIComponent(signatureSvg(signature))}`}
      alt={label}
    />
  );
}
