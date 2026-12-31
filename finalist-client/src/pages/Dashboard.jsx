import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AnalyticsPanel from '../components/AnalyticsPanel';
import Logo from '../components/Logo';
import ProblemExplorer from '../components/ProblemExplorer';
import TimerProvider from '../components/TimerProvider';
import { applySolvedToggleToAnalytics, fetchAnalytics } from '../utils/analytics';
import { clearFinalistSession } from '../utils/auth';
import { shareIds, slugOf, stored } from '../utils/problems';
import useTooltip from '../utils/useTooltip';
import '../dashboard.css';

const API = import.meta.env.VITE_API_URL;
const headers = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}`, 'Timezone-Offset': String(new Date().getTimezoneOffset()) });
const NO_ACTIVITY = { streak: { current: 0, max: 0, timeSpentHrs: 0 }, heatmap: [], topics: [] };

export default function Dashboard() {
  const navigate = useNavigate();
  // Everything starts from the last visit's copy, then the server's answer replaces it
  const [problems, setProblems] = useState(() => stored('finalist_problems_cache', []));
  const [solvedIds, setSolvedIds] = useState(() => stored('finalist_solved', []));
  const [starredIds, setStarredIds] = useState(() => stored('finalist_starred', []));
  const [analytics, setAnalytics] = useState(() => stored('finalist_analytics_cache', NO_ACTIVITY));
  const [tags, setTags] = useState(() => stored('finalist_tags', []).filter((t) => typeof t === 'string'));
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);
  useTooltip();

  const loadProblems = useCallback(() => {
    fetch(`${API}/api/problems`, { headers: headers() })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to fetch problems'))))
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('Invalid problems payload');
        setProblems(data); setFailed(false);
        localStorage.setItem('finalist_problems_cache', JSON.stringify(data));
      })
      .catch(() => setFailed(true));
  }, []);
  const refreshAnalytics = useCallback(() => fetchAnalytics(API, localStorage.getItem('token')).then(setAnalytics).catch((err) => console.error('Error loading analytics:', err)), []);

  useEffect(() => {
    loadProblems(); refreshAnalytics();
    fetch(`${API}/api/auth/profile`, { headers: headers() })
      .then(async (res) => {
        if (res.status === 401) { clearFinalistSession(); navigate('/', { replace: true }); return; }
        const data = res.ok ? await res.json() : null;
        setProfile(data?.name ? data : { name: 'Guest' });
      })
      .catch(() => setProfile({ name: 'Guest' }));
    fetch(`${API}/api/progress`, { headers: headers() })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed to fetch progress'))))
      .then((progress) => {
        const ids = (key) => progress.filter((p) => p[key]).map((p) => String(p.problem?._id ?? p.problem));
        setSolvedIds(ids('solved')); setStarredIds(ids('starred'));
        // the question page reads its starting state from here
        localStorage.setItem('finalist_solved', JSON.stringify(ids('solved'))); localStorage.setItem('finalist_starred', JSON.stringify(ids('starred')));
      })
      .catch((err) => console.error('Error loading progress:', err));
  }, [navigate, loadProblems, refreshAnalytics]);

  useEffect(() => { // changes made on the question page or in another tab
    const sync = (e) => {
      if (!e.newValue || e.newValue === 'undefined' || e.newValue === 'null') return;
      if (e.key === 'finalist_solved') setSolvedIds(stored(e.key, []));
      if (e.key === 'finalist_starred') setStarredIds(stored(e.key, []));
    };
    window.addEventListener('storage', sync); window.addEventListener('finalist:analytics-sync', refreshAnalytics);
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('finalist:analytics-sync', refreshAnalytics); };
  }, [refreshAnalytics]);

  // Reads the stored list, not state, so quick clicks never work from an old copy
  const flip = (key, id) => {
    const now = stored(key, []), had = now.includes(id), next = had ? now.filter((i) => i !== id) : [...now, id];
    shareIds(key, next);
    return had;
  };
  const onSolve = useCallback(async (e, id) => {
    const had = flip('finalist_solved', id), problem = problems.find((p) => String(p._id) === id);
    setAnalytics((prev) => applySolvedToggleToAnalytics(prev, problem?.tags || [], had));
    try {
      const res = await fetch(`${API}/api/progress/toggle-solved/${id}`, { method: 'POST', headers: headers() });
      if (!res.ok) throw new Error('Failed to update solved state');
      await refreshAnalytics();
    } catch (err) { console.error('Error toggling solved:', err); }
  }, [problems, refreshAnalytics]);
  const onStar = useCallback((e, id) => {
    flip('finalist_starred', id);
    fetch(`${API}/api/progress/toggle-star/${id}`, { method: 'POST', headers: headers() }).catch(() => {});
  }, []);

  const saveTags = useCallback((change) => setTags((prev) => {
    const next = change(prev);
    localStorage.setItem('finalist_tags', JSON.stringify(next));
    return next;
  }), []);
  const onTag = useCallback((tag) => saveTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag])), [saveTags]);
  const onClearTags = useCallback(() => saveTags(() => []), [saveTags]);

  const onOpen = useCallback((problem) => {
    const slug = slugOf(problem.title);
    sessionStorage.setItem(`problem_${slug}`, JSON.stringify(problem)); // so the question page opens at once
    navigate(`/problems/${slug}`);
  }, [navigate]);

  return (
    <div className="app">
      <TimerProvider userProfile={profile} />
      {problems.length ? (
        <main className="home">
          <ProblemExplorer problems={problems} solvedIds={solvedIds} starredIds={starredIds} tags={tags} onTag={onTag} onClearTags={onClearTags} onOpen={onOpen} onSolve={onSolve} onStar={onStar} />
          <AnalyticsPanel data={analytics} tags={tags} onTag={onTag} />
        </main>
      ) : (
        <main className="wait" role="status">
          {failed ? <><p>The problems did not load.</p><button type="button" className="btn main" onClick={loadProblems}>Try again</button></> : <><Logo word={false} className="busy" /><p>Loading your problems</p></>}
        </main>
      )}
    </div>
  );
}
