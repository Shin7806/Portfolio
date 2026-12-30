/** Titles and descriptions of the fixed pages: used by the pages at runtime and by scripts/prerender.mjs. */
export type PageMeta = { title: string; description: string };
export const siteName = 'Dhruv Poddar';
export const seo = {
  home: { title: 'Dhruv Poddar — Product Designer in Bengaluru', description: 'Dhruv Poddar is a product designer and developer in Bengaluru who designs and builds products end to end: RS360, Radheshyam Greenlam, LinkNest, Vesper and rittai.' },
  work: { title: 'Work: product design case studies — Dhruv Poddar', description: 'Case studies by Dhruv Poddar: RS360, Radheshyam Greenlam, LinkNest, Vesper, rittai, SkillBridge, NeuroTwin and LogoFolio, from research and interface design to the code that shipped.' },
  posters: { title: 'Posters, logos and banners — Dhruv Poddar', description: 'Anime art, identities, banners and interface shots by Dhruv Poddar (Shinchan GFX): every post and every slide.' },
  play: { title: 'Playground: interaction studies by Dhruv Poddar', description: 'Five small games and two toys by Dhruv Poddar: an endless runner, a poster breaker, sheet stacking, pop-up closing, colour matching, falling sand and a duotone studio.' },
  resume: { title: 'Résumé — Dhruv Poddar, Product Designer', description: 'Résumé of Dhruv Poddar, product designer and full-stack developer in Bengaluru: experience, projects, skills and education.' },
  missing: { title: 'Page not found — Dhruv Poddar', description: 'This page does not exist on Dhruv Poddar’s portfolio.' },
} satisfies Record<string, PageMeta>;

export const playMeta = (toy: { name: string; line: string }): PageMeta => ({ title: `${toy.name}: play it in your browser — Dhruv Poddar`, description: `${toy.name}. ${toy.line} A small browser game by Dhruv Poddar.` });
