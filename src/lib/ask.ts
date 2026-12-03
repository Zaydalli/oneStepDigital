// Open the website assistant with a ready question (e.g. from a "Get a price" button).
// OneStepChat listens for this event, opens the chat and sends the text.
export const ASK_EVENT = "onestep:ask";

export function askAssistant(text: string) {
  window.dispatchEvent(new CustomEvent<string>(ASK_EVENT, { detail: text }));
}
