import { Link } from 'react-router';
import { Mark, Page, useMeta, useTheme } from '../ui/Chrome';
import { BrandIcon } from '../ui/BrandIcon';
import { Back } from '../ui/Back';
import { Key } from '../ui/Key';
import { certifications, contacts, education, experience, languages, lineIcons, moreProjects, person, projects, site, skills, type Contact } from '../resume/data';
import { seo } from '../data/seo';
import { useSavePdf } from '../resume/useSavePdf';
// The sheet keeps its own type: Inter for text, Newsreader for the name and project names. The PDF uses the same two.
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/newsreader/latin-500.css';
import '../styles/resume.css';

function LineIcon({ paths, size = 14 }: { paths: string[]; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths.map(d => <path key={d} d={d} />)}</svg>;
}

function ContactIcon({ kind }: { kind: Contact['kind'] }) {
  return kind === 'web' ? <LineIcon paths={lineIcons.web} size={13} /> : <BrandIcon name={kind} size={13} />;
}

const external = (href: string) => href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
const brandName: Partial<Record<Contact['kind'], string>> = { linkedin: 'LinkedIn', github: 'GitHub', behance: 'Behance', instagram: 'Instagram' };

const Title = ({ id, children }: { id: string; children: string }) => <h2 id={id} className="cv-title">{children}</h2>;
const SideTitle = ({ id, children }: { id: string; children: string }) => <h2 id={id} className="cv-side-title">{children}</h2>;

/** The résumé as a paper sheet: two columns with a sidebar. "Save as PDF" makes the one-page A4 version of it from the same data (resume/ResumePdf.tsx). */
export default function ResumePage() {
  useMeta(seo.resume); useTheme();
  const { busy, save } = useSavePdf();
  return <Page><div className="wrap cv-wrap">
    <div className="cv-top"><Back to="/" /><Key tone="pop" icon="download" disabled={busy} onClick={save}>{busy ? 'Making the PDF' : 'Save as PDF'}</Key></div>
    <article className="cv-sheet">
      <header className="cv-head" data-mark="Top">
        {/* Three rows, two edges: name and mark; title; contact line and availability on one baseline. */}
        <div className="cv-head-top">
          <h1>{person.name}</h1>
          <a className="cv-mark" href={site.href} aria-label={`${site.label}, portfolio`}><Mark size={22} /></a>
          <p className="cv-role">{person.title}</p>
          <p className="cv-meta">
            <a href={person.email.href}><LineIcon paths={lineIcons.mail} size={13} /><span>{person.email.label}</span></a>
            <span><LineIcon paths={lineIcons.pin} size={13} /><span>{person.location}</span></span>
          </p>
          <p className="cv-status">{person.availability}</p>
        </div>
        <ul className="cv-contacts" aria-label="Website and profiles">
          {contacts.map(contact => <li key={contact.kind}>
            <a className="cv-contact" href={contact.href} {...external(contact.href)} aria-label={brandName[contact.kind] ? `${brandName[contact.kind]}: ${contact.label}` : undefined}><ContactIcon kind={contact.kind} /><span>{contact.label}</span></a>
          </li>)}
        </ul>
      </header>

      <div className="cv-body">
        <div className="cv-main">
          <section aria-labelledby="cv-summary" data-mark="Summary">
            <Title id="cv-summary">Summary</Title>
            <p className="cv-summary">{person.summary}</p>
          </section>

          <section aria-labelledby="cv-experience" data-mark="Experience">
            <Title id="cv-experience">Experience</Title>
            <div className="cv-roles">
              {experience.map(role => <article key={role.title} className="cv-role-item">
                <div className="cv-row"><h3>{role.title}</h3><span className="cv-dates">{role.dates}</span></div>
                <p className="cv-org">{role.org}{role.place ? ` · ${role.place}` : ''}</p>
                <p className="cv-text">{role.summary}</p>
                {role.points.length > 0 && <ul className="cv-points">{role.points.map(point => <li key={point}>{point}</li>)}</ul>}
              </article>)}
            </div>
          </section>

          <section aria-labelledby="cv-work" data-mark="Projects">
            <Title id="cv-work">Selected Projects</Title>
            <div className="cv-projects">
              {projects.map((project, i) => <article key={project.name} className="cv-project">
                <p className="cv-kicker">{i === 0 ? '✦ Featured · ' : ''}{project.kind} · {project.year}</p>
                {/* One link: the project's page on the site, which leads on to the live product or Behance. */}
                <div className="cv-project-head">
                  <h3>{project.name}</h3>
                  <Link className="cv-case" to={project.page} aria-label={`${project.name} case study`}>View case study<span aria-hidden="true">↗</span></Link>
                </div>
                <p className="cv-text">{project.line}</p>
                {project.points.length > 0 && <ul className="cv-points">{project.points.map(point => <li key={point}>{point}</li>)}</ul>}
              </article>)}
            </div>
            <p className="cv-more">Also: {moreProjects.map((p, i) => <span key={p.name}>{i > 0 && ', '}<Link to={p.page}>{p.name}</Link> ({p.kind})</span>)}.</p>
          </section>

          <section aria-labelledby="cv-certs" data-mark="Certificates">
            <Title id="cv-certs">Certifications</Title>
            <ul className="cv-certs">{certifications.map(cert => <li key={cert.name}>
              <span>{cert.name}</span>
              <a href={cert.href} {...external(cert.href)} aria-label={`View certificate: ${cert.name}`}>View<span aria-hidden="true">↗</span></a>
            </li>)}</ul>
          </section>
        </div>

        <aside className="cv-side" aria-label="Skills, languages and education">
          {skills.map((group, i) => <section key={group.title} aria-labelledby={`cv-skill-${i}`}>
            <SideTitle id={`cv-skill-${i}`}>{group.title}</SideTitle>
            <ul className="cv-pills">{group.items.map(item => <li key={item}>{item}</li>)}</ul>
          </section>)}
          <section aria-labelledby="cv-languages">
            <SideTitle id="cv-languages">Languages</SideTitle>
            <dl className="cv-langs">{languages.map(item => <div key={item.name}><dt>{item.name}</dt><dd>{item.level}</dd></div>)}</dl>
          </section>
          <section aria-labelledby="cv-education">
            <SideTitle id="cv-education">Education</SideTitle>
            {education.map(item => <div key={item.title} className="cv-edu">
              <h3>{item.title}</h3>
              <p>{item.place}</p>
              <p>{item.dates}</p>
            </div>)}
          </section>
        </aside>
      </div>
    </article>
  </div></Page>;
}
