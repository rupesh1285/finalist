/** Topics in the order they build on each other. The colour family says what kind of topic it is. */
export const STAGES = [
  ['Foundations', ['Array', 'String', 'Math', 'Sorting', 'Matrix', 'Recursion', 'Simulation']],
  ['Core tools', ['Hash Table', 'Two Pointers', 'Binary Search', 'Stack', 'Queue', 'Linked List', 'Prefix Sum', 'Bit Manipulation']],
  ['Patterns', ['Sliding Window', 'Divide and Conquer', 'Greedy', 'Monotonic Stack', 'Monotonic Queue', 'Doubly-Linked List', 'Quickselect']],
  ['Trees and heaps', ['Tree', 'Binary Tree', 'Binary Search Tree', 'Depth-First Search', 'Breadth-First Search', 'Heap (Priority Queue)', 'Trie']],
  ['Advanced', ['Backtracking', 'Graph', 'Topological Sort', 'Dynamic Programming', 'Design', 'Data Stream']],
];
/** What each topic leans on, for the lines on the roadmap. */
export const NEEDS = {
  'Hash Table': ['Array'], 'Two Pointers': ['Array', 'String'], 'Binary Search': ['Sorting'], Stack: ['Array'], Queue: ['Array'], 'Linked List': ['Array'], 'Prefix Sum': ['Array', 'Math'], 'Bit Manipulation': ['Math'],
  'Sliding Window': ['Two Pointers', 'Hash Table'], 'Divide and Conquer': ['Binary Search', 'Recursion'], Greedy: ['Sorting'], 'Monotonic Stack': ['Stack'], 'Monotonic Queue': ['Queue'], 'Doubly-Linked List': ['Linked List'], Quickselect: ['Two Pointers', 'Recursion'],
  Tree: ['Recursion', 'Linked List'], 'Binary Tree': ['Recursion', 'Linked List'], 'Binary Search Tree': ['Binary Search', 'Recursion'], 'Depth-First Search': ['Recursion', 'Stack'], 'Breadth-First Search': ['Queue'], 'Heap (Priority Queue)': ['Sorting', 'Divide and Conquer'], Trie: ['Hash Table', 'String'],
  Backtracking: ['Depth-First Search'], Graph: ['Depth-First Search', 'Breadth-First Search'], 'Topological Sort': ['Breadth-First Search'], 'Dynamic Programming': ['Depth-First Search', 'Matrix'], Design: ['Hash Table', 'Doubly-Linked List'], 'Data Stream': ['Heap (Priority Queue)'],
};
export const stageOf = (topic) => STAGES.findIndex(([, names]) => names.includes(topic));
/** A topic's family colour, one per stage. See .k0 to .k4 in dashboard.css. */
export const kind = (topic) => `k${Math.max(0, stageOf(topic))}`;
