import { Badge, Grid, Heading, Image, Meter, Panel, Row, Section, Segmented, Stack, Stat, Stats, Table, Tabs, Text, Time, Timeline, useCanvasState } from 'atelier';
import { data } from './animal-panel.data.ts';

export const meta = { title: 'Animal judging panel' };

type State = 'todo' | 'doing' | 'judging' | 'back' | 'done';
type Part = { passed: number; state: string; left: string[]; good?: string };
type Animal = {
  id: string; name: string; group: number; img?: string; imgNote?: string; now: string;
  marks?: Record<string, number>; parts: Record<string, Part>;
};

const animals = data.animals as unknown as Animal[];
const REVIEWS = data.reviewers.length;
const PARTS = ['shape', 'skin', 'move', 'surface'];
const TITLE: Record<string, string> = { shape: 'Shape', skin: 'Skin', move: 'Swimming', surface: 'At the surface' };
const STATE = {
  todo: { label: 'waiting', tone: 'muted' },
  doing: { label: 'in progress', tone: 'info' },
  judging: { label: 'being judged', tone: 'warning' },
  back: { label: 'sent back, in progress', tone: 'danger' },
  done: { label: 'done', tone: 'success' },
} as const;

const partsOf = (a: Animal) => PARTS.filter((p) => a.parts[p]).map((p) => a.parts[p]!);
const need = (a: Animal) => partsOf(a).length * REVIEWS;
const passed = (a: Animal) => partsOf(a).reduce((n, p) => n + p.passed, 0);
const busy = (p: Part) => p.state === 'doing' || p.state === 'back' || p.state === 'judging';
const working = (a: Animal) => partsOf(a).some(busy);
const finished = (a: Animal) => passed(a) === need(a);
const sum = (f: (a: Animal) => number) => animals.reduce((n, a) => n + f(a), 0);
const name = (a: Animal, p: string) => (p === 'move' && a.group === 3 ? 'Flight' : TITLE[p]!);

function Dots({ part }: { part?: Part }) {
  if (!part) return <Text tone="muted" as="span">–</Text>;
  const s = STATE[part.state as State];
  return (
    <Text as="span" tone={part.passed === REVIEWS ? 'success' : s.tone}>
      {'●'.repeat(part.passed)}
      {busy(part) ? '◐' : ''}
      {'○'.repeat(Math.max(0, REVIEWS - part.passed - (busy(part) ? 1 : 0)))}
    </Text>
  );
}

function Legend() {
  return (
    <Stack gap={4}>
      <Text size="sm" tone="secondary">One dot for each reviewer. ● passed, ◐ being worked on, ○ still to come, – does not apply.</Text>
      <Row gap={12}>
        {(['doing', 'back', 'judging', 'done', 'todo'] as const).map((s) => <Text key={s} size="sm" as="span" tone={STATE[s].tone}>{STATE[s].label}</Text>)}
      </Row>
    </Stack>
  );
}

function Overview() {
  return (
    <Stack gap={14}>
      <Panel title="In progress now" info={`${animals.filter(working).length} animals`} tone="info">
        <Stack gap={8}>
          {animals.filter(working).map((a) => (
            <Row key={a.id} gap={8} justify="between" align="start">
              <Text weight="medium" as="span">{a.name}</Text>
              <Text size="sm" tone="secondary" as="span">{a.now}</Text>
            </Row>
          ))}
        </Stack>
      </Panel>
      <Legend />
      {data.groups.map((g, i) => (
        <Panel key={g} title={g}>
          <Table
            dense
            columns={[
              { key: 'name', label: 'Animal', sortable: false },
              { key: 'shape', label: 'Shape', sortable: false, render: (a: Animal) => <Dots part={a.parts.shape} /> },
              { key: 'skin', label: 'Skin', sortable: false, render: (a: Animal) => <Dots part={a.parts.skin} /> },
              { key: 'move', label: i === 3 ? 'Flight' : 'Swim', sortable: false, render: (a: Animal) => <Dots part={a.parts.move} /> },
              ...(i === 0 ? [{ key: 'surface', label: 'Up', sortable: false, render: (a: Animal) => <Dots part={a.parts.surface} /> }] : []),
            ]}
            rows={animals.filter((a) => a.group === i)}
          />
        </Panel>
      ))}
      <Text size="sm" tone="muted">"Up" is coming up, breathing and going down.</Text>
      <Panel title="Faults several animals share">
        <Stack gap={6}>
          {data.shared.map((s) => (
            <Row key={s.title} gap={8} align="start" wrap={false}>
              <Text as="span" tone={STATE[s.state as State].tone}>{s.state === 'done' ? '✓' : s.state === 'todo' ? '○' : '◐'}</Text>
              <Stack gap={0}>
                <Text as="span">{s.title}</Text>
                {'note' in s && s.note && <Text as="span" size="sm" tone="muted">{s.note}</Text>}
              </Stack>
            </Row>
          ))}
        </Stack>
      </Panel>
    </Stack>
  );
}

function One({ a }: { a: Animal }) {
  return (
    <Panel title={a.name} info={<Badge tone={finished(a) ? 'success' : working(a) ? 'info' : 'muted'}>{finished(a) ? 'done' : working(a) ? 'in progress' : 'waiting'}</Badge>} tone={working(a) ? 'info' : undefined}>
      <Stack gap={10}>
        {a.img && <Image path={a.img} alt={`Our ${a.name.toLowerCase()} as it looks at present`} caption={a.imgNote ?? 'before this pass'} />}
        <Text>{a.now}</Text>
        <Meter value={passed(a)} max={need(a)} label={`Reviews passed: ${passed(a)} of ${need(a)}`} tone="success" />
        {PARTS.filter((p) => a.parts[p]).map((p) => {
          const part = a.parts[p]!;
          return (
            <Section key={p} title={name(a, p)} count={<Dots part={part} />} info={a.marks?.[p] !== undefined ? `began at ${a.marks[p]} of 10` : undefined} open={busy(part)} stateKey={`part:${a.id}:${p}`}>
              <Stack gap={4}>
                <Text size="sm" tone={STATE[part.state as State].tone}>{STATE[part.state as State].label}</Text>
                {part.left.map((l) => <Text key={l} size="sm">○ {l}</Text>)}
                {part.good && <Text size="sm" tone="success">✓ Good, keep: {part.good}</Text>}
              </Stack>
            </Section>
          );
        })}
      </Stack>
    </Panel>
  );
}

const SHORT = ['Whales', 'Sharks, fish', 'Jellyfish', 'Birds', 'New'];

function Animals() {
  const [open, setOpen] = useCanvasState('group', SHORT[0]!);
  const i = Math.max(0, SHORT.indexOf(open));
  return (
    <Stack gap={12}>
      <Segmented items={SHORT} active={SHORT[i]} onChange={setOpen} />
      <Heading level={2}>{data.groups[i]}</Heading>
      <Grid min={300} gap={14}>{animals.filter((a) => a.group === i).map((a) => <One key={a.id} a={a} />)}</Grid>
    </Stack>
  );
}

function Verdicts() {
  return (
    <Stack gap={14}>
      {data.reviewers.map((r) => (
        <Panel key={r.n} title={`${r.n} · ${r.name}`}>
          <Stack gap={6}>
            <Text>{r.asks}</Text>
            <Text size="sm" tone="secondary">{r.now}</Text>
          </Stack>
        </Panel>
      ))}
      <Panel title="Verdicts" info={String(data.verdicts.length)}>
        <Timeline items={[...data.verdicts].sort((a, b) => (a.at < b.at ? 1 : -1)).map((v) => ({ at: v.at, title: v.title, body: v.text, who: v.who, tone: v.ok === null ? 'info' : v.ok ? 'success' : 'danger' }))} />
      </Panel>
    </Stack>
  );
}

export default function AnimalPanel() {
  const all = sum(need);
  const got = sum(passed);
  return (
    <Stack gap={14}>
      <Panel title="Animal judging panel" info={<Time at={data.updated} />} tone="accent">
        <Stack gap={10}>
          <Text>Every animal has to pass a biologist, a wildlife camera operator and an effects supervisor, separately for shape, skin, swimming and, for whales and dolphins, the surface.</Text>
          <Stats min={90}>
            <Stat label="Done" value={`${animals.filter(finished).length}/${animals.length}`} />
            <Stat label="In progress" value={animals.filter(working).length} tone="info" />
            <Stat label="Sent back" value={animals.filter((a) => partsOf(a).some((p) => p.state === 'back')).length} tone="danger" />
          </Stats>
          <Meter value={got} max={all} label={`Reviews passed: ${got} of ${all}`} tone="success" />
        </Stack>
      </Panel>
      <Tabs tabs={[
        { id: 'overview', label: 'Overview', content: <Overview /> },
        { id: 'animals', label: 'Animals', badge: animals.length, content: <Animals /> },
        { id: 'verdicts', label: 'Reviewers', content: <Verdicts /> },
      ]} />
    </Stack>
  );
}
