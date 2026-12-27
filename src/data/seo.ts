/** Titles and descriptions of the fixed pages: used by the pages at runtime and by scripts/prerender.mjs. */
export type PageMeta = { title: string; description: string };
export const siteName = 'Dhruv Poddar';
export const seo = {
  home: { title: 'Dhruv Poddar — Product Designer in Bengaluru', description: 'Dhruv Poddar is a product designer and developer in Bengaluru who designs and builds products end to end: RS360, Radheshyam Greenlam, LinkNest, Vesper and rittai.' },
  work: { title: 'Work: product design case studies — Dhruv Poddar', description: 'Case studies by Dhruv Poddar: RS360, Radheshyam Greenlam, LinkNest, Vesper, rittai, SkillBridge, NeuroTwin and LogoFolio, from research and interface design to the code that shipped.' },
  archive: { title: 'Archive: posters, logos and banners — Dhruv Poddar', description: 'Posters, identities, banners and interface shots by Dhruv Poddar: every post and every slide.' },
  timeline: { title: 'Timeline: design work since 2019 — Dhruv Poddar', description: 'From the first Photoshop experiments in 2019 to RS360 in 2026: projects, milestones, Behance projects and Instagram posts by year.' },
  resume: { title: 'Résumé — Dhruv Poddar, Product Designer', description: 'Résumé of Dhruv Poddar, product designer and full-stack developer in Bengaluru: experience, projects, skills and education.' },
  missing: { title: 'Page not found — Dhruv Poddar', description: 'This page does not exist on Dhruv Poddar’s portfolio.' },
} satisfies Record<string, PageMeta>;
