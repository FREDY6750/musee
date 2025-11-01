import { useState, useEffect } from 'react';
import { artifactsData } from '../data/artifacts';
import { eventsData } from '../data/events';
import { feedbackData } from '../data/feedback';

export const useMuseumData = () => {
  const [artifacts, setArtifacts] = useState(artifactsData);
  const [events, setEvents] = useState(eventsData);
  const [feedback, setFeedback] = useState(feedbackData);
  const [stats, setStats] = useState({
    totalVisits: 15240,
    monthlyVisits: 2156,
    weeklyVisits: 489,
    arSessions: 1240,
    userTypes: { visitors: 1200, researchers: 350, teachers: 200 },
    avgSessionDuration: '23 min'
  });

  const [audioPlaying, setAudioPlaying] = useState(null);
  const [arSession, setArSession] = useState(false);
  const [expandedArtifact, setExpandedArtifact] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        weeklyVisits: prev.weeklyVisits + Math.floor(Math.random() * 10)
      }));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const addArtifact = (newArtifact) => {
    setArtifacts([...artifacts, { ...newArtifact, id: Date.now() }]);
  };

  const updateArtifact = (id, updates) => {
    setArtifacts(artifacts.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const deleteArtifact = (id) => {
    setArtifacts(artifacts.filter(a => a.id !== id));
  };

  const filteredArtifacts = (query) => {
    if (!query) return artifacts;
    return artifacts.filter(a =>
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.category.toLowerCase().includes(query.toLowerCase()) ||
      a.era.toLowerCase().includes(query.toLowerCase()) ||
      (a.details?.origin?.toLowerCase().includes(query.toLowerCase()) ?? false)
    );
  };

  return {
    artifacts,
    setArtifacts,
    events,
    setEvents,
    feedback,
    setFeedback,
    stats,
    audioPlaying,
    setAudioPlaying,
    arSession,
    setArSession,
    expandedArtifact,
    setExpandedArtifact,
    addArtifact,
    updateArtifact,
    deleteArtifact,
    filteredArtifacts
  };
};