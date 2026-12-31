// The editor used by the question page and the landing page, with everything it needs in one file.
import CodeMirror from 'codemirror';
import 'codemirror/addon/comment/comment';
import 'codemirror/addon/dialog/dialog';
import 'codemirror/addon/edit/closebrackets';
import 'codemirror/addon/edit/matchbrackets';
import 'codemirror/addon/fold/foldcode';
import 'codemirror/addon/fold/foldgutter';
import 'codemirror/addon/fold/brace-fold';
import 'codemirror/addon/fold/indent-fold';
import 'codemirror/addon/hint/show-hint';
import 'codemirror/addon/search/match-highlighter';
import 'codemirror/addon/search/search';
import 'codemirror/addon/search/searchcursor';
import 'codemirror/addon/selection/active-line';
import 'codemirror/mode/clike/clike';
import 'codemirror/mode/javascript/javascript';
import 'codemirror/mode/python/python';
import 'codemirror/lib/codemirror.css';
import 'codemirror/addon/dialog/dialog.css';
import 'codemirror/addon/fold/foldgutter.css';
import 'codemirror/addon/hint/show-hint.css';
import './cm.css';

const C = 'int long double float char void return if else for while do switch case break continue const struct sizeof unsigned static typedef enum printf scanf malloc calloc realloc free strlen strcmp memset qsort include define';
const WORDS = {
  javascript: 'const let var function return if else for while do switch case break continue new class extends this typeof instanceof null undefined true false async await try catch finally throw of in console.log Math.max Math.min Math.floor Math.abs Number String Array Object Map Set Infinity push pop shift unshift slice splice sort reverse map filter reduce forEach includes indexOf join split length get set has delete keys values entries parseInt JSON.stringify',
  python: 'def return if elif else for while in not and or is None True False break continue pass class import from as with lambda try except finally raise yield global nonlocal print input range len enumerate zip sorted reversed sum min max abs int str list dict set tuple map filter append extend insert pop remove index count sort split strip join items keys values get heapq heappush heappop collections deque defaultdict Counter bisect_left bisect_right float',
  'text/x-csrc': C,
  'text/x-c++src': `${C} bool auto using namespace std class public private template typename new delete nullptr true false cin cout endl vector string pair map set unordered_map unordered_set queue stack deque priority_queue push_back pop_back push pop top front back begin end size empty insert erase find count sort reverse lower_bound upper_bound max min swap make_pair first second INT_MAX INT_MIN greater`,
  'text/x-java': 'public private protected static final void int long double boolean char String class interface extends implements new return if else for while do switch case break continue this super null true false import try catch finally throw throws System.out.println System.out.print Scanner nextInt nextLine next hasNext Math.max Math.min Integer Long Character List ArrayList Map HashMap Set HashSet Deque ArrayDeque PriorityQueue Queue LinkedList Arrays Collections StringBuilder append toString length size get put add remove contains containsKey getOrDefault isEmpty charAt substring sort',
};

/** Words of the language and of your own code that start with what you typed. */
function suggest(cm) {
  const at = cm.getCursor(), typed = cm.getLine(at.line).slice(0, at.ch).match(/[\w$]+$/)?.[0] ?? '';
  const from = CodeMirror.Pos(at.line, at.ch - typed.length), start = typed.toLowerCase();
  const own = new Set(cm.getValue().match(/[A-Za-z_$][\w$]{2,}/g)), known = (WORDS[cm.getOption('mode')] ?? '').split(' ');
  const list = [...new Set([...own, ...known])].filter((w) => w !== typed && w.toLowerCase().startsWith(start))
    .sort((a, b) => own.has(b) - own.has(a) || a.length - b.length).slice(0, 12)
    .map((w) => ({ text: w, className: own.has(w) ? 'hint-own' : 'hint-word' }));
  return { list, from, to: at };
}

export function createEditor(place, { suggestions = () => true, ...options } = {}) {
  const cm = CodeMirror(place, {
    theme: 'finalist', lineNumbers: true, autoCloseBrackets: true, matchBrackets: true, styleActiveLine: true, indentUnit: 4, tabSize: 4, lineWrapping: true, screenReaderLabel: 'Code', scrollbarStyle: 'native',
    foldGutter: true, gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'], highlightSelectionMatches: { minChars: 3, delay: 150 },
    extraKeys: {
      Tab: (c) => c.execCommand(c.somethingSelected() ? 'indentMore' : 'insertSoftTab'), 'Shift-Tab': 'indentLess',
      'Ctrl-Space': (c) => c.showHint({ hint: suggest, completeSingle: false }), 'Ctrl-/': 'toggleComment', 'Cmd-/': 'toggleComment',
      'Ctrl-Enter': false, 'Cmd-Enter': false,
    },
    ...options,
  });
  cm.on('inputRead', (c, change) => {
    if (!suggestions() || c.state.completionActive || !/^[\w$]$/.test(change.text[0])) return;
    const at = c.getCursor(), kind = c.getTokenTypeAt(at) || '';
    if (/comment|string/.test(kind) || !/[A-Za-z_$][\w$]+$/.test(c.getLine(at.line).slice(0, at.ch))) return;
    c.showHint({ hint: suggest, completeSingle: false });
  });
  return cm;
}
export const newDoc = (code, mode) => CodeMirror.Doc(code, mode);
