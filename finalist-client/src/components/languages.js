/** Editor mode names (the server uses the same ones), and the code a new file starts with. */
export const LANGUAGES = [['javascript', 'JavaScript'], ['python', 'Python'], ['text/x-c++src', 'C++'], ['text/x-java', 'Java'], ['text/x-csrc', 'C']];

export const starter = (lang, title) => ({
  javascript: `/**\n * Problem: ${title}\n */\n\nconst input = require('fs').readFileSync(0, 'utf8').trim().split('\\n');\n\nfunction solve() {\n    // Read from input[0], input[1], ... and print with console.log\n    \n}\n\n// Execute the solution\nsolve();`,
  python: `# Problem: ${title}\n\ndef solve():\n    # Read with input(), write with print()\n    pass\n\nif __name__ == "__main__":\n    solve()`,
  'text/x-csrc': `/**\n * Problem: ${title}\n */\n#include <stdio.h>\n\nvoid solve() {\n    // Read with scanf, write with printf\n    \n}\n\nint main() {\n    solve();\n    return 0;\n}`,
  'text/x-c++src': `#include <bits/stdc++.h>\nusing namespace std;\n\n/**\n * Problem: ${title}\n */\n\nvoid solve() {\n    // Read with cin, write with cout\n    \n}\n\nint main() {\n    solve();\n    return 0;\n}`,
  'text/x-java': `/**\n * Problem: ${title}\n */\nimport java.util.*;\n\npublic class Solution {\n    public void solve() {\n        Scanner in = new Scanner(System.in);\n        // Read with in.nextInt(), write with System.out.println\n        \n    }\n\n    public static void main(String[] args) {\n        Solution sol = new Solution();\n        sol.solve();\n    }\n}`,
}[lang]);

const EXT = { javascript: 'js', python: 'py', 'text/x-c++src': 'cpp', 'text/x-java': 'java', 'text/x-csrc': 'c' };
/** The file name shown on the editor's tab. */
export const fileOf = (lang, title) => (lang === 'text/x-java' ? 'Solution.java' : `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_|_$)/g, '')}.${EXT[lang]}`);
