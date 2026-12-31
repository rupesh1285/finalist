import { useEffect } from 'react';

/** The clock behind "time spent". It only counts while the tab is visible. */
export default function useTimeSpent() {
  useEffect(() => {
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      if (!document.hidden) localStorage.setItem('finalist_cumulative_time', (parseInt(localStorage.getItem('finalist_cumulative_time')) || 0) + now - last);
      last = now;
    }, 1000);
    return () => clearInterval(timer);
  }, []);
}
