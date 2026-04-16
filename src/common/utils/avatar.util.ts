/**
 * Avatar generation utility.
 * Returns a deterministic DiceBear API URL based on a seed string.
 * The seed ensures each user always gets the same avatar.
 * Swap the style slug to change the visual style for all users.
 */

const AVATAR_STYLES = [
  "adventurer",
  "avataaars",
  "big-ears",
  "bottts",
  "croodles",
  "fun-emoji",
  "lorelei",
  "micah",
  "miniavs",
  "notionists",
  "open-peeps",
  "personas",
  "pixel-art",
  "shapes",
  "thumbs",
] as const;

/**
 * Returns a DiceBear avatar URL for the given user seed.
 * Style is chosen pseudo-randomly from the user's seed so it's consistent
 * but varied across users.
 */
export function generateAvatar(seed: string): string {
  const styleIndex =
    seed
      .split("")
      .reduce((acc, char) => acc + char.charCodeAt(0), 0) % AVATAR_STYLES.length;

  const style = AVATAR_STYLES[styleIndex];
  const encodedSeed = encodeURIComponent(seed);

  return `https://api.dicebear.com/8.x/${style}/svg?seed=${encodedSeed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
}
