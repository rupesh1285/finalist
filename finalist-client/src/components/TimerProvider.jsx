import useTimeSpent from '../utils/useTimeSpent';
import Navbar from './Navbar';

export default function TimerProvider({ userProfile }) {
  useTimeSpent();
  return <Navbar userProfile={userProfile} />;
}
