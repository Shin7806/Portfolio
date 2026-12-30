import * as cv from '../resume/data';
import { useSavePdf } from '../resume/useSavePdf';
import { Key, KeyLink } from '../ui/Key';

/** The résumé at a glance. */
export function Brief() {
  const { busy, save } = useSavePdf();
  return <section id="resume" className="panel brief" data-mark="Résumé" aria-labelledby="brief-title"><div className="wrap">
    <div className="brief-side"><h2 id="brief-title" className="big">Résumé</h2><p className="lead">{cv.person.summary}</p><div className="row"><Key tone="pop" icon="download" disabled={busy} onClick={save}>{busy ? 'Making the PDF' : 'Save as PDF'}</Key><KeyLink to="/resume" tone="line">Read it here</KeyLink></div></div>
    <div className="brief-list">
      {cv.experience.map(job => <div key={job.title} className="brief-job"><p>{job.dates}</p><div><h3>{job.title}</h3><p>{job.org}{job.place ? `, ${job.place}` : ''}</p>{job.points.length ? <ul>{job.points.map(point => <li key={point}>{point}</li>)}</ul> : <p>{job.summary}</p>}</div></div>)}
      <div className="brief-job"><p>{cv.education[0].dates}</p><div><h3>{cv.education[0].title}</h3><p>{cv.education[0].place}</p></div></div>
      <dl>{cv.skills.map(group => <div key={group.title}><dt>{group.title}</dt><dd>{group.items.join(', ')}</dd></div>)}</dl>
    </div>
  </div></section>;
}
