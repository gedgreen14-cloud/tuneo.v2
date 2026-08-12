/**
 * "à l'instant", "5 min", "3 h", "2 j" — format compact utilisé partout où
 * une date Supabase (ISO 8601) doit s'afficher de façon relative.
 * Fonction partagée pour éviter de la redéfinir dans chaque écran.
 */
export function relativeTimeLabel(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';

  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h`;
  return `${Math.floor(minutes / 1440)} j`;
}
