import c from '../assets/lang/c.svg';
import cpp from '../assets/lang/cplusplus.svg';
import java from '../assets/lang/java.svg';
import js from '../assets/lang/javascript.svg';
import python from '../assets/lang/python.svg';

const LOGOS = { c, cpp, java, js, python, javascript: js, 'text/x-csrc': c, 'text/x-c++src': cpp, 'text/x-java': java };

/** The language's own logo. `lang` is a short name or the editor's mode name. */
export default function LangLogo({ lang, size = 18 }) {
  return <img className="lang-logo" src={LOGOS[lang]} alt="" width={size} height={size} />;
}
