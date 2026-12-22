import SiteFrame from './components/SiteFrame';
import Hero from './components/Hero';
import Work from './components/Work';
import Archive from './components/Archive';
import ToolStack from './components/ToolStack';
import Lab from './components/Lab';
import Contact from './components/Contact';
import { useMeta } from './components/Primitives';
import { seo } from './data/seo';
import './styles/home.css';

export default function Portfolio() {
  useMeta(seo.home);
  return <SiteFrame closing={<Contact />}>
    <Hero />
    <Work />
    <Archive />
    <ToolStack />
    <Lab />
  </SiteFrame>;
}
