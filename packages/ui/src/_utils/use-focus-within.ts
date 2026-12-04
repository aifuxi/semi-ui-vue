import { shallowRef } from 'vue';

export function useFocusWithin() {
  const focusWithin = shallowRef(false);

  function handleFocusIn(): void {
    focusWithin.value = true;
  }

  function handleFocusOut(event: FocusEvent): void {
    const target = event.relatedTarget;
    focusWithin.value =
      target instanceof Node && (event.currentTarget as HTMLElement).contains(target);
  }

  return { focusWithin, handleFocusIn, handleFocusOut };
}
