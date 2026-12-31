// Runs each algorithm for real and records a frame per executed line.
// A frame is { line, note, tiles, links, box, tags } in grid units; Stage.jsx draws it.

const row = (values, y, x0 = 0) => values.map((v, i) => ({ id: `a${i}`, text: v, x: x0 + i, y }));

function twoSum() {
  const nums = [5, 11, 15, 2, 7], target = 9;
  const code = `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        need = target - n
        if need in seen:
            return seen[need], i
        seen[n] = i`;
  const frames = [], seen = new Map();
  const shot = (line, note, i, states = {}, more = []) => frames.push({
    line, note,
    tiles: [...row(nums, 1).map((t, k) => ({ ...t, state: states[k] ?? (k < i ? 'dim' : k === i ? 'on' : '') })),
      ...[...seen.keys()].map((v, k) => ({ id: `m${v}`, text: v, x: k, y: 3, small: `at ${seen.get(v)}`, state: more.includes(v) ? 'good' : 'soft' }))],
    tags: [...(i >= 0 && i < nums.length ? [{ id: 'i', text: 'i', x: i, y: 0 }] : []), { id: 'seen', text: 'seen', x: -1.15, y: 3, side: true }, { id: 'nums', text: 'nums', x: -1.15, y: 1, side: true }],
  });
  shot(1, `Find two numbers that add up to ${target}`, -1);
  for (let i = 0; i < nums.length; i++) {
    const n = nums[i], need = target - n;
    shot(2, `Look at ${n}`, i);
    shot(3, `${target} − ${n} = ${need}. Seen ${need} before?`, i);
    if (seen.has(need)) {
      shot(5, `Yes, at index ${seen.get(need)}. Answer: ${seen.get(need)}, ${i}`, i, { [i]: 'good', [seen.get(need)]: 'good' }, [need]);
      return { code, frames, result: [seen.get(need), i] };
    }
    seen.set(n, i);
    shot(6, `No. Remember that ${n} is at index ${i}`, i);
  }
}

function mergeSort() {
  const a = [6, 3, 8, 1, 7, 2, 5, 4];
  const code = `def sort(a):
    if len(a) < 2: return a
    mid = len(a) // 2
    left, right = sort(a[:mid]), sort(a[mid:])
    out = []
    while left and right:
        small = left if left[0] < right[0] else right
        out.append(small.pop(0))
    return out + left + right`;
  const at = a.map((v, i) => ({ id: `a${i}`, text: v, x: i, y: 0, tint: v / 8 })), frames = [];
  const gap = [0, 0.5, 0.25, 0.12];
  // where slot i sits at a depth: halves drift apart as they get deeper
  const spot = (i, d) => { let x = i; for (let k = 1; k <= d; k++) x += (Math.floor(i / (8 >> k)) % 2 ? 1 : -1) * gap[k]; return x; };
  const shot = (line, note, on = []) => frames.push({ line, note, tiles: at.map((t) => ({ ...t, state: on.includes(t) ? 'on' : 'tint' })) });
  const place = (t, i, d) => { t.x = spot(i, d); t.y = d * 1.35; };
  const sort = (part, start, d) => {
    if (part.length < 2) return part;
    const mid = part.length >> 1;
    part.forEach((t, k) => place(t, start + k, d + 1));
    shot(3, `Split ${part.length} into ${mid} and ${mid}`);
    const left = sort(part.slice(0, mid), start, d + 1), right = sort(part.slice(mid), start + mid, d + 1), out = [];
    while (left.length && right.length) {
      const small = left[0].text < right[0].text ? left : right, pair = [left[0], right[0]];
      shot(6, `${left[0].text} or ${right[0].text}? ${small[0].text} is smaller`, pair);
      const t = small.shift(); place(t, start + out.length, d); out.push(t);
      shot(7, `Take ${t.text}`, [t]);
    }
    const rest = [...left, ...right];
    rest.forEach((t, k) => place(t, start + out.length + k, d));
    shot(8, `The rest is already in order`);
    return [...out, ...rest];
  };
  shot(0, 'Eight numbers, no order');
  const result = sort(at, 0, 0).map((t) => t.text);
  frames.push({ line: 8, note: 'Sorted', tiles: at.map((t) => ({ ...t, state: 'tint' })) });
  return { code, frames, result };
}

function inorder() {
  const code = `def inorder(node):
    if node is None: return
    inorder(node.left)
    visit(node.value)
    inorder(node.right)`;
  const T = { v: 15, x: 3, y: 0, l: { v: 10, x: 1, y: 1.4, l: { v: 5, x: 0, y: 2.8 }, r: { v: 12, x: 2, y: 2.8 } }, r: { v: 25, x: 5, y: 1.4, l: { v: 20, x: 4, y: 2.8 }, r: { v: 30, x: 6, y: 2.8 } } };
  const all = [], links = [], frames = [], out = [], open = [];
  (function walk(n) { if (!n) return; all.push(n); for (const c of [n.l, n.r]) if (c) links.push({ id: `${n.v}-${c.v}`, from: `t${n.v}`, to: `t${c.v}` }); walk(n.l); walk(n.r); })(T);
  const shot = (line, note, now) => frames.push({
    line, note,
    tiles: [...all.map((n) => ({ id: `t${n.v}`, text: n.v, x: n.x, y: n.y, round: true, state: n === now ? 'on' : out.includes(n.v) ? 'good' : open.includes(n) ? 'soft' : '' })),
      ...out.map((v, i) => ({ id: `o${v}`, text: v, x: i, y: 4.4, from: `t${v}`, state: 'good' }))],
    links: links.map((l) => ({ ...l, state: open.some((n) => `t${n.v}` === l.to) ? 'on' : '' })),
  });
  const go = (n) => {
    if (!n) return;
    open.push(n);
    shot(2, n.l ? `At ${n.v}. Go left first` : `At ${n.v}. Nothing on the left`, n);
    go(n.l);
    out.push(n.v); shot(3, `Visit ${n.v}`, n);
    if (n.r) shot(4, `Then right of ${n.v}`, n);
    go(n.r); open.pop();
  };
  shot(0, 'A binary search tree');
  go(T);
  shot(4, 'Every value came out in order');
  return { code, frames, result: out };
}

function parentheses() {
  const s = '{[()]()}', pair = { '(': ')', '[': ']', '{': '}' };
  const code = `PAIR = {"(": ")", "[": "]", "{": "}"}

def is_valid(s):
    stack = []
    for c in s:
        if c in PAIR:
            stack.append(c)
        elif not stack or PAIR[stack.pop()] != c:
            return False
    return not stack`;
  const frames = [], stack = [], closed = new Set();
  const shot = (line, note, i) => frames.push({
    line, note,
    tiles: [...row([...s], 0).map((t, k) => ({ ...t, state: k === i ? 'on' : closed.has(k) ? 'good' : k < i ? 'soft' : '' })),
      ...stack.map((k, h) => ({ id: `s${k}`, text: s[k], x: 3.5, y: 4.6 - h, wide: true, from: `a${k}`, state: h === stack.length - 1 ? 'on' : 'soft' }))],
    tags: [{ id: 'top', text: stack.length ? 'top' : 'empty', x: 1.9, y: stack.length ? 4.6 - stack.length + 1 : 4.6, side: true }],
  });
  shot(3, 'Is every bracket closed in the right order?', -1);
  for (let i = 0; i < s.length; i++) {
    if (pair[s[i]]) { stack.push(i); shot(6, `Open ${s[i]}. Push it`, i); }
    else {
      const k = stack.pop(); if (pair[s[k]] !== s[i]) return { code, frames, result: false };
      closed.add(k).add(i); shot(7, `${s[i]} closes ${s[k]}. Pop it`, i);
    }
  }
  shot(9, 'The stack is empty, so it is valid', s.length);
  return { code, frames, result: stack.length === 0 };
}

function reverseList() {
  const vals = ['A', 'B', 'C', 'D', 'E'];
  const code = `def reverse(node):
    prev = None
    while node:
        after = node.next
        node.next = prev
        prev, node = node, after
    return prev`;
  const next = vals.map((_, i) => (i < 4 ? i + 1 : null)), frames = [], X = 1.7;
  let prev = null, node = 0, after = null, flip = false;
  const shot = (line, note) => frames.push({
    line, note,
    tiles: vals.map((v, i) => ({ id: `n${i}`, text: v, x: (flip ? 4 - i : i) * X, y: 1.6, round: true, state: flip || (prev !== null && i <= prev && i !== node) ? 'good' : i === node ? 'on' : '' })),
    links: next.flatMap((to, i) => (to === null ? [] : [{ id: `n${i}-${to}`, from: `n${i}`, to: `n${to}`, arrow: true, bend: flip ? 0 : to < i ? 0.75 : 0, state: to < i ? 'good' : '' }])),
    tags: flip ? [{ id: 'prev', text: 'head', x: 0, y: 2.7 }] : [
      ...(prev !== null ? [{ id: 'prev', text: 'prev', x: prev * X, y: 2.7 }] : []),
      ...(node !== null ? [{ id: 'node', text: 'node', x: node * X, y: 2.7 }] : []),
      ...(after !== null && after !== node ? [{ id: 'after', text: 'after', x: after * X, y: 2.7 }] : [])],
  });
  shot(1, 'Turn every arrow around');
  while (node !== null) {
    after = next[node]; shot(3, after === null ? 'Nothing comes after' : `Keep hold of ${vals[after]}`);
    next[node] = prev; shot(4, prev === null ? `${vals[node]} now ends the list` : `${vals[node]} points back to ${vals[prev]}`);
    prev = node; node = after; shot(5, 'Move one step along');
  }
  flip = true; shot(6, `${vals[prev]} is the new head`);
  const result = []; for (let k = prev; k !== null; k = next[k]) result.push(vals[k]);
  return { code, frames, result };
}

function slidingWindow() {
  const s = 'abcbdeca';
  const code = `def longest(s):
    seen, left, best = set(), 0, 0
    for right, c in enumerate(s):
        while c in seen:
            seen.remove(s[left])
            left += 1
        seen.add(c)
        best = max(best, right - left + 1)
    return best`;
  const frames = [], seen = new Set(); let left = 0, best = 0, bestAt = [0, 0];
  const shot = (line, note, right, bad) => frames.push({
    line, note,
    tiles: [...row([...s], 1).map((t, k) => ({ ...t, state: k === right ? (bad ? 'bad' : 'on') : bad && k >= left && s[k] === s[right] ? 'bad' : k >= left && k < right ? 'soft' : k < left ? 'dim' : '' })),
      ...[...seen].map((c, k) => ({ id: `s${c}`, text: c, x: k, y: 3.2, state: 'soft' }))],
    box: right < 0 ? null : { x: left, y: 1, w: right - left + 1 },
    tags: [{ id: 'best', text: `best ${best}`, x: 7, y: 3.2 }, ...(right >= 0 ? [{ id: 'w', text: `window ${right - left + 1}`, x: (left + right) / 2, y: 0 }] : [])],
  });
  shot(1, 'Longest run with no repeated letter', -1);
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    while (seen.has(c)) {
      shot(3, `${c} is already inside`, right, true);
      seen.delete(s[left]); left++;
      shot(5, `Drop ${s[left - 1]} from the left`, right, seen.has(c));
    }
    seen.add(c); if (right - left + 1 > best) { best = right - left + 1; bestAt = [left, right]; }
    shot(7, `${c} is new. Window is ${right - left + 1}`, right);
  }
  const last = frames.at(-1);
  frames.push({ ...last, line: 8, note: `Longest: ${s.slice(bestAt[0], bestAt[1] + 1)}, length ${best}`, box: { x: bestAt[0], y: 1, w: best },
    tiles: row([...s], 1).map((t, k) => ({ ...t, state: k >= bestAt[0] && k <= bestAt[1] ? 'good' : 'dim' })), tags: [{ id: 'best', text: `best ${best}`, x: 7, y: 3.2 }] });
  return { code, frames, result: best };
}

const make = (id, name, problem, w, h, run, x = -0.7) => ({ id, name, problem, w, h, run, x });
/** `problem` is the matching problem on the platform. */
export const ALGOS = [
  make('merge', 'Merge sort', 'Merge Sort', 8.7, 5, mergeSort, -1.4),
  make('window', 'Sliding window', 'Longest Substring Without Repeating Characters', 8, 4.2, slidingWindow),
  make('tree', 'Tree walk', 'Binary Tree Inorder Traversal', 7, 5.4, inorder),
  make('list', 'Linked list', 'Reverse Linked List', 7.8, 3.6, reverseList),
  make('hash', 'Hash map', 'Two Sum', 6.4, 4.4, twoSum, -1.7),
  make('stack', 'Stack', 'Valid Parentheses', 8, 5.6, parentheses),
];

const done = new Map();
export const trace = (algo) => done.get(algo.id) ?? done.set(algo.id, algo.run()).get(algo.id);
