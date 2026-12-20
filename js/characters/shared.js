export function defineCharacter(id, palette, traits = {}) {
  return Object.freeze({ id, palette: Object.freeze({ ...palette }), ...traits });
}

export function createCharacterRegistry(characters) {
  return Object.freeze(Object.fromEntries(characters.map(character => [character.id, character])));
}
