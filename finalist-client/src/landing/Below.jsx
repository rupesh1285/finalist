import { useEffect } from 'react';
import Stage from '../algo/Stage';
import Logo from '../components/Logo';
import Bracket from './Bracket';
import Journey from './Journey';
import Languages from './Languages';
import Wall from './Wall';

/** Everything under the first screen. It loads after the headline, so it never delays it. */
export default function Below() {
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    import('../Signup'); import('../Signin'); // ready before they are clicked
  }, []);
  return (
    <>
      <section className="watch" id="algorithms">
        <div className="watch-say">
          <h2>Watch the code do it.</h2>
          <p>Six algorithms, running for real. The bar marks the line that is executing. Drag the slider to go back a step.</p>
        </div>
        <Stage />
      </section>
      <Journey />
      <Languages />
      <Wall />
      <Bracket />
      <footer className="land-foot">
        <Logo />
        <p>Built by Rupesh Agarwal</p>
        <a href="https://github.com/rupesh1285/finalist">Source code</a>
      </footer>
    </>
  );
}
