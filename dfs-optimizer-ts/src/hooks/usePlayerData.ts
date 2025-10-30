import { useState, useEffect } from 'react';
import { Player, Sport, Slate } from '../data/types';

export const usePlayerData = (sport: Sport = 'NFL') => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSlate, setSelectedSlate] = useState<string | null>(null);

  const loadPlayers = async (slateId?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      // If no slate specified, get available slates and use the first one
      if (!slateId) {
        const response = await fetch('/api/slates');
        const data = await response.json();
        if (!data.success || data.slates.length === 0) {
          throw new Error(`No available slates found for ${sport}`);
        }
        const slates: Slate[] = data.slates;
        slateId = slates[0].id;
      }
      
      // Fetch players for the selected slate
      // The current backend doesn't filter players by slate, so we'll just fetch all of them
      const playersResponse = await fetch('/api/players');
      const playersData = await playersResponse.json();
      if (!playersData.success) {
        throw new Error('Failed to fetch players');
      }
      
      setPlayers(playersData.players);
      setSelectedSlate(slateId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load player data');
      console.error('Error loading player data:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshPlayers = async () => {
    if (selectedSlate) {
      await loadPlayers(selectedSlate);
    } else {
      await loadPlayers();
    }
  };

  // Load players on mount
  useEffect(() => {
    loadPlayers();
  }, [sport]);

  return {
    players,
    loading,
    error,
    selectedSlate,
    loadPlayers,
    refreshPlayers
  };
};
