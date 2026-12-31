const BLANK_LINES = 4;

/** Empty history, drawn as the blank ruled lines of the paper sheet. */
export function EmptyHistory() {
  return (
    <div className="empty-history">
      <p>Nenhuma ficha registrada.</p>
      <div className="ruled-lines" aria-hidden="true">
        {Array.from({ length: BLANK_LINES }, (_, index) => (
          <span key={index} />
        ))}
      </div>
    </div>
  );
}
