import Flight from "@/components/Flight";
import Sound from "@/components/Sound";
import { getContributionTotal } from "@/lib/contributions";
import { GITHUB_USER, HERO, PROJECTS, SOCIALS } from "@/lib/content";

function Insignia() {
  return (
    <svg aria-hidden="true" viewBox="0 0 80 52" fill="currentColor" className="insignia">
      <circle cx="40" cy="16" r="7" />
      <g stroke="currentColor">
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={i % 2 ? "M40 6v-3" : "M40 6V0"} transform={`rotate(${i * 15 - 105} 40 16)`} />
        ))}
      </g>
      <path id="wing" d="M0 7C13 14 33 13 40 33 26 20 10 24 0 7ZM6 19C14 24 32 23 39 36 28 28 15 34 6 19ZM15 30C23 33 31 31 38 39 28 35 24 40 15 30ZM25 39C33 39 38 39 40 49L36 44Z" />
      <use href="#wing" transform="translate(80) scale(-1 1)" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 20 20" fill="none">
      <path d="M3 17 17 3M4 3h13v13" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export default async function Home() {
  const total = await getContributionTotal(GITHUB_USER);
  return (
    <>
      <main>
        <section id="top" className="story" aria-labelledby="name">
          <div className="stage">
            <div className="sky" />
            <Flight />
            <header className="masthead">
              <a href="#top" aria-label="Ishan Panta, back to top"><Insignia /></a>
              <nav aria-label="Main">
                <a href="#about">About</a>
                <a href="#work">Work</a>
                <a href={`mailto:${HERO.email}`}>Contact <Arrow /></a>
              </nav>
            </header>
            <div className="intro">
              <h1 id="name">{HERO.first} <em>{HERO.last}</em></h1>
              <p>{HERO.role}<br />based in {HERO.place}, Nepal.</p>
            </div>
            <div className="controls">
              <a className="explore" href="#about">
                <svg aria-hidden="true" viewBox="0 0 16 38" width="16" height="38" fill="none">
                  <path d="M8 0v36m-7-8 7 8 7-8" stroke="currentColor" />
                </svg>
                Scroll to explore
              </a>
              <Sound />
            </div>
          </div>
        </section>

        <div className="portfolio">
          <section id="about">
            <h2>About</h2>
            <div className="bio">
              <p>{HERO.bio}</p>
              <p>
                I work at {HERO.company}. On my own time, I build free, local
                alternatives to software you should not have to subscribe to.
              </p>
              <p>
                I’m interested in blockchain, AI and web development. Lately I’ve
                been exploring multi-tenant systems, point of sale architecture,
                subscription dashboards and distributed systems. I’m also
                learning French and Japanese. I’ve passed the JLPT N5.
              </p>
              {SOCIALS.map(({ key, label, href }) => (
                <a key={key} className="profile" href={href} target="_blank" rel="noreferrer">
                  {label}{total && ` · ${total} contributions`} <Arrow />
                </a>
              ))}
            </div>
          </section>
          <section id="work">
            <h2>Work</h2>
            <ul>
              {PROJECTS.map(({ name, href }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noreferrer">{name}<Arrow /></a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <footer>
        <a href={`mailto:${HERO.email}`}>{HERO.email} <Arrow /></a>
        <a href="#top">Back to top <Arrow /></a>
      </footer>
    </>
  );
}
