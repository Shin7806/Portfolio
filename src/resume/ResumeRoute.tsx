import ResumeApp from './ResumeApp';
import { useMeta } from '../components/Primitives';
import { seo } from '../data/seo';
// Inter for text, as it always was; the site's serif for the name and project names.
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/newsreader/latin-500.css';
import './resume.css';

export default function ResumeRoute() {
  useMeta(seo.resume);
  return <ResumeApp />;
}
