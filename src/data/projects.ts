import { projects as original } from './content';

export type Project = {
  id: string;
  title: string;
  role: string;
  year: string;
  summary: string;
  /** The project's own story page on this site. */
  details: string;
  /** Where the work lives: the live product or its Behance page. */
  href: string;
  hrefLabel: string;
  preview: { base: string; alt: string };
};

const find = (title: string) => {
  const project = original.find(item => item.title === title);
  if (!project) throw new Error(`Missing project ${title}`);
  return project;
};
const neuro = find('NeuroTwin');
const skill = find('SkillBridge');
const logo = find('LogoFolio');

/** The first six are the home page grid, in this order; /work lists them all. */
export const projects: Project[] = [
  {
    id: 'rs360',
    title: 'RS360',
    role: 'Product design and full-stack development',
    year: '2026',
    summary: 'The catalogue, shop and quotation tool RadheShyam Laminates already uses with its customers.',
    details: '/work/rs360',
    href: 'https://rs360.in/',
    hrefLabel: 'Visit website',
    preview: { base: '/projects/rs360-thumb', alt: 'RS360 logo with the line “Materials for every space.”' },
  },
  {
    id: 'rsgl',
    title: 'RSGL',
    role: 'Product design and full-stack development',
    year: '2026',
    summary: 'The website and stock system a Greenlam distributor runs on: every shade by code, live stock, quotations and a room visualizer.',
    details: '/work/rsgl',
    href: 'https://rsgl.in/',
    hrefLabel: 'Visit website',
    preview: { base: '/projects/rsgl-thumb', alt: 'RSGL: the RS peacock mark beside the Radheshyam wordmark.' },
  },
  {
    id: 'linknest',
    title: 'LinkNest',
    role: 'Product design and front-end development',
    year: '2026',
    summary: 'My first open-source project: one private place for saved videos, where you mark the second that matters and find it again.',
    details: '/work/linknest',
    href: 'https://the-linknest.vercel.app/',
    hrefLabel: 'Open app',
    preview: { base: '/projects/linknest-thumb', alt: 'LinkNest: the bookmark-tag icon beside the LinkNest wordmark.' },
  },
  {
    id: 'vesper',
    title: 'Vesper',
    role: '3D product concept and design direction',
    year: '2026',
    summary: 'A speaker only you can hear, taken from an idea in my head to a 3D object you can take apart.',
    details: '/work/vesper',
    href: 'https://vesper-01.vercel.app/',
    hrefLabel: 'Explore in 3D',
    preview: { base: '/projects/vesper-thumb', alt: 'Vesper: the ring-and-shells mark beside the Vesper wordmark.' },
  },
  {
    id: 'rittai',
    title: 'rittai',
    role: 'AI tool and 3D web',
    year: '2026',
    summary: 'Give Claude Code a blueprint or a picture, and get a 3D page where the object turns, comes apart and goes back together.',
    details: '/work/rittai',
    href: 'https://shin7806.github.io/rittai/',
    hrefLabel: 'Open guide',
    preview: { base: '/projects/rittai-thumb', alt: 'rittai: its Japanese name 立体 in orange beside the rittai wordmark.' },
  },
  {
    id: 'skillbridge',
    title: skill.title,
    role: 'Product design and full-stack development',
    year: skill.year,
    summary: 'A college project: teach a skill you have, learn one you want, and no money changes hands.',
    details: '/work/skillbridge',
    href: skill.href,
    hrefLabel: 'Visit website',
    preview: { base: '/projects/skillbridge-thumb', alt: 'SkillBridge logo on a dark background.' },
  },
  {
    id: 'neurotwin',
    title: neuro.title,
    role: neuro.role,
    year: neuro.year,
    summary: 'A productivity app design that puts sleep, focus and habits on one screen. Every element drawn by hand in Figma, without AI.',
    details: '/work/neurotwin',
    href: neuro.href,
    hrefLabel: 'Behance',
    preview: { base: '/projects/neurotwin-thumb', alt: 'NeuroTwin logo with the line “Your AI productivity twin, built around you.”' },
  },
  {
    id: 'logofolio',
    title: logo.title,
    role: logo.role,
    year: logo.year,
    summary: 'Logos drawn from scratch, without AI, for real people and companies who use them.',
    details: '/work/logofolio',
    href: logo.href,
    hrefLabel: 'Behance',
    preview: { base: '/projects/logofolio-thumb', alt: 'LogoFolio, Collection 1: “Anime · Illustration · Minimal”.' },
  },
];
