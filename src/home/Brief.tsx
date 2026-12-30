import { useRef, useState } from 'react';
import * as cv from '../resume/data';
import { useSavePdf } from '../resume/useSavePdf';
import { glide } from '../lib/scroll';
import { Icon } from '../ui/Icon';
import { Key, KeyLink } from '../ui/Key';
import { sfx } from '../lib/sound';

/** The résumé at a glance, in the short wording from resume/data.ts. A phone shows the introduction and unfolds the rest on request. */
export function Brief() {
  const { busy, save } = useSavePdf(), section = useRef<HTMLElement>(null), [open, setOpen] = useState(false), school = cv.education[0];
  // Folding from the far end would leave the visitor somewhere else on the page, so it goes back to the top of the section.
  const flip = () => { sfx.tap(); setOpen(!open); if (open) glide(section.current!.getBoundingClientRect().top + scrollY - 12); };
  return <section ref={section} id="resume" className="panel brief" data-mark="Résumé" aria-labelledby="brief-title"><div className="wrap">
    <div className="brief-side"><h2 id="brief-title" className="big">Résumé</h2><p className="lead">{cv.person.short}</p><div className="row"><Key tone="pop" icon="download" disabled={busy} onClick={save}>{busy ? 'Making the PDF' : 'Save as PDF'}</Key><KeyLink to="/resume" tone="line">Read it here</KeyLink></div></div>
    <div className="brief-fold" id="brief-rest" data-open={open || undefined}><div className="brief-list">
      <div className="brief-part"><h3>Experience</h3><div>{cv.experience.map(job => <div key={job.title} className="brief-item"><h4>{job.title}</h4><span>{job.dates}</span><b>{job.org}{job.place ? `, ${job.place}` : ''}</b><p>{job.short}</p></div>)}</div></div>
      <div className="brief-part"><h3>Education</h3><div><div className="brief-item"><h4>{school.title}</h4><span>{school.dates}</span><b>{school.place}</b></div></div></div>
      <div className="brief-part"><h3>Skills</h3><dl>{cv.skills.filter(group => group.short).map(group => <div key={group.title}><dt>{group.title}</dt><dd>{group.short}</dd></div>)}</dl></div>
    </div></div>
    <button type="button" className="brief-more" aria-expanded={open} aria-controls="brief-rest" onClick={flip}>{open ? 'See less' : 'See more'}<Icon name="down" size={19} /></button>
  </div></section>;
}
