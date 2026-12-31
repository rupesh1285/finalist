// Three small problems a visitor can run in the browser, each with one mistake in it.
export const FILES = [
  { file: 'max_subarray.js', fn: 'maxSubarray', title: 'Maximum Subarray', level: 'Medium', bugs: 1,
    text: 'Return the largest sum you can get from numbers that sit next to each other in the array.',
    example: ['maxSubarray([5, -1, 7])', '11'], hint: 'What should it return when every number is negative?',
    code: `function maxSubarray(nums) {
    let best = 0;
    let sum = 0;
    for (const n of nums) {
        // start again at n, or carry on with it
        sum = Math.max(n, sum + n);
        best = Math.max(best, sum);
    }
    return best;
}`,
    tests: [[[[-2, 1, -3, 4, -1, 2, 1]], 6], [[[5, 4, -1, 7, 8]], 23], [[[1]], 1], [[[-3, -1, -2]], -1], [[[2, -1, 2]], 3]] },
  { file: 'two_sum.js', fn: 'twoSum', title: 'Two Sum', level: 'Easy', bugs: 2,
    text: 'Return the positions of the two numbers that add up to the target. Do not use the same position twice.',
    example: ['twoSum([2, 7, 11], 9)', '[0, 1]'], hint: 'Can a number find itself in the map?',
    code: `function twoSum(nums, target) {
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        seen.set(nums[i], i);
        const need = target - nums[i];
        if (seen.has(need)) return [seen.get(need), i];
    }
}`,
    tests: [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[1, 5, 9], 14], [1, 2]], [[[3, 3], 6], [0, 1]], [[[-1, 4, 8], 7], [0, 2]]] },
  { file: 'valid_parentheses.js', fn: 'isValid', title: 'Valid Parentheses', level: 'Easy', bugs: 1,
    text: 'Return true when every bracket is closed by the same kind of bracket, in the right order.',
    example: ['isValid("{[]}")', 'true'], hint: 'What is left on the stack at the end?',
    code: `function isValid(s) {
    const open = { ')': '(', ']': '[', '}': '{' };
    const stack = [];
    for (const c of s) {
        if (!open[c]) stack.push(c);
        else if (stack.pop() !== open[c]) return false;
    }
    return true;
}`,
    tests: [[['()[]{}'], true], [['(]'], false], [['((('], false], [['{[]}'], true], [[')('], false]] },
];

const WORKER = `onmessage = ({ data: { code, fn, tests } }) => {
  let f;
  try { f = new Function(code + '\\nreturn ' + fn + ';')(); if (typeof f !== 'function') throw new Error(fn + ' is not a function'); }
  catch (e) { postMessage({ broken: String(e) }); return; }
  tests.forEach(([args, want], i) => {
    const t = performance.now(); let got, ok = false;
    try { const out = f(...args); got = JSON.stringify(out) ?? String(out); ok = got === JSON.stringify(want); } catch (e) { got = String(e); }
    postMessage({ i, ok, got, ms: performance.now() - t });
  });
  postMessage({ done: true });
};`;

/** Runs the visitor's own code in a worker: it cannot touch the page, and an endless loop is stopped after 2 seconds. */
export function runTests({ fn, tests }, code, onResult) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })), worker = new Worker(url);
    const end = (problem) => { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); resolve(problem); };
    const timer = setTimeout(() => end('Stopped after 2 seconds. Is there a loop that never ends?'), 2000);
    worker.onmessage = ({ data }) => { if (data.broken) end(data.broken); else if (data.done) end(null); else onResult(data); };
    worker.onerror = (e) => end(e.message || 'The code did not start.');
    worker.postMessage({ code, fn, tests });
  });
}
