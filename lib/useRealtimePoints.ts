'use client';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

export function useRealtimePoints(
  table: 'points_balance' | 'team_points',
  column: string,
  matchField: string,
  matchValue: string
) {
  const [points, setPoints] = useState<number>(0);

  useEffect(() => {
    const supabase = supabaseBrowser();

    // 1. Load current value
    const load = async () => {
      const { data } = await supabase
        .from(table)
        .select(column)
        .eq(matchField, matchValue)
        .maybeSingle();
      setPoints(data?.[column] || 0);
    };
    load();

    // 2. Subscribe to realtime updates
    const channel = supabase
      .channel(`${table}_updates_${matchValue}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter: `${matchField}=eq.${matchValue}` },
        (payload) => {
          const newValue = payload.new?.[column];
          if (typeof newValue === 'number') setPoints(newValue);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, column, matchField, matchValue]);

  return points;
}
