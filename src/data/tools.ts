export type Tool = { name: string; icon: string; colour: string; group: 'Design' | 'Build' | 'AI'; mono?: boolean; what: string; line: string };
const tool = (name: string, icon: string, colour: string, group: Tool['group'], what: string, line: string, mono?: boolean): Tool => ({ name, icon, colour, group, what, line, mono });

/** What I work with, in the order shown. `what` is a keyword, `line` is what I use it for. No project names here, so nothing needs updating when a project ships. */
export const tools: Tool[] = [
  tool('Figma', 'figma', '#A259FF', 'Design', 'Interface design', 'Screens, flows, prototypes and design systems start here.'),
  tool('Photoshop', 'photoshop', '#31A8FF', 'Design', 'Image editing', 'Posters, product pictures and social posts.'),
  tool('Illustrator', 'illustrator', '#FF9A00', 'Design', 'Vector design', 'Logos and marks that stay sharp at any size.'),
  tool('Blender', 'blender', '#E87D0D', 'Design', '3D', 'Objects and rooms that end up in the browser.'),
  tool('Notion', 'notion', '#8C8C8C', 'Design', 'Planning', 'Notes, briefs and to-do lists for every project.', true),
  tool('HTML', 'html', '#E34F26', 'Build', 'Structure', 'The skeleton of every page.'),
  tool('CSS', 'css', '#1572B6', 'Build', 'Styling', 'Layout, colour, type and motion.'),
  tool('JavaScript', 'javascript', '#F7DF1E', 'Build', 'Interaction', 'Everything on a page that moves or answers back.'),
  tool('TypeScript', 'typescript', '#3178C6', 'Build', 'Safer JavaScript', 'Catches mistakes before a visitor does.'),
  tool('React', 'react', '#61DAFB', 'Build', 'Interfaces', 'Pages built from small parts that can be reused.'),
  tool('Next.js', 'nextdotjs', '#8C8C8C', 'Build', 'Web framework', 'Fast sites that search engines can read.', true),
  tool('Tailwind', 'tailwind', '#38BDF8', 'Build', 'Design tokens in code', 'Keeps spacing and colour the same everywhere.'),
  tool('three.js', 'threedotjs', '#8C8C8C', 'Build', '3D on the web', 'Products and rooms you can turn around.', true),
  tool('Supabase', 'supabase', '#3FCF8E', 'Build', 'Backend', 'Logins, data and files for live products.'),
  tool('PostgreSQL', 'postgresql', '#4169E1', 'Build', 'Database', 'Where stock, prices and quotations are kept.'),
  tool('Vercel', 'vercel', '#8C8C8C', 'Build', 'Hosting', 'Puts the work online, with a preview of each change.', true),
  tool('Git', 'git', '#F05032', 'Build', 'Version history', 'Every change saved, and easy to undo.'),
  tool('VS Code', 'vscode', '#23A9F2', 'Build', 'Code editor', 'Where the code gets read, changed and checked.'),
  tool('ChatGPT', 'openai', '#8DAD9E', 'AI', 'Thinking partner', 'Talking an idea through before it becomes a design.', true),
  tool('Claude', 'claude-color', '#D97757', 'AI', 'Building partner', 'Turns my designs and directions into working code.'),
  tool('Gemini', 'gemini-color', '#7186EE', 'AI', 'Research', 'A second opinion, and quick answers.'),
  tool('Antigravity', 'antigravity-color', '#7C9CF5', 'AI', 'AI code editor', 'Trying an idea quickly in a real project.'),
  tool('Codex', 'codex', '#8C8C8C', 'AI', 'Coding agent', 'Fixes and small features, checked by me.', true),
];
