import Image from 'next/image';
import { Film } from '@/components/Film';
import { Weather } from '@/components/Weather';
import { Wipe } from '@/components/Wipe';
import { experiments, REEF, REPO, roadmap, SUB } from '@/lib/content';

/** A picture with its name on it. */
function Tile({ src, name, alt, className, sizes = '(max-width: 760px) 100vw, 50vw' }: { src: string; name: string; alt: string; className?: string; sizes?: string }) {
  return <figure className={className}><Image src={`/img/${src}.jpg`} alt={alt} fill sizes={sizes} quality={85} /><figcaption>{name}</figcaption></figure>;
}

export default function Page() {
  return (
    <>
      <a className="skip" href="#explore">Skip to the content</a>
      <header>
        <a href="#top" className="mark">Undersea</a>
        <nav aria-label="Main"><a href="#explore">Explore</a><a href="#experiments">Experiments</a><a href="#roadmap">Roadmap</a><a href={REPO}>GitHub</a></nav>
      </header>

      <main id="top">
        <section className="hero">
          <Film name="waterline" eager alt="A submarine at sea: half above and half below the water, then its bow breaking out of a wave, then water pouring off the hull" />
          <div className="in">
            <h1>Undersea</h1>
            <div>
              <p>A simulated ocean, rendered in real time in your browser.</p>
              <p className="acts"><a className="go" href={REEF}>Dive the reef</a><a className="go clear" href={SUB}>Board the submarine</a></p>
            </div>
          </div>
        </section>

        <section className="lead in">
          <p>Swim around a coral reef, or take a submarine out into the Atlantic. None of it is video. The waves, the clouds, the light and the animals are all drawn live, wherever you go.</p>
        </section>

        <section id="explore" className="doors" aria-label="Explore">
          <a href={REEF}>
            <Image src="/img/reef.jpg" alt="" fill sizes="(max-width: 760px) 100vw, 50vw" quality={85} />
            <div><h2>The reef</h2><p>A coral reef like the ones off Thailand’s west coast. Look for clownfish, stingrays and moray eels.</p><span className="go">Dive in</span></div>
          </a>
          <a href={SUB}>
            <Image src="/img/sea-dusk.jpg" alt="" fill sizes="(max-width: 760px) 100vw, 50vw" quality={85} />
            <div><h2>The submarine</h2><p>A German U-boat from 1942. Walk through it, take it under, or ride out a storm on the surface.</p><span className="go">Go aboard</span></div>
          </a>
        </section>

        <Weather />

        <section className="split in">
          <h2>Inside the submarine</h2>
          <p>It’s 77 metres long and modelled room by room, from the engines to the captain’s bunk. Drag the handle to cut it open.</p>
        </section>
        <Wipe />
        <div className="rooms">
          <Tile src="room-control" name="Control room" alt="Control room with valve wheels, pipes and a ladder to the tower" className="big" sizes="(max-width: 760px) 100vw, 66vw" />
          <Tile src="room-diesel" name="Engine room" alt="Two diesel engines with a narrow passage between them" />
          <Tile src="room-bow" name="Torpedo room" alt="Four torpedo tubes at the end of the bow room" />
        </div>
        <div className="plan">
          <Image src="/img/plan-inboard.webp" alt="Blueprint of the submarine, cut lengthwise to show every room" width={3600} height={656} sizes="(max-width: 760px) 220vw, 100vw" quality={85} />
        </div>

        <div className="deep">
          <section className="split in">
            <h2>The animals</h2>
            <p>Their size, shape and swimming are based on measurements of the real thing. You may have to wait for a whale, but you can also call one.</p>
          </section>
          <div className="tiles">
            <Tile src="blue-shark" name="Blue shark" alt="Blue shark swimming through shafts of sunlight" className="w12" sizes="100vw" />
            <Tile src="humpback" name="Humpback whale" alt="Humpback whale under water" className="w7" />
            <Tile src="clown" name="Clownfish" alt="Clownfish among the arms of an anemone" className="w5" />
            <Tile src="ray" name="Stingray" alt="Stingray on the sand beside the reef" className="w4" />
            <Tile src="moray" name="Giant moray" alt="Moray eel looking out of a hole in the reef" className="w4" />
            <Tile src="pilot-whales" name="Pilot whales" alt="Two pilot whales coming up beside the submarine" className="w4" />
          </div>

          <section id="experiments" className="split in">
            <h2>Experiments</h2>
            <p>Before something goes into the ocean, I work on it on a page of its own. They’re rough, but fun to play with.</p>
          </section>
          <ul className="list in">
            {experiments.map(e => (
              <li key={e.href}><a href={e.href}>
                <span><Image src={`/img/${e.img}.jpg`} alt="" fill sizes="200px" /></span>
                <div><h3>{e.name}</h3><p>{e.text}</p></div>
              </a></li>
            ))}
          </ul>

          <section id="roadmap" className="split in">
            <h2>Roadmap</h2>
            <p>I’d like this to become a whole ocean, with real places you can visit.</p>
          </section>
          <ol className="road in">
            {roadmap.map(r => <li key={r.when}><h3>{r.when}</h3><ul>{r.items.map(i => <li key={i}>{i}</li>)}</ul></li>)}
          </ol>

          <section className="why">
            <figure><Image src="/img/diver.jpg" alt="Scuba diver swimming above the sand" fill sizes="(max-width: 760px) 100vw, 50vw" quality={85} /></figure>
            <div>
              <h2>Why I’m making this</h2>
              <p>I grew up watching ocean documentaries and wanted to be a marine biologist. I became a software engineer instead, but I do dive, and I’m a qualified rescue diver.</p>
              <p>Undersea brings the two together. I learn how the ocean works by building it, and I get better at recognising the animals I see on a dive.</p>
              <p>It’s a personal project with no deadline. I plan to keep adding to it for years.</p>
            </div>
          </section>

          <footer className="in">
            <p>Every picture on this page was taken in the simulation. It’s built with <a href="https://threejs.org">three.js</a> and the code is on <a href={REPO}>GitHub</a>.</p>
            <p>U-boats were weapons. Tens of thousands of merchant seamen and most U-boat crews died in the war they were built for. Undersea shows the engineering and contains no Nazi symbols.</p>
            <p>Clouds based on <a href="https://github.com/takram-design-engineering/three-geospatial">@takram/three-clouds</a> (MIT). Water recording by Luftrum (<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, edited). <a href={`${REPO}#credits-and-licences`}>All credits</a>.</p>
          </footer>
        </div>
      </main>
    </>
  );
}
