import Contributions from "@/components/Contributions";
import Explore from "@/components/Explore";
import Flight from "@/components/Flight";
import { getContributions } from "@/lib/contributions";
import { GITHUB_USER, HERO, PROJECTS, SOCIALS } from "@/lib/content";

function Insignia() {
  return (
    <svg aria-hidden="true" viewBox="0 0 86 100" fill="currentColor" className="insignia">
      <path d="M11.8 99.7C11.4 99.1 12.0 92.5 12.8 87.5C17.7 59.0 34.0 34.2 57.6 19.3C58.9 18.5 58.7 18.7 55.5 21.5C33.4 40.7 19.8 65.9 17.6 91.7C17.3 95.0 17.0 95.5 14.5 98.0C12.4 100.0 12.1 100.2 11.8 99.7ZM33.3 84.7C30.9 82.2 27.4 81.1 23.8 81.6C23.0 81.7 22.2 81.8 22.2 81.7C21.7 81.2 26.5 65.8 27.7 64.3C28.7 62.8 32.9 61.5 40.7 60.2C50.6 58.6 51.9 58.1 45.9 58.4C39.0 58.6 34.0 59.2 30.7 60.1C29.9 60.3 29.3 60.5 29.3 60.4C29.3 60.1 30.5 57.8 30.8 57.5C31.7 56.6 35.8 55.5 41.6 54.7C45.4 54.2 46.0 54.0 44.5 53.8C42.7 53.5 37.7 53.7 35.0 54.1C33.7 54.3 32.5 54.5 32.5 54.5C32.3 54.3 35.7 48.5 38.0 45.1C41.0 40.6 41.6 40.0 42.9 39.4C44.9 38.5 48.6 38.0 54.9 37.6C62.6 37.2 63.2 37.0 59.3 36.5C56.4 36.0 50.3 35.9 47.3 36.1C46.0 36.2 44.9 36.3 44.9 36.3C44.6 36.0 52.1 28.0 55.2 25.2L57.2 23.4L60.5 23.3C66.3 23.0 69.7 22.5 72.7 21.2C74.7 20.4 74.6 20.2 72.2 20.7C68.5 21.4 63.5 21.7 60.5 21.3L59.4 21.2L61.5 19.4C63.9 17.3 66.7 15.1 70.3 12.4C73.7 9.9 73.7 9.8 70.1 10.9C61.7 13.6 51.4 19.7 43.0 26.9C40.6 28.9 40.4 29.1 40.2 28.7C39.8 27.4 39.7 20.0 40.2 16.8C40.4 15.5 40.0 15.8 39.5 17.2C38.6 19.6 38.2 22.2 38.1 26.3C38.0 31.8 38.1 31.2 35.5 34.1C32.8 37.2 30.0 40.6 28.1 43.0C27.4 44.0 26.8 44.8 26.8 44.8C26.2 44.8 24.3 37.9 23.6 33.5C23.4 31.6 23.1 30.0 23.1 30.0C23.0 30.0 22.9 30.8 22.9 31.9C22.6 35.1 23.2 39.7 24.5 44.9C24.8 46.0 25.0 47.0 25.0 47.3C25.0 47.6 23.4 50.4 23.1 50.4C22.7 50.4 20.4 42.0 19.8 38.4C19.3 34.9 19.2 34.6 19.0 35.4C18.5 37.5 18.9 41.6 20.3 48.1C21.5 53.8 21.5 53.3 19.2 58.1C18.1 60.3 16.9 62.7 16.6 63.5C16.3 64.2 16.0 64.9 15.9 64.9C15.6 64.9 13.6 61.9 12.5 60.0C10.6 56.6 10.5 57.3 12.2 61.7C12.5 62.6 13.3 64.2 13.9 65.2C15.1 67.5 15.1 67.0 13.6 71.9C12.8 74.1 12.1 76.7 11.9 77.5C11.4 79.4 11.4 79.4 10.7 78.3C8.7 75.3 5.7 73.4 1.7 72.5C-0.1 72.2 -0.1 72.2 0.7 71.8C2.6 71.0 4.3 70.9 7.2 71.7C8.0 71.9 8.7 72.1 8.8 72.1C8.9 72.1 8.1 71.2 7.1 70.2C3.0 66.1 0.8 61.8 0.8 58.2L0.8 57.1L1.9 58.9C3.7 61.9 5.8 64.3 7.8 65.7C9.0 66.6 9.0 66.5 7.9 64.0C3.6 55.0 3.6 46.9 7.8 38.8C8.4 37.6 9.0 36.6 9.1 36.6C9.1 36.6 9.3 37.5 9.5 38.7C10.0 42.9 11.4 46.9 13.4 49.9C14.8 51.8 14.8 51.8 14.3 49.1C11.9 36.5 13.0 30.2 18.4 24.2C20.7 21.6 28.9 14.4 29.2 14.7C29.3 14.7 29.1 15.6 28.9 16.6C28.0 20.5 28.4 29.5 29.5 30.6C29.6 30.7 29.8 29.6 30.0 28.2C31.9 13.9 35.3 9.1 46.2 4.9C48.4 4.0 48.3 4.0 47.6 5.5C45.8 8.9 44.8 12.8 44.8 15.9C44.8 18.0 45.1 18.0 45.8 16.1C47.0 12.8 47.4 11.8 48.3 10.0C51.0 4.7 53.8 2.1 57.8 1.3C60.1 0.9 60.1 0.9 59.0 2.5C57.6 4.6 56.4 7.0 56.0 8.9C55.3 11.5 55.5 11.7 56.8 9.5C60.1 4.0 63.4 0.9 66.9 0.2C70.7 -0.5 80.5 0.7 84.6 2.5C85.7 3.0 85.9 4.1 85.5 8.4C84.3 23.0 79.6 27.6 63.2 30.6C60.1 31.1 59.8 31.3 60.9 31.6C64.6 32.6 70.5 32.3 75.8 30.8C76.9 30.4 77.9 30.2 78.0 30.2C78.2 30.2 76.1 34.0 74.9 35.9C71.3 41.2 65.3 44.0 53.2 45.8C48.7 46.4 48.6 46.5 49.7 46.8C53.3 48.1 61.0 48.0 66.6 46.6C68.2 46.2 68.2 46.1 66.6 48.9C59.7 61.1 54.7 64.5 40.6 66.6C38.8 66.9 38.8 66.9 39.4 67.1C41.8 68.1 47.9 68.4 52.2 67.6C55.1 67.1 55.0 67.0 53.7 68.5C49.5 73.1 43.9 74.9 34.2 75.0L32.3 75.0L35.1 76.1C38.4 77.5 40.1 77.9 42.8 78.1C44.7 78.2 44.7 78.2 43.9 78.6C41.7 79.8 38.6 80.1 34.7 79.3C30.5 78.5 28.1 78.6 29.8 79.4C31.6 80.2 33.5 82.6 34.1 84.7C34.4 85.9 34.4 85.9 33.3 84.7Z" />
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
  const contributions = await getContributions(GITHUB_USER);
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
              <Explore />
            </div>
          </div>
        </section>

        <div className="portfolio">
          <section id="about" tabIndex={-1}>
            <h2>About</h2>
            <div className="bio">
              <p>{HERO.bio}</p>
              <p>
                I work at {HERO.company}. On my own time, I build free, local
                alternatives to software you should not have to subscribe to.
              </p>
              <p>
                I’m into blockchain, AI and web development. Lately I’ve been
                exploring multi-tenant systems, point-of-sale architecture and
                subscription dashboards, with a growing interest in cloud-native
                and distributed systems.
              </p>
              <p>
                I’m learning French and Japanese. I’ve passed the JLPT N5.
              </p>
              {SOCIALS.map(({ key, label, href }) => (
                <a key={key} className="profile" href={href} target="_blank" rel="noreferrer">
                  {label}{contributions.total && ` · ${contributions.total} contributions`} <Arrow />
                </a>
              ))}
              {contributions.days.length > 0 && <Contributions {...contributions} />}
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
    </>
  );
}
