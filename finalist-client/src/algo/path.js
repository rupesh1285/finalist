// Breadth-first search on a grid of tiles. `came` remembers how each tile was reached.
export const COLS = 34, ROWS = 22, SIZE = COLS * ROWS;
export const cell = (x, y) => y * COLS + x;

export const PATH_CODE = `def shortest_path(grid, start, goal):
    queue, came = deque([start]), {start: None}
    while queue:
        here = queue.popleft()
        if here == goal:
            return walk_back(came, goal)
        for tile in open_sides(grid, here):
            if tile not in came:
                came[tile] = here
                queue.append(tile)`;

function sides(walls, i) {
  const x = i % COLS, y = (i / COLS) | 0, out = [];
  if (x + 1 < COLS) out.push(i + 1); if (y + 1 < ROWS) out.push(i + COLS); if (x > 0) out.push(i - 1); if (y > 0) out.push(i - COLS);
  return out.filter((n) => !walls[n]);
}

/** Returns the tiles in the order they are visited, each with its distance, and the shortest path (empty if walled off). */
export function search(walls, start, goal) {
  const queue = [start], came = new Map([[start, null]]), far = new Map([[start, 0]]), order = [];
  while (queue.length) {
    const here = queue.shift(); order.push(here);
    if (here === goal) {
      const path = []; for (let i = goal; i !== null; i = came.get(i)) path.unshift(i);
      return { order, far, path };
    }
    for (const n of sides(walls, here)) if (!came.has(n)) { came.set(n, here); far.set(n, far.get(here) + 1); queue.push(n); }
  }
  return { order, far, path: [] };
}

/** A few straight walls with openings, always leaving a way through. */
export function maze(start, goal, random = Math.random) {
  for (;;) {
    const walls = new Uint8Array(SIZE);
    for (let k = 0; k < 17; k++) {
      let x = (random() * COLS) | 0, y = (random() * ROWS) | 0; const across = random() < 0.5, n = 3 + random() * 7;
      for (let j = 0; j < n && x < COLS && y < ROWS; j++) { walls[cell(x, y)] = 1; if (across) x++; else y++; }
    }
    for (const i of [start, goal]) { walls[i] = 0; for (const d of [1, -1, COLS, -COLS]) if (walls[i + d]) walls[i + d] = 0; }
    if (search(walls, start, goal).path.length > 18) return walls;
  }
}
