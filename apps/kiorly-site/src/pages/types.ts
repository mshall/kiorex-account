import type { L10n } from '../config';
import type { VerticalId } from '../content-home';

/** [title, text] */
export type Pair = [string, string];
export interface DemoTab { name: string; kpis: { label: string; value: number; unit?: string }[]; chart: { title: string; points: number[]; axis: string[] }; items: { title: string; state: string }[] }
export interface ProductCopy {
  title: string; description: string; h1: string; lead: string;
  who: string[]; challenges: Pair[];
  /** Capabilities named by the programme that the product copy does not state as available: shown as "ask us", never claimed. */
  ask: string[];
  roles: Pair[];
  demo: DemoTab[];
  money: { lead: string; measures: string[] };
  questions: string[];
  action: { signal: string; steps: string[] };
  integrations: [string, 'included' | 'setup' | 'notLive' | 'ask'][];
  faq: Pair[];
}
export interface ProductPage { slug: string; id: VerticalId; join: { module: string; type: string }; copy: L10n<ProductCopy> }
