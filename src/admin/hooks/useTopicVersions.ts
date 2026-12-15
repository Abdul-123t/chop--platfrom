import { useCallback, useEffect, useRef, useState } from 'react';
import type { LiveEvent } from '../../services/api/events';
import { INITIAL_VERSIONS, topicsFor, type LiveTopic, type TopicVersions } from '../live';

const DEBOUNCE_MS = 300;

export function useTopicVersions() {
  const [versions, setVersions] = useState<TopicVersions>(INITIAL_VERSIONS);
  const pending = useRef<Set<LiveTopic>>(new Set());
  const timer = useRef<number | undefined>(undefined);

  const flush = useCallback(() => {
    const topics = [...pending.current];
    pending.current = new Set();
    if (topics.length === 0) return;
    setVersions((current) => {
      const next = { ...current };
      for (const topic of topics) next[topic] = current[topic] + 1;
      return next;
    });
  }, []);

  const handleEvent = useCallback(
    (event: LiveEvent) => {
      const topics = topicsFor(String(event.type));
      if (topics.length === 0) return;
      for (const topic of topics) pending.current.add(topic);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, DEBOUNCE_MS);
    },
    [flush]
  );

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { versions, handleEvent };
}
