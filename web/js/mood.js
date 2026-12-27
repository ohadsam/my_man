// A character's face on the card: surprised ("oh") when something is waiting (missed call / message), otherwise the calm idle animation.
// Only the 12 characters that have an expression set show it; everyone else keeps the normal picture.
export const moodOf = (waiting, quiet) => (waiting > 0 && !quiet ? 'oh' : 'neutral');
