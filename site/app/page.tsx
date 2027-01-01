import Image from 'next/image';
import { Film } from '@/components/Film';
import { Gauge } from '@/components/Gauge';
import { SameSea } from '@/components/SameSea';
import { Wipe } from '@/components/Wipe';
import { benches, boats, methods, places, REEF, REPO, roadmap, rooms, SIM } from '@/lib/content';

const LONGEST = Math.max(...boats.map(b => b.length));

function Shot({ src, alt, title, children, sizes = '(max-width: 760px) 100vw, 50vw', className = '' }: { src: string; alt: string; title: string; children?: React.ReactNode; sizes?: string; className?: string }) {
  return (
    <figure className={className}>
      <div><Image src={`/img/${src}.jpg`} alt={alt} fill sizes={sizes} /></div>
      <figcaption><b>{title}</b>{children && <> {children}</>}</figcaption>
    </figure>
  );
}

export default function Page() {
  return (
    <>
      <a className="skip" href="#sea">Skip to the content</a>
      <header className="top"><div className="wide">
        <a href="#top" className="mark">Undersea</a>
        <nav aria-label="On this page">
          <a href="#sea">Sea</a><a href="#life">Life</a><a href="#reef">Reef</a><a href="#boats">Boats</a><a href="#roadmap">Roadmap</a>
        </nav>
        <a className="go" href="#try">Try it</a>
      </div></header>
      <Gauge />
      <main id="top">
        <section className="hero" data-depth="0">
          <Film name="waterline" eager alt="A submarine seen from the waterline. The sea washes up and down across the picture, half above the surface and half below." />
          <div className="wide">
            <h1>Undersea</h1>
            <p>An ocean made to be explored, in your browser. Every wave, cloud and animal is computed while you watch.</p>
            <p className="acts"><a className="go" href={SIM}>Explore the sea</a><a className="quiet" href="#try">Everything you can try</a></p>
          </div>
        </section>

        <section className="say wide" data-depth="0">
          <h2>Nothing here is filmed or painted.</h2>
          <div>
            <p>Undersea began as a companion to a book about divers and a lost submarine: a workshop of U-boats, from blueprint to working machinery. Then the water around them became the point.</p>
            <p>The aim now is a whole ocean, simulated closely enough that you want to go down and look. First the sea and its animals, then reefs, caves and wrecks in real places around the globe.</p>
          </div>
        </section>

        <section id="sea" data-depth="0">
          <div className="wide head">
            <h2>One sea, six moods</h2>
            <p>Same boat, same camera. Change the weather and the light.</p>
          </div>
          <SameSea />
          <div className="wide pair">
            <Shot src="sea-along-hull" alt="Foam and green water along grey plating" title="The sea against the hull.">Waves are thrown back by the plating, and the foam stays with the water instead of sliding over it.</Shot>
            <Shot src="water-running-off" alt="Water pouring down the side of the hull from a row of slots" title="Water leaving the hull.">As she lifts, a film runs down the steel and the flood slots empty. Each slot is a real opening.</Shot>
          </div>
        </section>

        <section className="full" data-depth="2">
          <Film name="storm" alt="The bow of the boat working through a storm sea" />
          <div className="wide note"><h2>A storm over the deck</h2><p>The boat pitches and heaves with her real weight. When a sea has passed, the water on the planks runs off to the sides and pours out of the slots.</p></div>
        </section>

        <section id="life" data-depth="5">
          <div className="full"><Image src="/img/life-wide.jpg" alt="A shark passing the submerged hull, with sunlight playing over the steel" fill sizes="100vw" quality={85} />
            <div className="wide note"><h2>Visitors</h2><p>The boat is not alone. Seventeen kinds of whale, dolphin, shark, fish, jellyfish and seabird come and go, depending on the waters, the depth, the weather and the hour.</p></div>
          </div>
          <div className="wide trio">
            <Shot className="big" src="humpback-dive" alt="The flukes of a humpback whale going down, water streaming from the edge" title="A humpback goes down." sizes="(max-width: 760px) 100vw, 60vw">Water runs off its flukes in threads that break into beads.</Shot>
            <Shot src="pilot-whales" alt="Two pilot whales surfacing near the boat" title="Pilot whales.">The sea rises over a back before the back breaks through.</Shot>
            <Shot src="breach" alt="A humpback whale leaping out of the sea" title="A breach.">About one visit in eight. You can also ask for it.</Shot>
          </div>
        </section>

        <section id="reef" data-depth="12">
          <div className="full"><Image src="/img/reef.jpg" alt="A coral reef in clear blue water" fill sizes="100vw" quality={85} />
            <div className="wide note"><h2>The first reef is growing</h2><p>Rock, sand and coral made by rules, then settled by the animals that belong there. This is work in progress, shown as it stands.</p><p className="acts"><a className="quiet" href={REEF}>Swim the reef</a></p></div>
          </div>
          <div className="wide pair">
            <Shot src="clown" alt="A clownfish among the arms of an anemone" title="A clownfish at home.">The closer you come, the more there is to see. That is the rule for every place.</Shot>
            <Shot src="diver" alt="A scuba diver hovering in blue water" title="A diver.">Buoyancy, trim, fins and breath are worked out from physics, not played back.</Shot>
          </div>
        </section>

        <section id="boats" data-depth="40">
          <div className="wide head">
            <h2>Where it began: four boats, inside and out</h2>
            <p>Each hull is generated from its real dimensions, and each blueprint is drawn from the finished model. Add a valve to the boat and it appears on the sheet.</p>
          </div>
          <div className="sheet">
            <div className="wide">
              <Image className="plan" src="/img/plan-inboard.webp" alt="Blueprint of a Type IXC/40, cut along the centreline to show every room" width={3600} height={656} sizes="(max-width: 760px) 190vw, 1240px" quality={85} />
              <ul>
                {boats.map(b => (
                  <li key={b.id}>
                    <div><Image src={`/img/plan-${b.id}.webp`} alt={`Side view of the ${b.name}`} width={b.plan[0]} height={b.plan[1]} sizes="(max-width: 760px) 90vw, 800px" style={{ width: `${(b.length / LONGEST) * 100}%` }} /></div>
                    <p><b>{b.name}</b><span>{b.role}, {b.year}</span><span>{b.length.toFixed(1)} m, crew of {b.crew}</span></p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="wide head"><h2>Open her up</h2><p>Drag across the hull. In the workshop the sea keeps moving around her while you look inside.</p></div>
          <div className="wide"><Wipe /></div>
          <div className="wide rooms">
            {rooms.map(r => <Shot key={r.img} src={`room-${r.img}`} alt={`Inside the ${r.name.toLowerCase()}`} title={`${r.name}.`}>{r.text}</Shot>)}
          </div>
        </section>

        <section id="try" data-depth="70">
          <div className="wide head"><h2>Try it yourself</h2><p>Two places to explore, and the benches where each hard part is worked on alone before it goes into the sea.</p></div>
          <ul className="wide places">
            {places.map(p => (
              <li key={p.href}><a href={p.href}>
                <Image src={`/img/${p.img}.jpg`} alt="" fill sizes="(max-width: 760px) 100vw, 650px" quality={85} />
                <div><h3>{p.name}</h3><p>{p.text}</p><span className="go">{p.act}</span></div>
              </a></li>
            ))}
          </ul>
          <div className="wide"><h3 className="sub">The benches</h3><p className="dim">Unfinished by nature. Open one, turn it round, push it until it breaks.</p></div>
          <ul className="wide benches">
            {benches.map(b => (
              <li key={b.href}><a href={b.href}>
                <span><Image src={`/img/${b.img}.jpg`} alt="" fill sizes="(max-width: 760px) 50vw, 250px" /></span>
                <h4>{b.name}</h4><p>{b.text}</p>
              </a></li>
            ))}
          </ul>
        </section>

        <section className="how wide" data-depth="90">
          <h2>Published science before own inventions</h2>
          <dl>{methods.map(m => <div key={m.name}><dt>{m.name}</dt><dd>{m.text}</dd></div>)}</dl>
          <p>It is plain JavaScript with <a href="https://threejs.org">three.js</a>, and it is built to run on a phone. <a href={`${REPO}/blob/main/docs/ARCHITECTURE.md`}>Read how the code is laid out</a>.</p>
        </section>

        <section id="roadmap" data-depth="110">
          <div className="wide head"><h2>The further down, the further off</h2><p>What is finished lies near the top. What we are still working towards lies in the dark.</p></div>
          <ol className="wide road">
            {roadmap.map((r, i) => (
              <li key={r.id} id={r.id} data-depth={[115, 140, 170, 200][i]}>
                <div><h3>{r.when}</h3><p>{r.note}</p></div>
                <ul>{r.items.map(([name, text]) => <li key={name}><b>{name}</b><span>{text}</span></li>)}</ul>
              </li>
            ))}
          </ol>
          <p className="wide more"><a href={`${REPO}/blob/main/ROADMAP.md`}>Read the whole roadmap</a></p>
        </section>

        <section className="end" data-depth="230">
          <div className="wide">
            <h2>Back to the surface</h2>
            <p>It opens in any browser with WebGL 2, on a computer or a phone. There is nothing to install.</p>
            <p className="acts"><a className="go" href={SIM}>Explore the sea</a><a className="quiet" href={REPO}>See the source</a></p>
          </div>
        </section>
      </main>
      <footer className="wide">
        <div><h2>About the subject</h2><p>These boats were weapons. Most of the men who served in them died, and so did tens of thousands of merchant seamen. The project is about engineering and history, and it shows no Nazi symbols.</p></div>
        <div><h2>Credits</h2><p>Every picture on this page was rendered by the simulation. Built with three.js. Cloud shapes and density model from <a href="https://github.com/takram-design-engineering/three-geospatial">@takram/three-clouds</a>, MIT. Water recording by Luftrum, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, edited. <a href={`${REPO}#credits-and-licences`}>All credits and licences</a>.</p></div>
      </footer>
    </>
  );
}
