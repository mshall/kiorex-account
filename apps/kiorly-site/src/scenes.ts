/** Motion and demo behaviours of the landing chapters. A separate deferred script: the page reads and works without it, and nothing here touches the network. */
import { enhanceCards } from './cards/kiorly-cards.js';
import { assistantDemo, demoBoard, mountScene, tilt, type SceneController, type SceneName } from './marketing';

const scenes = new Map<string, SceneController>();
for (const host of document.querySelectorAll<HTMLElement>('[data-scene]')) scenes.set(host.dataset.scene!, mountScene(host, host.dataset.scene as SceneName));
enhanceCards();

const frame = document.querySelector<HTMLElement>('[data-tilt]');
if (frame) tilt(frame, 5);
const board = document.querySelector<HTMLElement>('[data-board]');
if (board) demoBoard(board);
const chat = document.querySelector<HTMLElement>('[data-assistant]');
if (chat) assistantDemo(chat, (state) => scenes.get('orb')?.set('state', state));
document.querySelector('[data-iris-replay]')?.addEventListener('click', () => scenes.get('iris')?.set('replay', true));

// connected network: the nodes are real buttons; with script one description shows at a time, without it all of them do
const eco = document.querySelector<HTMLElement>('[data-eco]');
if (eco) {
  const select = (id: string) => {
    for (const n of eco.querySelectorAll<HTMLElement>('[data-kxm-node]')) n.setAttribute('aria-pressed', String(n.dataset.kxmNode === id));
    for (const d of eco.querySelectorAll<HTMLElement>('[data-eco-detail]')) d.hidden = d.dataset.ecoDetail !== id;
    scenes.get('orbit')?.set('select', id);
  };
  eco.addEventListener('click', (e) => { const n = (e.target as Element).closest<HTMLElement>('[data-kxm-node]'); if (n) select(n.dataset.kxmNode!); });
  select('clinic');
}
