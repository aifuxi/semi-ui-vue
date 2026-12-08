export function activateButtonOnKey(event: KeyboardEvent): void {
  const { currentTarget, target, key, type } = event;
  if (currentTarget !== target || (key !== 'Enter' && key !== ' ')) return;

  event.preventDefault();
  if (type === (key === 'Enter' ? 'keydown' : 'keyup')) {
    (currentTarget as HTMLElement).click();
  }
}
