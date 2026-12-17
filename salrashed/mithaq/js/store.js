import { ACTIONS, DEALS } from './data.js';

const KEY = 'mithaq:v1';
const initial = () => ({
  year: 2027, holidays: 0, leadDays: 0,
  actions: structuredClone(ACTIONS), log: [],
  controls: ['R1'], appetite: 5,
  revenue: 600_000_000, deals: structuredClone(DEALS),
});

function load() {
  try { return { ...initial(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return initial(); }
}
function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep working in memory */ }
}

export function createStore(onChange) {
  let state = load();
  const past = [];
  const commit = (next) => { state = next; save(state); onChange(); };
  return {
    get state() { return state; },
    get canUndo() { return past.length > 0; },
    // Pass a label to make the change undoable.
    update(change, label) {
      if (label) { past.push({ state, label }); if (past.length > 50) past.shift(); }
      commit({ ...state, ...change });
    },
    undo() {
      const last = past.pop();
      if (last) commit(last.state);
      return last?.label;
    },
    reset() { past.push({ state, label: 'Reset demo data' }); commit(initial()); },
  };
}
