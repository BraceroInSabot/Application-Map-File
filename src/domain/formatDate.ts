/** Shows an ISO calendar date as `dd/mm/yyyy`, without time zone conversion. */
export function formatDate(isoDate: string): string {
  return isoDate.split('-').reverse().join('/');
}
