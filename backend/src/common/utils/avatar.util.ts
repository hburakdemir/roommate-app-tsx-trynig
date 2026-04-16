const STYLES = ["adventurer","avataaars","big-ears","bottts","croodles","fun-emoji","lorelei","micah","miniavs","open-peeps","personas","pixel-art","thumbs"] as const;
const BACKGROUNDS = ["b6e3f4","c0aede","d1d4f9","ffd5dc","ffdfbf","b5ead7","f9c74f","90dbf4"];

export function generateAvatar(seed: string): string {
  const n = seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const style = STYLES[n % STYLES.length];
  const bg = BACKGROUNDS[n % BACKGROUNDS.length];
  return `https://api.dicebear.com/8.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=${bg}`;
}
