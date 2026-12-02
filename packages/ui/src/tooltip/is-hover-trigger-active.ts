export function isHoverTriggerActive(
  trigger: HTMLElement | null,
  disableFocusListener: boolean,
): boolean {
  return Boolean(
    trigger?.matches(':hover') || (!disableFocusListener && trigger?.matches(':focus-within')),
  );
}
