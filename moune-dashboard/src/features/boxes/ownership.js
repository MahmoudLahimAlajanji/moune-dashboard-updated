export function boxOwner(box) {
  return box.grandMotherId ?? box.grandmaId ?? box.grandMother?.id;
}

export function voiceOwner(message) {
  return message.grandmaId ?? message.grandMotherId ?? message.grandma?.id;
}
