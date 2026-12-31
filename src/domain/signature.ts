/** The two independent, optional signatures of a record (US-06). */
export const SIGNATURE_ROLES = ['applicator', 'technician'] as const;

export type SignatureRole = (typeof SIGNATURE_ROLES)[number];

export type Point = [x: number, y: number];

/** A drawing made on screen: one list of points per stroke. Not a certified digital signature. */
export type Signature = Point[][];

export type Signatures = Partial<Record<SignatureRole, Signature>>;

export const isSignatureRole = (value: string): value is SignatureRole =>
  (SIGNATURE_ROLES as readonly string[]).includes(value);

export const hasSignatures = (signatures: Signatures | undefined): boolean =>
  SIGNATURE_ROLES.some((role) => signatures?.[role] !== undefined);
