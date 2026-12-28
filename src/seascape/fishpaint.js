// Paints the side pictures away from the page.
import { paint } from './fishform.js';
onmessage = e => { const { forms, n, m } = e.data, list = forms.map(f => paint(f, n, m)); postMessage({ n, m, list }, list.map(l => l.buffer)); };
