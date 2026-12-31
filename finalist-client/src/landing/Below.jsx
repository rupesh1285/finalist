import { useEffect } from 'react';
import Stage from '../algo/Stage';
import Logo from '../components/Logo';
import Bracket from './Bracket';
import Browse from './Browse';
import Journey from './Journey';
import Languages from './Languages';

/** Everything under the first screen. It loads after the headline, so it never delays it. */
export default function Below() {
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    import('../Signup'); import('../Signin'); // ready before they are clicked
  }, []);
  return (
    <>
      <section className="watch" id="debugger">
        <div className="watch-say">
          <h2>See what each line does to the data.</h2>
          <p>Six algorithms, stepped line by line. Pause, step back, or drag to any moment.</p>
        </div>
        <Stage />
      </section>
      <Journey />
      <Browse />
      <Languages />
      <Bracket />
      <footer className="land-foot">
        <Logo />
        <p>Built by Rupesh Agarwal</p>
        <a href="https://github.com/rupesh1285/finalist">Source code</a>
      </footer>
    </>
  );
}
