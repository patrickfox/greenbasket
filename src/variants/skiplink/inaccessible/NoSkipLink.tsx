/**
 * Deliberately renders nothing: keyboard users must Tab through the whole
 * header to reach the content. Visually identical, because the accessible
 * skip link is only shown on focus.
 */
// guide:start skip-link-missing
export function NoSkipLink() {
  return null;
}
// guide:end
