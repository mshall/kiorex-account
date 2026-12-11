/** Small HTML helpers shared by the home page and the sub-pages. Pure strings. */
export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
export const sectionHead = (id: string, eyebrow: string, title: string, lead: string) => `<div class="sec-head reveal"><p class="eyebrow">${esc(eyebrow)}</p><h2 id="${id}-h">${esc(title)}</h2>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</div>`;
