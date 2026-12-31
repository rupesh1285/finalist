import { memo } from 'react';
import ActivityHeatmap from './ActivityHeatmap';
import StreakWidget from './StreakWidget';
import TopicCluster from './TopicCluster';

export default memo(function AnalyticsPanel({ data, tags, onTag }) {
  return (
    <aside className="stats" aria-label="Your activity">
      <StreakWidget data={data} />
      <ActivityHeatmap data={data} />
      <TopicCluster data={data} tags={tags} onTag={onTag} />
    </aside>
  );
});
