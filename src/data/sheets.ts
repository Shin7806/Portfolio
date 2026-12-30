/** Each project's colours: the ground, the words on it, a second colour that glows into the ground, and a darker ground for the end of the case study. `still` is its picture, or the first frame of its clip. Order is the order on the home page and in the fan. */
export type Sheet = { id: string; bg: string; fg: string; glow: string; dark: string; still: string; video?: string };
const sheet = (id: string, bg: string, fg: string, glow: string, dark: string, still = `/work/${id}/motion-poster.webp`, video = true): Sheet => ({ id, bg, fg, glow, dark, still, video: video ? `/work/${id}/motion` : undefined });
export const sheets: Sheet[] = [
  sheet('rs360', '#0F6B45', '#FFFFFF', '#3FAE6A', '#0B2A1D'),
  sheet('rsgl', '#56321F', '#FFFFFF', '#A9683A', '#23150D'),
  sheet('linknest', '#F4A51C', '#16120B', '#FFDB66', '#2C200A'),
  sheet('vesper', '#1C2A52', '#FFFFFF', '#7A5BB8', '#121A33'),
  sheet('rittai', '#FF5B33', '#17100E', '#FFB054', '#33140C'),
  sheet('skillbridge', '#FFD43B', '#17140A', '#FFEE9C', '#2B2409'),
  sheet('neurotwin', '#4B3BE0', '#FFFFFF', '#B062F2', '#17133F', '/projects/neurotwin-1440.webp', false),
  sheet('logofolio', '#C9B4F0', '#17131F', '#F7B9CF', '#221B33', '/projects/logofolio-banner-1440.webp', false),
];
