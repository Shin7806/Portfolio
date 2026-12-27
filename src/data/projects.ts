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
    summary: 'A digital catalogue and commerce platform for RadheShyam Laminates, designed and built end to end.',
    details: '/work/rs360',
    href: 'https://rs360.in/',
    hrefLabel: 'Visit website',
    preview: { base: '/projects/rs360-thumb', alt: 'RS360 logo with the line “Materials for every space.”' },
  },
  {
    id: 'rsgl',
    title: 'Radheshyam Greenlam',
    role: 'Product design and full-stack development',
    year: '2026',
    summary: 'The website and stock system for an authorised Greenlam distributor: every shade by code, and a 2D and 360° room visualizer.',
    details: '/work/rsgl',
    href: 'https://rsgl.in/',
    hrefLabel: 'Visit website',
    preview: { base: '/projects/rsgl-thumb', alt: 'Radheshyam Greenlam: the RS peacock mark beside the Radheshyam wordmark.' },
  },
  {
    id: 'linknest',
    title: 'LinkNest',
    role: 'Product design and front-end development',
    year: '2026',
    summary: 'A private, local-first library for video links: mark the second that matters, then search for it. No account, no server.',
    details: '/work/linknest',
    href: 'https://the-linknest.vercel.app/',
    hrefLabel: 'Open app',
    preview: { base: '/projects/linknest-thumb', alt: 'LinkNest: the bookmark-tag icon beside the LinkNest wordmark.' },
  },
  {
    id: 'vesper',
    title: 'Vesper / 01',
    role: '3D product concept and creative development',
    year: '2026',
    summary: 'A concept speaker that plays to one person and leaves the table quiet. Modelled in Blender, and yours to take apart in real-time 3D.',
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
    summary: skill.description,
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
    summary: neuro.description,
    details: '/work/neurotwin',
    href: neuro.href,
    hrefLabel: 'View on Behance',
    preview: { base: '/projects/neurotwin-thumb', alt: 'NeuroTwin logo with the line “Your AI productivity twin, built around you.”' },
  },
  {
    id: 'logofolio',
    title: logo.title,
    role: logo.role,
    year: logo.year,
    summary: logo.description,
    details: '/work/logofolio',
    href: logo.href,
    hrefLabel: 'View on Behance',
    preview: { base: '/projects/logofolio-thumb', alt: 'LogoFolio, Collection 1: “Anime · Illustration · Minimal”.' },
  },
];
