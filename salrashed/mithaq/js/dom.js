// html`` escapes every value unless it is already markup from html``.
class Markup { constructor(s) { this.s = s; } toString() { return this.s; } }
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const render = (v) => {
  if (v == null || v === false) return '';
  if (Array.isArray(v)) return v.map(render).join('');
  return v instanceof Markup ? v.s : String(v).replace(/[&<>"']/g, (c) => ENTITIES[c]);
};
export const html = (strings, ...values) =>
  new Markup(strings.reduce((out, s, i) => out + render(values[i - 1]) + s));

// Patch the live tree instead of replacing it, so focus and drags survive.
export function patch(parent, markup) {
  const next = document.createElement(parent.tagName);
  next.innerHTML = String(markup);
  patchChildren(parent, next);
}

function patchChildren(from, to) {
  const a = [...from.childNodes];
  const b = [...to.childNodes];
  b.forEach((node, i) => {
    const old = a[i];
    if (!old) from.append(node);
    else if (old.nodeType !== node.nodeType || old.nodeName !== node.nodeName || old.id !== node.id) old.replaceWith(node);
    else if (node.nodeType === Node.TEXT_NODE) { if (old.data !== node.data) old.data = node.data; }
    else patchElement(old, node);
  });
  a.slice(b.length).forEach((n) => n.remove());
}

function patchElement(old, node) {
  const { value, checked } = node; // read before children move to the live tree
  for (const { name } of [...old.attributes]) if (!node.hasAttribute(name)) old.removeAttribute(name);
  for (const a of [...node.attributes]) if (old.getAttribute(a.name) !== a.value) old.setAttribute(a.name, a.value);
  patchChildren(old, node);
  if (old === document.activeElement && /^(text|search|number|date|textarea)$/.test(old.type)) return;
  if ('checked' in old) old.checked = checked;
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(old.nodeName) && old.value !== value) old.value = value;
}

export const canDownload = self === top;
export function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿', text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
