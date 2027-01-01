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
          <Film name="waterline" eager alt="A submarine seen from the waterline. Half the picture is above the surface and half below, and the line between them moves with the waves." />
          <div className="wide">
            <h1>Undersea</h1>
            <p>An ocean you can explore in your browser. The waves, the clouds and the animals are all computed as you watch.</p>
            <p className="acts"><a className="go" href={SIM}>Explore the sea</a><a className="quiet" href="#try">Everything you can try</a></p>
          </div>
        </section>

        <section className="say wide" data-depth="0">
          <h2>What is it?</h2>
          <div>
            <p>It started as a companion to a book, ‘Shadow Divers’ by Robert Kurson. The idea was to have a few U-boats you could open up and look inside, with blueprints and machinery that works. Of course, a boat also needs some water around it, and the water needs some animals, and so on.</p>
            <p>Now I’d like it to be a whole ocean, simulated well enough that you want to go down and have a look. The sea and its animals come first, then reefs, caves and wrecks in real places. None of it is filmed. It’s all worked out while you look at it.</p>
          </div>
        </section>

        <section className="say why wide" data-depth="0">
          <h2>Why am I building it?</h2>
          <div>
            <p>I grew up on ocean documentaries and wanted to be a marine biologist and a diver. Well, I became a software engineer. I do dive, though (I’m a rescue diver), and I’ve never stopped being fascinated by what’s down there.</p>
            <p>I also like building systems, mostly because it’s the best way I know to understand them, and an ocean is about as big a system as you can pick. It should be beautiful to look at too. And with a bit of luck, I’ll get better at telling one fish from another along the way.</p>
            <p>Will it ever be finished? Probably not, and I don’t mind. I wanted something big enough to keep playing with for years.</p>
          </div>
        </section>

        <section id="sea" data-depth="0">
          <div className="wide head">
            <h2>Pick your weather</h2>
            <p>Same boat and same camera every time, in four kinds of sea, plus dusk and moonlight.</p>
          </div>
          <SameSea />
          <div className="wide pair">
            <Shot src="sea-along-hull" alt="Foam and green water along grey plating" title="Along the hull.">Waves bounce off the plating, and the foam goes where the water goes (which is harder than it sounds).</Shot>
            <Shot src="water-running-off" alt="Water pouring down the side of the hull from a row of slots" title="Draining.">When the boat lifts, water runs down the steel and pours out of the flood slots. Those are actual holes in the model.</Shot>
          </div>
        </section>

        <section className="full" data-depth="2">
          <Film name="storm" alt="The bow of the boat working through a storm sea" />
          <div className="wide note"><h2>In a storm</h2><p>The boat has its real weight, so it pitches and heaves accordingly. Any water that lands on deck has to find its way off again, off the sides and out through the slots.</p></div>
        </section>

        <section id="life" data-depth="5">
          <div className="wide head"><h2>There are animals too</h2><p>Seventeen kinds so far, from whales and sharks to jellyfish and seabirds. Which ones turn up depends on where you are, how deep, the weather and the time of day. They’re all being reworked at the moment, more on that in the roadmap.</p></div>
          <div className="wide pair">
            <Shot src="humpback-dive" alt="The flukes of a humpback whale going down, water streaming from the edge" title="Humpback, diving.">The water comes off the tail in threads and then breaks into drops.</Shot>
            <Shot src="pilot-whales" alt="Two pilot whales surfacing near the boat" title="Pilot whales.">Look at the water just before one comes up: it lifts first, then the back comes through.</Shot>
            <Shot src="breach" alt="A humpback whale leaping out of the sea" title="Humpback, jumping.">They do this on about one visit in eight. If you don’t feel like waiting, there’s a button for it once one is near.</Shot>
            <Shot src="blue-shark" alt="A blue shark passing the submerged hull, with patterns of sunlight on the steel" title="Blue shark.">Go below the surface if you want to meet this one.</Shot>
          </div>
        </section>

        <section id="reef" data-depth="12">
          <div className="full"><Image src="/img/reef.jpg" alt="A coral reef in clear blue water" fill sizes="100vw" quality={85} />
            <div className="wide note"><h2>The first reef</h2><p>The rock, sand and corals are all generated from a set of rules, and then the animals move in. It’s very much work in progress, so expect a few rough edges.</p><p className="acts"><a className="quiet" href={REEF}>Swim around the reef</a></p></div>
          </div>
          <div className="wide pair">
            <Shot src="clown" alt="A clownfish among the arms of an anemone" title="Clownfish.">The closer you get, the more there should be to see. I want that to be true everywhere, not only on the reef.</Shot>
            <Shot src="diver" alt="A scuba diver hovering in blue water" title="The diver.">There’s no recorded animation here. Buoyancy, trim, kicks and breathing are all worked out from the physics.</Shot>
          </div>
        </section>

        <section id="boats" data-depth="40">
          <div className="wide head">
            <h2>It started with four U-boats</h2>
            <p>The hulls are generated from the real dimensions, and the blueprints are drawn from the 3D models. So if a valve gets added to a boat, it also shows up on its blueprint.</p>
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
          <div className="wide head"><h2>Look inside</h2><p>Drag across the hull to open it. You can do the same in the workshop, with the sea still moving around the boat.</p></div>
          <div className="wide"><Wipe /></div>
          <div className="wide rooms">
            {rooms.map(r => <Shot key={r.img} src={`room-${r.img}`} alt={`Inside the ${r.name.toLowerCase()}`} title={`${r.name}.`}>{r.text}</Shot>)}
          </div>
        </section>

        <section id="try" data-depth="70">
          <div className="wide head"><h2>Try it yourself</h2><p>There are two places to explore. Further down are the benches, where one difficult thing at a time gets worked on before it goes into the sea.</p></div>
          <ul className="wide places">
            {places.map(p => (
              <li key={p.href}><a href={p.href}>
                <Image src={`/img/${p.img}.jpg`} alt="" fill sizes="(max-width: 760px) 100vw, 650px" quality={85} />
                <div><h3>{p.name}</h3><p>{p.text}</p><span className="go">{p.act}</span></div>
              </a></li>
            ))}
          </ul>
          <div className="wide"><h3 className="sub">The benches</h3><p className="dim">These are experiments, so some of them will look odd or break. Have a play anyway.</p></div>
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
          <h2>How it works</h2>
          <dl>{methods.map(m => <div key={m.name}><dt>{m.name}</dt><dd>{m.text}</dd></div>)}</dl>
          <p>If somebody has already published a good way of doing something, I’d rather start from that than invent my own. The rest is plain JavaScript with <a href="https://threejs.org">three.js</a>, and it’s meant to run on a phone too. <a href={`${REPO}/blob/main/docs/ARCHITECTURE.md`}>Here’s how the code is laid out</a>.</p>
        </section>

        <section id="roadmap" data-depth="110">
          <div className="wide head"><h2>What’s done and what isn’t</h2><p>The further you scroll, the longer you’ll have to wait for it.</p></div>
          <ol className="wide road">
            {roadmap.map((r, i) => (
              <li key={r.id} id={r.id} data-depth={[115, 140, 170, 200][i]}>
                <div><h3>{r.when}</h3><p>{r.note}</p></div>
                <ul>{r.items.map(([name, text]) => <li key={name}><b>{name}</b><span>{text}</span></li>)}</ul>
              </li>
            ))}
          </ol>
          <p className="wide more"><a href={`${REPO}/blob/main/ROADMAP.md`}>Read the full roadmap</a></p>
        </section>

        <section className="end" data-depth="230">
          <div className="wide">
            <h2>That’s it, have a go</h2>
            <p>It works on a computer or a phone, in any browser that supports WebGL 2 (if yours is fairly recent, it does). There’s nothing to install.</p>
            <p className="acts"><a className="go" href={SIM}>Explore the sea</a><a className="quiet" href={REPO}>See the source</a></p>
          </div>
        </section>
      </main>
      <footer className="wide">
        <div><h2>About the subject</h2><p>These boats were weapons. Most of the men who served in them died, and so did tens of thousands of merchant seamen. This project is about the engineering and the history. It shows no Nazi symbols.</p></div>
        <div><h2>Credits</h2><p>All the pictures on this page were rendered by the simulation. Built with three.js. Cloud shapes and density model from <a href="https://github.com/takram-design-engineering/three-geospatial">@takram/three-clouds</a>, MIT. Water recording by Luftrum, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, edited. <a href={`${REPO}#credits-and-licences`}>All credits and licences</a>.</p></div>
      </footer>
    </>
  );
}
