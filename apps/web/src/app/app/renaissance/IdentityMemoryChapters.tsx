import { BookOpen } from 'lucide-react';
import { memoryChapters } from '@koma-b2c/domain/identity-caderno';
import type { Identity } from '@koma-b2c/domain/identity-engine';
import type { JournalEntry } from '@koma-b2c/domain/prototype-journal';

export function IdentityMemoryChapters({ entries, identity }: { entries: JournalEntry[]; identity: Identity }) {
  const chapters=memoryChapters(entries);
  if(!chapters.length)return <article className="ki-album-blank">
    <BookOpen size={42} aria-hidden="true"/>
    <span className="kr-label">Seu álbum · à espera</span>
    <h2>A primeira página ainda está em branco</h2>
    <p>Uma experiência registrada já abre o primeiro capítulo.</p>
  </article>;
  return <div className="ki-album-chapters" aria-label="Capítulos das memórias">
    {chapters.map(chapter=><section key={chapter.key}>
      <div className="kr-row kr-spread ki-chapter-head"><h2>{chapter.month}</h2><small>{chapter.records.length} {chapter.records.length===1?'memória':'memórias'}</small></div>
      {chapter.records.map(({entry,place})=><article className="ki-memory-leaf" key={entry.id}>
        <time dateTime={entry.date}>{entry.date.slice(-2)}</time>
        <div><h3>{entry.dishName||place}</h3>{entry.dishName && <small>{place}</small>}
          {entry.note && <p>{entry.note}</p>}
          {identity.details[entry.id]?.repeat && <small>Repetiria</small>}
        </div>
      </article>)}
    </section>)}
  </div>;
}
