import React, { useState, useEffect, useRef } from 'react';
import { Dumbbell, Video, Briefcase, Home, Flame, Target, Heart, TrendingUp, Check, Plus, Sparkles, Camera, X, BookOpen, Trash2, Book, Coffee, Code, Music, ShoppingBag, Pill, Droplet, Moon, Sun, Zap, Bell, Shield, Clock, Brain, Scale, DollarSign, Palette, Users, ChevronRight, ArrowRight, ArrowLeft, RefreshCw, Settings } from 'lucide-react';

// === LOCAL STORAGE SHIM — replaces Artifact storage API with browser localStorage ===
if (typeof window !== 'undefined' && !window.storage) {
  window.storage = {
    get: async (key) => {
      const v = localStorage.getItem(key);
      return v !== null ? { key, value: v } : null;
    },
    set: async (key, value) => {
      localStorage.setItem(key, String(value));
      return { key, value: String(value) };
    },
    delete: async (key) => {
      localStorage.removeItem(key);
      return { key, deleted: true };
    },
    list: async (prefix) => {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!prefix || k.startsWith(prefix)) keys.push(k);
      }
      return { keys };
    },
  };
}

const ICON_LIBRARY = {
  Dumbbell, Video, Briefcase, Home, Target, Heart, TrendingUp, Book, Coffee, Code, Music, ShoppingBag, Pill, Droplet, Moon, Sun, Zap, Flame, Sparkles, Brain, Scale, DollarSign, Palette, Users
};

// ===== GOAL DEFINITIONS =====
const GOALS = {
  fitness: {
    id: 'fitness', label: 'Fitness & Gym', emoji: '💪', color: '#FF6B9D',
    detail: { q: 'Wie oft pro Woche?', options: [
      { id: '2', label: '2x/Woche' }, { id: '3', label: '3x/Woche' },
      { id: '4', label: '4x/Woche' }, { id: '5', label: '5x+/Woche' }
    ]}
  },
  content: {
    id: 'content', label: 'Social Media & Content', emoji: '📱', color: '#A78BFA',
    detail: { q: 'Welche Plattform?', options: [
      { id: 'tiktok', label: 'TikTok' }, { id: 'instagram', label: 'Instagram' },
      { id: 'youtube', label: 'YouTube' }, { id: 'multi', label: 'Mehrere' }
    ]}
  },
  business: {
    id: 'business', label: 'Business & Side Hustle', emoji: '💼', color: '#4ECDC4',
    detail: { q: 'Welche Richtung?', options: [
      { id: 'saas', label: 'Code / SaaS' }, { id: 'service', label: 'Dienstleistung' },
      { id: 'product', label: 'Produkt / E-Commerce' }, { id: 'explore', label: 'Erkunde noch' }
    ]}
  },
  learning: {
    id: 'learning', label: 'Lernen & Skill', emoji: '📚', color: '#FFA94D',
    detail: { q: 'Wie intensiv?', options: [
      { id: 'light', label: '15 Min/Tag' }, { id: 'medium', label: '30 Min/Tag' },
      { id: 'intense', label: '1h+ /Tag' }, { id: 'weekly', label: 'Nur wochenweise' }
    ]}
  },
  mental: {
    id: 'mental', label: 'Mental & Meditation', emoji: '🧘', color: '#E879F9',
    detail: { q: 'Welche Praxis?', options: [
      { id: 'meditation', label: 'Meditation' }, { id: 'journaling', label: 'Journaling' },
      { id: 'breathwork', label: 'Atemübungen' }, { id: 'mix', label: 'Kombi' }
    ]}
  },
  weight: {
    id: 'weight', label: 'Abnehmen & Ernährung', emoji: '🏃', color: '#FF6B9D',
    detail: { q: 'Was passt zu dir?', options: [
      { id: 'cardio', label: 'Cardio Fokus' }, { id: 'strength', label: 'Kraft + Diät' },
      { id: 'tracking', label: 'Kalorien tracken' }, { id: 'combo', label: 'Kombi-Ansatz' }
    ]}
  },
  finance: {
    id: 'finance', label: 'Finanzen & Sparen', emoji: '💰', color: '#FFD700',
    detail: { q: 'Dein Fokus?', options: [
      { id: 'save', label: 'Sparen' }, { id: 'invest', label: 'Investieren' },
      { id: 'track', label: 'Budget tracken' }, { id: 'debt', label: 'Schulden abbauen' }
    ]}
  },
  creative: {
    id: 'creative', label: 'Kreatives Projekt', emoji: '🎨', color: '#A78BFA',
    detail: { q: 'Was baust du?', options: [
      { id: 'music', label: 'Musik' }, { id: 'art', label: 'Kunst / Zeichnen' },
      { id: 'writing', label: 'Schreiben' }, { id: 'code', label: 'Code / Game' }
    ]}
  },
  social: {
    id: 'social', label: 'Beziehungen & Social', emoji: '👥', color: '#4ECDC4',
    detail: { q: 'Was willst du?', options: [
      { id: 'partner', label: 'Partnerschaft pflegen' }, { id: 'family', label: 'Familie' },
      { id: 'friends', label: 'Freundschaften' }, { id: 'network', label: 'Netzwerk aufbauen' }
    ]}
  },
  health: {
    id: 'health', label: 'Gesundheit & Schlaf', emoji: '💧', color: '#4ECDC4',
    detail: { q: 'Hauptfokus?', options: [
      { id: 'sleep', label: 'Besser schlafen' }, { id: 'water', label: 'Mehr trinken' },
      { id: 'habits', label: 'Gesunde Routine' }, { id: 'combo', label: 'Alles' }
    ]}
  },
  household: {
    id: 'household', label: 'Haushalt & Ordnung', emoji: '🏠', color: '#4ECDC4',
    detail: { q: 'Wie verteilen?', options: [
      { id: 'fixed', label: '1 fester Tag' }, { id: 'split', label: 'Über Woche verteilt' },
      { id: 'weekend', label: 'Am Wochenende' }
    ]}
  }
};

// ===== TINY HABITS (daily micro-quests, always available) =====
const DEFAULT_TINY_HABITS = [
  { id: 'tiny-water', label: 'Großes Glas Wasser', sub: 'Morgens als erstes', xp: 5, iconName: 'Droplet' },
  { id: 'tiny-phone', label: '30 Min Handy-frei vor Bett', sub: 'Besser schlafen', xp: 10, iconName: 'Moon' },
  { id: 'tiny-sun', label: '5 Min Tageslicht', sub: 'Kurz raus, egal wann', xp: 5, iconName: 'Sun' },
];

const AVAILABLE_TINY_HABITS = [
  { id: 'tiny-water', label: 'Großes Glas Wasser', sub: 'Morgens als erstes', xp: 5, iconName: 'Droplet' },
  { id: 'tiny-phone', label: '30 Min Handy-frei vor Bett', sub: 'Besser schlafen', xp: 10, iconName: 'Moon' },
  { id: 'tiny-sun', label: '5 Min Tageslicht', sub: 'Kurz raus, egal wann', xp: 5, iconName: 'Sun' },
  { id: 'tiny-gratitude', label: '1 Dankbarkeit notieren', sub: 'Was war heute gut?', xp: 5, iconName: 'Heart' },
  { id: 'tiny-stretch', label: '2 Min Dehnen', sub: 'Gegen Sitzen', xp: 5, iconName: 'Zap' },
  { id: 'tiny-noscroll', label: 'Kein Doom-Scroll morgens', sub: 'Erste 30 Min nach Aufstehen', xp: 10, iconName: 'Shield' },
  { id: 'tiny-bed', label: 'Bett machen', sub: 'Kleiner Win direkt am Morgen', xp: 5, iconName: 'Home' },
  { id: 'tiny-deepbreath', label: '3x tief durchatmen', sub: 'Irgendwann am Tag', xp: 5, iconName: 'Brain' },
  { id: 'tiny-vegetable', label: '1 Portion Gemüse', sub: 'Egal welche Mahlzeit', xp: 5, iconName: 'Heart' },
  { id: 'tiny-steps', label: '5000+ Schritte heute', sub: 'Bewegung zählen', xp: 10, iconName: 'Flame' },
];

// ===== WEEKLY BOSS CHALLENGES =====
// Generated based on user's goals — one per week, big reward
const BOSS_TEMPLATES = {
  fitness: [
    { label: 'PR-Woche', description: 'Diese Woche bei einer Übung einen neuen persönlichen Rekord aufstellen', xp: 200 },
    { label: 'Vollständige Woche', description: 'Kein einziges Training ausfallen lassen', xp: 250 },
    { label: '5-Minuten-Regel', description: '5 Tage hintereinander ins Gym — auch wenn nur 5 Min', xp: 200 },
  ],
  content: [
    { label: '7 Tage, 7 Posts', description: 'Jeden Tag etwas posten, egal wie klein', xp: 250 },
    { label: 'Reichweiten-Sprint', description: 'Mindestens 3 Creators in deiner Nische anschreiben und Kollab anfragen', xp: 200 },
    { label: 'Viral-Versuch', description: 'Einen Trend-Post mit aktueller Hook produzieren und posten', xp: 200 },
  ],
  business: [
    { label: 'Ship Day', description: 'Diese Woche 1 konkretes Feature/Produkt live bringen oder ankündigen', xp: 250 },
    { label: '10 Cold Outreach', description: '10 potenzielle Kunden/Partner kontaktieren', xp: 200 },
    { label: 'Deep Focus Week', description: '3x Deep Work Sessions von 2h+ ohne Handy', xp: 200 },
  ],
  learning: [
    { label: 'Sprint-Woche', description: '5 Tage fokussiertes Lernen ohne einen Tag zu verpassen', xp: 200 },
    { label: 'Teach-Back', description: 'Erklär jemandem was du diese Woche gelernt hast', xp: 150 },
    { label: 'Projekt anwenden', description: 'Das Gelernte in einem kleinen eigenen Projekt umsetzen', xp: 250 },
  ],
  mental: [
    { label: 'Stille Woche', description: '7 Tage Meditation/Journaling am Stück', xp: 200 },
    { label: 'Digital Detox Sunday', description: 'Einen ganzen Sonntag ohne Social Media', xp: 200 },
    { label: 'Ehrliches Gespräch', description: 'Ein schwieriges Gespräch führen das du aufschiebst', xp: 250 },
  ],
  weight: [
    { label: 'Diät-Commitment', description: '7 Tage am Stück im Kaloriendefizit bleiben', xp: 250 },
    { label: 'Zero-Alcohol Week', description: 'Eine Woche ohne Alkohol', xp: 200 },
    { label: '5x Training', description: '5 Trainingseinheiten diese Woche', xp: 200 },
  ],
  finance: [
    { label: 'No-Spend Weekend', description: 'Samstag + Sonntag nichts Unnötiges kaufen', xp: 150 },
    { label: 'Extra 100€ bewegen', description: '100€ sparen/investieren/tilgen zusätzlich diese Woche', xp: 250 },
    { label: 'Abo-Audit', description: 'Alle Abos prüfen und mindestens 1 kündigen', xp: 200 },
  ],
  creative: [
    { label: 'Ship 1 Piece', description: 'Etwas Fertiges veröffentlichen — Song, Zeichnung, Text, Feature', xp: 250 },
    { label: 'Creative Sprint', description: '3 Sessions à 2h am eigenen Projekt', xp: 200 },
    { label: 'Feedback Round', description: 'Einer Person dein Werk zeigen und Feedback annehmen', xp: 150 },
  ],
  social: [
    { label: 'Reach-Out Week', description: '3 alte Freunde anschreiben mit denen du länger nichts hattest', xp: 200 },
    { label: 'Deep Conversation', description: 'Ein 30+ Min ehrliches Gespräch mit wichtiger Person', xp: 200 },
    { label: 'Plan & Show Up', description: 'Ein IRL-Treffen planen und durchziehen', xp: 200 },
  ],
  health: [
    { label: 'Schlaf-Regel', description: '7 Tage vor 23 Uhr im Bett', xp: 250 },
    { label: 'Hydration Challenge', description: '7 Tage 2L+ Wasser jeden Tag', xp: 200 },
    { label: 'Move Every Day', description: '7 Tage mindestens 30 Min Bewegung', xp: 200 },
  ],
  household: [
    { label: 'Reset-Week', description: 'Wohnung komplett aufräumen, jeden Raum', xp: 200 },
    { label: '7 Tage Meal Prep', description: '7 Tage hintereinander selbst gekocht', xp: 250 },
  ],
};

const pickWeeklyBoss = (goals) => {
  if (!goals || goals.length === 0) return null;
  // Inline week key calculation (same as getWeekKey)
  const d = new Date();
  const dUTC = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = dUTC.getUTCDay() || 7;
  dUTC.setUTCDate(dUTC.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dUTC.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil((((dUTC - yearStart) / 86400000) + 1) / 7);
  const weekKey = `${dUTC.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
  
  const goal = goals[Math.floor(Math.random() * goals.length)];
  const templates = BOSS_TEMPLATES[goal];
  if (!templates || templates.length === 0) return null;
  const template = templates[Math.floor(Math.random() * templates.length)];
  return {
    id: `boss-${Date.now()}`,
    label: template.label,
    description: template.description,
    xp: template.xp,
    weekKey,
    goal,
  };
};

// ===== SCHEDULER — Packs quests into user's actual free time =====
// Each day has an array of time blocks: { start: "06:00", end: "22:00", type: "free" | "busy", label?: "Arbeit" }
// Quests get assigned to the best-fitting free slot based on their preferred time-of-day

const QUEST_DURATION = {
  'gym': 90, 'post': 15, 'default': 30, 'deep': 90, 'meditation': 15, 'short': 10
};

const getQuestDuration = (quest) => {
  if (quest.category === 'gym') return QUEST_DURATION.gym;
  if (quest.category === 'post') return QUEST_DURATION.post;
  if (quest.xp >= 70) return QUEST_DURATION.deep;
  if (quest.xp <= 15) return QUEST_DURATION.short;
  return QUEST_DURATION.default;
};

// Classify quest into preferred time period
const getPreferredPeriod = (quest) => {
  const icon = quest.iconName;
  if (icon === 'Moon' || icon === 'Brain' && quest.label.toLowerCase().includes('med')) return 'any'; // meditation = morning or evening
  if (icon === 'Sun') return 'morning';
  if (quest.label.toLowerCase().includes('journal') || quest.label.toLowerCase().includes('review') || quest.label.toLowerCase().includes('reflex')) return 'evening';
  if (quest.label.toLowerCase().includes('posten') || quest.category === 'post') return 'evening';
  if (quest.label.toLowerCase().includes('planung') || quest.label.toLowerCase().includes('plan setzen')) return 'morning';
  if (quest.category === 'gym') return 'flexible'; // needs longer block
  return 'flexible';
};

// Parse "HH:MM" to minutes since midnight
const parseTime = (str) => {
  if (!str) return 0;
  const [h, m] = str.split(':').map(Number);
  return h * 60 + (m || 0);
};
const formatTime = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

// Get free slots from block list
const getFreeSlots = (blocks) => {
  if (!blocks || blocks.length === 0) {
    // No routine configured — treat 6-23 as free
    return [{ start: 360, end: 1380, duration: 1020 }];
  }
  return blocks
    .filter(b => b.type === 'free')
    .map(b => ({ start: parseTime(b.start), end: parseTime(b.end), duration: parseTime(b.end) - parseTime(b.start) }))
    .filter(s => s.duration > 0)
    .sort((a, b) => a.start - b.start);
};

// Assign quest times based on routine
const scheduleQuestsForDay = (quests, dayBlocks) => {
  if (!quests || quests.length === 0) return quests;
  const freeSlots = getFreeSlots(dayBlocks);
  if (freeSlots.length === 0) {
    return quests.map(q => ({ ...q, time: 'keine Zeit' }));
  }

  // Priority: gym first (needs long block), then morning-pref, then evening-pref, rest flexible
  const sortedQuests = [...quests].sort((a, b) => {
    const prioA = a.category === 'gym' ? 0 : getPreferredPeriod(a) === 'morning' ? 1 : getPreferredPeriod(a) === 'evening' ? 2 : 3;
    const prioB = b.category === 'gym' ? 0 : getPreferredPeriod(b) === 'morning' ? 1 : getPreferredPeriod(b) === 'evening' ? 2 : 3;
    return prioA - prioB;
  });

  // Track remaining capacity in each slot
  const slotCapacity = freeSlots.map(s => ({ ...s, cursor: s.start }));

  const scheduled = sortedQuests.map(quest => {
    const duration = getQuestDuration(quest);
    const preferred = getPreferredPeriod(quest);

    // Filter slots that fit duration
    let candidates = slotCapacity.filter(s => (s.end - s.cursor) >= duration);
    if (candidates.length === 0) {
      // Quest doesn't fit anywhere — take biggest remaining slot
      candidates = [...slotCapacity].sort((a, b) => (b.end - b.cursor) - (a.end - a.cursor));
    }

    // Pick slot based on preference
    let chosen;
    if (preferred === 'morning') {
      // Prefer slots starting before 12:00
      chosen = candidates.find(s => s.cursor < 720) || candidates[0];
    } else if (preferred === 'evening') {
      // Prefer slots starting after 17:00
      chosen = [...candidates].reverse().find(s => s.cursor >= 1020) || candidates[candidates.length - 1];
    } else {
      // Flexible: prefer biggest slot in mid-day
      chosen = candidates.find(s => s.cursor >= 600 && s.cursor < 1200) || candidates[0];
    }

    if (!chosen) {
      return { ...quest, time: 'flexibel' };
    }

    const time = formatTime(chosen.cursor);
    chosen.cursor += duration + 15; // 15 min buffer
    return { ...quest, time };
  });

  // Return in original order (not priority order)
  const byId = {};
  scheduled.forEach(q => { byId[q.id] = q; });
  return quests.map(q => byId[q.id] || q);
};

// Default routine suggestion
const DEFAULT_ROUTINE = {
  mo: [{ start: '07:00', end: '17:00', type: 'busy', label: 'Arbeit/Schule' }, { start: '17:00', end: '23:00', type: 'free' }],
  di: [{ start: '07:00', end: '17:00', type: 'busy', label: 'Arbeit/Schule' }, { start: '17:00', end: '23:00', type: 'free' }],
  mi: [{ start: '07:00', end: '17:00', type: 'busy', label: 'Arbeit/Schule' }, { start: '17:00', end: '23:00', type: 'free' }],
  do: [{ start: '07:00', end: '17:00', type: 'busy', label: 'Arbeit/Schule' }, { start: '17:00', end: '23:00', type: 'free' }],
  fr: [{ start: '07:00', end: '17:00', type: 'busy', label: 'Arbeit/Schule' }, { start: '17:00', end: '23:00', type: 'free' }],
  sa: [{ start: '09:00', end: '23:00', type: 'free' }],
  so: [{ start: '09:00', end: '23:00', type: 'free' }],
};

// ===== QUEST TEMPLATES per goal + detail =====
// Philosophy: Specific > Generic. Actionable prompts. Each quest teaches you something about yourself.
const buildQuestsForGoal = (goalId, detailId, productiveTime, experience = 'intermediate') => {
  // Experience affects XP: beginners get more XP per quest (encouragement), advanced get less (harder to earn = more meaningful)
  const xpMultiplier = experience === 'beginner' ? 1.3 : experience === 'advanced' ? 0.8 : 1.0;
  const xp = (base) => Math.round(base * xpMultiplier);
  
  const timeFor = (period) => {
    if (productiveTime === 'morning') return { early: '06:30', mid: '08:00', late: '12:00', night: '21:00' }[period];
    if (productiveTime === 'day') return { early: '09:00', mid: '13:00', late: '16:00', night: '21:00' }[period];
    if (productiveTime === 'evening') return { early: '17:00', mid: '19:00', late: '20:30', night: '22:00' }[period];
    return { early: '20:00', mid: '22:00', late: '23:00', night: '23:30' }[period];
  };

  switch (goalId) {
    case 'fitness': {
      const freq = parseInt(detailId);
      // Use proper split based on frequency — U/L for 4x, Push/Pull/Legs for 3x+, Full body for 2x
      if (freq === 2) return [
        { day: 'mo', quest: { id: 'fit-mo', iconName: 'Dumbbell', label: 'Full Body A', sub: 'Squat · Bench · Row · Core', xp: 55, time: timeFor('mid'), prompt: 'Wie lief Full Body A? Welche Gewichte heute — PR möglich?', placeholder: 'z.B. Squat 3x5 @ 90kg (+2.5kg), Bench 3x8, Rudern 3x10, Plank 1min', category: 'gym' }},
        { day: 'do', quest: { id: 'fit-do', iconName: 'Dumbbell', label: 'Full Body B', sub: 'Deadlift · Overhead · Pull-Ups · Core', xp: 55, time: timeFor('mid'), prompt: 'Wie lief Full Body B? Progress seit letztem Mal?', placeholder: 'z.B. Deadlift 3x5 @ 120kg, OHP 3x8, Pull-Ups 3x6', category: 'gym' }},
      ];
      if (freq === 3) return [
        { day: 'mo', quest: { id: 'fit-push', iconName: 'Dumbbell', label: 'Push Day', sub: 'Brust · Schulter · Trizeps', xp: 55, time: timeFor('mid'), prompt: 'Push Day — wie war Bench heute? Neuer PR möglich?', placeholder: 'z.B. Bench 4x6 @ 85kg, OHP 3x8, Dips 3x10, Tricep Pushdown', category: 'gym' }},
        { day: 'mi', quest: { id: 'fit-pull', iconName: 'Dumbbell', label: 'Pull Day', sub: 'Rücken · Bizeps', xp: 55, time: timeFor('mid'), prompt: 'Pull Day — Rücken-Dichte wie? Klimmzüge zählen.', placeholder: 'z.B. Klimmzüge 4x8, Rudern 4x10, Face Pulls, Bizeps Curls', category: 'gym' }},
        { day: 'fr', quest: { id: 'fit-legs', iconName: 'Dumbbell', label: 'Leg Day', sub: 'Quads · Hamstrings · Waden', xp: 60, time: timeFor('mid'), prompt: 'Leg Day überstanden? Wie tief warst du bei Squats?', placeholder: 'z.B. Squat 4x6 @ 100kg (ass to grass), RDL 3x8, Leg Press, Waden', category: 'gym' }},
      ];
      if (freq === 4) return [
        { day: 'mo', quest: { id: 'fit-up1', iconName: 'Dumbbell', label: 'Upper A', sub: 'Bench-Fokus · Press · Row', xp: 50, time: timeFor('mid'), prompt: 'Upper A — Bench im Fokus, Form sauber?', placeholder: 'z.B. Bench 4x6 @ 85kg, OHP, Rudern, Klimmzüge', category: 'gym' }},
        { day: 'di', quest: { id: 'fit-lo1', iconName: 'Dumbbell', label: 'Lower A', sub: 'Squat-Fokus · RDL · Waden', xp: 55, time: timeFor('mid'), prompt: 'Lower A — Squats heute, wie tief und wie schwer?', placeholder: 'z.B. Squat 4x6 @ 100kg, RDL 3x8, Leg Extension, Waden', category: 'gym' }},
        { day: 'mi', quest: { id: 'fit-up2', iconName: 'Dumbbell', label: 'Upper B', sub: 'OHP-Fokus · Pull-Ups · Accessories', xp: 50, time: timeFor('mid'), prompt: 'Upper B — Klimmzug-Progress?', placeholder: 'z.B. OHP 4x6, Klimmzüge 3x8, Incline DB Press, Face Pulls', category: 'gym' }},
        { day: 'do', quest: { id: 'fit-lo2', iconName: 'Dumbbell', label: 'Lower B', sub: 'Deadlift-Fokus · Lunges · Core', xp: 55, time: timeFor('mid'), prompt: 'Lower B — Deadlift, Rücken gerade?', placeholder: 'z.B. Deadlift 3x5 @ 120kg, Walking Lunges, Leg Curls, Core', category: 'gym' }},
      ];
      // 5x+
      return [
        { day: 'mo', quest: { id: 'fit-push-mo', iconName: 'Dumbbell', label: 'Push Day', sub: 'Bench · Shoulder · Trizeps', xp: 50, time: timeFor('mid'), prompt: 'Push Day — Bench Heavy?', placeholder: 'Details zum Training', category: 'gym' }},
        { day: 'di', quest: { id: 'fit-pull-di', iconName: 'Dumbbell', label: 'Pull Day', sub: 'Deadlift · Rücken · Bizeps', xp: 55, time: timeFor('mid'), prompt: 'Pull Day — Deadlift heute?', placeholder: 'Details zum Training', category: 'gym' }},
        { day: 'mi', quest: { id: 'fit-legs-mi', iconName: 'Dumbbell', label: 'Leg Day', sub: 'Squat · Quads · Hams', xp: 60, time: timeFor('mid'), prompt: 'Leg Day — Squat Heavy?', placeholder: 'Details zum Training', category: 'gym' }},
        { day: 'do', quest: { id: 'fit-push-do', iconName: 'Dumbbell', label: 'Push Day (Hypertrophy)', sub: 'Höhere Reps, Pump-Fokus', xp: 45, time: timeFor('mid'), prompt: 'Push Day #2 — mehr Volumen, Pump?', placeholder: 'Details zum Training', category: 'gym' }},
        { day: 'fr', quest: { id: 'fit-pull-fr', iconName: 'Dumbbell', label: 'Pull Day (Hypertrophy)', sub: 'Höhere Reps, Rücken-Pump', xp: 45, time: timeFor('mid'), prompt: 'Pull Day #2 — Rücken unter Spannung?', placeholder: 'Details zum Training', category: 'gym' }},
      ];
    }

    case 'content': {
      const platformName = { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube', multi: 'Multi-Platform' }[detailId] || 'Social Media';
      const platformIcon = detailId === 'youtube' ? 'Video' : 'Video';
      return [
        { day: 'mo', quest: { id: 'c-ideate', iconName: 'Sparkles', label: 'Ideen-Session', sub: 'Hooks & Themen für die Woche', xp: 30, time: timeFor('mid'), prompt: 'Welche 3 Content-Ideen funktionieren diese Woche? Welche Hook probierst du neu?', placeholder: 'Idee 1: ..., Idee 2: ..., Idee 3: ...' }},
        { day: 'mo', quest: { id: 'c-batch-mo', iconName: platformIcon, label: `${platformName} Content Batch`, sub: '3-5 Posts produzieren', xp: 70, time: timeFor('late'), prompt: 'Was hast du heute batched? Welche Formate und Themen?', placeholder: 'z.B. 4 Reels: 1x Story, 2x Tutorial, 1x Reaction' }},
        { day: 'di', quest: { id: 'c-post-di', iconName: 'TrendingUp', label: 'Posten + Engagement', sub: '30 Min Community', xp: 25, time: timeFor('late'), prompt: 'Was gepostet? Auf wie viele Comments/DMs reagiert?', placeholder: 'Post: [Link/Titel], ~20 Min Community-Replies', category: 'post' }},
        { day: 'mi', quest: { id: 'c-batch-mi', iconName: platformIcon, label: `Content Batch #2`, sub: 'Trending Formate testen', xp: 70, time: timeFor('late'), prompt: 'Welches Trending-Format testest du heute?', placeholder: 'z.B. aktueller Sound + mein Angle zu Thema X' }},
        { day: 'mi', quest: { id: 'c-post-mi', iconName: 'TrendingUp', label: 'Posten', sub: 'Täglicher Post', xp: 25, time: timeFor('late'), prompt: 'Was gepostet?', placeholder: 'Link oder Titel', category: 'post' }},
        { day: 'do', quest: { id: 'c-analyze', iconName: 'Target', label: 'Analytics & Strategie', sub: 'Was performt, was nicht?', xp: 45, time: timeFor('mid'), prompt: 'Top-Performer diese Woche (Views, Likes, Comments)? Was gemeinsam? Was überraschend floppt?', placeholder: 'Top 1: ..., Top 2: ..., Flop: ..., Pattern: ...' }},
        { day: 'do', quest: { id: 'c-network', iconName: 'Users', label: 'Networking', sub: '3 DMs an Creators in deiner Nische', xp: 30, time: timeFor('late'), prompt: 'Wen angeschrieben? Worum ging\'s?', placeholder: 'z.B. @creator1 - Kollab-Anfrage, @creator2 - Feedback...' }},
        { day: 'fr', quest: { id: 'c-post-fr', iconName: 'TrendingUp', label: 'Posten', sub: 'Woche ausklingen lassen', xp: 25, time: timeFor('late'), prompt: 'Was gepostet?', placeholder: 'Link oder Titel', category: 'post' }},
      ];
    }

    case 'business': {
      const focus = { saas: 'Code / Feature', service: 'Kundenarbeit', product: 'Produkt / Shop', explore: 'Exploration' }[detailId] || 'Business';
      return [
        { day: 'mo', quest: { id: 'biz-plan', iconName: 'Target', label: 'Wochenplan setzen', sub: '3 wichtigste Business-Tasks', xp: 25, time: timeFor('early'), prompt: 'Was sind diese Woche deine 3 WICHTIGSTEN Business-Tasks? Nicht 10 — genau 3.', placeholder: '1. ..., 2. ..., 3. ...' }},
        { day: 'di', quest: { id: 'biz-deep-di', iconName: 'Briefcase', label: `Deep Work: ${focus}`, sub: '90 Min ohne Handy, keine Ablenkung', xp: 70, time: timeFor('mid'), prompt: 'Was konkret gebaut/bewegt? Blockers?', placeholder: 'z.B. Landing Page Redesign fertig, Stripe-Integration läuft...' }},
        { day: 'mi', quest: { id: 'biz-learn', iconName: 'Book', label: 'Business Learning', sub: '20 Min lesen/schauen', xp: 20, time: timeFor('late'), prompt: 'Was Neues gelernt? Ein Insight den du anwendest?', placeholder: 'z.B. YouTube Video zu X, Insight: ...' }},
        { day: 'do', quest: { id: 'biz-deep-do', iconName: 'Briefcase', label: `Deep Work: ${focus}`, sub: '90 Min fokussiert', xp: 70, time: timeFor('mid'), prompt: 'Progress seit Di? Was fertig, was blockiert?', placeholder: 'Konkreter Output heute' }},
        { day: 'fr', quest: { id: 'biz-ship', iconName: 'Zap', label: 'Ship Something', sub: 'Irgendwas nach außen zeigen', xp: 40, time: timeFor('mid'), prompt: 'Was hast du diese Woche nach draußen gebracht? (Tweet, Update, Feature, Pitch)', placeholder: 'z.B. Build-in-Public Tweet, Kunden-Update...' }},
        { day: 'so', quest: { id: 'biz-review', iconName: 'TrendingUp', label: 'Wochenreview', sub: 'Was lief, was nicht, was ändern', xp: 35, time: timeFor('late'), prompt: '3 Fragen: Was lief gut? Was hat nicht geklappt? Was ist nächste Woche Nr. 1?', placeholder: 'Gut: ..., Nicht: ..., Nr. 1 nächste Woche: ...' }},
      ];
    }

    case 'learning': {
      const sessions = { light: ['mo', 'mi', 'fr'], medium: ['mo', 'di', 'mi', 'do', 'fr'], intense: ['mo', 'di', 'mi', 'do', 'fr', 'sa'], weekly: ['sa', 'so'] }[detailId] || ['mo', 'mi', 'fr'];
      const mins = { light: 15, medium: 30, intense: 60, weekly: 90 }[detailId] || 30;
      const xp = mins >= 60 ? 45 : mins >= 30 ? 30 : 20;
      return [
        ...sessions.map(day => ({
          day, quest: {
            id: `learn-${day}`, iconName: 'Book', label: `Lern-Session`, sub: `${mins} Min fokussiert · kein Handy`,
            xp, time: timeFor('night'),
            prompt: `${mins} Min Lernen gemacht? Die wichtigste Erkenntnis heute?`,
            placeholder: 'Thema: ..., Kern-Insight: ..., Was ich morgen anwende: ...'
          }
        })),
        { day: 'so', quest: { id: 'learn-review', iconName: 'Target', label: 'Wissens-Review', sub: 'Was bleibt hängen?', xp: 25, time: timeFor('late'), prompt: 'Was hast du diese Woche gelernt und kannst es jetzt in eigenen Worten erklären?', placeholder: 'Wenn du\'s nicht erklären kannst, hast du\'s nicht verstanden.' }},
      ];
    }

    case 'mental': {
      if (detailId === 'journaling') return ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map(day => ({
        day, quest: {
          id: `journal-${day}`, iconName: 'Book', label: 'Journaling',
          sub: '5-10 Min schreiben · ehrlich', xp: 20, time: timeFor('night'),
          prompt: day === 'so' ? 'Wochenreflexion — was war das wichtigste Gefühl diese Woche?' : 'Wie fühlst du dich gerade wirklich? Was beschäftigt dich?',
          placeholder: 'Nicht für andere, nur für dich. Ehrlich sein.'
        }
      }));
      if (detailId === 'breathwork') return ['mo', 'di', 'mi', 'do', 'fr'].map(day => ({
        day, quest: {
          id: `breath-${day}`, iconName: 'Brain', label: 'Atemübung',
          sub: 'Box Breathing · 4-4-4-4 · 5 Min', xp: 15, time: timeFor('early'),
          prompt: 'Wie fühlst du dich vor/nach der Übung?',
          placeholder: 'Vorher: ..., Nachher: ...'
        }
      }));
      if (detailId === 'meditation') return ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map(day => ({
        day, quest: {
          id: `med-${day}`, iconName: 'Brain', label: 'Meditation',
          sub: '10 Min · Focus auf Atem', xp: 20, time: timeFor('early'),
          prompt: 'Wie war die Session? Wie oft bist du abgeschweift?',
          placeholder: 'Ruhig, ablenkend, oder emotional? Fair sein.'
        }
      }));
      // mix
      return [
        { day: 'mo', quest: { id: 'mental-mo', iconName: 'Brain', label: 'Meditation', sub: '10 Min Morgenfokus', xp: 20, time: timeFor('early'), prompt: 'Wie lief die Meditation?', placeholder: 'kurze Notiz' }},
        { day: 'mi', quest: { id: 'mental-mi', iconName: 'Brain', label: 'Atemübung', sub: '5 Min Box Breathing', xp: 15, time: timeFor('mid'), prompt: 'Effekt gespürt?', placeholder: 'kurz' }},
        { day: 'fr', quest: { id: 'mental-fr', iconName: 'Book', label: 'Wochen-Journal', sub: '10 Min ehrlich schreiben', xp: 25, time: timeFor('night'), prompt: 'Wie war die Woche emotional? Was prägend?', placeholder: 'Für dich. Niemand sonst.' }},
        { day: 'so', quest: { id: 'mental-so', iconName: 'Brain', label: 'Sonntags-Meditation', sub: '15 Min · Reset für die Woche', xp: 25, time: timeFor('early'), prompt: 'Womit gehst du in die neue Woche?', placeholder: 'Intention setzen' }},
      ];
    }

    case 'weight': {
      if (detailId === 'cardio') return [
        { day: 'mo', quest: { id: 'card-mo', iconName: 'Flame', label: 'Cardio (Steady State)', sub: '40 Min Zone 2 · Puls ca. 130-140', xp: 40, time: timeFor('mid'), prompt: 'Welches Cardio? Wie fühlst du dich nachher?', placeholder: 'z.B. Laufen 5km in 28min, Puls ok' }},
        { day: 'mi', quest: { id: 'card-mi', iconName: 'Flame', label: 'HIIT', sub: '20 Min intensiv · 30s on/30s off', xp: 45, time: timeFor('mid'), prompt: 'HIIT Session — wie hart?', placeholder: 'Übungen + Intensität (1-10)' }},
        { day: 'fr', quest: { id: 'card-fr', iconName: 'Flame', label: 'Cardio Long', sub: '60 Min lang & entspannt', xp: 50, time: timeFor('mid'), prompt: 'Long Cardio — konnte Unterhaltung?', placeholder: 'Distanz, Zeit, Gefühl' }},
        { day: 'so', quest: { id: 'card-weigh', iconName: 'Scale', label: 'Wiegen + Foto', sub: 'Progress messen (nüchtern, gleiche Zeit)', xp: 20, time: timeFor('early'), prompt: 'Gewicht + wie fühlst du dich?', placeholder: 'z.B. 82.3kg (-0.4 zur Vorwoche), fühlt sich leichter an' }},
      ];
      if (detailId === 'strength') return [
        { day: 'mo', quest: { id: 'str-mo', iconName: 'Dumbbell', label: 'Kraft Upper', sub: 'Bench · Rows · Schulter', xp: 50, time: timeFor('mid'), prompt: 'Training + was gegessen heute?', placeholder: 'Training: ..., Kalorien: ca. X, Protein: Y', category: 'gym' }},
        { day: 'di', quest: { id: 'str-di', iconName: 'Dumbbell', label: 'Kraft Lower', sub: 'Squat · Deadlift · Waden', xp: 55, time: timeFor('mid'), prompt: 'Training + Ernährung?', placeholder: 'Training + Diät-Check', category: 'gym' }},
        { day: 'do', quest: { id: 'str-do', iconName: 'Dumbbell', label: 'Kraft Full', sub: 'Compound-Fokus', xp: 55, time: timeFor('mid'), prompt: 'Compound-Training + Diät halten?', placeholder: 'Training + Kalorien', category: 'gym' }},
        { day: 'so', quest: { id: 'str-weigh', iconName: 'Scale', label: 'Wiegen + Check', sub: 'Gewicht · Form · Energie', xp: 20, time: timeFor('early'), prompt: 'Gewicht + wie sehen die Muskeln aus im Vergleich?', placeholder: 'Gewicht: X, Form: Y, Energie: Z' }},
      ];
      if (detailId === 'tracking') return ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map(day => ({
        day, quest: {
          id: `track-${day}`, iconName: 'Pill', label: 'Kalorien + Protein',
          sub: day === 'sa' || day === 'so' ? 'WE locker lassen, aber ehrlich' : 'Ziel halten',
          xp: 15, time: timeFor('night'),
          prompt: 'Kalorien heute? Protein erreicht? Wie war der Tag?',
          placeholder: 'z.B. 1850 kcal, 140g Protein, Hunger ok'
        }
      })).concat([{ day: 'so', quest: { id: 'track-weigh', iconName: 'Scale', label: 'Wochen-Wiegen', sub: 'Trend checken (nicht Tageswert)', xp: 25, time: timeFor('early'), prompt: 'Wochen-Durchschnitt vs. Vorwoche?', placeholder: 'Letzte Woche: X, Diese: Y' }}]);
      // combo
      return [
        { day: 'mo', quest: { id: 'cmb-mo', iconName: 'Dumbbell', label: 'Kraft', sub: 'Workout', xp: 50, time: timeFor('mid'), prompt: 'Training + Ernährung', placeholder: 'kurz', category: 'gym' }},
        { day: 'mi', quest: { id: 'cmb-mi', iconName: 'Flame', label: 'Cardio', sub: '30 Min', xp: 35, time: timeFor('mid'), prompt: 'Cardio heute?', placeholder: 'kurz' }},
        { day: 'fr', quest: { id: 'cmb-fr', iconName: 'Dumbbell', label: 'Kraft oder Cardio', sub: 'Was du heute brauchst', xp: 45, time: timeFor('mid'), prompt: 'Wofür hast du dich entschieden?', placeholder: 'kurz' }},
        { day: 'so', quest: { id: 'cmb-weigh', iconName: 'Scale', label: 'Wochen-Check', sub: 'Gewicht + Gefühl', xp: 20, time: timeFor('early'), prompt: 'Progress?', placeholder: 'kurz' }},
      ];
    }

    case 'finance': {
      if (detailId === 'save') return [
        { day: 'so', quest: { id: 'fin-weekly', iconName: 'DollarSign', label: 'Wochen-Finanz-Check', sub: 'Einnahmen · Ausgaben · Gespart', xp: 35, time: timeFor('night'), prompt: 'Wie viel diese Woche eingenommen, ausgegeben, gespart? Wo war die größte unnötige Ausgabe?', placeholder: 'Ein: X, Aus: Y, Gespart: Z, Unnötig: ...' }},
        { day: 'mi', quest: { id: 'fin-noSpend', iconName: 'Shield', label: 'No-Spend Check', sub: 'Heute nichts kaufen was nicht essenziell', xp: 20, time: timeFor('night'), prompt: 'No-Spend Day geschafft? Was hast du dir verkniffen?', placeholder: 'Geschafft: ja/nein, Verkniffen: ...' }},
      ];
      if (detailId === 'invest') return [
        { day: 'mo', quest: { id: 'inv-learn', iconName: 'Book', label: 'Investment Learning', sub: '20 Min · Buch/Podcast/Video', xp: 25, time: timeFor('night'), prompt: 'Was gelernt? Ein Prinzip das du jetzt nutzt?', placeholder: 'z.B. Compound Interest Video, Insight: ...' }},
        { day: 'do', quest: { id: 'inv-research', iconName: 'Target', label: 'Research', sub: '1 Asset/ETF recherchieren', xp: 30, time: timeFor('night'), prompt: 'Was recherchiert? Würdest du kaufen?', placeholder: 'Asset: ..., Pro: ..., Contra: ..., Entscheidung: ...' }},
        { day: 'so', quest: { id: 'inv-review', iconName: 'TrendingUp', label: 'Portfolio Review', sub: 'Performance + Rebalance-Check', xp: 35, time: timeFor('night'), prompt: 'Portfolio-Stand + Performance. Änderungen nötig?', placeholder: 'Total: X, Performance: Y%, Aktion: ...' }},
      ];
      if (detailId === 'track') return ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map(day => ({
        day, quest: {
          id: `budget-${day}`, iconName: 'DollarSign', label: 'Ausgaben-Log',
          sub: 'Alles was heute rausging', xp: 10, time: timeFor('night'),
          prompt: 'Was hast du heute ausgegeben — komplett ehrlich?',
          placeholder: 'z.B. Lunch 12€, Kaffee 4€, Abo 9€, Benzin 40€'
        }
      })).concat([{ day: 'so', quest: { id: 'budget-review', iconName: 'TrendingUp', label: 'Budget-Review', sub: 'Wochen-Summe analysieren', xp: 30, time: timeFor('night'), prompt: 'Wo ging das meiste Geld hin? Was überraschend?', placeholder: 'Kategorie 1: X, überraschend: ...' }}]);
      // debt
      return [
        { day: 'so', quest: { id: 'debt-weekly', iconName: 'DollarSign', label: 'Schulden-Status', sub: 'Tilgung + verbleibender Betrag', xp: 35, time: timeFor('night'), prompt: 'Diese Woche getilgt? Aktueller Restbetrag?', placeholder: 'Getilgt: X€, Rest: Y€, Ziel-ETA: Monat Z' }},
        { day: 'mi', quest: { id: 'debt-side', iconName: 'Zap', label: 'Extra-Geld-Quelle', sub: '30 Min für Nebeneinkommen', xp: 30, time: timeFor('late'), prompt: 'Was heute für Extra-Geld gemacht?', placeholder: 'z.B. Kleinanzeigen, Side Gig, Überstunden...' }},
      ];
    }

    case 'creative': {
      const projectType = { music: 'Musik-Projekt', art: 'Kunst-Projekt', writing: 'Schreib-Projekt', code: 'Code-Projekt' }[detailId] || 'Kreativ-Projekt';
      const iconMap = { music: 'Music', art: 'Palette', writing: 'Book', code: 'Code' };
      const icon = iconMap[detailId] || 'Palette';
      return [
        { day: 'mo', quest: { id: 'cr-plan', iconName: 'Target', label: 'Wochen-Creative-Plan', sub: 'Was will ich diese Woche fertig haben?', xp: 20, time: timeFor('late'), prompt: 'Welches konkrete Teilziel diese Woche?', placeholder: 'z.B. 1 Song-Demo, 3 Skizzen, Kapitel 2 fertig, Feature X live' }},
        { day: 'di', quest: { id: 'cr-di', iconName: icon, label: `${projectType} — Session 1`, sub: '60-90 Min Flow', xp: 55, time: timeFor('late'), prompt: 'Was gebaut? In welcher Phase bist du?', placeholder: 'Konkreter Output heute' }},
        { day: 'do', quest: { id: 'cr-do', iconName: icon, label: `${projectType} — Session 2`, sub: 'Iterieren & verbessern', xp: 55, time: timeFor('late'), prompt: 'Progress seit Di? Was läuft, was blockiert?', placeholder: 'Fortschritt' }},
        { day: 'sa', quest: { id: 'cr-sa', iconName: icon, label: `${projectType} — Long Session`, sub: '2h Deep Work', xp: 70, time: timeFor('mid'), prompt: 'Die lange Session — was fertig bekommen?', placeholder: 'Konkretes Ergebnis' }},
        { day: 'so', quest: { id: 'cr-share', iconName: 'Users', label: 'Feedback holen', sub: '1 Person zeigen was du gemacht hast', xp: 25, time: timeFor('late'), prompt: 'Wem gezeigt? Welches Feedback?', placeholder: 'Person: ..., Feedback: ..., Was ich ändere: ...' }},
      ];
    }

    case 'social': {
      if (detailId === 'partner') return [
        { day: 'mi', quest: { id: 'p-mi', iconName: 'Heart', label: 'Kleiner Gruß unter der Woche', sub: 'Sprachnachricht, Mittag-Lunch, SMS', xp: 15, time: timeFor('mid'), prompt: 'Wie hast du zwischendurch Verbindung gehalten?', placeholder: 'z.B. Sprachnachricht geschickt, zusammen Mittag...' }},
        { day: 'sa', quest: { id: 'p-sa', iconName: 'Heart', label: 'Date Time', sub: 'Quality Time ohne Handys', xp: 50, time: timeFor('mid'), prompt: 'Was gemacht? Handys wirklich weg?', placeholder: 'z.B. Spaziergang + Essen, Handys im anderen Raum' }},
        { day: 'so', quest: { id: 'p-so', iconName: 'Heart', label: 'Check-in Gespräch', sub: '20 Min ehrlich reden', xp: 35, time: timeFor('night'), prompt: 'Worüber geredet? Was läuft gut in euch, was braucht Aufmerksamkeit?', placeholder: 'Nur für dich zur Reflexion' }},
      ];
      if (detailId === 'family') return [
        { day: 'mi', quest: { id: 'fam-mi', iconName: 'Heart', label: 'Familie anrufen', sub: '20 Min Zeit nehmen', xp: 25, time: timeFor('late'), prompt: 'Mit wem geredet? Wie geht\'s ihnen wirklich?', placeholder: 'Person: ..., worüber geredet: ...' }},
        { day: 'so', quest: { id: 'fam-so', iconName: 'Heart', label: 'Deep-Call Familie', sub: '30+ Min nicht nur Small Talk', xp: 40, time: timeFor('mid'), prompt: 'Wichtigster Moment des Calls?', placeholder: 'kurz' }},
      ];
      if (detailId === 'friends') return [
        { day: 'mo', quest: { id: 'fr-mo', iconName: 'Users', label: 'Freund checken', sub: '1 Person fragen wie\'s ihr/ihm geht', xp: 15, time: timeFor('late'), prompt: 'Wen gefragt? Ehrliche Antwort bekommen?', placeholder: 'Person: ..., was erfahren: ...' }},
        { day: 'do', quest: { id: 'fr-do', iconName: 'Users', label: 'Plan machen', sub: 'Konkreten Hang mit Freund*in ausmachen', xp: 20, time: timeFor('late'), prompt: 'Was für nächste Woche ausgemacht?', placeholder: 'z.B. Mit Max am Sa Kaffee um 14 Uhr' }},
        { day: 'sa', quest: { id: 'fr-sa', iconName: 'Users', label: 'Freunde treffen', sub: 'IRL Zeit verbringen', xp: 45, time: timeFor('mid'), prompt: 'Mit wem und was gemacht?', placeholder: 'kurz' }},
      ];
      // network
      return [
        { day: 'di', quest: { id: 'net-di', iconName: 'Users', label: 'Cold Reach Out', sub: '3 interessante Leute anschreiben', xp: 30, time: timeFor('late'), prompt: 'Wen angeschrieben? Warum diese Personen?', placeholder: 'Person 1: ..., Grund: ..., etc.' }},
        { day: 'do', quest: { id: 'net-do', iconName: 'Users', label: 'Warm Follow-Up', sub: 'Alte Kontakte wieder aktivieren', xp: 25, time: timeFor('late'), prompt: 'Wen reaktiviert? Was hat sich bei denen getan?', placeholder: 'Person: ..., Update: ...' }},
        { day: 'so', quest: { id: 'net-so', iconName: 'TrendingUp', label: 'Network-Review', sub: 'Wer sollte nächste Woche dran sein?', xp: 20, time: timeFor('night'), prompt: 'Wen nächste Woche kontaktieren?', placeholder: 'Liste für nächste Woche' }},
      ];
    }

    case 'health': {
      if (detailId === 'sleep') return ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map(day => ({
        day, quest: {
          id: `sleep-${day}`, iconName: 'Moon', label: 'Schlafens-Routine',
          sub: day === 'fr' || day === 'sa' ? 'WE: max 1h später okay' : 'Handy weg · 30 Min vor Bett',
          xp: 15, time: '22:30',
          prompt: 'Wann ins Bett? Handy-Regel eingehalten?',
          placeholder: 'Bett: X Uhr, Handy weg: ja/nein, Gefühl: ...'
        }
      }));
      if (detailId === 'water') return ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map(day => ({
        day, quest: {
          id: `water-${day}`, iconName: 'Droplet', label: '2L Wasser',
          sub: 'Flasche füllen · tracken · durchziehen', xp: 10, time: timeFor('night'),
          prompt: 'Wie viel getrunken? Wann warst du am meisten versucht aufzugeben?',
          placeholder: 'z.B. 2.3L, schwer war um 15 Uhr'
        }
      }));
      if (detailId === 'habits') return [
        { day: 'mo', quest: { id: 'h-morning', iconName: 'Sun', label: 'Morning Routine', sub: '15 Min Sonne · Wasser · Dehnen', xp: 20, time: timeFor('early'), prompt: 'Routine durchgezogen?', placeholder: 'Sonne: ja/nein, Wasser: ja/nein, Dehnen: ...' }},
        { day: 'di', quest: { id: 'h-walk', iconName: 'Flame', label: '30 Min Spazieren', sub: 'Egal wann, Hauptsache raus', xp: 20, time: timeFor('mid'), prompt: 'Wann gegangen? Wie fühlst du dich danach?', placeholder: 'kurz' }},
        { day: 'mi', quest: { id: 'h-no-alcohol', iconName: 'Droplet', label: 'Alkohol-frei heute', sub: 'Pause für den Körper', xp: 15, time: timeFor('night'), prompt: 'Durchgehalten? Was hättest du sonst getrunken?', placeholder: 'ja/nein + was stattdessen' }},
        { day: 'do', quest: { id: 'h-walk2', iconName: 'Flame', label: '30 Min Spazieren', sub: 'Tageslicht tanken', xp: 20, time: timeFor('mid'), prompt: 'Wie war der Walk?', placeholder: 'kurz' }},
        { day: 'so', quest: { id: 'h-meal', iconName: 'Home', label: 'Home-cooked Meal', sub: 'Selbst kochen · kein Take-Away', xp: 25, time: timeFor('mid'), prompt: 'Was gekocht?', placeholder: 'z.B. Curry mit Gemüse' }},
      ];
      // combo
      return ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].map(day => ({
        day, quest: { id: `h-${day}`, iconName: 'Heart', label: 'Health-Check', sub: 'Schlaf · Wasser · Bewegung', xp: 15, time: timeFor('night'), prompt: 'Was von den 3 heute eingehalten?', placeholder: 'Schlaf: X, Wasser: Yl, Bewegung: Z Min' }
      }));
    }

    case 'household': {
      if (detailId === 'fixed') return [
        { day: 'fr', quest: { id: 'hh-fri', iconName: 'Home', label: 'Haushaltstag', sub: 'Einkauf · Wäsche · Putzen · Müll', xp: 60, time: timeFor('mid'), prompt: 'Alles erledigt? Was blieb liegen?', placeholder: 'Einkauf: ok, Putzen: ok, Wäsche: ok, Offen: ...' }},
        { day: 'so', quest: { id: 'hh-mealprep', iconName: 'Home', label: 'Meal Prep', sub: 'Mo-Mi vorkochen · spart Zeit unter der Woche', xp: 40, time: timeFor('late'), prompt: 'Was gekocht und wie viele Portionen?', placeholder: 'z.B. Reis + Hähnchen + Brokkoli x3' }},
      ];
      if (detailId === 'split') return [
        { day: 'mo', quest: { id: 'hh-mo', iconName: 'ShoppingBag', label: 'Einkauf', sub: 'Wochenvorrat · mit Liste', xp: 20, time: timeFor('late'), prompt: 'Alles besorgt was auf der Liste war?', placeholder: 'Vergessen: ...' }},
        { day: 'mi', quest: { id: 'hh-mi', iconName: 'Home', label: 'Wäsche', sub: 'Waschen · Trocknen · Zusammenlegen', xp: 20, time: timeFor('late'), prompt: 'Wäsche fertig durchgezogen?', placeholder: 'kurz' }},
        { day: 'fr', quest: { id: 'hh-fr', iconName: 'Home', label: 'Putzen', sub: 'Bad · Küche · Staubsaugen', xp: 40, time: timeFor('mid'), prompt: 'Alles geputzt?', placeholder: 'kurz' }},
        { day: 'so', quest: { id: 'hh-so', iconName: 'Home', label: 'Meal Prep', sub: 'Nächste 2-3 Tage vorkochen', xp: 35, time: timeFor('late'), prompt: 'Was gekocht?', placeholder: 'kurz' }},
      ];
      // weekend
      return [
        { day: 'sa', quest: { id: 'hh-sa', iconName: 'Home', label: 'Haushalt-Morning', sub: 'Putzen · Einkauf · Wäsche', xp: 50, time: timeFor('early'), prompt: 'Was geschafft?', placeholder: 'kurz' }},
        { day: 'so', quest: { id: 'hh-so', iconName: 'Home', label: 'Meal Prep + Reset', sub: 'Vorkochen + Wohnung in Ordnung', xp: 35, time: timeFor('mid'), prompt: 'Alles ready für Montag?', placeholder: 'kurz' }},
      ];
    }

    default:
      return [];
  }
};

// Helper functions
const getWeekKey = (date = new Date()) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
};
const getTodayKey = () => new Date().toISOString().split('T')[0];
const getDayOfWeekKey = (date = new Date()) => ['so', 'mo', 'di', 'mi', 'do', 'fr', 'sa'][date.getDay()];

// ===== INSIGHTS ENGINE — Analyzes local data to find patterns =====
const analyzeInsights = (questLogs, weekHistory, startDate, streak, longestStreak, userProfile, completed, totals, lifetimeXP, questHistory) => {
  const insights = [];
  const logs = Object.entries(questLogs || {}).map(([key, log]) => ({ key, ...log }));
  
  // Need at least some data to analyze
  if (logs.length < 3) {
    return [{
      type: 'empty',
      title: 'Noch nicht genug Daten',
      value: `${logs.length} / 3 Quests`,
      desc: 'Nach 3 abgeschlossenen Quests beginnen die Analysen. Füllt sich von selbst.',
      accent: '#A78BFA',
      priority: 0
    }];
  }
  
  const dayNames = { 0: 'Sonntag', 1: 'Montag', 2: 'Dienstag', 3: 'Mittwoch', 4: 'Donnerstag', 5: 'Freitag', 6: 'Samstag' };
  const dayAbbr = { 0: 'So', 1: 'Mo', 2: 'Di', 3: 'Mi', 4: 'Do', 5: 'Fr', 6: 'Sa' };
  
  // 1. STRONGEST / WEAKEST DAY OF WEEK
  const questsByDayOfWeek = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const daysTrackedByDayOfWeek = { 0: new Set(), 1: new Set(), 2: new Set(), 3: new Set(), 4: new Set(), 5: new Set(), 6: new Set() };
  logs.forEach(log => {
    const d = new Date(log.timestamp);
    const dow = d.getDay();
    questsByDayOfWeek[dow]++;
    daysTrackedByDayOfWeek[dow].add(d.toISOString().split('T')[0]);
  });
  const avgByDay = Object.keys(questsByDayOfWeek).map(dow => ({
    dow: parseInt(dow),
    avg: daysTrackedByDayOfWeek[dow].size > 0 ? questsByDayOfWeek[dow] / daysTrackedByDayOfWeek[dow].size : 0,
    total: questsByDayOfWeek[dow]
  })).filter(d => d.total > 0);
  
  if (avgByDay.length >= 3) {
    const sorted = [...avgByDay].sort((a, b) => b.avg - a.avg);
    const strongest = sorted[0];
    const weakest = sorted[sorted.length - 1];
    
    insights.push({
      type: 'strongest-day',
      title: `Dein stärkster Tag: ${dayNames[strongest.dow]}`,
      value: `⌀ ${strongest.avg.toFixed(1)} Quests`,
      desc: `An ${dayNames[strongest.dow]}en lieferst du am meisten. Nutze das — pack hier deine wichtigsten Tasks.`,
      accent: '#34D399',
      priority: 2
    });
    
    if (weakest.avg < strongest.avg * 0.6 && avgByDay.length >= 4) {
      insights.push({
        type: 'weakest-day',
        title: `Baustelle: ${dayNames[weakest.dow]}`,
        value: `⌀ ${weakest.avg.toFixed(1)} Quests`,
        desc: `${dayNames[weakest.dow]}e schaffst du am wenigsten. Entweder Pensum reduzieren oder herausfinden warum.`,
        accent: '#FF6B9D',
        priority: 3
      });
    }
  }
  
  // 2. PRODUCTIVITY TIME (hour of day)
  const hourCounts = Array(24).fill(0);
  logs.forEach(log => {
    const h = new Date(log.timestamp).getHours();
    hourCounts[h]++;
  });
  const maxHour = hourCounts.indexOf(Math.max(...hourCounts));
  const maxCount = hourCounts[maxHour];
  if (maxCount >= 3) {
    const timeBlock = maxHour < 6 ? 'nachts' : maxHour < 12 ? 'morgens' : maxHour < 17 ? 'tagsüber' : maxHour < 22 ? 'abends' : 'nachts';
    insights.push({
      type: 'peak-time',
      title: `Peak um ${String(maxHour).padStart(2, '0')}:00 Uhr`,
      value: `${maxCount} Quests`,
      desc: `Du bist ${timeBlock} am produktivsten. ${userProfile?.productiveTime && userProfile.productiveTime !== timeBlock.replace('tagsüber', 'day').replace('abends', 'evening').replace('morgens', 'morning').replace('nachts', 'night') ? 'Passt nicht zu deiner Onboarding-Angabe — vielleicht Plan anpassen.' : 'Deckt sich mit deinem Profil.'}`,
      accent: '#FFA94D',
      priority: 2
    });
  }
  
  // 3. STREAK PATTERN
  if (longestStreak >= 3) {
    const streakHealth = streak / Math.max(longestStreak, 1);
    insights.push({
      type: 'streak-pattern',
      title: streakHealth >= 0.9 ? 'Du bist im Flow' : streakHealth >= 0.5 ? 'Halb so krass wie dein Rekord' : 'Weit unter deinem Peak',
      value: `${streak} / ${longestStreak} Tage`,
      desc: streakHealth >= 0.9 
        ? 'Aktuelle Streak ist fast dein Bestwert. Jetzt dranbleiben — neuer Rekord in Reichweite.'
        : streakHealth >= 0.5
        ? 'Du warst schon mal besser. Was war damals anders?'
        : `Dein Rekord war ${longestStreak} Tage. Aktuell ${streak}. Zurück in die Spur.`,
      accent: streakHealth >= 0.9 ? '#FFD700' : streakHealth >= 0.5 ? '#A78BFA' : '#FF6B9D',
      priority: 1
    });
  }
  
  // 4. GYM TREND (last 4 weeks vs previous 4)
  if (totals?.gym && totals.gym >= 4) {
    const now = new Date();
    const fourWeeksAgo = new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000);
    const eightWeeksAgo = new Date(now.getTime() - 56 * 24 * 60 * 60 * 1000);
    const gymLogs = logs.filter(l => l.questLabel?.toLowerCase().match(/gym|training|push|pull|leg|upper|lower/));
    const recentGym = gymLogs.filter(l => new Date(l.timestamp) >= fourWeeksAgo).length;
    const olderGym = gymLogs.filter(l => {
      const d = new Date(l.timestamp);
      return d >= eightWeeksAgo && d < fourWeeksAgo;
    }).length;
    
    if (olderGym > 0) {
      const trend = ((recentGym - olderGym) / olderGym) * 100;
      const isRising = trend > 20;
      const isFalling = trend < -20;
      if (isRising || isFalling) {
        insights.push({
          type: 'gym-trend',
          title: isRising ? 'Gym-Frequenz steigt 📈' : 'Gym-Frequenz sinkt 📉',
          value: `${trend > 0 ? '+' : ''}${Math.round(trend)}%`,
          desc: isRising 
            ? `Letzte 4 Wochen: ${recentGym} Sessions. Davor: ${olderGym}. Das nennt man Momentum.`
            : `Letzte 4 Wochen: ${recentGym} Sessions. Davor: ${olderGym}. Was hat sich geändert?`,
          accent: isRising ? '#34D399' : '#FF6B9D',
          priority: isFalling ? 3 : 2
        });
      }
    }
  }
  
  // 5. MOST CONSISTENT QUEST
  const questIds = Object.keys(questHistory || {});
  if (questIds.length >= 2) {
    const questConsistency = questIds.map(id => ({
      id,
      count: (questHistory[id] || []).length,
      lastEntry: questHistory[id]?.[questHistory[id].length - 1]
    })).sort((a, b) => b.count - a.count);
    
    const mostConsistent = questConsistency[0];
    if (mostConsistent.count >= 3) {
      insights.push({
        type: 'most-consistent',
        title: 'Treueste Quest',
        value: `${mostConsistent.count}× gemacht`,
        desc: `Das ist dein Anker. ${mostConsistent.lastEntry?.note ? 'Letzte Notiz: "' + (mostConsistent.lastEntry.note.length > 60 ? mostConsistent.lastEntry.note.slice(0, 60) + '…' : mostConsistent.lastEntry.note) + '"' : 'Bleib dran.'}`,
        accent: '#4ECDC4',
        priority: 2
      });
    }
  }
  
  // 6. XP VELOCITY (weekly trend)
  if (weekHistory && Object.keys(weekHistory).length >= 2) {
    const weekEntries = Object.entries(weekHistory)
      .map(([k, v]) => ({ week: k, xp: v.xp || 0 }))
      .sort((a, b) => a.week.localeCompare(b.week));
    
    if (weekEntries.length >= 2) {
      const recent = weekEntries[weekEntries.length - 1];
      const previous = weekEntries[weekEntries.length - 2];
      const diff = recent.xp - previous.xp;
      
      if (Math.abs(diff) > 50) {
        insights.push({
          type: 'xp-trend',
          title: diff > 0 ? 'Momentum baut sich auf' : 'Woche war schwächer',
          value: `${diff > 0 ? '+' : ''}${diff} XP`,
          desc: diff > 0 
            ? `Diese Woche ${recent.xp} XP, letzte Woche ${previous.xp} XP. Nicht abbremsen.`
            : `Diese Woche ${recent.xp} XP vs. letzte Woche ${previous.xp} XP. Normal — kommt vor. Wichtig: nicht zwei Wochen in Folge.`,
          accent: diff > 0 ? '#34D399' : '#FFA94D',
          priority: 2
        });
      }
    }
  }
  
  // 7. JOURNAL SENTIMENT (simple word-count analysis)
  const allNotes = logs.filter(l => l.note).map(l => l.note.toLowerCase()).join(' ');
  if (allNotes.length > 100) {
    const positiveWords = ['gut', 'stolz', 'geschafft', 'stark', 'endlich', 'weiter', 'fühlt sich', 'läuft', 'pr', 'rekord', 'besser'];
    const negativeWords = ['müde', 'kaputt', 'schlecht', 'verkackt', 'schwer', 'ausgelaugt', 'nerv', 'keine lust', 'geschafft werden'];
    
    const posCount = positiveWords.reduce((sum, w) => sum + (allNotes.match(new RegExp(w, 'g')) || []).length, 0);
    const negCount = negativeWords.reduce((sum, w) => sum + (allNotes.match(new RegExp(w, 'g')) || []).length, 0);
    const total = posCount + negCount;
    
    if (total >= 3) {
      const ratio = posCount / Math.max(total, 1);
      insights.push({
        type: 'sentiment',
        title: ratio >= 0.7 ? 'Du klingst zuversichtlich' : ratio >= 0.4 ? 'Mix aus Stolz und Kampf' : 'Viele schwere Töne',
        value: `${posCount} ↑ / ${negCount} ↓`,
        desc: ratio >= 0.7 
          ? 'Deine Journal-Einträge klingen überwiegend positiv. Zeichen dass der Plan trägt.'
          : ratio >= 0.4
          ? 'Ehrliches Mischfeld — typisch gesund. Tiefs und Hochs gehören dazu.'
          : 'Häufig klingst du erschöpft in den Notizen. Zeit weniger zu wollen und mehr zu ruhen?',
        accent: ratio >= 0.6 ? '#34D399' : ratio >= 0.4 ? '#A78BFA' : '#FF6B9D',
        priority: ratio < 0.4 ? 3 : 2
      });
    }
  }
  
  // 8. TIME ON PLATFORM
  if (startDate) {
    const daysSinceStart = Math.floor((new Date() - new Date(startDate)) / (1000 * 60 * 60 * 24));
    if (daysSinceStart >= 7) {
      const avgQuestsPerDay = logs.length / daysSinceStart;
      insights.push({
        type: 'time-on-platform',
        title: `${daysSinceStart} Tage am Start`,
        value: `⌀ ${avgQuestsPerDay.toFixed(1)} Quests/Tag`,
        desc: avgQuestsPerDay >= 2 
          ? `Stark. Du machst im Schnitt mehr als 2 Quests am Tag seit ${daysSinceStart} Tagen.`
          : avgQuestsPerDay >= 1
          ? `Solide Konsistenz. Eine Quest täglich ist wertvoller als fünf an einem und null an sechs anderen Tagen.`
          : `Dünn über die Zeit. Vielleicht Plan-Scope reduzieren?`,
        accent: avgQuestsPerDay >= 2 ? '#34D399' : avgQuestsPerDay >= 1 ? '#A78BFA' : '#FFA94D',
        priority: 1
      });
    }
  }
  
  // 9. BOSS COMPLETION RATE
  const bossLogs = logs.filter(l => l.questLabel?.includes('BOSS'));
  if (weekHistory && Object.keys(weekHistory).length >= 2) {
    const weeksActive = Object.keys(weekHistory).length;
    const bossRate = bossLogs.length / weeksActive;
    if (weeksActive >= 2) {
      insights.push({
        type: 'boss-rate',
        title: bossRate >= 0.7 ? 'Boss-Slayer' : bossRate >= 0.4 ? 'Challenges selektiv' : 'Bosse meist geskippt',
        value: `${bossLogs.length} / ${weeksActive} Wochen`,
        desc: bossRate >= 0.7 
          ? 'Die meisten Wochen besiegst du den Boss. Das ist der Fortgeschrittenen-Move.'
          : bossRate >= 0.4
          ? 'Du nimmst Bosse selektiv an. Qualität über Quantität.'
          : 'Bosse sind optional — aber wenn sie nie passen, vielleicht sind deine Ziele nicht scharf genug.',
        accent: bossRate >= 0.7 ? '#FFD700' : bossRate >= 0.4 ? '#A78BFA' : '#FFA94D',
        priority: 2
      });
    }
  }
  
  // Sort by priority (higher = more important, shows first)
  return insights.sort((a, b) => (b.priority || 0) - (a.priority || 0));
};

// ===== UNLOCKING SYSTEM — Features that appear over time =====
const UNLOCKS = [
  { id: 'insights', days: 3, title: 'Insights', desc: 'Die App erkennt Muster in deinen Daten', icon: 'Brain', accent: '#A78BFA' },
  { id: 'stats-chart', days: 7, title: '8-Wochen-Chart', desc: 'Fortschritt über die Wochen sichtbar', icon: 'TrendingUp', accent: '#4ECDC4' },
  { id: 'boss-reroll', days: 7, title: 'Boss neu würfeln', desc: 'Wenn die Challenge nicht passt', icon: 'Target', accent: '#FFD700' },
  { id: 'quest-edit', days: 7, title: 'Custom Quests bearbeiten', desc: 'Nicht nur löschen, sondern anpassen', icon: 'Code', accent: '#A78BFA' },
  { id: 'faster-milestone', days: 14, title: 'Meilenstein alle 14 Tage', desc: 'Häufigere Reflexion statt alle 28 Tage', icon: 'Target', accent: '#FF6B9D' },
  { id: 'data-export', days: 30, title: 'Daten-Export', desc: 'Deine kompletten Daten als JSON', icon: 'ShoppingBag', accent: '#4ECDC4' },
  { id: 'monthly-compare', days: 30, title: 'Monats-Vergleich', desc: 'Diesen Monat vs. letzten Monat', icon: 'TrendingUp', accent: '#FFA94D' },
  { id: 'reflection-sunday', days: 30, title: 'Reflection Sunday', desc: 'Vertiefter Wochen-Review jeden Sonntag', icon: 'Book', accent: '#FFD700' },
];

// STREAK-BASED UNLOCKS — cosmetics, prestige, earned through discipline
const STREAK_UNLOCKS = [
  { id: 'streak-badge-3', streakDays: 3, title: 'Anfänger-Badge', desc: '3 Tage am Stück — offizieller Start.', icon: 'Flame', accent: '#FFA94D', keepOnBreak: true },
  { id: 'buddy-color', streakDays: 7, title: 'Schwabbel-Farben', desc: 'Wähle eine eigene Skin-Farbe für Schwabbel', icon: 'Palette', accent: '#E879F9', keepOnBreak: true },
  { id: 'streak-badge-14', streakDays: 14, title: 'Disziplinierter', desc: '14 Tage durchgezogen. Das ist psychologisch der Wendepunkt.', icon: 'Shield', accent: '#4ECDC4', keepOnBreak: true },
  { id: 'schwabbel-evolution', streakDays: 30, title: 'Schwabbel-Evolution', desc: 'Dein Buddy wächst sichtbar — größer, selbstbewusster.', icon: 'Zap', accent: '#A78BFA', keepOnBreak: false },
  { id: 'legendary-title', streakDays: 50, title: 'Legendary-Status', desc: 'Titel im Home-Header. Nur aktiv solange Streak hält.', icon: 'Sparkles', accent: '#FFD700', keepOnBreak: false },
  { id: 'golden-aura', streakDays: 100, title: 'Goldene Aura', desc: 'Schwabbel strahlt golden. Der ultimative Prestige-Skin.', icon: 'Sparkles', accent: '#FFD700', keepOnBreak: false },
];

const getDaysSinceStart = (startDate) => {
  if (!startDate) return 0;
  const start = new Date(startDate);
  const now = new Date();
  return Math.floor((now - start) / (1000 * 60 * 60 * 24));
};

const isUnlocked = (featureId, startDate) => {
  const daysSince = getDaysSinceStart(startDate);
  const unlock = UNLOCKS.find(u => u.id === featureId);
  if (!unlock) return true; // unknown = always unlocked
  return daysSince >= unlock.days;
};

// STREAK-based unlock check
// For "keepOnBreak" badges: unlocked forever once reached (use longestStreak)
// For non-keepOnBreak: only active while current streak holds
const isStreakUnlocked = (featureId, currentStreak, longestStreak) => {
  const unlock = STREAK_UNLOCKS.find(u => u.id === featureId);
  if (!unlock) return true;
  if (unlock.keepOnBreak) {
    return (longestStreak || 0) >= unlock.streakDays;
  }
  return (currentStreak || 0) >= unlock.streakDays;
};

const getLockedFeatures = (startDate) => {
  const daysSince = getDaysSinceStart(startDate);
  return UNLOCKS.filter(u => u.days > daysSince);
};

const getRecentlyUnlocked = (startDate, lastSeenDays) => {
  const daysSince = getDaysSinceStart(startDate);
  return UNLOCKS.filter(u => u.days <= daysSince && u.days > (lastSeenDays || 0));
};

// ===== MAIN APP =====
export default function GrindQuest() {
  const [onboarded, setOnboarded] = useState(null); // null = loading, false = show onboarding, true = show app
  const [userProfile, setUserProfile] = useState(null);
  const [generatedQuests, setGeneratedQuests] = useState({}); // { day: [quest] }
  
  const [completed, setCompleted] = useState({});
  const [questLogs, setQuestLogs] = useState({});
  const [customQuests, setCustomQuests] = useState({});
  const [totalXP, setTotalXP] = useState(0);
  const [lifetimeXP, setLifetimeXP] = useState(0);
  const [activeDay, setActiveDay] = useState(getDayOfWeekKey());
  const [view, setView] = useState('home');
  const [buddyTap, setBuddyTap] = useState(false);
  const [buddyMessage, setBuddyMessage] = useState(null);
  const [particles, setParticles] = useState([]);
  const [xpGain, setXpGain] = useState(null);
  const [levelUp, setLevelUp] = useState(false);
  const [buddyJump, setBuddyJump] = useState(false);
  const [buddyEyesFollow, setBuddyEyesFollow] = useState({ x: 0, y: 0 });
  const [proofModal, setProofModal] = useState(null);
  const [proofNote, setProofNote] = useState('');
  const [proofPhoto, setProofPhoto] = useState(null);
  const [addQuestModal, setAddQuestModal] = useState(false);
  const [newQuestData, setNewQuestData] = useState({ label: '', sub: '', xp: 30, iconName: 'Target', days: [] });
  const [streak, setStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [lastActiveDay, setLastActiveDay] = useState(null);
  const [streakFreezes, setStreakFreezes] = useState(1);
  const [currentWeek, setCurrentWeek] = useState(getWeekKey());
  const [weekHistory, setWeekHistory] = useState({});
  const [totals, setTotals] = useState({ gym: 0, posts: 0, quests: 0 });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [routineEditorOpen, setRoutineEditorOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState(null);
  const [editingRoutineDay, setEditingRoutineDay] = useState('mo');
  const [journalFilter, setJournalFilter] = useState('all'); // 'all', 'gym', 'content', 'boss', 'milestone', 'this-week'
  const [journalSearch, setJournalSearch] = useState('');
  const [lastSeenUnlockDays, setLastSeenUnlockDays] = useState(0);
  const [lastSeenStreakUnlock, setLastSeenStreakUnlock] = useState(0);
  const [unlockNotif, setUnlockNotif] = useState(null);
  
  // DEBUG MODE
  const [debugOpen, setDebugOpen] = useState(false);
  const [debugCode, setDebugCode] = useState('');
  const [debugCodePrompt, setDebugCodePrompt] = useState(false);
  const [debugTapCount, setDebugTapCount] = useState(0);
  const debugTapTimer = useRef(null);
  
  // NEW: Tiny Habits + Weekly Boss
  const [tinyHabits, setTinyHabits] = useState([]); // [{ id, label, icon, xp }]
  const [tinyCompleted, setTinyCompleted] = useState({}); // { "tiny-1_2026-04-22": true }
  const [weeklyBoss, setWeeklyBoss] = useState(null); // { id, label, description, xp, weekKey }
  const [bossAccepted, setBossAccepted] = useState(null); // weekKey if accepted (committed to)
  const [bossCompleted, setBossCompleted] = useState(null); // weekKey if done (XP awarded)
  const [bossProofModal, setBossProofModal] = useState(false);
  const [bossProofNote, setBossProofNote] = useState('');
  
  // PROGRESSION SYSTEM
  const [questHistory, setQuestHistory] = useState({}); // { questId: [{ note, xp, timestamp, weekKey }, ...] }
  const [startDate, setStartDate] = useState(null); // when did user start
  const [milestoneModal, setMilestoneModal] = useState(false);
  const [lastMilestoneCheck, setLastMilestoneCheck] = useState(null); // ISO date string
  const [milestoneAnswers, setMilestoneAnswers] = useState({ wins: '', struggles: '', adjust: '' });
  
  const prevLevelRef = useRef(1);
  const fileInputRef = useRef(null);

  // LOAD
  useEffect(() => {
    const load = async () => {
      try {
        const keys = ['profile_v8', 'quests_v8', 'completed_v8', 'logs_v8', 'custom_v8', 'totalXP_v8', 'lifetimeXP_v8', 'streak_v8', 'longest_v8', 'lastActive_v8', 'freezes_v8', 'week_v8', 'history_v8', 'totals_v8', 'tinyHabits_v8', 'tinyCompleted_v8', 'weeklyBoss_v8', 'bossCompleted_v8', 'bossAccepted_v8', 'questHistory_v8', 'startDate_v8', 'lastMilestone_v8', 'lastSeenUnlock_v8', 'lastSeenStreakUnlock_v8'];
        const results = await Promise.all(keys.map(k => window.storage.get(k).catch(() => null)));
        const [p, q, c, l, cu, xp, lxp, st, lg, la, fr, wk, hi, to, th, tc, wb, bc, ba, qh, sd, lm, lsu, lssu] = results;
        
        if (p && q) {
          setUserProfile(JSON.parse(p.value));
          setGeneratedQuests(JSON.parse(q.value));
          setOnboarded(true);
        } else {
          setOnboarded(false);
        }
        
        if (c) setCompleted(JSON.parse(c.value));
        if (l) setQuestLogs(JSON.parse(l.value));
        if (cu) setCustomQuests(JSON.parse(cu.value));
        if (xp) { const v = parseInt(xp.value); setTotalXP(v); prevLevelRef.current = Math.floor(v / 500) + 1; }
        if (lxp) setLifetimeXP(parseInt(lxp.value));
        if (st) setStreak(parseInt(st.value));
        if (lg) setLongestStreak(parseInt(lg.value));
        if (la) setLastActiveDay(la.value);
        if (fr) setStreakFreezes(parseInt(fr.value));
        if (wk) setCurrentWeek(wk.value);
        if (hi) setWeekHistory(JSON.parse(hi.value));
        if (to) setTotals(JSON.parse(to.value));
        if (th) setTinyHabits(JSON.parse(th.value));
        if (tc) setTinyCompleted(JSON.parse(tc.value));
        if (wb) setWeeklyBoss(JSON.parse(wb.value));
        if (bc) setBossCompleted(bc.value);
        if (ba) setBossAccepted(ba.value);
        if (qh) setQuestHistory(JSON.parse(qh.value));
        if (sd) setStartDate(sd.value);
        if (lm) setLastMilestoneCheck(lm.value);
        if (lsu) setLastSeenUnlockDays(parseInt(lsu.value));
        if (lssu) setLastSeenStreakUnlock(parseInt(lssu.value));
      } catch (e) {
        setOnboarded(false);
      }
    };
    load();
  }, []);

  const save = async (key, value) => {
    try {
      await window.storage.set(`${key}_v8`, typeof value === 'string' ? value : JSON.stringify(value));
    } catch (e) {}
  };

  const vibrate = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch(e){} };

  const handleOnboardingComplete = (profile, quests) => {
    setUserProfile(profile);
    setGeneratedQuests(quests);
    save('profile', profile);
    save('quests', quests);
    // Set start date for milestone tracking
    const today = getTodayKey();
    setStartDate(today);
    save('startDate', today);
    
    // BLOCKER-BASED tiny habits — pick ones that address the user's main blocker
    let initialTinies = [];
    const allTinies = AVAILABLE_TINY_HABITS;
    switch (profile.blocker) {
      case 'motivation':
        // Dopamine-focused: small wins, no-scroll, bed
        initialTinies = [
          allTinies.find(t => t.id === 'tiny-bed'),
          allTinies.find(t => t.id === 'tiny-noscroll'),
          allTinies.find(t => t.id === 'tiny-water'),
        ].filter(Boolean);
        break;
      case 'time':
        // Short stuff only
        initialTinies = [
          allTinies.find(t => t.id === 'tiny-water'),
          allTinies.find(t => t.id === 'tiny-deepbreath'),
          allTinies.find(t => t.id === 'tiny-gratitude'),
        ].filter(Boolean);
        break;
      case 'stress':
        // Mental focus
        initialTinies = [
          allTinies.find(t => t.id === 'tiny-deepbreath'),
          allTinies.find(t => t.id === 'tiny-gratitude'),
          allTinies.find(t => t.id === 'tiny-phone'),
        ].filter(Boolean);
        break;
      case 'health':
        // Basic body care
        initialTinies = [
          allTinies.find(t => t.id === 'tiny-water'),
          allTinies.find(t => t.id === 'tiny-sun'),
          allTinies.find(t => t.id === 'tiny-stretch'),
          allTinies.find(t => t.id === 'tiny-phone'),
        ].filter(Boolean);
        break;
      case 'money':
        // Focus, keep simple
        initialTinies = [
          allTinies.find(t => t.id === 'tiny-gratitude'),
          allTinies.find(t => t.id === 'tiny-bed'),
          allTinies.find(t => t.id === 'tiny-water'),
        ].filter(Boolean);
        break;
      case 'isolation':
        // Getting out matters
        initialTinies = [
          allTinies.find(t => t.id === 'tiny-sun'),
          allTinies.find(t => t.id === 'tiny-gratitude'),
          allTinies.find(t => t.id === 'tiny-bed'),
        ].filter(Boolean);
        break;
      default:
        initialTinies = [...DEFAULT_TINY_HABITS];
    }
    
    setTinyHabits(initialTinies);
    save('tinyHabits', initialTinies);
    
    // Generate first weekly boss
    const boss = pickWeeklyBoss(profile.goals);
    if (boss) {
      setWeeklyBoss(boss);
      save('weeklyBoss', boss);
    }
    setOnboarded(true);
  };

  const handleResetApp = async () => {
    try {
      const keys = ['profile_v8', 'quests_v8', 'completed_v8', 'logs_v8', 'custom_v8', 'totalXP_v8', 'lifetimeXP_v8', 'streak_v8', 'longest_v8', 'lastActive_v8', 'freezes_v8', 'week_v8', 'history_v8', 'totals_v8', 'tinyHabits_v8', 'tinyCompleted_v8', 'weeklyBoss_v8', 'bossCompleted_v8', 'bossAccepted_v8', 'questHistory_v8', 'startDate_v8', 'lastMilestone_v8', 'lastSeenUnlock_v8', 'lastSeenStreakUnlock_v8'];
      await Promise.all(keys.map(k => window.storage.delete(k).catch(() => null)));
      setUserProfile(null);
      setGeneratedQuests({});
      setCompleted({});
      setQuestLogs({});
      setCustomQuests({});
      setTotalXP(0);
      setLifetimeXP(0);
      setStreak(0);
      setLongestStreak(0);
      setLastActiveDay(null);
      setStreakFreezes(1);
      setWeekHistory({});
      setTotals({ gym: 0, posts: 0, quests: 0 });
      setTinyHabits([]);
      setTinyCompleted({});
      setWeeklyBoss(null);
      setBossCompleted(null);
      setBossAccepted(null);
      setQuestHistory({});
      setStartDate(null);
      setLastMilestoneCheck(null);
      setLastSeenUnlockDays(0);
      setLastSeenStreakUnlock(0);
      setSettingsOpen(false);
      setOnboarded(false);
      prevLevelRef.current = 1;
    } catch (e) {
      console.error('Reset failed:', e);
    }
  };

  // Build all quests (generated + custom)
  const allQuests = {};
  ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'].forEach(day => {
    allQuests[day] = [...(generatedQuests[day] || []), ...(customQuests[day] || [])];
  });

  // LEVEL UP EFFECT (must be before early returns to comply with Hook Rules)
  useEffect(() => {
    const newLevel = Math.floor(totalXP / 500) + 1;
    if (newLevel > prevLevelRef.current && totalXP > 0) {
      setLevelUp(true);
      try { if (navigator.vibrate) navigator.vibrate([50, 100, 50, 100, 200]); } catch(e){}
      setTimeout(() => setLevelUp(false), 2800);
    }
    prevLevelRef.current = newLevel;
  }, [totalXP]);

  // BOSS REGENERATION — when week changes, generate a new boss
  useEffect(() => {
    if (!userProfile || !userProfile.goals) return;
    const currentWk = getWeekKey();
    if (!weeklyBoss || weeklyBoss.weekKey !== currentWk) {
      const newBoss = pickWeeklyBoss(userProfile.goals);
      if (newBoss) {
        setWeeklyBoss(newBoss);
        save('weeklyBoss', newBoss);
      }
    }
  }, [userProfile, weeklyBoss]);

  // AUTO-SELECT TODAY — when app becomes visible, jump to today
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setActiveDay(getDayOfWeekKey());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    // Also on mount
    setActiveDay(getDayOfWeekKey());
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // MILESTONE CHECK — every 28 days after start
  useEffect(() => {
    if (!startDate) return;
    const start = new Date(startDate);
    const now = new Date();
    const daysSinceStart = Math.floor((now - start) / (1000 * 60 * 60 * 24));
    
    // Show milestone every 28 days (or 14 if unlock active), but only once per cycle
    const milestoneInterval = isUnlocked('faster-milestone', startDate) ? 14 : 28;
    if (daysSinceStart > 0 && daysSinceStart % milestoneInterval === 0) {
      const todayKey = getTodayKey();
      if (lastMilestoneCheck !== todayKey) {
        // Trigger milestone modal
        setMilestoneModal(true);
      }
    }
  }, [startDate, lastMilestoneCheck]);

  // UNLOCK DETECTION — notify when new feature becomes available
  useEffect(() => {
    if (!startDate) return;
    const daysSince = getDaysSinceStart(startDate);
    const newlyUnlocked = UNLOCKS.filter(u => u.days <= daysSince && u.days > lastSeenUnlockDays);
    if (newlyUnlocked.length > 0) {
      // Show the first one as notification
      setUnlockNotif(newlyUnlocked[0]);
      // Update seen to highest days value
      const newMax = Math.max(...newlyUnlocked.map(u => u.days));
      setLastSeenUnlockDays(newMax);
      save('lastSeenUnlock', String(newMax));
    }
  }, [startDate, lastSeenUnlockDays]);

  // STREAK UNLOCK DETECTION — check when streak or longest streak grows
  useEffect(() => {
    // Use the higher of current streak or longest streak (for keepOnBreak unlocks)
    const relevantStreak = Math.max(streak, longestStreak);
    const newlyUnlocked = STREAK_UNLOCKS.filter(u => {
      const triggerStreak = u.keepOnBreak ? longestStreak : streak;
      return triggerStreak >= u.streakDays && u.streakDays > lastSeenStreakUnlock;
    });
    if (newlyUnlocked.length > 0) {
      // Queue up — show after day-unlock is dismissed
      if (!unlockNotif) {
        setUnlockNotif({ ...newlyUnlocked[0], isStreakUnlock: true });
      }
      const newMax = Math.max(...newlyUnlocked.map(u => u.streakDays));
      setLastSeenStreakUnlock(newMax);
      save('lastSeenStreakUnlock', String(newMax));
    }
  }, [streak, longestStreak, lastSeenStreakUnlock, unlockNotif]);

  // LOADING STATE
  if (onboarded === null) {
    return (
      <div style={{ minHeight: '100vh', background: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" }}>
        <div style={{ textAlign: 'center', opacity: 0.5 }}>Lade...</div>
      </div>
    );
  }

  // ONBOARDING
  if (!onboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // === MAIN APP LOGIC (simplified continuation) ===
  const level = Math.floor(totalXP / 500) + 1;
  const xpInLevel = totalXP % 500;
  const xpProgress = (xpInLevel / 500) * 100;
  const weekTotal = Object.values(allQuests).flat().length;
  const weekDone = Object.values(allQuests).flat().filter(q => completed[q.id]).length;
  const weekProgress = weekTotal > 0 ? (weekDone / weekTotal) * 100 : 0;
  const gymDone = Object.values(allQuests).flat().filter(q => (q.category === 'gym' || q.iconName === 'Dumbbell') && completed[q.id]).length;
  const postsDone = Object.values(allQuests).flat().filter(q => q.category === 'post' && completed[q.id]).length;

  const getMood = () => {
    if (weekProgress >= 80) return 'hyped';
    if (weekProgress >= 50) return 'happy';
    if (weekProgress >= 25) return 'chill';
    if (weekProgress > 0) return 'meh';
    return 'sleepy';
  };

  const mood = getMood();
  const buddyScale = Math.min(1 + (level - 1) * 0.02, 1.3);
  const hasMuscles = gymDone >= 3;
  const hasGlasses = level >= 5;
  const hasCrown = level >= 10;

  const moodData = {
    hyped: { color: '#FF6B9D', msg: 'LET\'S GOOO! 🔥' },
    happy: { color: '#A78BFA', msg: 'Läuft gut!' },
    chill: { color: '#4ECDC4', msg: 'Alles gut.' },
    meh: { color: '#8B8B9E', msg: 'Geht noch mehr...' },
    sleepy: { color: '#6B6B7E', msg: 'Zzz... weck mich auf!' },
  };
  const currentMood = moodData[mood];

  const createParticles = (x, y, color, count = 12) => {
    const newParticles = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const speed = 40 + Math.random() * 60;
      newParticles.push({ id: Math.random(), x, y, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, color, size: 4 + Math.random() * 6 });
    }
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id))), 1000);
  };

  const updateStreakOnCompletion = () => {
    const today = getTodayKey();
    if (lastActiveDay === today) return;
    let newStreak = streak + 1;
    if (!lastActiveDay) newStreak = 1;
    setStreak(newStreak);
    save('streak', String(newStreak));
    if (newStreak > longestStreak) {
      setLongestStreak(newStreak);
      save('longest', String(newStreak));
    }
    setLastActiveDay(today);
    save('lastActive', today);
    
    // STREAK MILESTONE MESSAGES
    const milestoneMessages = {
      3: { title: '3 Tage in Folge 🔥', msg: 'Aller Anfang ist schwer — jetzt wird\'s Gewohnheit.' },
      7: { title: 'Ganze Woche! 🚀', msg: 'Eine Woche ohne Aussetzer. Das sind die meisten Apps schon gecrasht.' },
      14: { title: '2 Wochen!! 💪', msg: 'Dein Gehirn verdrahtet sich neu. Forschung sagt: hier kippt\'s.' },
      21: { title: '21 Tage! Habit unlocked 🔓', msg: 'Angeblich entstehen Habits nach 21 Tagen. Du bist da.' },
      30: { title: '30-Tage-Monat! 👑', msg: 'Ein Monat pure Disziplin. Respekt.' },
      50: { title: 'Halbhundert! ✨', msg: 'Du bist offiziell in der Minderheit die durchhält.' },
      100: { title: '💎 100 TAGE 💎', msg: 'Das ist nicht mehr Disziplin. Das ist Lifestyle.' },
      365: { title: '🏆 EIN JAHR 🏆', msg: 'Du hast es geschafft. Du bist nicht mehr dieselbe Person.' },
    };
    
    if (milestoneMessages[newStreak]) {
      setBuddyMessage(milestoneMessages[newStreak].title);
      setTimeout(() => setBuddyMessage(milestoneMessages[newStreak].msg), 2800);
      setTimeout(() => setBuddyMessage(null), 5500);
    }
  };

  // Check if a day-of-week is in the future (within current week)
  const isFutureDay = (dayKey) => {
    const dayOrder = ['mo', 'di', 'mi', 'do', 'fr', 'sa', 'so'];
    const todayKey = getDayOfWeekKey();
    const todayIdx = dayOrder.indexOf(todayKey);
    const checkIdx = dayOrder.indexOf(dayKey);
    return checkIdx > todayIdx;
  };

  const handleQuestClick = (quest, event) => {
    // Block future days
    if (isFutureDay(activeDay)) {
      // Show subtle feedback — buddy says something
      setBuddyMessage('Erst wenn der Tag da ist.');
      setTimeout(() => setBuddyMessage(null), 2000);
      vibrate([10, 30, 10]);
      return;
    }
    const isDone = completed[quest.id];
    if (isDone) {
      const newCompleted = { ...completed };
      delete newCompleted[quest.id];
      const newXP = Math.max(0, totalXP - quest.xp);
      setCompleted(newCompleted);
      setTotalXP(newXP);
      save('completed', newCompleted);
      save('totalXP', String(newXP));
      return;
    }
    setProofModal({ quest, clickEvent: { x: event.clientX, y: event.clientY } });
    setProofNote('');
    setProofPhoto(null);
  };

  const confirmQuest = () => {
    if (!proofModal) return;
    const quest = proofModal.quest;
    const newCompleted = { ...completed, [quest.id]: true };
    const newXP = totalXP + quest.xp;
    const newLifetime = lifetimeXP + quest.xp;
    const logKey = `${quest.id}_${getTodayKey()}_${Date.now()}`;
    const newLogs = { ...questLogs, [logKey]: { questLabel: quest.label, note: proofNote, photo: proofPhoto, timestamp: new Date().toISOString(), xp: quest.xp } };
    
    // PROGRESSION: Add to quest history (deduplicated by id)
    const historyEntry = {
      note: proofNote,
      xp: quest.xp,
      timestamp: new Date().toISOString(),
      weekKey: getWeekKey(),
    };
    const existingHistory = questHistory[quest.id] || [];
    const newQuestHistory = {
      ...questHistory,
      [quest.id]: [...existingHistory, historyEntry].slice(-20) // keep last 20 entries per quest
    };
    setQuestHistory(newQuestHistory);
    save('questHistory', newQuestHistory);
    
    setCompleted(newCompleted);
    setTotalXP(newXP);
    setLifetimeXP(newLifetime);
    setQuestLogs(newLogs);
    save('completed', newCompleted);
    save('totalXP', String(newXP));
    save('lifetimeXP', String(newLifetime));
    save('logs', newLogs);
    updateStreakOnCompletion();
    const newTotals = { ...totals, quests: (totals.quests || 0) + 1 };
    if (quest.category === 'gym') newTotals.gym = (newTotals.gym || 0) + 1;
    if (quest.category === 'post') newTotals.posts = (newTotals.posts || 0) + 1;
    setTotals(newTotals);
    save('totals', newTotals);
    if (proofModal.clickEvent) createParticles(proofModal.clickEvent.x, proofModal.clickEvent.y, days[activeDay].accent, 14);
    setXpGain({ id: Date.now(), xp: quest.xp });
    setTimeout(() => setXpGain(null), 1500);
    setBuddyJump(true);
    setTimeout(() => setBuddyJump(false), 500);
    vibrate(30);
    setProofModal(null);
    setProofNote('');
    setProofPhoto(null);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => setProofPhoto(evt.target.result);
    reader.readAsDataURL(file);
  };

  const handleAddQuest = () => {
    if (!newQuestData.label.trim()) return;
    // Use shared base ID so all day-instances share progression history
    const baseId = `custom-${newQuestData.label.trim().toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    const daysToAdd = newQuestData.days.length > 0 ? newQuestData.days : [activeDay];
    
    const newCustom = { ...customQuests };
    daysToAdd.forEach(day => {
      const newQuest = {
        id: baseId, // SAME id across days = shared history
        label: newQuestData.label.trim(),
        sub: newQuestData.sub.trim() || 'Custom',
        xp: parseInt(newQuestData.xp) || 20,
        iconName: newQuestData.iconName,
        time: 'flexibel',
        prompt: 'Was hast du gemacht?',
        placeholder: 'kurze Notiz (optional)',
        isCustom: true
      };
      newCustom[day] = [...(newCustom[day] || []), newQuest];
    });
    
    setCustomQuests(newCustom);
    save('custom', newCustom);
    setAddQuestModal(false);
    setNewQuestData({ label: '', sub: '', xp: 30, iconName: 'Target', days: [] });
    vibrate(30);
  };

  const handleDeleteQuest = (questId) => {
    // Remove this quest from ALL days (since custom quests can share id across days)
    const newCustom = {};
    Object.keys(customQuests).forEach(day => {
      newCustom[day] = (customQuests[day] || []).filter(q => q.id !== questId);
    });
    setCustomQuests(newCustom);
    save('custom', newCustom);
    const newCompleted = { ...completed };
    if (newCompleted[questId]) { delete newCompleted[questId]; setCompleted(newCompleted); save('completed', newCompleted); }
    vibrate(20);
  };

  // TINY HABIT handler
  const handleTinyToggle = (habit) => {
    const today = getTodayKey();
    const key = `${habit.id}_${today}`;
    const isDone = !!tinyCompleted[key];
    const newCompleted = { ...tinyCompleted };
    let newXP = totalXP;
    let newLifetime = lifetimeXP;

    if (isDone) {
      delete newCompleted[key];
      newXP = Math.max(0, totalXP - habit.xp);
    } else {
      newCompleted[key] = true;
      newXP = totalXP + habit.xp;
      newLifetime = lifetimeXP + habit.xp;
      setXpGain({ id: Date.now(), xp: habit.xp });
      setTimeout(() => setXpGain(null), 1500);
      setBuddyJump(true);
      setTimeout(() => setBuddyJump(false), 500);
      vibrate(20);
      // Count for streak
      updateStreakOnCompletion();
      // Update totals
      const newTotals = { ...totals, quests: (totals.quests || 0) + 1 };
      setTotals(newTotals);
      save('totals', newTotals);
      setLifetimeXP(newLifetime);
      save('lifetimeXP', String(newLifetime));
    }

    setTinyCompleted(newCompleted);
    setTotalXP(newXP);
    save('tinyCompleted', newCompleted);
    save('totalXP', String(newXP));
  };

  // BOSS handlers — two-step: first accept (commit), then complete with proof
  const handleBossAccept = () => {
    if (!weeklyBoss) return;
    setBossAccepted(weeklyBoss.weekKey);
    save('bossAccepted', weeklyBoss.weekKey);
    vibrate(20);
  };

  const handleBossRetract = () => {
    // User can un-accept before completing
    setBossAccepted(null);
    save('bossAccepted', '');
    vibrate(15);
  };

  const handleBossOpenProof = () => {
    if (!weeklyBoss) return;
    setBossProofNote('');
    setBossProofModal(true);
  };

  const handleBossConfirm = () => {
    if (!weeklyBoss) return;
    setBossCompleted(weeklyBoss.weekKey);
    const newXP = totalXP + weeklyBoss.xp;
    const newLifetime = lifetimeXP + weeklyBoss.xp;
    setTotalXP(newXP);
    setLifetimeXP(newLifetime);
    save('bossCompleted', weeklyBoss.weekKey);
    save('totalXP', String(newXP));
    save('lifetimeXP', String(newLifetime));
    
    // Save as journal entry
    const logKey = `boss-${weeklyBoss.id}_${getTodayKey()}_${Date.now()}`;
    const newLogs = {
      ...questLogs,
      [logKey]: {
        questLabel: `⚔ BOSS: ${weeklyBoss.label}`,
        note: bossProofNote,
        photo: null,
        timestamp: new Date().toISOString(),
        xp: weeklyBoss.xp,
      }
    };
    setQuestLogs(newLogs);
    save('logs', newLogs);
    
    // Big celebration
    setXpGain({ id: Date.now(), xp: weeklyBoss.xp });
    setTimeout(() => setXpGain(null), 2500);
    setBuddyJump(true);
    setTimeout(() => setBuddyJump(false), 500);
    vibrate([50, 100, 50, 100, 200]);
    
    setBossProofModal(false);
    setBossProofNote('');
  };

  const handleBossUncheck = () => {
    // Remove completion + XP (allow mistake-fix)
    if (!weeklyBoss) return;
    setBossCompleted(null);
    const newXP = Math.max(0, totalXP - weeklyBoss.xp);
    setTotalXP(newXP);
    save('bossCompleted', '');
    save('totalXP', String(newXP));
  };

  // MILESTONE handlers
  // ROUTINE EDITOR handlers
  const openRoutineEditor = () => {
    setEditingRoutine(JSON.parse(JSON.stringify(userProfile?.routine || DEFAULT_ROUTINE)));
    setEditingRoutineDay('mo');
    setRoutineEditorOpen(true);
    setSettingsOpen(false);
  };

  const saveRoutineChanges = () => {
    if (!editingRoutine || !userProfile) return;
    // Update profile
    const newProfile = { ...userProfile, routine: editingRoutine };
    setUserProfile(newProfile);
    save('profile', newProfile);
    
    // Regenerate quest schedule based on new routine
    const rawQuests = { mo: [], di: [], mi: [], do: [], fr: [], sa: [], so: [] };
    // Keep generated quests but reschedule them
    Object.keys(generatedQuests).forEach(day => {
      generatedQuests[day].forEach(quest => {
        if (!rawQuests[day]) rawQuests[day] = [];
        rawQuests[day].push(quest);
      });
    });
    const newQuests = {};
    Object.keys(rawQuests).forEach(day => {
      newQuests[day] = scheduleQuestsForDay(rawQuests[day], editingRoutine[day]);
    });
    setGeneratedQuests(newQuests);
    save('quests', newQuests);
    
    setRoutineEditorOpen(false);
    setEditingRoutine(null);
    vibrate(30);
  };

  // DEBUG MODE — 7 rapid taps on header title
  const handleDebugTap = () => {
    setDebugTapCount(prev => {
      const newCount = prev + 1;
      if (debugTapTimer.current) clearTimeout(debugTapTimer.current);
      debugTapTimer.current = setTimeout(() => setDebugTapCount(0), 2000);
      if (newCount >= 7) {
        setDebugCodePrompt(true);
        setDebugTapCount(0);
        return 0;
      }
      return newCount;
    });
  };

  const submitDebugCode = () => {
    if (debugCode === '6767') {
      setDebugOpen(true);
      setDebugCodePrompt(false);
      setDebugCode('');
      vibrate([50, 50, 50, 50, 100]);
    } else {
      setDebugCode('');
      vibrate([100, 50, 100]);
    }
  };

  const debugSetXP = (amount) => {
    setTotalXP(amount);
    setLifetimeXP(Math.max(lifetimeXP, amount));
    save('totalXP', String(amount));
    save('lifetimeXP', String(Math.max(lifetimeXP, amount)));
  };

  const debugSetStreak = (amount) => {
    setStreak(amount);
    setLongestStreak(Math.max(longestStreak, amount));
    save('streak', String(amount));
    save('longest', String(Math.max(longestStreak, amount)));
    if (amount < lastSeenStreakUnlock) {
      setLastSeenStreakUnlock(0);
      save('lastSeenStreakUnlock', '0');
    }
  };

  const debugSetDaysSinceStart = (days) => {
    const newStart = new Date();
    newStart.setDate(newStart.getDate() - days);
    const newStartStr = newStart.toISOString().split('T')[0];
    setStartDate(newStartStr);
    save('startDate', newStartStr);
    setLastSeenUnlockDays(0);
    save('lastSeenUnlock', '0');
  };

  const debugTriggerMilestone = () => {
    setMilestoneModal(true);
    setDebugOpen(false);
  };

  const debugAddFakeQuestLog = () => {
    const newLogs = { ...questLogs };
    const fakeQuests = [
      { label: 'Gym · Push Day', note: 'Bench 3x8 @ 80kg, gut drauf' },
      { label: 'Gym · Lower A', note: 'Squat 4x6 @ 100kg, RDL 3x10' },
      { label: 'Content Batch', note: '4 Reels: Dopamin-Talk, Gym-POV, Routine' },
      { label: 'Business Deepwork', note: 'Landing Page fertig, Stripe läuft' },
      { label: 'Gym · Upper B', note: 'OHP 4x6, Klimmzüge schwer' },
    ];
    for (let i = 0; i < fakeQuests.length; i++) {
      const daysAgo = i * 2;
      const ts = new Date();
      ts.setDate(ts.getDate() - daysAgo);
      newLogs[`debug-${Date.now()}-${i}`] = {
        questLabel: fakeQuests[i].label,
        note: fakeQuests[i].note,
        photo: null,
        timestamp: ts.toISOString(),
        xp: 50,
      };
    }
    setQuestLogs(newLogs);
    save('logs', newLogs);
  };

  const debugResetUnlockNotifications = () => {
    setLastSeenUnlockDays(0);
    setLastSeenStreakUnlock(0);
    save('lastSeenUnlock', '0');
    save('lastSeenStreakUnlock', '0');
  };

  const handleMilestoneSubmit = () => {
    const todayKey = getTodayKey();
    setLastMilestoneCheck(todayKey);
    save('lastMilestone', todayKey);
    
    // Save milestone as journal entry
    const logKey = `milestone_${todayKey}_${Date.now()}`;
    const note = `WINS: ${milestoneAnswers.wins || '—'}\n\nKÄMPFE: ${milestoneAnswers.struggles || '—'}\n\nANPASSUNG: ${milestoneAnswers.adjust || '—'}`;
    const newLogs = {
      ...questLogs,
      [logKey]: {
        questLabel: '🎯 4-WOCHEN-MEILENSTEIN',
        note,
        photo: null,
        timestamp: new Date().toISOString(),
        xp: 100,
      }
    };
    setQuestLogs(newLogs);
    save('logs', newLogs);
    
    // Reward
    const newXP = totalXP + 100;
    const newLifetime = lifetimeXP + 100;
    setTotalXP(newXP);
    setLifetimeXP(newLifetime);
    save('totalXP', String(newXP));
    save('lifetimeXP', String(newLifetime));
    setXpGain({ id: Date.now(), xp: 100 });
    setTimeout(() => setXpGain(null), 2500);
    
    setMilestoneModal(false);
    setMilestoneAnswers({ wins: '', struggles: '', adjust: '' });
  };

  const handleBuddyTap = () => {
    setBuddyTap(true);
    const tone = userProfile?.tone || 'neutral';
    const blocker = userProfile?.blocker;
    
    // Blocker-specific messages — 30% chance to show these when mood is meh/chill/sleepy
    const blockerMessages = {
      motivation: {
        meh: ['Dopamin ist gecookt, ich weiß. Ein Task — nur einer.', 'Das Handy kann warten. Ein Klick hier ist auch Belohnung.'],
        chill: ['Motivation kommt NACH der Aktion, nicht davor. Los.', 'Fang klein an. Der Rest kommt.'],
        sleepy: ['Leicht anfangen reicht. Eine Mini-Quest, fertig.'],
      },
      time: {
        meh: ['Keine Zeit = keine Priorität. Harte Wahrheit.', '15 Min reichen. Hast du die?'],
        chill: ['Eine kurze Quest — 2 Min. Geht immer.'],
        sleepy: ['Tiny Habit check? 30 Sek? Los.'],
      },
      stress: {
        meh: ['Atmen erst. 3x tief. Dann Quest.', 'Du musst nicht alles heute. Ein Ding.'],
        chill: ['Mental erst, Rest kommt. Deep Breath?'],
        sleepy: ['Ruhen ist okay. Morgen ist auch ein Tag.'],
      },
      health: {
        meh: ['Wasser getrunken? Fängt immer klein an.', 'Kurz raus? Tageslicht hilft.'],
        chill: ['Dein Körper weiß was er braucht. Hör hin.'],
        sleepy: ['Ruhe ist Teil vom Training. Nicht immer Gas.'],
      },
      money: {
        meh: ['Geldsorgen fressen Fokus. Eine Quest — ein Win für dein Gehirn.'],
        chill: ['Budget gecheckt? Ein Tiny Habit.'],
        sleepy: ['Nicht alle Tage ziehen. Ein Mini-Schritt.'],
      },
      isolation: {
        meh: ['Einen Menschen heute schreiben. Nur einer.', 'Raus gehen, auch ohne Ziel. Hilft.'],
        chill: ['Sonnenlicht + 10 Min Spazieren. Das ist Medizin.'],
        sleepy: ['Eine Nachricht an wen? Denk an jemanden.'],
      },
    };
    
    const messagesByTone = {
      hard: {
        hyped: ['Digga, nicht nachlassen!', 'JA! So sieht das aus.', 'Weitermachen. Jetzt nicht stoppen.'],
        happy: ['Solide Arbeit.', 'Passt, aber nicht gemütlich werden.', 'Nächste Stufe?'],
        chill: ['OK. Aber geht mehr.', 'Zwischendurch ist nicht genug.'],
        meh: ['Komm schon, nicht verkacken heute.', 'Was ist los? Mach den Scheiß.', 'Das Bett ist kein Freund.'],
        sleepy: ['Aufwachen Digga.', 'Null Quests? Ernsthaft?', 'Bewegen.'],
      },
      supportive: {
        hyped: ['💙 Ich bin so stolz auf dich!', 'Du schaffst das, fühlt sich gut, oder?', 'Diese Energie — halt sie.'],
        happy: ['Sieht gut aus heute 😊', 'Schön wie das läuft.', 'Ich glaub an dich.'],
        chill: ['Alles gut, du machst das richtig.', 'Kein Druck, jeder Schritt zählt.'],
        meh: ['Auch harte Tage sind okay.', 'Ein kleiner Schritt ist genug.', 'Ich bin hier wenn du brauchst.'],
        sleepy: ['Ruh dich aus wenn nötig.', 'Morgen ist auch ein Tag.', 'Klein anfangen reicht.'],
      },
      neutral: {
        hyped: ['Sehr gut.', '80%+ der Woche geschafft.', 'Konsistenz funktioniert.'],
        happy: ['Plan läuft.', 'Zeitplan eingehalten.', 'Im grünen Bereich.'],
        chill: ['OK-Tag.', 'Noch Quests offen.'],
        meh: ['Unter der Hälfte heute.', 'Check die offenen Tasks.'],
        sleepy: ['Keine Aktivität diese Woche.', 'Öffne einen Tag und starte.'],
      },
      playful: {
        hyped: ['🔥 Yo das brennt!', 'Schwabbel ist stolz AF!', 'Gas geben, nicht stoppen!'],
        happy: ['Yo, lüppt 😎', 'Schwabbel approved!', 'Weitermachen, Kollege!'],
        chill: ['Meh-ish aber okay.', 'Könnte spicier sein.'],
        meh: ['Yo, was los?', 'Das Sofa ruft, aber Schwabbel auch.', 'Komm schon, ein Task geht.'],
        sleepy: ['Zzz... Schwabbel auch müde.', 'Lass uns zusammen aufwachen?'],
      },
    };
    
    // 30% chance to show blocker-specific message when mood is down (meh/chill/sleepy)
    const useBlockerMsg = blocker && blockerMessages[blocker]?.[mood] && Math.random() < 0.3;
    
    // If streak just broke (streak=0 but had a decent streak before), 40% chance to show why-now
    const streakJustBroke = streak === 0 && longestStreak >= 3;
    const useWhyNow = streakJustBroke && userProfile?.whyNow && (mood === 'meh' || mood === 'sleepy') && Math.random() < 0.4;
    
    let finalMessage;
    if (useWhyNow) {
      finalMessage = `Erinnerung: "${userProfile.whyNow}"`;
    } else if (useBlockerMsg) {
      const blockerPool = blockerMessages[blocker][mood];
      finalMessage = blockerPool[Math.floor(Math.random() * blockerPool.length)];
    } else {
      const messages = messagesByTone[tone] || messagesByTone.neutral;
      finalMessage = messages[mood][Math.floor(Math.random() * messages[mood].length)];
    }
    
    setBuddyMessage(finalMessage);
    vibrate(20);
    setTimeout(() => setBuddyTap(false), 300);
    setTimeout(() => setBuddyMessage(null), 2500);
  };

  const days = {
    mo: { label: 'M', name: 'Montag', accent: '#FF6B9D', gradient: 'linear-gradient(135deg, #FF6B9D 0%, #C44569 100%)' },
    di: { label: 'D', name: 'Dienstag', accent: '#FFA94D', gradient: 'linear-gradient(135deg, #FFA94D 0%, #E67E22 100%)' },
    mi: { label: 'M', name: 'Mittwoch', accent: '#FF6B9D', gradient: 'linear-gradient(135deg, #FF6B9D 0%, #C44569 100%)' },
    do: { label: 'D', name: 'Donnerstag', accent: '#FFA94D', gradient: 'linear-gradient(135deg, #FFA94D 0%, #E67E22 100%)' },
    fr: { label: 'F', name: 'Freitag', accent: '#4ECDC4', gradient: 'linear-gradient(135deg, #4ECDC4 0%, #2C9C94 100%)' },
    sa: { label: 'S', name: 'Samstag', accent: '#E879F9', gradient: 'linear-gradient(135deg, #E879F9 0%, #A855F7 100%)' },
    so: { label: 'S', name: 'Sonntag', accent: '#A78BFA', gradient: 'linear-gradient(135deg, #A78BFA 0%, #7C3AED 100%)' },
  };

  const dayQuests = allQuests[activeDay] || [];
  const dayCompleted = dayQuests.filter(q => completed[q.id]).length;
  const dayTotal = dayQuests.length;
  const dayProgress = dayTotal > 0 ? (dayCompleted / dayTotal) * 100 : 0;
  const recentLogs = Object.entries(questLogs).sort((a, b) => new Date(b[1].timestamp) - new Date(a[1].timestamp)).slice(0, 30);
  const iconList = Object.keys(ICON_LIBRARY);
  const todayDayKey = getDayOfWeekKey();

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif", position: 'relative', overflow: 'hidden', paddingBottom: '40px' }}>
      {particles.map(p => (
        <div key={p.id} style={{ position: 'fixed', left: p.x, top: p.y, width: p.size, height: p.size, background: p.color, borderRadius: '50%', pointerEvents: 'none', zIndex: 999, boxShadow: `0 0 12px ${p.color}`, animation: `particle 1s cubic-bezier(0.4, 0, 0.2, 1) forwards`, '--dx': `${p.dx}px`, '--dy': `${p.dy}px` }} />
      ))}
      <div style={{ position: 'fixed', top: '-20%', left: '-10%', width: '500px', height: '500px', background: `radial-gradient(circle, ${currentMood.color}40 0%, transparent 60%)`, filter: 'blur(80px)', pointerEvents: 'none', animation: 'float1 20s ease-in-out infinite', transition: 'background 1.5s ease' }} />
      <div style={{ position: 'fixed', top: '40%', right: '-20%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(167, 139, 250, 0.2) 0%, transparent 60%)', filter: 'blur(100px)', pointerEvents: 'none', animation: 'float2 25s ease-in-out infinite' }} />

      {/* DEBUG CODE PROMPT */}
      {debugCodePrompt && (
        <div style={{ 
          position: 'fixed', inset: 0, zIndex: 1800, 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(15px)', 
          animation: 'fadeIn 0.2s ease-out',
          padding: '20px'
        }} onClick={() => { setDebugCodePrompt(false); setDebugCode(''); }}>
          <div onClick={(e) => e.stopPropagation()} style={{ 
            width: '100%', maxWidth: '320px',
            background: 'rgba(20, 15, 35, 0.98)',
            border: '1px solid rgba(255, 77, 77, 0.3)',
            borderRadius: '24px',
            padding: '24px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔐</div>
            <div style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '2px', color: '#FF4D4D', marginBottom: '4px' }}>
              DEBUG MODE
            </div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', marginBottom: '16px' }}>
              Code eingeben
            </div>
            <input 
              type="password" 
              value={debugCode}
              onChange={(e) => setDebugCode(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submitDebugCode(); }}
              autoFocus
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              style={{
                width: '100%', textAlign: 'center',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '14px', color: '#fff',
                fontSize: '24px', fontWeight: '700',
                letterSpacing: '8px',
                fontFamily: 'inherit',
                outline: 'none', marginBottom: '12px',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => { setDebugCodePrompt(false); setDebugCode(''); }} style={{
                flex: 1, padding: '12px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                color: 'rgba(255,255,255,0.7)', fontSize: '13px', fontWeight: '600',
                cursor: 'pointer'
              }}>Abbrechen</button>
              <button onClick={submitDebugCode} style={{
                flex: 1, padding: '12px',
                background: 'linear-gradient(135deg, #FF4D4D, #FF6B6B)',
                border: 'none', borderRadius: '12px',
                color: '#fff', fontSize: '13px', fontWeight: '700',
                cursor: 'pointer'
              }}>Entsperren</button>
            </div>
          </div>
        </div>
      )}

      {/* DEBUG PANEL */}
      {debugOpen && (
        <div style={{ 
          position: 'fixed', inset: 0, zIndex: 1700, 
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center', 
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(12px)', 
          animation: 'fadeIn 0.25s ease-out'
        }} onClick={() => setDebugOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ 
            width: '100%', maxWidth: '440px',
            background: 'rgba(15, 10, 25, 0.98)',
            border: '1px solid rgba(255, 77, 77, 0.25)',
            borderRadius: '32px 32px 0 0',
            padding: '24px 20px 32px',
            animation: 'slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
            maxHeight: '92vh',
            overflowY: 'auto'
          }}>
            <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px', margin: '0 auto 20px' }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <div style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '2px', color: '#FF4D4D' }}>
                🔓 DEBUG MODE
              </div>
              <button onClick={() => setDebugOpen(false)} style={{
                width: '28px', height: '28px', borderRadius: '8px',
                background: 'rgba(255,255,255,0.06)', border: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', cursor: 'pointer'
              }}>
                <X size={14} />
              </button>
            </div>
            <div style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '4px' }}>
              Cheat-Konsole
            </div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '20px', lineHeight: '1.4' }}>
              Für Testing. Aktiviert keine Realität, nur State.
            </div>

            {/* CURRENT STATE */}
            <div style={{ padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', marginBottom: '16px', fontSize: '11px', fontFamily: 'monospace', lineHeight: '1.8' }}>
              <div>XP: <span style={{ color: '#FFD700' }}>{totalXP}</span> · Lifetime: <span style={{ color: '#FFD700' }}>{lifetimeXP}</span> · Level: <span style={{ color: '#A78BFA' }}>{level}</span></div>
              <div>Streak: <span style={{ color: '#FF6B9D' }}>{streak}</span> · Rekord: <span style={{ color: '#FF6B9D' }}>{longestStreak}</span></div>
              <div>Tage seit Start: <span style={{ color: '#4ECDC4' }}>{getDaysSinceStart(startDate)}</span></div>
            </div>

            {/* XP CONTROLS */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '1px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>XP SETZEN</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                {[0, 500, 2500, 10000].map(amt => (
                  <button key={amt} onClick={() => debugSetXP(amt)} style={{
                    padding: '10px', background: 'rgba(255, 215, 0, 0.1)',
                    border: '1px solid rgba(255, 215, 0, 0.25)', borderRadius: '10px',
                    color: '#FFD700', fontSize: '11px', fontWeight: '700',
                    cursor: 'pointer', fontFamily: 'inherit'
                  }}>{amt >= 1000 ? `${amt/1000}k` : amt}</button>
                ))}
              </div>
            </div>

            {/* STREAK CONTROLS */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '1px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>STREAK SETZEN</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                {[0, 3, 7, 14, 30, 50, 100, 365].map(amt => (
                  <button key={amt} onClick={() => debugSetStreak(amt)} style={{
                    padding: '10px', background: 'rgba(255, 107, 157, 0.1)',
                    border: '1px solid rgba(255, 107, 157, 0.25)', borderRadius: '10px',
                    color: '#FF6B9D', fontSize: '11px', fontWeight: '700',
                    cursor: 'pointer', fontFamily: 'inherit'
                  }}>{amt}</button>
                ))}
              </div>
            </div>

            {/* DAYS SINCE START */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '1px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>TAGE SEIT START SIMULIEREN</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                {[0, 3, 7, 14, 30, 60, 90, 180].map(amt => (
                  <button key={amt} onClick={() => debugSetDaysSinceStart(amt)} style={{
                    padding: '10px', background: 'rgba(78, 205, 196, 0.1)',
                    border: '1px solid rgba(78, 205, 196, 0.25)', borderRadius: '10px',
                    color: '#4ECDC4', fontSize: '11px', fontWeight: '700',
                    cursor: 'pointer', fontFamily: 'inherit'
                  }}>{amt}</button>
                ))}
              </div>
            </div>

            {/* ACTIONS */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '1px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>AKTIONEN</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <button onClick={debugTriggerMilestone} style={{
                  padding: '12px', background: 'rgba(167, 139, 250, 0.1)',
                  border: '1px solid rgba(167, 139, 250, 0.25)', borderRadius: '10px',
                  color: '#A78BFA', fontSize: '12px', fontWeight: '700',
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left'
                }}>🎯 Meilenstein-Modal triggern</button>
                <button onClick={debugAddFakeQuestLog} style={{
                  padding: '12px', background: 'rgba(78, 205, 196, 0.1)',
                  border: '1px solid rgba(78, 205, 196, 0.25)', borderRadius: '10px',
                  color: '#4ECDC4', fontSize: '12px', fontWeight: '700',
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left'
                }}>📊 5 Fake-Einträge für Insights erzeugen</button>
                <button onClick={debugResetUnlockNotifications} style={{
                  padding: '12px', background: 'rgba(255, 169, 77, 0.1)',
                  border: '1px solid rgba(255, 169, 77, 0.25)', borderRadius: '10px',
                  color: '#FFA94D', fontSize: '12px', fontWeight: '700',
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left'
                }}>🔔 Unlock-Benachrichtigungen zurücksetzen</button>
              </div>
            </div>

            <button onClick={() => setDebugOpen(false)} style={{
              width: '100%', padding: '14px',
              background: 'linear-gradient(135deg, #FF4D4D, #FF6B6B)',
              border: 'none', borderRadius: '14px',
              color: '#fff', fontSize: '14px', fontWeight: '800',
              cursor: 'pointer'
            }}>
              Schließen
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>
              v8 · Debug 6767
            </div>
          </div>
        </div>
      )}

      {/* UNLOCK NOTIFICATION */}
      {unlockNotif && (
        <div style={{ 
          position: 'fixed', inset: 0, zIndex: 1700, 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(15px)', 
          animation: 'fadeIn 0.3s ease-out',
          padding: '20px'
        }} onClick={() => setUnlockNotif(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{ 
            width: '100%', maxWidth: '400px',
            background: `linear-gradient(180deg, ${unlockNotif.accent}25, rgba(20, 15, 35, 0.95))`,
            backdropFilter: 'blur(40px)',
            border: `1px solid ${unlockNotif.accent}60`,
            borderRadius: '28px',
            padding: '32px 24px',
            textAlign: 'center',
            animation: 'slideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            boxShadow: `0 20px 80px ${unlockNotif.accent}40`
          }}>
            <div style={{ 
              width: '80px', height: '80px', 
              borderRadius: '50%',
              background: `radial-gradient(circle, ${unlockNotif.accent}, ${unlockNotif.accent}60)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: `0 8px 32px ${unlockNotif.accent}60`,
              animation: 'sparkleSpin 3s linear infinite'
            }}>
              {(() => {
                const Icon = ICON_LIBRARY[unlockNotif.icon] || Sparkles;
                return <Icon size={36} color="#fff" strokeWidth={2} />;
              })()}
            </div>
            <div style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '3px', color: unlockNotif.accent, marginBottom: '8px' }}>
              {unlockNotif.isStreakUnlock ? `🔥 ${unlockNotif.streakDays}-TAGE-STREAK` : 'NEU FREIGESCHALTET'}
            </div>
            <div style={{ fontSize: '26px', fontWeight: '800', letterSpacing: '-0.8px', marginBottom: '10px', lineHeight: '1.1' }}>
              {unlockNotif.title}
            </div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.75)', lineHeight: '1.5', marginBottom: '24px' }}>
              {unlockNotif.desc}
            </div>
            <button onClick={() => setUnlockNotif(null)} style={{
              width: '100%', padding: '14px',
              background: `linear-gradient(135deg, ${unlockNotif.accent}, ${unlockNotif.accent}80)`,
              border: 'none', borderRadius: '16px',
              color: '#fff', fontSize: '15px', fontWeight: '800',
              cursor: 'pointer',
              boxShadow: `0 8px 24px ${unlockNotif.accent}60`
            }}>
              Ausprobieren
            </button>
          </div>
        </div>
      )}

      {/* SETTINGS MODAL */}
      {settingsOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1500, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)', animation: 'fadeIn 0.25s ease-out' }} onClick={() => setSettingsOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '440px', background: 'rgba(20, 15, 35, 0.95)', backdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '32px 32px 0 0', padding: '24px 20px 32px', animation: 'slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
            <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px', margin: '0 auto 20px' }} />
            <div style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.8px', marginBottom: '20px' }}>Einstellungen</div>
            <div className="glass" style={{ borderRadius: '18px', padding: '16px', marginBottom: '12px' }}>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: '600', marginBottom: '8px', letterSpacing: '0.5px' }}>DEINE MISSION</div>
              <div style={{ fontSize: '14px', fontWeight: '500', color: 'rgba(255,255,255,0.9)', lineHeight: '1.5' }}>
                {userProfile?.vision || 'Keine Vision definiert'}
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '8px' }}>
                Zielhorizont: {userProfile?.horizon}
              </div>
            </div>
            
            {/* Why Now with edit */}
            {userProfile?.whyNow && (
              <div style={{ 
                borderRadius: '18px', padding: '16px', marginBottom: '12px',
                background: 'rgba(255, 107, 157, 0.06)',
                border: '1px solid rgba(255, 107, 157, 0.15)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ fontSize: '12px', color: '#FF6B9D', fontWeight: '600', letterSpacing: '0.5px' }}>
                    💭 WARUM ICH ANGEFANGEN HAB
                  </div>
                  <button onClick={() => {
                    const next = prompt('Why-Now bearbeiten:', userProfile.whyNow);
                    if (next !== null && next.trim()) {
                      const newProfile = { ...userProfile, whyNow: next.trim() };
                      setUserProfile(newProfile);
                      save('profile', newProfile);
                    }
                  }} style={{
                    fontSize: '11px', padding: '4px 8px',
                    background: 'rgba(255, 107, 157, 0.1)',
                    border: '1px solid rgba(255, 107, 157, 0.25)',
                    borderRadius: '8px', color: '#FF6B9D',
                    cursor: 'pointer', fontFamily: 'inherit', fontWeight: '600'
                  }}>
                    Ändern
                  </button>
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', lineHeight: '1.5', fontStyle: 'italic' }}>
                  "{userProfile.whyNow}"
                </div>
              </div>
            )}
            
            {/* ROUTINE EDITOR BUTTON */}
            <button onClick={openRoutineEditor} style={{
              width: '100%', padding: '14px', background: 'rgba(167, 139, 250, 0.1)',
              border: '1px solid rgba(167, 139, 250, 0.3)', borderRadius: '14px',
              color: '#A78BFA', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              marginBottom: '12px'
            }}>
              <Clock size={16} />
              Wochen-Routine bearbeiten
            </button>
            
            {/* UNLOCKS LIST */}
            <div className="glass" style={{ borderRadius: '18px', padding: '16px', marginBottom: '12px' }}>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: '600', marginBottom: '12px', letterSpacing: '0.5px' }}>
                FREIGESCHALTETE FEATURES
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {UNLOCKS.map(u => {
                  const unlocked = isUnlocked(u.id, startDate);
                  const daysLeft = u.days - getDaysSinceStart(startDate);
                  const Icon = ICON_LIBRARY[u.icon] || Sparkles;
                  return (
                    <div key={u.id} style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '10px 12px',
                      background: unlocked ? `${u.accent}08` : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${unlocked ? u.accent + '30' : 'rgba(255,255,255,0.05)'}`,
                      borderRadius: '12px',
                      opacity: unlocked ? 1 : 0.6
                    }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '10px',
                        background: unlocked ? `${u.accent}20` : 'rgba(255,255,255,0.05)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {unlocked ? <Icon size={16} color={u.accent} /> : <Shield size={14} color="rgba(255,255,255,0.4)" />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: unlocked ? '#fff' : 'rgba(255,255,255,0.6)' }}>
                          {u.title}
                        </div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                          {u.desc}
                        </div>
                      </div>
                      <div style={{
                        fontSize: '10px', fontWeight: '800',
                        color: unlocked ? u.accent : 'rgba(255,255,255,0.5)',
                        padding: '4px 8px',
                        background: unlocked ? `${u.accent}15` : 'rgba(255,255,255,0.05)',
                        borderRadius: '999px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}>
                        {unlocked ? '✓' : `${daysLeft}d`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* STREAK UNLOCKS */}
            <div className="glass" style={{ borderRadius: '18px', padding: '16px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Flame size={14} color="#FF6B9D" />
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: '600', letterSpacing: '0.5px' }}>
                  STREAK-BELOHNUNGEN
                </div>
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginBottom: '12px', lineHeight: '1.4' }}>
                Verdiene Cosmetics durch echte Disziplin. Prestige-Features verschwinden wenn Streak bricht.
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {STREAK_UNLOCKS.map(u => {
                  const unlocked = isStreakUnlocked(u.id, streak, longestStreak);
                  const relevantStreak = u.keepOnBreak ? longestStreak : streak;
                  const Icon = ICON_LIBRARY[u.icon] || Sparkles;
                  return (
                    <div key={u.id} style={{
                      display: 'flex', alignItems: 'center', gap: '10px',
                      padding: '10px 12px',
                      background: unlocked ? `${u.accent}10` : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${unlocked ? u.accent + '40' : 'rgba(255,255,255,0.05)'}`,
                      borderRadius: '12px',
                      opacity: unlocked ? 1 : 0.6
                    }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '10px',
                        background: unlocked ? `${u.accent}25` : 'rgba(255,255,255,0.05)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {unlocked ? <Icon size={16} color={u.accent} /> : <Shield size={14} color="rgba(255,255,255,0.4)" />}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <div style={{ fontSize: '13px', fontWeight: '700', color: unlocked ? '#fff' : 'rgba(255,255,255,0.6)' }}>
                            {u.title}
                          </div>
                          {!u.keepOnBreak && unlocked && (
                            <div style={{ fontSize: '9px', fontWeight: '700', padding: '2px 6px', background: 'rgba(255, 215, 0, 0.15)', color: '#FFD700', borderRadius: '4px', letterSpacing: '0.5px' }}>
                              AKTIV
                            </div>
                          )}
                        </div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                          {u.desc}
                        </div>
                      </div>
                      <div style={{
                        fontSize: '10px', fontWeight: '800',
                        color: unlocked ? u.accent : 'rgba(255,255,255,0.5)',
                        padding: '4px 8px',
                        background: unlocked ? `${u.accent}15` : 'rgba(255,255,255,0.05)',
                        borderRadius: '999px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}>
                        {unlocked ? '🔥' : `${u.streakDays}d 🔥`}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {!confirmReset ? (
              <button onClick={() => setConfirmReset(true)} style={{
                width: '100%', padding: '14px', background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '14px',
                color: '#EF4444', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}>
                <RefreshCw size={16} />
                Plan neu erstellen (Reset)
              </button>
            ) : (
              <div style={{
                padding: '16px',
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '14px'
              }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#fff', marginBottom: '6px' }}>
                  Wirklich alles löschen?
                </div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', marginBottom: '12px', lineHeight: '1.5' }}>
                  Profil, XP, Streak, Journal und alle Quests werden gelöscht. Du startest wieder beim Onboarding.
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => setConfirmReset(false)} style={{
                    flex: 1, padding: '12px', background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px',
                    color: '#fff', fontSize: '13px', fontWeight: '600', cursor: 'pointer'
                  }}>
                    Abbrechen
                  </button>
                  <button onClick={() => { setConfirmReset(false); handleResetApp(); }} style={{
                    flex: 1, padding: '12px', background: 'linear-gradient(135deg, #EF4444, #DC2626)',
                    border: 'none', borderRadius: '12px',
                    color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer'
                  }}>
                    Ja, alles löschen
                  </button>
                </div>
              </div>
            )}
            
            {/* DEBUG BUTTON */}
            <button onClick={() => { setSettingsOpen(false); setDebugCodePrompt(true); }} style={{
              width: '100%', marginTop: '10px',
              padding: '10px',
              background: 'rgba(255, 77, 77, 0.05)',
              border: '1px dashed rgba(255, 77, 77, 0.2)',
              borderRadius: '12px',
              color: 'rgba(255, 77, 77, 0.7)',
              fontSize: '11px', fontWeight: '600',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
            }}>
              🔐 Debug Mode
            </button>
          </div>
        </div>
      )}

      {/* ROUTINE EDITOR MODAL */}
      {routineEditorOpen && editingRoutine && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1600, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(12px)', animation: 'fadeIn 0.25s ease-out' }}>
          <div style={{ 
            width: '100%', maxWidth: '440px', 
            background: 'rgba(20, 15, 35, 0.97)', 
            backdropFilter: 'blur(40px)', 
            border: '1px solid rgba(167, 139, 250, 0.25)', 
            borderRadius: '32px 32px 0 0', 
            padding: '24px 20px 32px', 
            animation: 'slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)', 
            maxHeight: '92vh', 
            overflowY: 'auto'
          }}>
            <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px', margin: '0 auto 20px' }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', color: '#A78BFA', marginBottom: '4px' }}>
                  📅 ROUTINE
                </div>
                <div style={{ fontSize: '22px', fontWeight: '800', letterSpacing: '-0.8px' }}>
                  Wochen-Plan bearbeiten
                </div>
              </div>
              <button onClick={() => { setRoutineEditorOpen(false); setEditingRoutine(null); }} style={{
                width: '32px', height: '32px', borderRadius: '10px',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', cursor: 'pointer'
              }}>
                <X size={16} />
              </button>
            </div>
            
            {/* Reuse RoutineStep */}
            <RoutineStep routine={editingRoutine} setRoutine={setEditingRoutine} editingDay={editingRoutineDay} setEditingDay={setEditingRoutineDay} />
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button onClick={() => { setRoutineEditorOpen(false); setEditingRoutine(null); }} style={{
                flex: '0 0 auto', padding: '14px 20px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px',
                color: 'rgba(255,255,255,0.7)', fontSize: '14px', fontWeight: '600',
                cursor: 'pointer'
              }}>
                Abbrechen
              </button>
              <button onClick={saveRoutineChanges} style={{
                flex: 1, padding: '14px',
                background: 'linear-gradient(135deg, #A78BFA, #FF6B9D)',
                border: 'none', borderRadius: '14px',
                color: '#fff', fontSize: '14px', fontWeight: '800',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(167, 139, 250, 0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}>
                <Check size={16} strokeWidth={3} />
                Speichern & Plan neu ordnen
              </button>
            </div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: '10px', lineHeight: '1.4' }}>
              Quests werden automatisch in deine neuen freien Slots gelegt.
            </div>
          </div>
        </div>
      )}

      {/* ADD QUEST MODAL */}
      {addQuestModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1500, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)', animation: 'fadeIn 0.25s ease-out' }} onClick={() => setAddQuestModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '440px', background: 'rgba(20, 15, 35, 0.95)', backdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '32px 32px 0 0', padding: '24px 20px 32px', animation: 'slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px', margin: '0 auto 20px' }} />
            <div style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.8px', marginBottom: '20px' }}>Eigene Aufgabe · {days[activeDay].name}</div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginBottom: '8px' }}>Name</div>
            <input type="text" value={newQuestData.label} onChange={(e) => setNewQuestData({ ...newQuestData, label: e.target.value })} placeholder="z.B. Lesen, Meditation..." style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '12px 14px', color: '#fff', fontSize: '14px', fontFamily: 'inherit', outline: 'none', marginBottom: '14px', boxSizing: 'border-box' }} />
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginBottom: '8px' }}>Beschreibung</div>
            <input type="text" value={newQuestData.sub} onChange={(e) => setNewQuestData({ ...newQuestData, sub: e.target.value })} placeholder="z.B. 20 Seiten" style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '12px 14px', color: '#fff', fontSize: '14px', fontFamily: 'inherit', outline: 'none', marginBottom: '14px', boxSizing: 'border-box' }} />
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginBottom: '8px' }}>XP ({newQuestData.xp})</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '18px' }}>
              {[10, 20, 30, 50, 70, 100].map(xp => (
                <button key={xp} onClick={() => setNewQuestData({ ...newQuestData, xp })} style={{ padding: '10px 6px', background: newQuestData.xp === xp ? days[activeDay].gradient : 'rgba(255,255,255,0.04)', border: `1px solid ${newQuestData.xp === xp ? days[activeDay].accent : 'rgba(255,255,255,0.08)'}`, borderRadius: '12px', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>+{xp}</button>
              ))}
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginBottom: '8px' }}>Icon</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px', marginBottom: '20px', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '14px' }}>
              {iconList.map(iconName => {
                const IconComp = ICON_LIBRARY[iconName];
                const isSelected = newQuestData.iconName === iconName;
                return (
                  <button key={iconName} onClick={() => setNewQuestData({ ...newQuestData, iconName })} style={{ aspectRatio: '1', background: isSelected ? days[activeDay].gradient : 'rgba(255,255,255,0.04)', border: `1px solid ${isSelected ? days[activeDay].accent : 'rgba(255,255,255,0.06)'}`, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isSelected ? '#fff' : days[activeDay].accent, cursor: 'pointer' }}>
                    <IconComp size={18} />
                  </button>
                );
              })}
            </div>
            
            {/* DAYS SELECTOR — pick which days this quest should appear on */}
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginBottom: '8px' }}>An welchen Tagen?</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', marginBottom: '8px' }}>
              {Object.entries(days).map(([key, day]) => {
                const isSelected = newQuestData.days.includes(key);
                const defaultsTo = newQuestData.days.length === 0 && key === activeDay;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      const has = newQuestData.days.includes(key);
                      const newDays = has 
                        ? newQuestData.days.filter(d => d !== key)
                        : [...newQuestData.days, key];
                      setNewQuestData({ ...newQuestData, days: newDays });
                    }}
                    style={{
                      aspectRatio: '1', borderRadius: '12px',
                      background: isSelected ? day.gradient : defaultsTo ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${isSelected ? day.accent : defaultsTo ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)'}`,
                      color: '#fff', fontSize: '12px', fontWeight: '700', cursor: 'pointer', fontFamily: 'inherit'
                    }}
                  >{day.label}</button>
                );
              })}
            </div>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', marginBottom: '18px', textAlign: 'center' }}>
              {newQuestData.days.length === 0 
                ? `Kein Tag gewählt → landet nur am ${days[activeDay].name}`
                : `Quest wird an ${newQuestData.days.length} Tag${newQuestData.days.length > 1 ? 'en' : ''} erscheinen · Historie wird geteilt`
              }
            </div>

            <button onClick={handleAddQuest} disabled={!newQuestData.label.trim()} style={{ width: '100%', padding: '16px', background: newQuestData.label.trim() ? days[activeDay].gradient : 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '16px', color: newQuestData.label.trim() ? '#fff' : 'rgba(255,255,255,0.4)', fontSize: '15px', fontWeight: '700', cursor: newQuestData.label.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <Plus size={18} strokeWidth={3} />
              Quest hinzufügen
            </button>
          </div>
        </div>
      )}

      {/* MILESTONE MODAL — every 28 days */}
      {milestoneModal && userProfile && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1600, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(15px)', animation: 'fadeIn 0.25s ease-out' }}>
          <div style={{ 
            width: '100%', maxWidth: '440px', 
            background: 'linear-gradient(180deg, rgba(30, 20, 50, 0.98), rgba(20, 15, 35, 0.98))', 
            backdropFilter: 'blur(40px)', 
            border: '1px solid rgba(255, 215, 0, 0.3)', 
            borderRadius: '32px 32px 0 0', 
            padding: '24px 20px 32px', 
            animation: 'slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)', 
            maxHeight: '90vh', 
            overflowY: 'auto',
            boxShadow: '0 -20px 80px rgba(255, 215, 0, 0.15)'
          }}>
            <div style={{ width: '40px', height: '4px', background: 'rgba(255, 215, 0, 0.4)', borderRadius: '2px', margin: '0 auto 20px' }} />
            
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🎯</div>
              <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', color: '#FFD700', marginBottom: '6px' }}>
                4-WOCHEN-MEILENSTEIN
              </div>
              <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-0.8px', marginBottom: '8px' }}>
                Zeit für einen ehrlichen Check
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.5' }}>
                Du bist seit 28 Tagen dabei. Schaus dir an was sich verändert hat — und ob der Plan noch passt.
              </div>
            </div>

            {userProfile.vision && (
              <div style={{
                background: 'rgba(255, 215, 0, 0.08)',
                border: '1px solid rgba(255, 215, 0, 0.2)',
                borderRadius: '14px',
                padding: '12px 14px',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '1px', color: '#FFD700', marginBottom: '4px' }}>
                  DEINE VISION
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', lineHeight: '1.4' }}>
                  {userProfile.vision}
                </div>
              </div>
            )}

            {userProfile.whyNow && (
              <div style={{
                background: 'rgba(255, 107, 157, 0.08)',
                border: '1px solid rgba(255, 107, 157, 0.2)',
                borderRadius: '14px',
                padding: '12px 14px',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '1px', color: '#FF6B9D', marginBottom: '4px' }}>
                  WARUM DU ANGEFANGEN HAST
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.9)', lineHeight: '1.4', fontStyle: 'italic' }}>
                  "{userProfile.whyNow}"
                </div>
              </div>
            )}

            <div style={{ fontSize: '12px', fontWeight: '700', color: '#34D399', marginBottom: '8px', letterSpacing: '0.5px' }}>
              WAS WAR DEIN GRÖSSTER WIN?
            </div>
            <textarea 
              value={milestoneAnswers.wins} 
              onChange={(e) => setMilestoneAnswers({ ...milestoneAnswers, wins: e.target.value })}
              placeholder="z.B. Bench von 60kg auf 75kg, 500 neue Follower, erste Kundschaft..."
              rows={2}
              style={{ 
                width: '100%', background: 'rgba(52, 211, 153, 0.05)', 
                border: '1px solid rgba(52, 211, 153, 0.2)', borderRadius: '14px', 
                padding: '12px 14px', color: '#fff', fontSize: '13px', 
                fontFamily: 'inherit', resize: 'none', outline: 'none', 
                marginBottom: '14px', boxSizing: 'border-box' 
              }} 
            />

            <div style={{ fontSize: '12px', fontWeight: '700', color: '#FF6B9D', marginBottom: '8px', letterSpacing: '0.5px' }}>
              WO HAST DU GEKÄMPFT?
            </div>
            <textarea 
              value={milestoneAnswers.struggles} 
              onChange={(e) => setMilestoneAnswers({ ...milestoneAnswers, struggles: e.target.value })}
              placeholder="z.B. Content-Konsistenz war schwer, Gym-Motivation wochenweise weg..."
              rows={2}
              style={{ 
                width: '100%', background: 'rgba(255, 107, 157, 0.05)', 
                border: '1px solid rgba(255, 107, 157, 0.2)', borderRadius: '14px', 
                padding: '12px 14px', color: '#fff', fontSize: '13px', 
                fontFamily: 'inherit', resize: 'none', outline: 'none', 
                marginBottom: '14px', boxSizing: 'border-box' 
              }} 
            />

            <div style={{ fontSize: '12px', fontWeight: '700', color: '#A78BFA', marginBottom: '8px', letterSpacing: '0.5px' }}>
              WAS PASST DU JETZT AN?
            </div>
            <textarea 
              value={milestoneAnswers.adjust} 
              onChange={(e) => setMilestoneAnswers({ ...milestoneAnswers, adjust: e.target.value })}
              placeholder="z.B. Gewichte steigern, neues Thema für Content, mehr Deep Work..."
              rows={2}
              style={{ 
                width: '100%', background: 'rgba(167, 139, 250, 0.05)', 
                border: '1px solid rgba(167, 139, 250, 0.2)', borderRadius: '14px', 
                padding: '12px 14px', color: '#fff', fontSize: '13px', 
                fontFamily: 'inherit', resize: 'none', outline: 'none', 
                marginBottom: '18px', boxSizing: 'border-box' 
              }} 
            />

            <button 
              onClick={handleMilestoneSubmit}
              disabled={!milestoneAnswers.wins.trim() && !milestoneAnswers.struggles.trim()}
              style={{ 
                width: '100%', padding: '16px', 
                background: (milestoneAnswers.wins.trim() || milestoneAnswers.struggles.trim()) 
                  ? 'linear-gradient(135deg, #FFD700, #FF6B9D, #A78BFA)' 
                  : 'rgba(255,255,255,0.06)', 
                border: 'none', borderRadius: '16px', 
                color: (milestoneAnswers.wins.trim() || milestoneAnswers.struggles.trim()) ? '#1a0b2e' : 'rgba(255,255,255,0.4)', 
                fontSize: '15px', fontWeight: '800', 
                cursor: (milestoneAnswers.wins.trim() || milestoneAnswers.struggles.trim()) ? 'pointer' : 'not-allowed',
                boxShadow: (milestoneAnswers.wins.trim() || milestoneAnswers.struggles.trim()) ? '0 8px 30px rgba(255, 215, 0, 0.4)' : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' 
              }}>
              <Check size={18} strokeWidth={3} />
              Meilenstein bestätigen · +100 XP
            </button>
            <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: '8px' }}>
              Landet im Journal. Mindestens eins von Wins/Kämpfen ausfüllen.
            </div>
          </div>
        </div>
      )}

      {/* BOSS PROOF MODAL */}
      {bossProofModal && weeklyBoss && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1500, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)', animation: 'fadeIn 0.25s ease-out' }} onClick={() => setBossProofModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '440px', background: 'rgba(20, 15, 35, 0.95)', backdropFilter: 'blur(40px)', border: '1px solid rgba(255, 215, 0, 0.25)', borderRadius: '32px 32px 0 0', padding: '24px 20px 32px', animation: 'slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px', margin: '0 auto 20px' }} />
            <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '2px', color: '#FFD700', marginBottom: '8px' }}>
              ⚔ BOSS ABSCHLIESSEN
            </div>
            <div style={{ fontSize: '22px', fontWeight: '800', letterSpacing: '-0.8px', marginBottom: '16px' }}>
              {weeklyBoss.label}
            </div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', marginBottom: '16px', lineHeight: '1.5' }}>
              Wie hast du den Boss besiegt? Kurz dokumentieren — für dein Journal und damit du's wirklich gemacht hast.
            </div>
            <textarea 
              value={bossProofNote} 
              onChange={(e) => setBossProofNote(e.target.value)} 
              placeholder={`z.B. "${weeklyBoss.description.split('—')[0].trim()}" — konkret beschreiben was du gemacht hast`}
              rows={4}
              style={{ 
                width: '100%', background: 'rgba(255,255,255,0.04)', 
                border: '1px solid rgba(255, 215, 0, 0.2)', borderRadius: '16px', 
                padding: '14px', color: '#fff', fontSize: '14px', 
                fontFamily: 'inherit', resize: 'none', outline: 'none', 
                marginBottom: '16px', boxSizing: 'border-box' 
              }} 
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setBossProofModal(false)} style={{
                flex: '0 0 auto', padding: '16px 20px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px',
                color: 'rgba(255,255,255,0.6)',
                fontSize: '14px', fontWeight: '600', cursor: 'pointer'
              }}>
                Zurück
              </button>
              <button 
                onClick={handleBossConfirm} 
                disabled={!bossProofNote.trim()}
                style={{ 
                  flex: 1, padding: '16px', 
                  background: bossProofNote.trim() ? 'linear-gradient(135deg, #FFD700, #FFA94D)' : 'rgba(255,255,255,0.06)', 
                  border: 'none', borderRadius: '16px', 
                  color: bossProofNote.trim() ? '#1a0b2e' : 'rgba(255,255,255,0.4)', 
                  fontSize: '15px', fontWeight: '800', cursor: bossProofNote.trim() ? 'pointer' : 'not-allowed',
                  boxShadow: bossProofNote.trim() ? '0 8px 24px rgba(255, 215, 0, 0.4)' : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' 
                }}>
                <Check size={18} strokeWidth={3} />
                Bestätigen · +{weeklyBoss.xp} XP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROOF MODAL */}
      {proofModal && (() => {
        const history = questHistory[proofModal.quest.id] || [];
        const lastEntry = history[history.length - 1];
        const totalTimes = history.length;
        const hasHistory = totalTimes > 0;
        return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1500, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(10px)', animation: 'fadeIn 0.25s ease-out' }} onClick={() => setProofModal(null)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '440px', background: 'rgba(20, 15, 35, 0.95)', backdropFilter: 'blur(40px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '32px 32px 0 0', padding: '24px 20px 32px', animation: 'slideUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)', maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ width: '40px', height: '4px', background: 'rgba(255,255,255,0.2)', borderRadius: '2px', margin: '0 auto 20px' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.8px' }}>{proofModal.quest.label}</div>
              {hasHistory && (
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#A78BFA', padding: '4px 10px', background: 'rgba(167, 139, 250, 0.15)', borderRadius: '999px' }}>
                  {totalTimes}× gemacht
                </div>
              )}
            </div>
            
            {/* PROGRESSION HINT — show last entry if exists */}
            {lastEntry && lastEntry.note && (
              <div style={{
                background: 'linear-gradient(135deg, rgba(167, 139, 250, 0.12), rgba(78, 205, 196, 0.08))',
                border: '1px solid rgba(167, 139, 250, 0.25)',
                borderRadius: '14px',
                padding: '12px 14px',
                marginBottom: '14px'
              }}>
                <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '1px', color: '#A78BFA', marginBottom: '6px' }}>
                  📈 LETZTES MAL
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', lineHeight: '1.4', marginBottom: '6px' }}>
                  {lastEntry.note}
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>
                  Heute etwas mehr? Klein, aber konstant besser als letzte Woche.
                </div>
              </div>
            )}
            
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', marginBottom: '10px' }}>{proofModal.quest.prompt}</div>
            <textarea value={proofNote} onChange={(e) => setProofNote(e.target.value)} placeholder={proofModal.quest.placeholder} rows={3} style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '14px', color: '#fff', fontSize: '14px', fontFamily: 'inherit', resize: 'none', outline: 'none', marginBottom: '14px', boxSizing: 'border-box' }} />
            {proofPhoto && (
              <div style={{ position: 'relative', marginBottom: '14px', borderRadius: '16px', overflow: 'hidden' }}>
                <img src={proofPhoto} alt="" style={{ width: '100%', maxHeight: '200px', objectFit: 'cover' }} />
                <button onClick={() => setProofPhoto(null)} style={{ position: 'absolute', top: '8px', right: '8px', width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer' }}>
                  <X size={14} />
                </button>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
            <button onClick={() => fileInputRef.current?.click()} style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', color: 'rgba(255,255,255,0.8)', fontSize: '13px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
              <Camera size={16} />
              {proofPhoto ? 'Foto ändern' : 'Foto anhängen (optional)'}
            </button>
            <button onClick={confirmQuest} style={{ width: '100%', padding: '16px', background: days[activeDay].gradient, border: 'none', borderRadius: '16px', color: '#fff', fontSize: '15px', fontWeight: '700', cursor: 'pointer', boxShadow: `0 8px 24px ${days[activeDay].accent}60`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <Check size={18} strokeWidth={3} />
              Abschließen · +{proofModal.quest.xp} XP
            </button>
          </div>
        </div>
        );
      })()}

      {/* LEVEL UP */}
      {levelUp && (
        <div style={{ position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, pointerEvents: 'none', animation: 'levelUpBg 2.8s ease-out forwards' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at center, rgba(255, 215, 0, 0.3) 0%, rgba(0,0,0,0.7) 70%)', backdropFilter: 'blur(10px)' }} />
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} style={{ position: 'absolute', width: '8px', height: '14px', background: ['#FF6B9D', '#A78BFA', '#4ECDC4', '#FFA94D', '#FFD700'][i % 5], left: `${Math.random() * 100}%`, top: '-20px', transform: `rotate(${Math.random() * 360}deg)`, animation: `confetti ${2 + Math.random() * 1.5}s ease-in ${Math.random() * 0.3}s forwards` }} />
          ))}
          <div style={{ position: 'relative', textAlign: 'center', animation: 'levelUpText 2.8s ease-out forwards' }}>
            <div style={{ fontSize: '14px', fontWeight: '700', letterSpacing: '4px', color: '#FFD700', marginBottom: '8px' }}>LEVEL UP</div>
            <div style={{ fontSize: '100px', fontWeight: '900', letterSpacing: '-5px', lineHeight: '1', background: 'linear-gradient(135deg, #FFD700 0%, #FF6B9D 50%, #A78BFA 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{level}</div>
            <div style={{ fontSize: '16px', fontWeight: '600', color: 'rgba(255,255,255,0.9)', marginTop: '12px', letterSpacing: '-0.3px' }}>
              {level === 2 ? 'Der Anfang zählt. Weiter.' 
                : level === 5 ? 'Schwabbel hat Sonnenbrille freigeschaltet 😎'
                : level === 10 ? '👑 Du trägst die Krone!'
                : level === 20 ? 'Du bist im oberen 10% der Nutzer.'
                : level === 50 ? '50 Level. Legende.'
                : 'Schwabbel ist stolz auf dich'}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes float1 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(30px,40px); } }
        @keyframes float2 { 0%,100% { transform: translate(0,0); } 50% { transform: translate(-40px,30px); } }
        @keyframes particle { 0% { transform: translate(0,0) scale(1); opacity: 1; } 100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; } }
        @keyframes xpFloat { 0% { transform: translate(-50%, 0) scale(0.5); opacity: 0; } 20% { transform: translate(-50%, -20px) scale(1.1); opacity: 1; } 80% { transform: translate(-50%, -60px) scale(1); opacity: 1; } 100% { transform: translate(-50%, -100px) scale(0.9); opacity: 0; } }
        @keyframes slideIn { from { transform: translateY(10px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes buddyBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes buddyBreathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.015); } }
        @keyframes buddyBobSleepy { 0%,100% { transform: translateY(0) rotate(-1deg); } 50% { transform: translateY(-3px) rotate(1deg); } }
        @keyframes buddyHype { 0%,100% { transform: translateY(0) rotate(0deg); } 20% { transform: translateY(-14px) rotate(-4deg); } 40% { transform: translateY(-8px) rotate(2deg); } 60% { transform: translateY(-14px) rotate(4deg); } 80% { transform: translateY(-8px) rotate(-2deg); } }
        @keyframes buddyTap { 0% { transform: scale(1); } 50% { transform: scale(1.15) rotate(-3deg); } 100% { transform: scale(1); } }
        @keyframes buddyJump { 0% { transform: translateY(0) scale(1); } 30% { transform: translateY(-25px) scale(1.08, 0.92); } 60% { transform: translateY(0) scale(0.92, 1.08); } 100% { transform: translateY(0) scale(1); } }
        @keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 95%, 97% { transform: scaleY(0.1); } }
        @keyframes msgFloat { 0% { transform: translateY(10px) scale(0.8); opacity: 0; } 20%,80% { transform: translateY(0) scale(1); opacity: 1; } 100% { transform: translateY(-5px) scale(0.95); opacity: 0; } }
        @keyframes orbitParticle { from { transform: rotate(0deg) translateX(90px) rotate(0deg); } to { transform: rotate(360deg) translateX(90px) rotate(-360deg); } }
        @keyframes pulseGlow { 0%,100% { opacity: 0.4; transform: scale(1); } 50% { opacity: 0.7; transform: scale(1.08); } }
        @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        @keyframes confetti { to { transform: translateY(100vh) rotate(720deg); opacity: 0; } }
        @keyframes levelUpBg { 0% { opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes levelUpText { 0% { transform: scale(0.3); opacity: 0; } 15% { transform: scale(1.15); opacity: 1; } 25% { transform: scale(1); opacity: 1; } 85% { transform: scale(1); opacity: 1; } 100% { transform: scale(0.9); opacity: 0; } }
        @keyframes checkPop { 0% { transform: scale(0) rotate(-45deg); } 60% { transform: scale(1.2) rotate(0deg); } 100% { transform: scale(1) rotate(0deg); } }
        @keyframes fireFlicker { 0%,100% { transform: scale(1) rotate(-2deg); } 50% { transform: scale(1.1) rotate(2deg); } }
        
        /* === SCHWABBEL ANIMATIONS === */
        @keyframes schwabbelBreathe { 
          0%,100% { transform: scale(1, 1); } 
          50% { transform: scale(1.02, 0.98); } 
        }
        @keyframes schwabbelEnter {
          0% { transform: scale(0) translateY(40px); opacity: 0; }
          50% { transform: scale(1.15, 0.85) translateY(-10px); opacity: 1; }
          70% { transform: scale(0.9, 1.1) translateY(0); }
          85% { transform: scale(1.05, 0.95); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes schwabbelStretch {
          0%,100% { transform: scale(1); }
          40% { transform: scale(0.92, 1.15) translateY(-5px); }
          60% { transform: scale(0.92, 1.15) translateY(-5px); }
        }
        @keyframes schwabbelWiggle {
          0%,100% { transform: translateX(0) rotate(0deg); }
          20% { transform: translateX(-4px) rotate(-3deg); }
          40% { transform: translateX(4px) rotate(3deg); }
          60% { transform: translateX(-3px) rotate(-2deg); }
          80% { transform: translateX(3px) rotate(2deg); }
        }
        @keyframes schwabbelYawn {
          0%,100% { transform: scale(1); }
          50% { transform: scale(1.08, 1.12); }
        }
        @keyframes shadowPulse { 0%,100% { transform: scaleX(1); opacity: 0.3; } 50% { transform: scaleX(0.9); opacity: 0.25; } }
        @keyframes legsWiggle { 0%,100% { transform: rotate(-2deg); } 50% { transform: rotate(2deg); } }
        @keyframes armsStretch { 
          0%,100% { transform: translateY(0) rotate(0deg); } 
          50% { transform: translateY(-8px) rotate(-8deg); } 
        }
        @keyframes sweatDrip {
          0% { transform: translateY(-3px); opacity: 0; }
          30% { opacity: 1; }
          100% { transform: translateY(8px); opacity: 0; }
        }
        @keyframes crownShimmer {
          0%,100% { filter: brightness(1); }
          50% { filter: brightness(1.3); }
        }
        @keyframes zzzFloat {
          0%,100% { transform: translateY(0); opacity: 0.5; }
          50% { transform: translateY(-5px); opacity: 0.9; }
        }
        
        /* === IMPROVED PARTICLE EFFECTS === */
        
        /* Tears — continuous drip */
        @keyframes tearFall1 {
          0% { transform: translateY(-8px) scale(0.3, 0.6); opacity: 0; }
          15% { transform: translateY(0) scale(0.8, 1); opacity: 0.95; }
          70% { transform: translateY(18px) scale(1, 1.1); opacity: 0.9; }
          100% { transform: translateY(35px) scale(0.6, 1.2); opacity: 0; }
        }
        @keyframes tearFall2 {
          0% { transform: translateY(-8px) scale(0.3, 0.6); opacity: 0; }
          15% { transform: translateY(0) scale(0.8, 1); opacity: 0.95; }
          70% { transform: translateY(18px) scale(1, 1.1); opacity: 0.9; }
          100% { transform: translateY(35px) scale(0.6, 1.2); opacity: 0; }
        }
        @keyframes sadEyeQuiver {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(0.5px); }
        }
        
        /* Sparkles — proper magical burst */
        @keyframes sparkleFloat1 {
          0% { transform: scale(0) translate(0, 0); opacity: 0; }
          20% { transform: scale(1.3) translate(-5px, -5px); opacity: 1; }
          60% { transform: scale(1) translate(-15px, -12px); opacity: 0.9; }
          100% { transform: scale(0.3) translate(-28px, -20px); opacity: 0; }
        }
        @keyframes sparkleFloat2 {
          0% { transform: scale(0) translate(0, 0); opacity: 0; }
          20% { transform: scale(1.3) translate(5px, -5px); opacity: 1; }
          60% { transform: scale(1) translate(15px, -12px); opacity: 0.9; }
          100% { transform: scale(0.3) translate(28px, -20px); opacity: 0; }
        }
        @keyframes sparkleFloat3 {
          0% { transform: scale(0) translate(0, 5px); opacity: 0; }
          20% { transform: scale(1.3) translate(0, -3px); opacity: 1; }
          60% { transform: scale(1) translate(0, -12px); opacity: 0.9; }
          100% { transform: scale(0.3) translate(0, -25px); opacity: 0; }
        }
        @keyframes sparkleSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes twinkle1 {
          0%, 100% { opacity: 0; transform: scale(0); }
          30% { opacity: 1; transform: scale(1.5); }
          60% { opacity: 0.5; transform: scale(0.8); }
        }
        @keyframes twinkle2 {
          0%, 100% { opacity: 0; transform: scale(0); }
          40% { opacity: 1; transform: scale(1.5); }
          70% { opacity: 0.5; transform: scale(0.8); }
        }
        @keyframes twinkle3 {
          0%, 100% { opacity: 0; transform: scale(0); }
          35% { opacity: 1; transform: scale(1.5); }
          65% { opacity: 0.5; transform: scale(0.8); }
        }
        @keyframes twinkle4 {
          0%, 100% { opacity: 0; transform: scale(0); }
          45% { opacity: 1; transform: scale(1.5); }
          75% { opacity: 0.5; transform: scale(0.8); }
        }
        
        /* Hearts — rise with heart-beat pulse */
        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.15); }
          50% { transform: scale(1); }
          75% { transform: scale(1.1); }
        }
        @keyframes heartRise1 {
          0% { transform: translateY(20px) scale(0); opacity: 0; }
          20% { transform: translateY(5px) scale(1.1); opacity: 1; }
          80% { transform: translateY(-25px) scale(1); opacity: 1; }
          100% { transform: translateY(-50px) scale(0.7); opacity: 0; }
        }
        @keyframes heartRise2 {
          0% { transform: translateY(15px) translateX(0) scale(0); opacity: 0; }
          25% { transform: translateY(0) translateX(-3px) scale(1); opacity: 1; }
          85% { transform: translateY(-30px) translateX(-8px) scale(0.9); opacity: 1; }
          100% { transform: translateY(-55px) translateX(-12px) scale(0.6); opacity: 0; }
        }
        @keyframes heartRise3 {
          0% { transform: translateY(15px) translateX(0) scale(0); opacity: 0; }
          25% { transform: translateY(0) translateX(3px) scale(1); opacity: 1; }
          85% { transform: translateY(-30px) translateX(8px) scale(0.9); opacity: 1; }
          100% { transform: translateY(-55px) translateX(12px) scale(0.6); opacity: 0; }
        }
        /* === END IMPROVED EFFECTS === */
        /* === END SCHWABBEL === */
        
        .glass { background: rgba(255, 255, 255, 0.04); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(255, 255, 255, 0.08); }
        .glass-strong { background: rgba(255, 255, 255, 0.06); backdrop-filter: blur(30px); -webkit-backdrop-filter: blur(30px); border: 1px solid rgba(255, 255, 255, 0.1); }
        button { font-family: inherit; transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1); }
        button:active { transform: scale(0.96); }
        .quest-item { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .xp-bar-shimmer { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent); animation: shimmer 2.5s ease-in-out infinite; }
        textarea::placeholder, input::placeholder { color: rgba(255,255,255,0.3); }
      `}</style>

      {xpGain && (
        <div key={xpGain.id} style={{ position: 'fixed', top: '45%', left: '50%', zIndex: 1000, animation: 'xpFloat 1.5s cubic-bezier(0.4, 0, 0.2, 1) forwards', pointerEvents: 'none' }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.95), rgba(255, 165, 0, 0.95))', padding: '12px 24px', borderRadius: '999px', fontSize: '20px', fontWeight: '800', color: '#1a1a2e', boxShadow: '0 10px 40px rgba(255, 215, 0, 0.5)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={18} /> +{xpGain.xp} XP
          </div>
        </div>
      )}

      <div style={{ maxWidth: '440px', margin: '0 auto', position: 'relative', zIndex: 1, padding: '20px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingTop: '8px' }}>
          <div>
            <div style={{ 
              fontSize: '11px', 
              fontWeight: isStreakUnlocked('legendary-title', streak, longestStreak) ? '800' : '500',
              letterSpacing: isStreakUnlocked('legendary-title', streak, longestStreak) ? '2px' : '0.5px',
              marginBottom: '2px',
              background: isStreakUnlocked('legendary-title', streak, longestStreak) 
                ? 'linear-gradient(135deg, #FFD700, #FFA94D, #FFD700)'
                : undefined,
              WebkitBackgroundClip: isStreakUnlocked('legendary-title', streak, longestStreak) ? 'text' : undefined,
              WebkitTextFillColor: isStreakUnlocked('legendary-title', streak, longestStreak) ? 'transparent' : undefined,
              color: isStreakUnlocked('legendary-title', streak, longestStreak) ? undefined : 'rgba(255,255,255,0.5)'
            }}>
              {isStreakUnlocked('legendary-title', streak, longestStreak) ? '⚡ LEGENDARY' : 'Grind Quest'}
            </div>
            <div style={{ fontSize: '18px', fontWeight: '700', letterSpacing: '-0.5px', color: 'rgba(255,255,255,0.9)' }}>
              {userProfile?.name ? `Hi, ${userProfile.name}` : 'Hi!'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setView('home')} className="glass" style={{ width: '40px', height: '40px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: view === 'home' ? '#fff' : 'rgba(255,255,255,0.5)', background: view === 'home' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)' }}>
              <Target size={18} />
            </button>
            <button onClick={() => setView('journal')} className="glass" style={{ width: '40px', height: '40px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: view === 'journal' ? '#fff' : 'rgba(255,255,255,0.5)', background: view === 'journal' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)' }}>
              <BookOpen size={18} />
            </button>
            <button onClick={() => setView('insights')} className="glass" style={{ width: '40px', height: '40px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: view === 'insights' ? '#fff' : 'rgba(255,255,255,0.5)', background: view === 'insights' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)' }}>
              <Brain size={18} />
            </button>
            <button onClick={() => setView('stats')} className="glass" style={{ width: '40px', height: '40px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: view === 'stats' ? '#fff' : 'rgba(255,255,255,0.5)', background: view === 'stats' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)' }}>
              <TrendingUp size={18} />
            </button>
            <button onClick={() => setSettingsOpen(true)} className="glass" style={{ width: '40px', height: '40px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'rgba(255,255,255,0.5)', background: 'rgba(255,255,255,0.04)' }}>
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* Mission banner */}
        {userProfile?.vision && (
          <div className="glass" style={{ borderRadius: '14px', padding: '10px 14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Target size={14} color="rgba(255,255,255,0.5)" />
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)', fontWeight: '500', flex: 1, letterSpacing: '-0.2px' }}>
              {userProfile.vision}
            </div>
          </div>
        )}
        
        {/* Why Now banner — smaller, intimate, click to expand */}
        {userProfile?.whyNow && (
          <div style={{ 
            borderRadius: '12px', 
            padding: '8px 14px', 
            marginBottom: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '10px',
            background: 'rgba(255, 107, 157, 0.06)',
            border: '1px solid rgba(255, 107, 157, 0.15)'
          }}>
            <Heart size={12} color="rgba(255, 107, 157, 0.7)" />
            <div style={{ 
              fontSize: '11px', 
              color: 'rgba(255,255,255,0.6)', 
              fontWeight: '500', 
              flex: 1, 
              letterSpacing: '-0.1px',
              fontStyle: 'italic',
              lineHeight: '1.4'
            }}>
              "{userProfile.whyNow}"
            </div>
          </div>
        )}

        {view === 'home' && (
          <div style={{ animation: 'slideIn 0.4s ease-out' }}>
            <div className="glass-strong" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setBuddyEyesFollow({ x: ((e.clientX - r.left) / r.width - 0.5) * 4, y: ((e.clientY - r.top) / r.height - 0.5) * 3 }); }} onMouseLeave={() => setBuddyEyesFollow({ x: 0, y: 0 })} style={{ borderRadius: '32px', padding: '28px 20px 24px', marginBottom: '16px', position: 'relative', overflow: 'hidden', minHeight: '340px' }}>
              <div style={{ position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', width: '300px', height: '300px', background: `radial-gradient(circle, ${currentMood.color}50 0%, transparent 70%)`, filter: 'blur(40px)', animation: 'pulseGlow 4s ease-in-out infinite', transition: 'background 1.5s' }} />
              <div style={{ position: 'absolute', top: '16px', left: '16px', padding: '6px 12px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '999px', fontSize: '11px', fontWeight: '700', zIndex: 2 }}>LVL {level}</div>
              <div style={{ position: 'absolute', top: '16px', right: '16px', padding: '6px 12px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '999px', fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.8)', zIndex: 2 }}>{totalXP} XP</div>

              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '32px', marginBottom: '16px', position: 'relative', minHeight: '200px' }}>
                {mood === 'hyped' && (
                  <>
                    <div style={{ position: 'absolute', top: '50%', left: '50%', width: '10px', height: '10px', background: '#FFA94D', borderRadius: '50%', boxShadow: '0 0 16px #FFA94D', animation: 'orbitParticle 3s linear infinite' }} />
                    <div style={{ position: 'absolute', top: '50%', left: '50%', width: '8px', height: '8px', background: '#FF6B9D', borderRadius: '50%', boxShadow: '0 0 16px #FF6B9D', animation: 'orbitParticle 3s linear infinite 1s' }} />
                    <div style={{ position: 'absolute', top: '50%', left: '50%', width: '9px', height: '9px', background: '#A78BFA', borderRadius: '50%', boxShadow: '0 0 16px #A78BFA', animation: 'orbitParticle 3s linear infinite 2s' }} />
                  </>
                )}
                {buddyMessage && (<div style={{ position: 'absolute', top: '0px', right: '15%', padding: '10px 16px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '18px 18px 18px 4px', fontSize: '13px', fontWeight: '600', animation: 'msgFloat 2.5s ease-out forwards', zIndex: 3, whiteSpace: 'nowrap' }}>{buddyMessage}</div>)}
                <div onClick={() => { handleBuddyTap(); window.dispatchEvent(new Event('schwabbel-tap')); }} style={{ cursor: 'pointer', transform: `scale(${buddyScale})`, filter: isStreakUnlocked('golden-aura', streak, longestStreak) ? `drop-shadow(0 0 30px #FFD700) drop-shadow(0 20px 40px #FFA94D80)` : `drop-shadow(0 20px 40px ${currentMood.color}70)`, position: 'relative', zIndex: 2, userSelect: 'none' }}>
                  <Buddy color={currentMood.color} mood={mood} hasMuscles={hasMuscles} hasGlasses={hasGlasses} hasCrown={hasCrown} eyeOffset={buddyEyesFollow} weekProgress={weekProgress} openQuestsToday={dayQuests.length - dayCompleted} streakJustBroken={false} />
                </div>
              </div>
              <div style={{ textAlign: 'center', fontSize: '14px', fontWeight: '600', color: 'rgba(255,255,255,0.9)', marginBottom: '16px', minHeight: '20px' }}>{currentMood.msg}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>
                <span>Nächstes Level</span>
                <span>{xpInLevel} / 500</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '999px', overflow: 'hidden', position: 'relative' }}>
                <div style={{ height: '100%', width: `${xpProgress}%`, background: `linear-gradient(90deg, ${currentMood.color} 0%, #FFD700 100%)`, borderRadius: '999px', transition: 'width 0.8s', boxShadow: `0 0 20px ${currentMood.color}`, position: 'relative', overflow: 'hidden' }}>
                  <div className="xp-bar-shimmer" />
                </div>
              </div>
            </div>

            {/* Streak */}
            <div className="glass-strong" style={{ borderRadius: '24px', padding: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '14px', background: streak > 0 ? 'linear-gradient(135deg, rgba(255, 107, 157, 0.12), rgba(255, 169, 77, 0.08))' : undefined, border: streak > 0 ? '1px solid rgba(255, 107, 157, 0.25)' : undefined }}>
              <div style={{ width: '54px', height: '54px', borderRadius: '16px', background: streak > 0 ? 'linear-gradient(135deg, #FF6B9D, #FFA94D)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: streak > 0 ? 'fireFlicker 1.5s ease-in-out infinite' : 'none' }}>
                <Flame size={26} color={streak > 0 ? '#fff' : 'rgba(255,255,255,0.4)'} strokeWidth={2.5} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.5px', marginBottom: '2px' }}>STREAK</div>
                <div style={{ fontSize: '24px', fontWeight: '800', letterSpacing: '-1px', lineHeight: '1' }}>
                  {streak} <span style={{ fontSize: '14px', fontWeight: '600', color: 'rgba(255,255,255,0.5)' }}>{streak === 1 ? 'Tag' : 'Tage'}</span>
                </div>
                {longestStreak > streak && (<div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', fontWeight: '500', marginTop: '4px' }}>Rekord: {longestStreak}</div>)}
              </div>
              {streakFreezes > 0 && (<div style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '8px 12px', background: 'rgba(78, 205, 196, 0.15)', border: '1px solid rgba(78, 205, 196, 0.3)', borderRadius: '10px' }}><Shield size={14} color="#4ECDC4" /><span style={{ fontSize: '12px', fontWeight: '700', color: '#4ECDC4' }}>{streakFreezes}</span></div>)}
            </div>

            {/* WEEKLY BOSS CHALLENGE */}
            {weeklyBoss && (() => {
              const isCompleted = bossCompleted === weeklyBoss.weekKey;
              const isAccepted = bossAccepted === weeklyBoss.weekKey;
              return (
                <div className="glass-strong" style={{
                  borderRadius: '24px', padding: '18px', marginBottom: '16px',
                  position: 'relative', overflow: 'hidden',
                  background: isCompleted 
                    ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.15), rgba(78, 205, 196, 0.08))'
                    : isAccepted
                    ? 'linear-gradient(135deg, rgba(167, 139, 250, 0.15), rgba(255, 107, 157, 0.08))'
                    : 'linear-gradient(135deg, rgba(255, 215, 0, 0.12), rgba(255, 107, 157, 0.08))',
                  border: isCompleted 
                    ? '1px solid rgba(52, 211, 153, 0.35)'
                    : isAccepted
                    ? '1px solid rgba(167, 139, 250, 0.35)'
                    : '1px solid rgba(255, 215, 0, 0.3)',
                }}>
                  <div style={{
                    position: 'absolute', top: '-30px', right: '-30px',
                    width: '120px', height: '120px',
                    background: isCompleted 
                      ? 'radial-gradient(circle, rgba(52, 211, 153, 0.2) 0%, transparent 70%)'
                      : isAccepted
                      ? 'radial-gradient(circle, rgba(167, 139, 250, 0.2) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(255, 215, 0, 0.2) 0%, transparent 70%)',
                    filter: 'blur(20px)'
                  }} />
                  <div style={{ position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ fontSize: '10px', fontWeight: '700', letterSpacing: '2px', color: isCompleted ? '#34D399' : isAccepted ? '#A78BFA' : '#FFD700' }}>
                        ⚔ WOCHEN-BOSS {isAccepted && !isCompleted && '· AKTIV'}
                      </div>
                      <div style={{ fontSize: '11px', fontWeight: '700', color: isCompleted ? '#34D399' : isAccepted ? '#A78BFA' : '#FFD700', padding: '4px 10px', background: isCompleted ? 'rgba(52, 211, 153, 0.15)' : isAccepted ? 'rgba(167, 139, 250, 0.15)' : 'rgba(255, 215, 0, 0.15)', borderRadius: '999px' }}>
                        +{weeklyBoss.xp} XP
                      </div>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '6px' }}>
                      {weeklyBoss.label}
                    </div>
                    <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.4', marginBottom: '12px' }}>
                      {weeklyBoss.description}
                    </div>
                    
                    {/* Different button states */}
                    {!isAccepted && !isCompleted && (
                      <button onClick={handleBossAccept} style={{
                        width: '100%', padding: '12px',
                        background: 'linear-gradient(135deg, #FFD700, #FFA94D)',
                        border: 'none', borderRadius: '14px',
                        color: '#1a0b2e',
                        fontSize: '13px', fontWeight: '800', letterSpacing: '-0.2px',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                      }}>
                        Challenge annehmen
                      </button>
                    )}
                    
                    {isAccepted && !isCompleted && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={handleBossRetract} style={{
                          flex: '0 0 auto', padding: '12px 16px',
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          borderRadius: '14px',
                          color: 'rgba(255,255,255,0.6)',
                          fontSize: '13px', fontWeight: '600',
                          cursor: 'pointer'
                        }}>
                          Abbrechen
                        </button>
                        <button onClick={handleBossOpenProof} style={{
                          flex: 1, padding: '12px',
                          background: 'linear-gradient(135deg, #A78BFA, #FF6B9D)',
                          border: 'none', borderRadius: '14px',
                          color: '#fff',
                          fontSize: '13px', fontWeight: '800', letterSpacing: '-0.2px',
                          cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                        }}>
                          Ich hab's geschafft
                        </button>
                      </div>
                    )}
                    
                    {isCompleted && (
                      <button onClick={handleBossUncheck} style={{
                        width: '100%', padding: '12px',
                        background: 'rgba(52, 211, 153, 0.15)',
                        border: '1px solid rgba(52, 211, 153, 0.3)',
                        borderRadius: '14px',
                        color: '#34D399',
                        fontSize: '13px', fontWeight: '800', letterSpacing: '-0.2px',
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                      }}>
                        <Check size={14} strokeWidth={3} /> Boss besiegt!
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* TINY HABITS — daily quick wins */}
            {tinyHabits.length > 0 && (
              <div className="glass" style={{ borderRadius: '20px', padding: '14px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '1px', color: 'rgba(255,255,255,0.6)' }}>
                    ⚡ TÄGLICHE MINI-QUESTS
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.5)' }}>
                    {tinyHabits.filter(h => tinyCompleted[`${h.id}_${getTodayKey()}`]).length} / {tinyHabits.length}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {tinyHabits.map(habit => {
                    const Icon = ICON_LIBRARY[habit.iconName] || Target;
                    const key = `${habit.id}_${getTodayKey()}`;
                    const isDone = !!tinyCompleted[key];
                    return (
                      <button key={habit.id} onClick={() => handleTinyToggle(habit)} style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        background: isDone ? 'rgba(52, 211, 153, 0.08)' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${isDone ? 'rgba(52, 211, 153, 0.25)' : 'rgba(255,255,255,0.05)'}`,
                        borderRadius: '12px', padding: '10px 12px',
                        cursor: 'pointer', color: '#fff',
                        textAlign: 'left', width: '100%'
                      }}>
                        <div style={{
                          width: '28px', height: '28px', borderRadius: '8px',
                          background: isDone ? 'linear-gradient(135deg, #34D399, #10B981)' : 'rgba(255,255,255,0.05)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                        }}>
                          {isDone ? <Check size={14} color="#fff" strokeWidth={3} /> : <Icon size={14} color="rgba(255,255,255,0.7)" />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '13px', fontWeight: '600', color: isDone ? 'rgba(255,255,255,0.6)' : '#fff', textDecoration: isDone ? 'line-through' : 'none' }}>
                            {habit.label}
                          </div>
                          <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.45)' }}>
                            {habit.sub}
                          </div>
                        </div>
                        <div style={{
                          fontSize: '11px', fontWeight: '700',
                          color: isDone ? '#34D399' : 'rgba(255,255,255,0.5)'
                        }}>
                          {isDone ? '✓' : `+${habit.xp}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Day selector */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', marginBottom: '16px' }}>
              {Object.entries(days).map(([key, day]) => {
                const dQuests = allQuests[key] || [];
                const allDone = dQuests.length > 0 && dQuests.every(q => completed[q.id]);
                const someDone = dQuests.some(q => completed[q.id]);
                const isActive = activeDay === key;
                const isToday = key === todayDayKey;
                return (
                  <button key={key} onClick={() => { setActiveDay(key); vibrate(15); }} className="glass" style={{ aspectRatio: '1', borderRadius: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', background: isActive ? day.gradient : 'rgba(255,255,255,0.04)', border: isActive ? `1px solid ${day.accent}` : (allDone ? '1px solid rgba(52, 211, 153, 0.4)' : isToday ? '1px solid rgba(255,255,255,0.25)' : '1px solid rgba(255,255,255,0.08)'), fontWeight: '700', fontSize: '14px', position: 'relative', transform: isActive ? 'scale(1.08)' : 'scale(1)', boxShadow: isActive ? `0 8px 24px ${day.accent}50` : 'none' }}>
                    {day.label}
                    {someDone && !isActive && (<div style={{ width: '4px', height: '4px', borderRadius: '50%', background: allDone ? '#34D399' : day.accent, marginTop: '2px' }} />)}
                    {isToday && !isActive && !someDone && (<div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#fff', marginTop: '2px' }} />)}
                  </button>
                );
              })}
            </div>

            {/* Active day */}
            <div key={activeDay} className="glass-strong" style={{ borderRadius: '28px', padding: '22px', marginBottom: '12px', animation: 'slideIn 0.3s ease-out' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: isFutureDay(activeDay) ? '12px' : '18px' }}>
                <div>
                  <div style={{ fontSize: '24px', fontWeight: '700', letterSpacing: '-0.8px' }}>{days[activeDay].name}</div>
                  {isFutureDay(activeDay) && (
                    <div style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                      Vorschau · noch gesperrt
                    </div>
                  )}
                </div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: 'rgba(255,255,255,0.6)', padding: '8px 14px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.08)' }}>{dayCompleted} / {dayTotal}</div>
              </div>
              {isFutureDay(activeDay) && (
                <div style={{
                  background: 'rgba(167, 139, 250, 0.08)',
                  border: '1px solid rgba(167, 139, 250, 0.2)',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  marginBottom: '16px',
                  display: 'flex', alignItems: 'center', gap: '10px'
                }}>
                  <Shield size={14} color="#A78BFA" />
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.75)', fontWeight: '500', lineHeight: '1.4' }}>
                    Quests sind abhakbar, sobald der Tag da ist. Kein Vorspulen.
                  </div>
                </div>
              )}
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden', marginBottom: '18px' }}>
                <div style={{ height: '100%', width: `${dayProgress}%`, background: days[activeDay].gradient, borderRadius: '999px', transition: 'width 0.6s', boxShadow: `0 0 12px ${days[activeDay].accent}` }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {dayQuests.length === 0 ? (
                  <div style={{ padding: '30px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                    Keine Quests für diesen Tag. Füg eigene hinzu!
                  </div>
                ) : dayQuests.map((quest) => {
                  const Icon = ICON_LIBRARY[quest.iconName] || Target;
                  const isDone = completed[quest.id];
                  const isLocked = isFutureDay(activeDay) && !isDone;
                  return (
                    <div key={quest.id} style={{ position: 'relative' }}>
                      <button onClick={(e) => handleQuestClick(quest, e)} className="quest-item" style={{ display: 'flex', alignItems: 'center', gap: '14px', background: isDone ? 'rgba(52, 211, 153, 0.08)' : isLocked ? 'rgba(255,255,255,0.015)' : 'rgba(255,255,255,0.03)', border: `1px solid ${isDone ? 'rgba(52, 211, 153, 0.25)' : isLocked ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.06)'}`, borderRadius: '18px', padding: '14px', paddingRight: quest.isCustom ? '44px' : '14px', cursor: isLocked ? 'not-allowed' : 'pointer', width: '100%', textAlign: 'left', color: '#fff', opacity: isLocked ? 0.45 : 1, transition: 'opacity 0.3s' }}>
                        <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: isDone ? 'linear-gradient(135deg, #34D399, #10B981)' : isLocked ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.4s', boxShadow: isDone ? '0 4px 16px rgba(52, 211, 153, 0.4)' : 'none' }}>
                          {isDone ? <Check size={20} color="#fff" strokeWidth={3} /> : isLocked ? <Shield size={18} color="rgba(255,255,255,0.4)" /> : <Icon size={20} color={days[activeDay].accent} />}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '15px', fontWeight: '600', letterSpacing: '-0.3px', color: isDone ? 'rgba(255,255,255,0.6)' : '#fff', textDecoration: isDone ? 'line-through' : 'none', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {quest.label}
                            {quest.isCustom && (<span style={{ fontSize: '9px', fontWeight: '700', padding: '2px 6px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', color: 'rgba(255,255,255,0.6)' }}>CUSTOM</span>)}
                          </div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', fontWeight: '500' }}>{quest.sub} · {quest.time}</div>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: '700', color: isDone ? '#34D399' : isLocked ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.7)', padding: '6px 10px', background: isDone ? 'rgba(52, 211, 153, 0.1)' : 'rgba(255,255,255,0.06)', borderRadius: '999px', whiteSpace: 'nowrap' }}>{isDone ? '✓' : isLocked ? '🔒' : `+${quest.xp}`}</div>
                      </button>
                      {quest.isCustom && (<button onClick={(e) => { e.stopPropagation(); handleDeleteQuest(quest.id); }} style={{ position: 'absolute', top: '50%', right: '14px', transform: 'translateY(-50%)', width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#EF4444', cursor: 'pointer', zIndex: 2 }}><Trash2 size={12} /></button>)}
                    </div>
                  );
                })}
              </div>
            </div>

            <button onClick={() => setAddQuestModal(true)} className="glass" style={{ width: '100%', borderRadius: '18px', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '13px', fontWeight: '600', border: `1px dashed ${days[activeDay].accent}60` }}>
              <Plus size={16} />Eigene Aufgabe hinzufügen
            </button>
          </div>
        )}

        {view === 'journal' && (() => {
          // Filter logic
          const todayKey = getTodayKey();
          const thisWeekKey = getWeekKey();
          const filteredLogs = recentLogs.filter(([key, log]) => {
            // Text search
            if (journalSearch.trim()) {
              const q = journalSearch.toLowerCase();
              const matchesLabel = log.questLabel?.toLowerCase().includes(q);
              const matchesNote = log.note?.toLowerCase().includes(q);
              if (!matchesLabel && !matchesNote) return false;
            }
            // Category filter
            if (journalFilter === 'all') return true;
            if (journalFilter === 'this-week') {
              return getWeekKey(new Date(log.timestamp)) === thisWeekKey;
            }
            if (journalFilter === 'gym') {
              return key.includes('-gym') || key.includes('fit-') || key.includes('strength-') || key.includes('cardio-') || log.questLabel?.toLowerCase().includes('gym') || log.questLabel?.toLowerCase().includes('training') || log.questLabel?.toLowerCase().includes('push') || log.questLabel?.toLowerCase().includes('pull') || log.questLabel?.toLowerCase().includes('leg');
            }
            if (journalFilter === 'content') {
              return key.includes('content-') || key.includes('c-') || log.questLabel?.toLowerCase().includes('content') || log.questLabel?.toLowerCase().includes('posten') || log.questLabel?.toLowerCase().includes('posting');
            }
            if (journalFilter === 'boss') {
              return key.startsWith('boss-') || log.questLabel?.includes('BOSS');
            }
            if (journalFilter === 'milestone') {
              return key.startsWith('milestone_') || log.questLabel?.includes('MEILENSTEIN');
            }
            return true;
          });

          return (
          <div style={{ animation: 'slideIn 0.4s ease-out' }}>
            <div className="glass-strong" style={{ borderRadius: '28px', padding: '24px', marginBottom: '12px' }}>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: '500', marginBottom: '8px' }}>Dein Journal</div>
              <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>
                {filteredLogs.length} {filteredLogs.length === 1 ? 'Eintrag' : 'Einträge'}
                {(journalFilter !== 'all' || journalSearch.trim()) && (
                  <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', fontWeight: '500' }}>
                    {' '}/ {recentLogs.length} total
                  </span>
                )}
              </div>
            </div>

            {/* SEARCH BAR */}
            <div style={{ marginBottom: '10px', position: 'relative' }}>
              <input
                type="text"
                value={journalSearch}
                onChange={(e) => setJournalSearch(e.target.value)}
                placeholder="Suchen…"
                style={{
                  width: '100%', background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '14px', padding: '12px 40px 12px 14px',
                  color: '#fff', fontSize: '14px', fontFamily: 'inherit',
                  outline: 'none', boxSizing: 'border-box'
                }}
              />
              {journalSearch && (
                <button onClick={() => setJournalSearch('')} style={{
                  position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)',
                  width: '28px', height: '28px', borderRadius: '8px',
                  background: 'rgba(255,255,255,0.08)', border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'rgba(255,255,255,0.7)', cursor: 'pointer'
                }}>
                  <X size={14} />
                </button>
              )}
            </div>

            {/* FILTER CHIPS */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', overflowX: 'auto', paddingBottom: '4px', WebkitOverflowScrolling: 'touch' }}>
              {[
                { id: 'all', label: 'Alle', emoji: '📋' },
                { id: 'this-week', label: 'Diese Woche', emoji: '📅' },
                { id: 'gym', label: 'Gym', emoji: '💪' },
                { id: 'content', label: 'Content', emoji: '📱' },
                { id: 'boss', label: 'Bosses', emoji: '⚔️' },
                { id: 'milestone', label: 'Meilensteine', emoji: '🎯' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setJournalFilter(f.id)}
                  style={{
                    padding: '8px 14px',
                    background: journalFilter === f.id 
                      ? 'linear-gradient(135deg, #A78BFA, #FF6B9D)' 
                      : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${journalFilter === f.id ? '#A78BFA' : 'rgba(255,255,255,0.08)'}`,
                    borderRadius: '999px',
                    color: '#fff',
                    fontSize: '12px', fontWeight: '700',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    fontFamily: 'inherit'
                  }}
                >
                  {f.emoji} {f.label}
                </button>
              ))}
            </div>

            {filteredLogs.length === 0 ? (
              <div className="glass" style={{ borderRadius: '24px', padding: '40px 20px', textAlign: 'center' }}>
                <BookOpen size={32} color="rgba(255,255,255,0.3)" style={{ marginBottom: '12px' }} />
                <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)' }}>
                  {recentLogs.length === 0 
                    ? 'Noch keine Einträge. Schließ deine erste Quest ab!'
                    : 'Keine Einträge passen zum Filter.'}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {filteredLogs.map(([key, log]) => {
                  const date = new Date(log.timestamp);
                  const isBoss = key.startsWith('boss-');
                  const isMilestone = key.startsWith('milestone_');
                  const borderColor = isMilestone ? '#FFD700' : isBoss ? '#A78BFA' : '#34D399';
                  return (
                    <div key={key} className="glass" style={{ borderRadius: '20px', padding: '16px', borderLeft: `3px solid ${borderColor}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div style={{ fontSize: '15px', fontWeight: '700' }}>{log.questLabel}</div>
                        <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>{date.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: 'short' })} · {date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</div>
                      </div>
                      {log.note && (<div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)', lineHeight: '1.5', marginBottom: log.photo ? '10px' : '0', whiteSpace: 'pre-wrap' }}>{log.note}</div>)}
                      {log.photo && (<img src={log.photo} alt="" style={{ width: '100%', maxHeight: '180px', objectFit: 'cover', borderRadius: '12px', display: 'block' }} />)}
                      <div style={{ marginTop: '8px', fontSize: '11px', color: borderColor, fontWeight: '700' }}>+{log.xp} XP</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          );
        })()}

        {view === 'insights' && (() => {
          // Check if unlocked
          if (!isUnlocked('insights', startDate)) {
            const daysLeft = UNLOCKS.find(u => u.id === 'insights').days - getDaysSinceStart(startDate);
            return (
              <div style={{ animation: 'slideIn 0.4s ease-out' }}>
                <div className="glass-strong" style={{ borderRadius: '28px', padding: '40px 24px', textAlign: 'center' }}>
                  <div style={{ 
                    width: '80px', height: '80px', 
                    borderRadius: '50%',
                    background: 'rgba(167, 139, 250, 0.15)',
                    border: '2px solid rgba(167, 139, 250, 0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 20px'
                  }}>
                    <Shield size={36} color="#A78BFA" />
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: '800', letterSpacing: '2px', color: '#A78BFA', marginBottom: '8px' }}>
                    NOCH GESPERRT
                  </div>
                  <div style={{ fontSize: '22px', fontWeight: '800', letterSpacing: '-0.5px', marginBottom: '12px' }}>
                    Insights freischalten
                  </div>
                  <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.5', marginBottom: '20px' }}>
                    Die App braucht ein paar Tage Daten bevor sie sinnvolle Muster erkennen kann.
                  </div>
                  <div style={{ 
                    padding: '16px',
                    background: 'rgba(167, 139, 250, 0.1)',
                    border: '1px solid rgba(167, 139, 250, 0.25)',
                    borderRadius: '14px',
                    fontSize: '16px', fontWeight: '700', color: '#A78BFA'
                  }}>
                    Noch {daysLeft} {daysLeft === 1 ? 'Tag' : 'Tage'}
                  </div>
                </div>
              </div>
            );
          }
          const insights = analyzeInsights(questLogs, weekHistory, startDate, streak, longestStreak, userProfile, completed, totals, lifetimeXP, questHistory);
          return (
          <div style={{ animation: 'slideIn 0.4s ease-out' }}>
            <div className="glass-strong" style={{ borderRadius: '28px', padding: '24px', marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: '500', marginBottom: '8px' }}>
                🧠 Insights
              </div>
              <div style={{ fontSize: '24px', fontWeight: '700', letterSpacing: '-0.8px', marginBottom: '4px' }}>
                Muster die die App erkennt
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.5' }}>
                Basierend auf deinen Daten — alles lokal, nichts wird irgendwo hingeschickt.
              </div>
            </div>

            {insights.length === 0 || insights[0].type === 'empty' ? (
              <div className="glass" style={{ borderRadius: '24px', padding: '40px 20px', textAlign: 'center' }}>
                <Brain size={36} color="rgba(255,255,255,0.3)" style={{ marginBottom: '14px' }} />
                <div style={{ fontSize: '15px', fontWeight: '600', marginBottom: '6px' }}>
                  {insights[0]?.title || 'Noch keine Daten'}
                </div>
                <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: '1.5' }}>
                  {insights[0]?.desc || 'Schließ ein paar Quests ab, dann tauchen hier Muster auf.'}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {insights.map((insight, i) => (
                  <div key={i} className="glass" style={{ 
                    borderRadius: '20px', 
                    padding: '18px', 
                    borderLeft: `3px solid ${insight.accent}`,
                    background: `linear-gradient(135deg, ${insight.accent}10, transparent)`
                  }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'flex-start', 
                      marginBottom: '8px',
                      gap: '12px'
                    }}>
                      <div style={{ fontSize: '15px', fontWeight: '700', letterSpacing: '-0.3px', flex: 1 }}>
                        {insight.title}
                      </div>
                      <div style={{ 
                        fontSize: '13px', 
                        fontWeight: '800', 
                        color: insight.accent, 
                        padding: '4px 10px', 
                        background: `${insight.accent}15`, 
                        borderRadius: '999px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}>
                        {insight.value}
                      </div>
                    </div>
                    <div style={{ 
                      fontSize: '13px', 
                      color: 'rgba(255,255,255,0.75)', 
                      lineHeight: '1.5' 
                    }}>
                      {insight.desc}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ 
              marginTop: '20px',
              padding: '14px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '14px',
              fontSize: '11px',
              color: 'rgba(255,255,255,0.4)',
              textAlign: 'center',
              lineHeight: '1.5'
            }}>
              Insights werden täglich neu berechnet basierend auf deinen Quests, Notizen und Journal-Einträgen.<br/>
              Je mehr du nutzt, desto präziser werden sie.
            </div>
          </div>
          );
        })()}

        {view === 'stats' && (
          <div style={{ animation: 'slideIn 0.4s ease-out' }}>
            <div className="glass-strong" style={{ borderRadius: '28px', padding: '24px', marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: '500', marginBottom: '16px' }}>Gesamt</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontWeight: '600', marginBottom: '4px' }}>TOTAL XP</div>
                  <div style={{ fontSize: '28px', fontWeight: '800' }}>{lifetimeXP}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontWeight: '600', marginBottom: '4px' }}>QUESTS</div>
                  <div style={{ fontSize: '28px', fontWeight: '800' }}>{totals.quests || 0}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontWeight: '600', marginBottom: '4px' }}>REKORD STREAK</div>
                  <div style={{ fontSize: '28px', fontWeight: '800', color: '#FFD700' }}>{longestStreak}</div>
                </div>
                <div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontWeight: '600', marginBottom: '4px' }}>LEVEL</div>
                  <div style={{ fontSize: '28px', fontWeight: '800', color: currentMood.color }}>{level}</div>
                </div>
              </div>
            </div>
            
            {/* 8-WEEK CHART — locked until day 7 */}
            {!isUnlocked('stats-chart', startDate) && (
              <div className="glass" style={{ 
                borderRadius: '24px', padding: '20px', marginBottom: '16px',
                border: '1px dashed rgba(78, 205, 196, 0.3)',
                background: 'rgba(78, 205, 196, 0.04)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <Shield size={16} color="#4ECDC4" />
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#4ECDC4' }}>
                    8-Wochen-Chart
                  </div>
                  <div style={{ marginLeft: 'auto', fontSize: '11px', fontWeight: '700', color: '#4ECDC4', padding: '3px 8px', background: 'rgba(78, 205, 196, 0.15)', borderRadius: '999px' }}>
                    {UNLOCKS.find(u => u.id === 'stats-chart').days - getDaysSinceStart(startDate)}d
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.4' }}>
                  Freigeschaltet nach 7 Tagen. Dann siehst du hier deinen Fortschritt über die letzten 8 Wochen.
                </div>
              </div>
            )}
            
            <div className="glass" style={{ borderRadius: '24px', padding: '20px', marginBottom: '16px' }}>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: '600', marginBottom: '16px' }}>Fortschritt pro Tag</div>
              {Object.entries(days).map(([key, day]) => {
                const dQuests = allQuests[key] || [];
                const dDone = dQuests.filter(q => completed[q.id]).length;
                const dTotal = dQuests.length;
                const pct = dTotal > 0 ? (dDone / dTotal) * 100 : 0;
                return (
                  <div key={key} style={{ marginBottom: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '500', marginBottom: '6px' }}>
                      <span>{day.name}</span>
                      <span style={{ color: 'rgba(255,255,255,0.6)' }}>{dDone}/{dTotal}</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: day.gradient, borderRadius: '999px', transition: 'width 0.6s' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== ONBOARDING COMPONENT =====
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [goalDetails, setGoalDetails] = useState({});
  const [goalExperience, setGoalExperience] = useState({}); // { goalId: 'beginner'|'intermediate'|'advanced' }
  const [productiveTime, setProductiveTime] = useState('');
  const [horizon, setHorizon] = useState('');
  const [vision, setVision] = useState('');
  const [routine, setRoutine] = useState(JSON.parse(JSON.stringify(DEFAULT_ROUTINE)));
  const [editingDay, setEditingDay] = useState('mo');
  
  // NEW: deeper profile questions
  const [lifePhase, setLifePhase] = useState(''); // student/working/parent/transition
  const [energyLevel, setEnergyLevel] = useState(5); // 1-10
  const [blocker, setBlocker] = useState(''); // stress/time/motivation/health/money
  const [whyNow, setWhyNow] = useState(''); // freetext
  const [tone, setTone] = useState(''); // hard/supportive/neutral

  // 5 extra steps: lifePhase, energy, blocker, whyNow, tone
  // Plus goalExperience replaces one screen
  const totalSteps = 6 + selectedGoals.length + 5; // extended

  const handleFinish = () => {
    const profile = { 
      name, goals: selectedGoals, goalDetails, goalExperience,
      productiveTime, horizon, vision, routine,
      lifePhase, energyLevel, blocker, whyNow, tone
    };
    const rawQuests = { mo: [], di: [], mi: [], do: [], fr: [], sa: [], so: [] };
    selectedGoals.forEach(goalId => {
      const detail = goalDetails[goalId];
      const experience = goalExperience[goalId] || 'intermediate';
      const generated = buildQuestsForGoal(goalId, detail, productiveTime, experience);
      generated.forEach(({ day, quest }) => {
        if (!rawQuests[day]) rawQuests[day] = [];
        rawQuests[day].push(quest);
      });
    });
    const quests = {};
    Object.keys(rawQuests).forEach(day => {
      quests[day] = scheduleQuestsForDay(rawQuests[day], routine[day]);
    });
    onComplete(profile, quests);
  };

  const progressPct = ((step + 1) / totalSteps) * 100;

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff', fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif", position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'fixed', top: '-20%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(255, 107, 157, 0.25) 0%, transparent 60%)', filter: 'blur(80px)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '-10%', right: '-20%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(167, 139, 250, 0.2) 0%, transparent 60%)', filter: 'blur(100px)', pointerEvents: 'none' }} />

      <style>{`
        @keyframes slideInOnboard { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .onboard-btn { transition: all 0.2s; cursor: pointer; font-family: inherit; }
        .onboard-btn:active { transform: scale(0.97); }
        textarea::placeholder, input::placeholder { color: rgba(255,255,255,0.3); }
        .glass-onb { background: rgba(255, 255, 255, 0.04); backdrop-filter: blur(20px); border: 1px solid rgba(255, 255, 255, 0.08); }
      `}</style>

      <div style={{ maxWidth: '440px', margin: '0 auto', padding: '40px 20px', position: 'relative', zIndex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Progress bar */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '11px', color: 'rgba(255,255,255,0.5)', fontWeight: '600' }}>
            <span>Schritt {step + 1} / {totalSteps}</span>
            <span>{Math.round(progressPct)}%</span>
          </div>
          <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progressPct}%`, background: 'linear-gradient(90deg, #FF6B9D, #A78BFA, #4ECDC4)', borderRadius: '999px', transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }} />
          </div>
        </div>

        <div style={{ flex: 1, animation: 'slideInOnboard 0.3s ease-out' }} key={step}>
          {/* STEP 0: Welcome + Name */}
          {step === 0 && (
            <div>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>👋</div>
              <div style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '-1.5px', marginBottom: '12px', lineHeight: '1.1' }}>Willkommen bei Grind Quest</div>
              <div style={{ fontSize: '15px', color: 'rgba(255,255,255,0.6)', lineHeight: '1.5', marginBottom: '32px' }}>
                Dein Buddy begleitet dich auf deiner Mission. Lass uns deinen Plan bauen — dauert 2 Minuten.
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)', fontWeight: '600', marginBottom: '8px' }}>Wie heißt du?</div>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Dein Name oder Nickname" style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '14px 16px', color: '#fff', fontSize: '16px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }} />
            </div>
          )}

          {/* STEP 1: Select goals */}
          {step === 1 && (
            <div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Was willst du erreichen?</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Wähle 2-5 Bereiche. Weniger ist mehr.</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {Object.values(GOALS).map(goal => {
                  const isSelected = selectedGoals.includes(goal.id);
                  return (
                    <button key={goal.id} className="onboard-btn" onClick={() => {
                      if (isSelected) setSelectedGoals(selectedGoals.filter(g => g !== goal.id));
                      else if (selectedGoals.length < 5) setSelectedGoals([...selectedGoals, goal.id]);
                    }} style={{ padding: '16px 12px', background: isSelected ? `linear-gradient(135deg, ${goal.color}40, ${goal.color}20)` : 'rgba(255,255,255,0.03)', border: `1px solid ${isSelected ? goal.color : 'rgba(255,255,255,0.08)'}`, borderRadius: '18px', color: '#fff', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '6px', minHeight: '80px' }}>
                      <div style={{ fontSize: '24px' }}>{goal.emoji}</div>
                      <div style={{ fontSize: '13px', fontWeight: '600', letterSpacing: '-0.2px', lineHeight: '1.3' }}>{goal.label}</div>
                    </button>
                  );
                })}
              </div>
              {selectedGoals.length > 0 && (
                <div style={{ marginTop: '16px', fontSize: '12px', color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>
                  {selectedGoals.length} ausgewählt
                </div>
              )}
            </div>
          )}

          {/* STEPS 2...N: Goal details */}
          {step >= 2 && step < 2 + selectedGoals.length && (() => {
            const goalId = selectedGoals[step - 2];
            const goal = GOALS[goalId];
            const currentDetail = goalDetails[goalId];
            return (
              <div>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>{goal.emoji}</div>
                <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>{goal.label}</div>
                <div style={{ fontSize: '16px', color: 'rgba(255,255,255,0.7)', marginBottom: '24px' }}>{goal.detail.q}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {goal.detail.options.map(opt => (
                    <button key={opt.id} className="onboard-btn" onClick={() => setGoalDetails({ ...goalDetails, [goalId]: opt.id })} style={{ padding: '16px 18px', background: currentDetail === opt.id ? `linear-gradient(135deg, ${goal.color}40, ${goal.color}20)` : 'rgba(255,255,255,0.03)', border: `1px solid ${currentDetail === opt.id ? goal.color : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', color: '#fff', fontSize: '15px', fontWeight: '600', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{opt.label}</span>
                      {currentDetail === opt.id && <Check size={18} color={goal.color} />}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* STEP N+1: Productive time */}
          {step === 2 + selectedGoals.length && (
            <div>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>⏰</div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Wann bist du am produktivsten?</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Damit wir Aufgaben zur richtigen Zeit einplanen.</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'morning', label: 'Morgens (6-11 Uhr)', emoji: '🌅' },
                  { id: 'day', label: 'Tagsüber (11-17 Uhr)', emoji: '☀️' },
                  { id: 'evening', label: 'Abends (17-21 Uhr)', emoji: '🌆' },
                  { id: 'night', label: 'Nachts (21+ Uhr)', emoji: '🌙' },
                ].map(opt => (
                  <button key={opt.id} className="onboard-btn" onClick={() => setProductiveTime(opt.id)} style={{ padding: '16px 18px', background: productiveTime === opt.id ? 'linear-gradient(135deg, rgba(167, 139, 250, 0.3), rgba(167, 139, 250, 0.15))' : 'rgba(255,255,255,0.03)', border: `1px solid ${productiveTime === opt.id ? '#A78BFA' : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', color: '#fff', fontSize: '15px', fontWeight: '600', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '20px' }}>{opt.emoji}</span>
                    <span style={{ flex: 1 }}>{opt.label}</span>
                    {productiveTime === opt.id && <Check size={18} color="#A78BFA" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP N+2: Routine / Availability */}
          {step === 3 + selectedGoals.length && (
            <RoutineStep routine={routine} setRoutine={setRoutine} editingDay={editingDay} setEditingDay={setEditingDay} />
          )}

          {/* STEP N+3: Horizon */}
          {step === 4 + selectedGoals.length && (
            <div>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🎯</div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Zeithorizont?</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Über welchen Zeitraum willst du dran bleiben?</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {['3 Monate', '6 Monate', '1 Jahr', 'Länger / Lifestyle'].map(opt => (
                  <button key={opt} className="onboard-btn" onClick={() => setHorizon(opt)} style={{ padding: '16px 18px', background: horizon === opt ? 'linear-gradient(135deg, rgba(255, 107, 157, 0.3), rgba(255, 107, 157, 0.15))' : 'rgba(255,255,255,0.03)', border: `1px solid ${horizon === opt ? '#FF6B9D' : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', color: '#fff', fontSize: '15px', fontWeight: '600', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{opt}</span>
                    {horizon === opt && <Check size={18} color="#FF6B9D" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP N+4: Vision */}
          {step === 5 + selectedGoals.length && (
            <div>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>✨</div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Deine Vision</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Was willst du in {horizon.toLowerCase()} erreicht haben? 1-2 Sätze.</div>
              <textarea value={vision} onChange={(e) => setVision(e.target.value)} placeholder="z.B. Ich habe 10kg abgenommen und fühle mich wieder fit." rows={4} style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '16px', color: '#fff', fontSize: '15px', fontFamily: 'inherit', resize: 'none', outline: 'none', boxSizing: 'border-box', lineHeight: '1.5' }} />
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '8px', textAlign: 'center' }}>
                Dieses Ziel wird oben in der App immer sichtbar sein.
              </div>
            </div>
          )}
          
          {/* STEP N+5: Life Phase */}
          {step === 6 + selectedGoals.length && (
            <div>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🌱</div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>In welcher Phase bist du?</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Dein Alltag formt was für dich realistisch ist.</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'student', label: 'Student*in / in Ausbildung', emoji: '📚' },
                  { id: 'working', label: 'Berufstätig (Vollzeit)', emoji: '💼' },
                  { id: 'part-time', label: 'Teilzeit / Flexibel', emoji: '⏰' },
                  { id: 'parent', label: 'Eltern / Familie zuerst', emoji: '👨‍👩‍👧' },
                  { id: 'transition', label: 'Zwischen Jobs / Neuorientierung', emoji: '🔄' },
                  { id: 'entrepreneur', label: 'Selbstständig / Gründer*in', emoji: '🚀' },
                ].map(opt => (
                  <button key={opt.id} className="onboard-btn" onClick={() => setLifePhase(opt.id)} style={{ padding: '14px 18px', background: lifePhase === opt.id ? 'linear-gradient(135deg, rgba(78, 205, 196, 0.3), rgba(78, 205, 196, 0.15))' : 'rgba(255,255,255,0.03)', border: `1px solid ${lifePhase === opt.id ? '#4ECDC4' : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', color: '#fff', fontSize: '14px', fontWeight: '600', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '20px' }}>{opt.emoji}</span>
                    <span style={{ flex: 1 }}>{opt.label}</span>
                    {lifePhase === opt.id && <Check size={16} color="#4ECDC4" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP N+6: Energy Level */}
          {step === 7 + selectedGoals.length && (
            <div>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>⚡</div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Wie voll ist dein Tank gerade?</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Ehrlich sein. Beeinflusst wie viele Quests realistisch sind.</div>
              
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div style={{ fontSize: '64px', fontWeight: '900', letterSpacing: '-2px', background: 'linear-gradient(135deg, #FF6B9D, #A78BFA, #4ECDC4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: '1' }}>
                  {energyLevel}
                </div>
                <div style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.5)', letterSpacing: '1px', marginTop: '4px' }}>
                  von 10
                </div>
              </div>
              
              <input 
                type="range" 
                min="1" max="10" 
                value={energyLevel} 
                onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
                style={{
                  width: '100%', height: '8px',
                  background: 'linear-gradient(90deg, #FF6B9D, #A78BFA, #4ECDC4)',
                  borderRadius: '999px', outline: 'none',
                  WebkitAppearance: 'none', appearance: 'none',
                  cursor: 'pointer', marginBottom: '16px'
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(255,255,255,0.5)' }}>
                <span>💀 Platt</span>
                <span>😐 OK</span>
                <span>🔥 Voll da</span>
              </div>
              
              <div style={{
                marginTop: '20px', padding: '14px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '14px',
                fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: '1.5'
              }}>
                {energyLevel <= 3 && '⚠️ Niedrige Energie — wir fangen klein an. Mehr kleine Wins, weniger Druck.'}
                {energyLevel >= 4 && energyLevel <= 6 && '👌 Solide Baseline — Standard-Plan wird passen.'}
                {energyLevel >= 7 && '🚀 Hohe Energie — wir können ambitioniert sein. Aber: bleib ehrlich über Zeit.'}
              </div>
            </div>
          )}

          {/* STEP N+7: Blocker */}
          {step === 8 + selectedGoals.length && (
            <div>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>🧱</div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Was hält dich aktuell zurück?</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Kein Urteil. Nur ehrlich.</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'motivation', label: 'Motivation / Dopamin', emoji: '🎮', desc: 'Anfangen ist die Hürde' },
                  { id: 'time', label: 'Zeit / zu viel los', emoji: '⏳', desc: 'Tage sind voll' },
                  { id: 'stress', label: 'Stress / mentale Überlastung', emoji: '😵', desc: 'Kopf zu voll' },
                  { id: 'health', label: 'Körperliche Gesundheit', emoji: '🩹', desc: 'Schmerzen, Müdigkeit, etc.' },
                  { id: 'money', label: 'Finanzielle Sorgen', emoji: '💸', desc: 'Geld drückt' },
                  { id: 'isolation', label: 'Einsamkeit / kein Umfeld', emoji: '🏝️', desc: 'Alleine dran' },
                  { id: 'other', label: 'Etwas anderes / weiß nicht', emoji: '🤷', desc: '' },
                ].map(opt => (
                  <button key={opt.id} className="onboard-btn" onClick={() => setBlocker(opt.id)} style={{ padding: '14px 16px', background: blocker === opt.id ? 'linear-gradient(135deg, rgba(255, 107, 157, 0.25), rgba(255, 107, 157, 0.1))' : 'rgba(255,255,255,0.03)', border: `1px solid ${blocker === opt.id ? '#FF6B9D' : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', color: '#fff', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '20px' }}>{opt.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: '600' }}>{opt.label}</div>
                      {opt.desc && <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>{opt.desc}</div>}
                    </div>
                    {blocker === opt.id && <Check size={16} color="#FF6B9D" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP N+8: Why Now */}
          {step === 9 + selectedGoals.length && (
            <div>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>💭</div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Warum jetzt?</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Was ist das Auslösermoment? Der Satz den du dir selbst sagst.</div>
              <textarea 
                value={whyNow} 
                onChange={(e) => setWhyNow(e.target.value)} 
                placeholder="z.B. Ich bin 28 und merke ich bin unzufrieden. / Ich will meiner Freundin imponieren. / Ich hab's satt jeden Tag müde zu sein. / Mein Spiegel lügt nicht mehr." 
                rows={4} 
                style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '16px', color: '#fff', fontSize: '15px', fontFamily: 'inherit', resize: 'none', outline: 'none', boxSizing: 'border-box', lineHeight: '1.5' }} 
              />
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '8px', textAlign: 'center' }}>
                Zeigt sich bei jedem Meilenstein-Check wieder — damit du dich erinnerst.
              </div>
            </div>
          )}

          {/* STEP N+9: Tone */}
          {step === 10 + selectedGoals.length && (
            <div>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>💬</div>
              <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Wie soll Schwabbel mit dir reden?</div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '24px' }}>Die Ansprache beeinflusst alle Nachrichten in der App.</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { 
                    id: 'hard', 
                    label: 'Hart & direkt', 
                    emoji: '🔥',
                    example: '"Digga, 3 Tage kein Gym. Was machst du?"'
                  },
                  { 
                    id: 'supportive', 
                    label: 'Verständnisvoll & unterstützend', 
                    emoji: '🤗',
                    example: '"Du hast viel auf dem Herzen. Fang klein an, ein Schritt reicht."'
                  },
                  { 
                    id: 'neutral', 
                    label: 'Sachlich & neutral', 
                    emoji: '📊',
                    example: '"Du hast 3 von 5 Quests offen. Schau was du heute schaffst."'
                  },
                  { 
                    id: 'playful', 
                    label: 'Verspielt & humorvoll', 
                    emoji: '🎭',
                    example: '"Yo! Die Quests warten nicht. Aber Netflix auch nicht. Auswahl?"'
                  },
                ].map(opt => (
                  <button key={opt.id} className="onboard-btn" onClick={() => setTone(opt.id)} style={{ padding: '14px 16px', background: tone === opt.id ? 'linear-gradient(135deg, rgba(167, 139, 250, 0.3), rgba(167, 139, 250, 0.15))' : 'rgba(255,255,255,0.03)', border: `1px solid ${tone === opt.id ? '#A78BFA' : 'rgba(255,255,255,0.08)'}`, borderRadius: '16px', color: '#fff', textAlign: 'left', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <span style={{ fontSize: '20px' }}>{opt.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: '700' }}>{opt.label}</div>
                      <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '4px', fontStyle: 'italic' }}>{opt.example}</div>
                    </div>
                    {tone === opt.id && <Check size={16} color="#A78BFA" style={{ flexShrink: 0 }} />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
          {step > 0 && (
            <button className="onboard-btn" onClick={() => setStep(step - 1)} style={{ width: '54px', height: '54px', borderRadius: '16px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowLeft size={20} />
            </button>
          )}
          <button className="onboard-btn" onClick={() => {
            if (step === 0 && !name.trim()) return;
            if (step === 1 && selectedGoals.length === 0) return;
            if (step >= 2 && step < 2 + selectedGoals.length && !goalDetails[selectedGoals[step - 2]]) return;
            if (step === 2 + selectedGoals.length && !productiveTime) return;
            if (step === 4 + selectedGoals.length && !horizon) return;
            if (step === 6 + selectedGoals.length && !lifePhase) return;
            if (step === 8 + selectedGoals.length && !blocker) return;
            if (step === 10 + selectedGoals.length && !tone) return;
            if (step === 10 + selectedGoals.length) { handleFinish(); return; }
            setStep(step + 1);
          }} disabled={
            (step === 0 && !name.trim()) ||
            (step === 1 && selectedGoals.length === 0) ||
            (step >= 2 && step < 2 + selectedGoals.length && !goalDetails[selectedGoals[step - 2]]) ||
            (step === 2 + selectedGoals.length && !productiveTime) ||
            (step === 4 + selectedGoals.length && !horizon) ||
            (step === 6 + selectedGoals.length && !lifePhase) ||
            (step === 8 + selectedGoals.length && !blocker) ||
            (step === 10 + selectedGoals.length && !tone)
          } style={{ flex: 1, height: '54px', borderRadius: '16px', background: 'linear-gradient(135deg, #FF6B9D, #A78BFA)', border: 'none', color: '#fff', fontSize: '15px', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: ((step === 0 && !name.trim()) || (step === 1 && selectedGoals.length === 0) || (step >= 2 && step < 2 + selectedGoals.length && !goalDetails[selectedGoals[step - 2]]) || (step === 2 + selectedGoals.length && !productiveTime) || (step === 4 + selectedGoals.length && !horizon) || (step === 6 + selectedGoals.length && !lifePhase) || (step === 8 + selectedGoals.length && !blocker) || (step === 10 + selectedGoals.length && !tone)) ? 0.4 : 1, boxShadow: '0 8px 24px rgba(255, 107, 157, 0.4)' }}>
            {step === 10 + selectedGoals.length ? 'Plan erstellen ✨' : 'Weiter'}
            {step < 10 + selectedGoals.length && <ArrowRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ===== ROUTINE STEP COMPONENT =====
function RoutineStep({ routine, setRoutine, editingDay, setEditingDay }) {
  const dayLabels = { mo: 'Mo', di: 'Di', mi: 'Mi', do: 'Do', fr: 'Fr', sa: 'Sa', so: 'So' };
  const dayNames = { mo: 'Montag', di: 'Dienstag', mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag', so: 'Sonntag' };

  const addBlock = () => {
    const blocks = routine[editingDay] || [];
    // Find a reasonable gap or default
    const newBlock = { start: '18:00', end: '20:00', type: 'busy', label: 'Termin' };
    setRoutine({ ...routine, [editingDay]: [...blocks, newBlock].sort((a, b) => a.start.localeCompare(b.start)) });
  };

  const updateBlock = (idx, updates) => {
    const blocks = [...(routine[editingDay] || [])];
    blocks[idx] = { ...blocks[idx], ...updates };
    setRoutine({ ...routine, [editingDay]: blocks });
  };

  const deleteBlock = (idx) => {
    const blocks = [...(routine[editingDay] || [])];
    blocks.splice(idx, 1);
    setRoutine({ ...routine, [editingDay]: blocks });
  };

  const copyFromMonday = () => {
    if (editingDay === 'mo') return;
    const moBlocks = JSON.parse(JSON.stringify(routine.mo || []));
    setRoutine({ ...routine, [editingDay]: moBlocks });
  };

  const blocks = routine[editingDay] || [];

  return (
    <div>
      <div style={{ fontSize: '40px', marginBottom: '12px' }}>📅</div>
      <div style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px', marginBottom: '8px' }}>Deine Wochen-Routine</div>
      <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginBottom: '20px', lineHeight: '1.5' }}>
        Wann bist du beschäftigt, wann frei? Quests landen in deinen freien Slots.
      </div>

      {/* Day tabs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px', marginBottom: '16px' }}>
        {Object.keys(dayLabels).map(d => (
          <button key={d} onClick={() => setEditingDay(d)} style={{
            aspectRatio: '1', borderRadius: '12px',
            background: editingDay === d ? 'linear-gradient(135deg, #FF6B9D, #A78BFA)' : 'rgba(255,255,255,0.04)',
            border: editingDay === d ? '1px solid #FF6B9D' : '1px solid rgba(255,255,255,0.08)',
            color: '#fff', fontSize: '12px', fontWeight: '700', cursor: 'pointer',
            fontFamily: 'inherit',
            transform: editingDay === d ? 'scale(1.08)' : 'scale(1)'
          }}>{dayLabels[d]}</button>
        ))}
      </div>

      {/* Header with day name + copy button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ fontSize: '15px', fontWeight: '700', letterSpacing: '-0.3px' }}>{dayNames[editingDay]}</div>
        {editingDay !== 'mo' && (
          <button onClick={copyFromMonday} style={{
            padding: '6px 10px', fontSize: '11px', fontWeight: '600',
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '8px', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontFamily: 'inherit'
          }}>Wie Montag</button>
        )}
      </div>

      {/* Blocks */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px', maxHeight: '50vh', overflowY: 'auto' }}>
        {blocks.length === 0 && (
          <div style={{ padding: '24px', textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '13px', background: 'rgba(255,255,255,0.02)', borderRadius: '14px' }}>
            Kein Block für {dayNames[editingDay]} — komplett frei.
          </div>
        )}
        {blocks.map((block, idx) => (
          <div key={idx} style={{
            padding: '12px',
            background: block.type === 'busy' ? 'rgba(239, 68, 68, 0.08)' : 'rgba(52, 211, 153, 0.08)',
            border: `1px solid ${block.type === 'busy' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(52, 211, 153, 0.25)'}`,
            borderRadius: '14px',
            display: 'flex', flexDirection: 'column', gap: '8px'
          }}>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <input type="time" value={block.start} onChange={(e) => updateBlock(idx, { start: e.target.value })} style={{
                background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', color: '#fff', padding: '6px 8px', fontSize: '14px',
                fontFamily: 'inherit', outline: 'none', colorScheme: 'dark'
              }} />
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>bis</span>
              <input type="time" value={block.end} onChange={(e) => updateBlock(idx, { end: e.target.value })} style={{
                background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', color: '#fff', padding: '6px 8px', fontSize: '14px',
                fontFamily: 'inherit', outline: 'none', colorScheme: 'dark'
              }} />
              <button onClick={() => deleteBlock(idx)} style={{
                marginLeft: 'auto', width: '28px', height: '28px', borderRadius: '8px',
                background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#EF4444', cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Trash2 size={12} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={() => updateBlock(idx, { type: 'busy' })} style={{
                flex: 1, padding: '8px', fontSize: '12px', fontWeight: '600',
                background: block.type === 'busy' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${block.type === 'busy' ? '#EF4444' : 'rgba(255,255,255,0.08)'}`,
                borderRadius: '8px', color: '#fff', cursor: 'pointer', fontFamily: 'inherit'
              }}>🔒 Beschäftigt</button>
              <button onClick={() => updateBlock(idx, { type: 'free' })} style={{
                flex: 1, padding: '8px', fontSize: '12px', fontWeight: '600',
                background: block.type === 'free' ? 'rgba(52, 211, 153, 0.3)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${block.type === 'free' ? '#34D399' : 'rgba(255,255,255,0.08)'}`,
                borderRadius: '8px', color: '#fff', cursor: 'pointer', fontFamily: 'inherit'
              }}>✓ Frei</button>
            </div>
            {block.type === 'busy' && (
              <input type="text" value={block.label || ''} onChange={(e) => updateBlock(idx, { label: e.target.value })}
                placeholder="z.B. Arbeit, Uni, Sport..." style={{
                background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px', color: '#fff', padding: '8px 10px', fontSize: '13px',
                fontFamily: 'inherit', outline: 'none', width: '100%', boxSizing: 'border-box'
              }} />
            )}
          </div>
        ))}
      </div>

      <button onClick={addBlock} style={{
        width: '100%', padding: '12px',
        background: 'rgba(255,255,255,0.04)', border: '1px dashed rgba(255,255,255,0.2)',
        borderRadius: '14px', color: 'rgba(255,255,255,0.7)', cursor: 'pointer',
        fontSize: '13px', fontWeight: '600', fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
      }}>
        <Plus size={14} />
        Block hinzufügen
      </button>

      <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '12px', textAlign: 'center', lineHeight: '1.5' }}>
        Tipp: Nur die wichtigsten Blöcke eintragen reicht (Arbeit, feste Termine).<br/>Rest ist automatisch frei.
      </div>
    </div>
  );
}

// ===== SCHWABBEL (BUDDY) — Path-Morphing Edition =====
// Real jelly deformation: body path is recalculated every frame using sinusoidal displacement
// of 16 control points around the silhouette. No CSS transforms on the body — true morphing.

// Generate blob path from control points with smooth bezier curves (Catmull-Rom to Bezier)
function generateBlobPath(points) {
  if (points.length < 3) return '';
  const n = points.length;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    // Catmull-Rom to Cubic Bezier
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  d += ' Z';
  return d;
}

// Base silhouette: 16 points around center (80, 85) with radius ~55
const BASE_POINTS_COUNT = 16;
function generateBasePoints(cx = 80, cy = 85, rx = 55, ry = 55) {
  const pts = [];
  for (let i = 0; i < BASE_POINTS_COUNT; i++) {
    const angle = (i / BASE_POINTS_COUNT) * Math.PI * 2 - Math.PI / 2;
    pts.push({
      x: cx + Math.cos(angle) * rx,
      y: cy + Math.sin(angle) * ry,
      baseAngle: angle,
      baseX: cx + Math.cos(angle) * rx,
      baseY: cy + Math.sin(angle) * ry,
    });
  }
  return pts;
}

function Buddy({ color, mood, hasMuscles, hasGlasses, hasCrown, eyeOffset = { x: 0, y: 0 }, weekProgress = 0, openQuestsToday = 0, streakJustBroken = false }) {
  const [blobPath, setBlobPath] = useState('');
  const [bodyTransform, setBodyTransform] = useState({ tx: 0, ty: 0, sx: 1, sy: 1 });
  const [facialState, setFacialState] = useState({ action: 'none', eyesClosed: false });
  const [tapReaction, setTapReaction] = useState(null); // 'sparkle' | 'hearts'
  const [entering, setEntering] = useState(true);
  const tapTimer = useRef(null);
  const tapCountRef = useRef(0);
  const rafRef = useRef(null);
  const startTimeRef = useRef(Date.now());
  
  // Physics state for squash/stretch
  const physicsRef = useRef({
    velocityY: 0, positionY: 0,
    squashX: 1, squashY: 1,
    targetSquashX: 1, targetSquashY: 1,
    tapImpulse: 0,
    jumpImpulse: 0,
  });

  // Entrance
  useEffect(() => {
    physicsRef.current.positionY = 60;
    physicsRef.current.velocityY = -18;
    const t = setTimeout(() => setEntering(false), 900);
    return () => clearTimeout(t);
  }, []);

  // Blink timer
  useEffect(() => {
    if (mood === 'hyped' || mood === 'sleepy') return;
    const blinkLoop = () => {
      setFacialState(s => ({ ...s, eyesClosed: true }));
      setTimeout(() => setFacialState(s => ({ ...s, eyesClosed: false })), 120);
    };
    const interval = setInterval(() => {
      if (Math.random() > 0.5) blinkLoop();
      if (Math.random() > 0.7) { blinkLoop(); setTimeout(blinkLoop, 200); }
    }, 3000 + Math.random() * 2000);
    return () => clearInterval(interval);
  }, [mood]);

  // Random idle actions
  useEffect(() => {
    if (mood === 'sleepy') return;
    let timer;
    const scheduleNext = () => {
      const delay = 9000 + Math.random() * 8000;
      timer = setTimeout(() => {
        const actions = mood === 'hyped'
          ? ['look-right', 'wiggle']
          : mood === 'happy'
          ? ['look-left', 'look-right', 'stretch', 'wiggle']
          : mood === 'chill'
          ? ['look-left', 'look-right', 'stretch']
          : ['yawn', 'look-down'];
        const action = actions[Math.floor(Math.random() * actions.length)];
        setFacialState(s => ({ ...s, action }));
        // Trigger physics for some actions
        if (action === 'stretch') {
          physicsRef.current.targetSquashX = 0.9;
          physicsRef.current.targetSquashY = 1.15;
          setTimeout(() => {
            physicsRef.current.targetSquashX = 1;
            physicsRef.current.targetSquashY = 1;
          }, 700);
        }
        if (action === 'wiggle') {
          physicsRef.current.tapImpulse = 0.15;
        }
        setTimeout(() => setFacialState(s => ({ ...s, action: 'none' })), 1600);
        scheduleNext();
      }, delay);
    };
    scheduleNext();
    return () => clearTimeout(timer);
  }, [mood]);

  // Tap handler via event
  useEffect(() => {
    const listener = () => {
      tapCountRef.current += 1;
      physicsRef.current.tapImpulse = 0.3; // squash
      physicsRef.current.jumpImpulse = -8; // small jump
      
      if (tapTimer.current) clearTimeout(tapTimer.current);
      tapTimer.current = setTimeout(() => {
        if (tapCountRef.current >= 2) {
          setTapReaction('hearts');
          setTimeout(() => setTapReaction(null), 2000); // matches heart animation duration
        } else {
          setTapReaction('sparkle');
          setTimeout(() => setTapReaction(null), 1200); // matches sparkle animation duration
        }
        tapCountRef.current = 0;
      }, 280);
    };
    window.addEventListener('schwabbel-tap', listener);
    return () => window.removeEventListener('schwabbel-tap', listener);
  }, []);

  // MAIN ANIMATION LOOP — this is where the magic happens
  useEffect(() => {
    let lastTime = performance.now();
    
    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05); // cap at 50ms
      lastTime = now;
      const t = (now - startTimeRef.current) / 1000; // seconds since mount
      
      const phys = physicsRef.current;
      
      // Apply vertical physics (gravity + jump)
      phys.velocityY += 40 * dt; // gravity
      phys.positionY += phys.velocityY * dt * 8;
      if (phys.positionY > 0) {
        // landing
        phys.positionY = 0;
        if (phys.velocityY > 2) {
          // squash on impact
          phys.targetSquashX = 1.2;
          phys.targetSquashY = 0.8;
          setTimeout(() => {
            phys.targetSquashX = 1;
            phys.targetSquashY = 1;
          }, 120);
        }
        phys.velocityY *= -0.3; // bounce damping
        if (Math.abs(phys.velocityY) < 1) phys.velocityY = 0;
      }
      
      if (phys.jumpImpulse < 0) {
        phys.velocityY = phys.jumpImpulse;
        phys.jumpImpulse = 0;
        phys.targetSquashX = 0.85;
        phys.targetSquashY = 1.2;
      }
      
      if (phys.tapImpulse > 0.01) {
        phys.targetSquashX = 1 + phys.tapImpulse;
        phys.targetSquashY = 1 - phys.tapImpulse * 0.7;
        phys.tapImpulse *= 0.85;
      }
      
      // Spring toward target squash
      phys.squashX += (phys.targetSquashX - phys.squashX) * dt * 12;
      phys.squashY += (phys.targetSquashY - phys.squashY) * dt * 12;
      
      // Natural return to 1,1 when idle
      if (Math.abs(phys.targetSquashX - 1) < 0.01 && Math.abs(phys.targetSquashY - 1) < 0.01) {
        phys.squashX += (1 - phys.squashX) * dt * 6;
        phys.squashY += (1 - phys.squashY) * dt * 6;
      }
      
      // === GENERATE MORPHING BLOB POINTS ===
      const cx = 80;
      const cy = 85;
      const baseRx = 55;
      const baseRy = 55;
      
      // Breathing wave — very subtle global radius change
      const breath = 1 + Math.sin(t * 1.5) * 0.025;
      
      const points = [];
      for (let i = 0; i < BASE_POINTS_COUNT; i++) {
        const angle = (i / BASE_POINTS_COUNT) * Math.PI * 2 - Math.PI / 2;
        
        // Per-point wobble: jelly surface noise
        const wobbleFreq = 2 + Math.sin(angle * 3) * 0.5;
        const wobble = Math.sin(t * wobbleFreq + i * 1.3) * 1.5;
        
        // Secondary wobble for more organic feel
        const wobble2 = Math.cos(t * 2.3 + angle * 2) * 1.2;
        
        // Apply squash/stretch
        const rx = baseRx * phys.squashX * breath + wobble;
        const ry = baseRy * phys.squashY * breath + wobble2;
        
        let x = cx + Math.cos(angle) * rx;
        let y = cy + Math.sin(angle) * ry;
        
        // Look direction offset — body leans slightly when looking
        if (facialState.action === 'look-left') {
          x -= Math.sin(angle + Math.PI) * 2;
        } else if (facialState.action === 'look-right') {
          x += Math.sin(angle + Math.PI) * 2;
        }
        
        // Wiggle action — horizontal wave
        if (facialState.action === 'wiggle') {
          x += Math.sin(t * 8 + angle) * 3;
        }
        
        // Yawn — vertical stretch on top
        if (facialState.action === 'yawn' && y < cy) {
          y -= 3;
        }
        
        points.push({ x, y });
      }
      
      // Position offset from jumping
      const yOffset = phys.positionY;
      points.forEach(p => { p.y += yOffset; });
      
      setBlobPath(generateBlobPath(points));
      setBodyTransform({ 
        tx: 0, 
        ty: yOffset, 
        sx: phys.squashX, 
        sy: phys.squashY 
      });
      
      rafRef.current = requestAnimationFrame(animate);
    };
    
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [facialState.action, mood]);

  // Face positions follow body squash minimally (face stays mostly stable)
  const faceOffsetY = bodyTransform.ty * 0.7;
  const effectiveEyeOffset = { ...eyeOffset };
  if (facialState.action === 'look-left') effectiveEyeOffset.x = -5;
  if (facialState.action === 'look-right') effectiveEyeOffset.x = 5;
  if (facialState.action === 'look-down') effectiveEyeOffset.y = 3;

  // Mouth based on mood + action
  const getMouth = () => {
    if (facialState.action === 'yawn') {
      return <ellipse cx={80} cy={96 + faceOffsetY} rx="8" ry="12" fill="#2A1B3D" />;
    }
    if (tapReaction === 'hearts') {
      return <path d={`M 68 ${92 + faceOffsetY} Q 80 ${104 + faceOffsetY} 92 ${92 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="3" fill="none" strokeLinecap="round" />;
    }
    if (mood === 'hyped') return <ellipse cx={80} cy={95 + faceOffsetY} rx="10" ry="8" fill="#2A1B3D" />;
    if (mood === 'happy') return <path d={`M 68 ${92 + faceOffsetY} Q 80 ${102 + faceOffsetY} 92 ${92 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="3" fill="none" strokeLinecap="round" />;
    if (mood === 'chill') return <path d={`M 72 ${95 + faceOffsetY} Q 80 ${100 + faceOffsetY} 88 ${95 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    if (mood === 'meh') return <path d={`M 72 ${96 + faceOffsetY} L 88 ${96 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="2.5" strokeLinecap="round" />;
    return <path d={`M 74 ${96 + faceOffsetY} Q 80 ${94 + faceOffsetY} 86 ${96 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="2" fill="none" strokeLinecap="round" />;
  };

  const showSweat = openQuestsToday >= 2 && new Date().getHours() >= 18 && mood !== 'hyped';
  const eyeY = 72 + faceOffsetY;
  const lowEyeY = 75 + faceOffsetY;

  // Eye rendering
  const renderEyes = () => {
    if (tapReaction === 'hearts') {
      return (
        <>
          <path d={`M 56 ${68 + faceOffsetY} Q 52 ${64 + faceOffsetY} 56 ${60 + faceOffsetY} Q 60 ${64 + faceOffsetY} 64 ${60 + faceOffsetY} Q 68 ${64 + faceOffsetY} 64 ${68 + faceOffsetY} L 60 ${74 + faceOffsetY} Z`} fill="#FF4D6D" />
          <path d={`M 92 ${68 + faceOffsetY} Q 88 ${64 + faceOffsetY} 92 ${60 + faceOffsetY} Q 96 ${64 + faceOffsetY} 100 ${60 + faceOffsetY} Q 104 ${64 + faceOffsetY} 100 ${68 + faceOffsetY} L 96 ${74 + faceOffsetY} Z`} fill="#FF4D6D" />
        </>
      );
    }
    if (mood === 'hyped' && tapReaction === 'sparkle') {
      return (
        <>
          <path d={`M 62 ${68 + faceOffsetY} L 64 ${73 + faceOffsetY} L 69 ${73 + faceOffsetY} L 65 ${76 + faceOffsetY} L 67 ${81 + faceOffsetY} L 62 ${78 + faceOffsetY} L 57 ${81 + faceOffsetY} L 59 ${76 + faceOffsetY} L 55 ${73 + faceOffsetY} L 60 ${73 + faceOffsetY} Z`} fill="#FFD700" />
          <path d={`M 98 ${68 + faceOffsetY} L 100 ${73 + faceOffsetY} L 105 ${73 + faceOffsetY} L 101 ${76 + faceOffsetY} L 103 ${81 + faceOffsetY} L 98 ${78 + faceOffsetY} L 93 ${81 + faceOffsetY} L 95 ${76 + faceOffsetY} L 91 ${73 + faceOffsetY} L 96 ${73 + faceOffsetY} Z`} fill="#FFD700" />
        </>
      );
    }
    if (streakJustBroken) {
      return (
        <>
          <defs>
            <radialGradient id="tearGrad" cx="40%" cy="30%">
              <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
              <stop offset="40%" stopColor="#B3E5FC" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#4FC3F7" stopOpacity="0.85" />
            </radialGradient>
          </defs>
          {/* Quivering sad eyes */}
          <g style={{ animation: 'sadEyeQuiver 0.4s ease-in-out infinite' }}>
            <ellipse cx={62 + effectiveEyeOffset.x} cy={eyeY + effectiveEyeOffset.y} rx="4" ry="4.5" fill="#2A1B3D" />
            <ellipse cx={98 + effectiveEyeOffset.x} cy={eyeY + effectiveEyeOffset.y} rx="4" ry="4.5" fill="#2A1B3D" />
            {/* Teary shine in eyes */}
            <ellipse cx={61 + effectiveEyeOffset.x} cy={eyeY + effectiveEyeOffset.y - 1.5} rx="1.8" ry="1.2" fill="#fff" opacity="0.9" />
            <ellipse cx={97 + effectiveEyeOffset.x} cy={eyeY + effectiveEyeOffset.y - 1.5} rx="1.8" ry="1.2" fill="#fff" opacity="0.9" />
          </g>
          
          {/* Tear drop 1 — streaming down left eye */}
          <g style={{ animation: 'tearFall1 2.4s ease-in infinite' }}>
            <path 
              d={`M 60 ${78 + faceOffsetY} 
                  C 56 ${82 + faceOffsetY}, 56 ${87 + faceOffsetY}, 60 ${91 + faceOffsetY}
                  C 64 ${87 + faceOffsetY}, 64 ${82 + faceOffsetY}, 60 ${78 + faceOffsetY} Z`} 
              fill="url(#tearGrad)" 
              stroke="#4FC3F7" 
              strokeWidth="0.5" 
              strokeOpacity="0.5"
            />
            {/* Highlight on tear */}
            <ellipse cx="58" cy={83 + faceOffsetY} rx="1" ry="2" fill="#fff" opacity="0.8" />
          </g>
          
          {/* Tear drop 2 — offset timing for continuous flow */}
          <g style={{ animation: 'tearFall2 2.4s ease-in infinite 1.2s' }}>
            <path 
              d={`M 100 ${78 + faceOffsetY} 
                  C 96 ${82 + faceOffsetY}, 96 ${87 + faceOffsetY}, 100 ${91 + faceOffsetY}
                  C 104 ${87 + faceOffsetY}, 104 ${82 + faceOffsetY}, 100 ${78 + faceOffsetY} Z`} 
              fill="url(#tearGrad)" 
              stroke="#4FC3F7" 
              strokeWidth="0.5" 
              strokeOpacity="0.5"
            />
            <ellipse cx="98" cy={83 + faceOffsetY} rx="1" ry="2" fill="#fff" opacity="0.8" />
          </g>
        </>
      );
    }
    
    const blinkScale = facialState.eyesClosed ? 0.1 : 1;
    
    if (mood === 'hyped') {
      return (
        <g style={{ transform: `scaleY(${blinkScale})`, transformOrigin: `80px ${eyeY}px`, transition: 'transform 0.08s' }}>
          <path d={`M 55 ${70 + faceOffsetY} Q 62 ${62 + faceOffsetY} 69 ${70 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d={`M 91 ${70 + faceOffsetY} Q 98 ${62 + faceOffsetY} 105 ${70 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    if (mood === 'happy' || facialState.action === 'yawn') {
      return (
        <g style={{ transform: `scaleY(${blinkScale})`, transformOrigin: `80px ${eyeY}px`, transition: 'transform 0.08s' }}>
          <path d={`M 55 ${72 + faceOffsetY} Q 62 ${67 + faceOffsetY} 69 ${72 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d={`M 91 ${72 + faceOffsetY} Q 98 ${67 + faceOffsetY} 105 ${72 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      );
    }
    if (mood === 'chill' || mood === 'meh') {
      const cy = mood === 'chill' ? eyeY : lowEyeY;
      const r = mood === 'chill' ? 5 : 4;
      return (
        <g style={{ transform: `scaleY(${blinkScale})`, transformOrigin: `80px ${cy}px`, transition: 'transform 0.08s' }}>
          <circle cx={62 + effectiveEyeOffset.x} cy={cy + effectiveEyeOffset.y} r={r} fill="#2A1B3D" />
          <circle cx={98 + effectiveEyeOffset.x} cy={cy + effectiveEyeOffset.y} r={r} fill="#2A1B3D" />
          <circle cx={62 + effectiveEyeOffset.x - 1.5} cy={cy + effectiveEyeOffset.y - 1.5} r="1.5" fill="#fff" />
          <circle cx={98 + effectiveEyeOffset.x - 1.5} cy={cy + effectiveEyeOffset.y - 1.5} r="1.5" fill="#fff" />
        </g>
      );
    }
    // sleepy
    return (
      <>
        <path d={`M 55 ${72 + faceOffsetY} L 69 ${72 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d={`M 91 ${72 + faceOffsetY} L 105 ${72 + faceOffsetY}`} stroke="#2A1B3D" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </>
    );
  };

  return (
    <svg width="200" height="200" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="bodyGrad" cx="50%" cy="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.95" />
          <stop offset="60%" stopColor={color} stopOpacity="1" />
          <stop offset="100%" stopColor={color} stopOpacity="1" />
        </radialGradient>
        <radialGradient id="shine" cx="35%" cy="25%" r="30%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rimLight" cx="70%" cy="75%" r="60%">
          <stop offset="0%" stopColor="rgba(0,0,0,0)" stopOpacity="0" />
          <stop offset="70%" stopColor="rgba(0,0,0,0)" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.25" />
        </radialGradient>
        <radialGradient id="cheek" cx="50%" cy="50%">
          <stop offset="0%" stopColor="#FF6B9D" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#FF6B9D" stopOpacity="0" />
        </radialGradient>
        <filter id="softEdge">
          <feGaussianBlur stdDeviation="0.3" />
        </filter>
      </defs>

      {/* Shadow — scales inversely with body height (squash = wider shadow) */}
      <ellipse 
        cx="80" 
        cy="148" 
        rx={45 * (bodyTransform.sx * 0.95 + 0.05)} 
        ry={6 * Math.max(0.4, 1 - bodyTransform.ty / 30)} 
        fill="rgba(0,0,0,0.35)" 
        opacity={Math.max(0.2, 1 - bodyTransform.ty / 40)}
      />

      {/* Legs — move with body */}
      <g>
        <ellipse cx="62" cy={138 + bodyTransform.ty * 0.9} rx={10 * bodyTransform.sx} ry="6" fill={color} opacity="0.85" />
        <ellipse cx="98" cy={138 + bodyTransform.ty * 0.9} rx={10 * bodyTransform.sx} ry="6" fill={color} opacity="0.85" />
      </g>

      {/* Arms */}
      {hasMuscles ? (
        <>
          <ellipse cx={32} cy={85 + bodyTransform.ty} rx={13 * bodyTransform.sx} ry={18 * bodyTransform.sy} fill={color} opacity="0.9" transform={`rotate(-15 32 ${85 + bodyTransform.ty})`} />
          <ellipse cx={128} cy={85 + bodyTransform.ty} rx={13 * bodyTransform.sx} ry={18 * bodyTransform.sy} fill={color} opacity="0.9" transform={`rotate(15 128 ${85 + bodyTransform.ty})`} />
        </>
      ) : (
        <>
          <ellipse cx={38} cy={90 + bodyTransform.ty} rx={8 * bodyTransform.sx} ry={13 * bodyTransform.sy} fill={color} opacity="0.85" transform={`rotate(-10 38 ${90 + bodyTransform.ty})`} />
          <ellipse cx={122} cy={90 + bodyTransform.ty} rx={8 * bodyTransform.sx} ry={13 * bodyTransform.sy} fill={color} opacity="0.85" transform={`rotate(10 122 ${90 + bodyTransform.ty})`} />
        </>
      )}

      {/* THE MORPHING BODY */}
      {blobPath && (
        <>
          <path d={blobPath} fill="url(#bodyGrad)" stroke={color} strokeWidth="1" filter="url(#softEdge)" />
          {/* Top highlight shine */}
          <ellipse cx={62} cy={50 + faceOffsetY} rx="16" ry="12" fill="url(#shine)" />
        </>
      )}

      {/* Eyes */}
      {renderEyes()}

      {/* Mouth */}
      {getMouth()}

      {/* Cheeks */}
      {(mood === 'happy' || mood === 'hyped' || tapReaction === 'hearts') && (
        <>
          <ellipse cx="48" cy={88 + faceOffsetY} rx="7" ry="5" fill="url(#cheek)" />
          <ellipse cx="112" cy={88 + faceOffsetY} rx="7" ry="5" fill="url(#cheek)" />
        </>
      )}

      {/* Sweat */}
      {showSweat && (
        <g style={{ animation: 'sweatDrip 2s ease-in-out infinite' }}>
          <path d={`M 118 ${45 + faceOffsetY} Q 114 ${55 + faceOffsetY} 118 ${60 + faceOffsetY} Q 122 ${55 + faceOffsetY} 118 ${45 + faceOffsetY} Z`} fill="#4FC3F7" opacity="0.85" />
        </g>
      )}

      {/* Sunglasses */}
      {hasGlasses && (
        <g>
          <rect x="45" y={64 + faceOffsetY} width="24" height="14" rx="7" fill="#1A1A2E" stroke="#fff" strokeWidth="1" opacity="0.95" />
          <rect x="91" y={64 + faceOffsetY} width="24" height="14" rx="7" fill="#1A1A2E" stroke="#fff" strokeWidth="1" opacity="0.95" />
          <line x1="69" y1={71 + faceOffsetY} x2="91" y2={71 + faceOffsetY} stroke="#1A1A2E" strokeWidth="2" />
        </g>
      )}

      {/* Crown */}
      {hasCrown && (
        <g transform={`translate(55, ${18 + faceOffsetY})`} style={{ animation: 'crownShimmer 3s ease-in-out infinite' }}>
          <path d="M 0 12 L 5 0 L 12 8 L 20 0 L 28 8 L 35 0 L 40 12 L 40 16 L 0 16 Z" fill="#FFD700" stroke="#E6B800" strokeWidth="1" />
          <circle cx="5" cy="0" r="2" fill="#FF6B9D" />
          <circle cx="20" cy="0" r="2" fill="#A78BFA" />
          <circle cx="35" cy="0" r="2" fill="#4ECDC4" />
        </g>
      )}

      {/* Z's */}
      {mood === 'sleepy' && (
        <g opacity="0.7" style={{ animation: 'zzzFloat 3s ease-in-out infinite' }}>
          <text x="110" y="40" fontSize="14" fill="#fff" fontWeight="700">z</text>
          <text x="120" y="30" fontSize="18" fill="#fff" fontWeight="700">Z</text>
        </g>
      )}

      {/* Hearts — glossy 3D look with heart-beat pump */}
      {tapReaction === 'hearts' && (
        <g>
          <defs>
            <radialGradient id="heartGrad1" cx="35%" cy="30%">
              <stop offset="0%" stopColor="#FFB3C1" stopOpacity="1" />
              <stop offset="50%" stopColor="#FF6B9D" stopOpacity="1" />
              <stop offset="100%" stopColor="#C4366F" stopOpacity="1" />
            </radialGradient>
            <radialGradient id="heartGrad2" cx="35%" cy="30%">
              <stop offset="0%" stopColor="#FFD1DC" stopOpacity="1" />
              <stop offset="50%" stopColor="#FF4D6D" stopOpacity="1" />
              <stop offset="100%" stopColor="#B01D45" stopOpacity="1" />
            </radialGradient>
          </defs>
          
          {/* Heart 1 — big, center */}
          <g style={{ animation: 'heartRise1 2s cubic-bezier(0.4, 0, 0.2, 1) forwards' }}>
            <g style={{ animation: 'heartBeat 0.6s ease-in-out infinite', transformOrigin: '80px 35px' }}>
              <path 
                d="M 80 45 
                   C 80 40, 74 30, 68 30
                   C 62 30, 60 36, 60 40
                   C 60 48, 80 58, 80 58
                   C 80 58, 100 48, 100 40
                   C 100 36, 98 30, 92 30
                   C 86 30, 80 40, 80 45 Z"
                fill="url(#heartGrad2)"
                stroke="#B01D45"
                strokeWidth="0.8"
              />
              {/* Glossy highlight */}
              <ellipse cx="72" cy="36" rx="4" ry="3" fill="#fff" opacity="0.6" />
              <ellipse cx="70" cy="37" rx="1.5" ry="1" fill="#fff" opacity="0.9" />
            </g>
          </g>
          
          {/* Heart 2 — small, left */}
          <g style={{ animation: 'heartRise2 2s cubic-bezier(0.4, 0, 0.2, 1) forwards' }}>
            <g style={{ animation: 'heartBeat 0.7s ease-in-out infinite 0.1s', transformOrigin: '48px 50px' }}>
              <path 
                d="M 48 58 
                   C 48 54, 44 47, 40 47
                   C 36 47, 35 51, 35 54
                   C 35 60, 48 67, 48 67
                   C 48 67, 61 60, 61 54
                   C 61 51, 60 47, 56 47
                   C 52 47, 48 54, 48 58 Z"
                fill="url(#heartGrad1)"
                stroke="#C4366F"
                strokeWidth="0.6"
                transform="scale(0.7) translate(21, 21)"
              />
              <ellipse cx="42" cy="48" rx="2" ry="1.5" fill="#fff" opacity="0.6" />
            </g>
          </g>
          
          {/* Heart 3 — medium, right */}
          <g style={{ animation: 'heartRise3 2s cubic-bezier(0.4, 0, 0.2, 1) forwards' }}>
            <g style={{ animation: 'heartBeat 0.65s ease-in-out infinite 0.2s', transformOrigin: '112px 50px' }}>
              <path 
                d="M 112 58 
                   C 112 54, 108 47, 104 47
                   C 100 47, 99 51, 99 54
                   C 99 60, 112 67, 112 67
                   C 112 67, 125 60, 125 54
                   C 125 51, 124 47, 120 47
                   C 116 47, 112 54, 112 58 Z"
                fill="url(#heartGrad2)"
                stroke="#B01D45"
                strokeWidth="0.7"
                transform="scale(0.8) translate(22.4, 12.5)"
              />
              <ellipse cx="106" cy="48" rx="2" ry="1.5" fill="#fff" opacity="0.6" />
            </g>
          </g>
        </g>
      )}

      {/* Sparkles — multi-layered with glow auras */}
      {tapReaction === 'sparkle' && (
        <g style={{ pointerEvents: 'none' }}>
          <defs>
            <radialGradient id="sparkleGlow1" cx="50%" cy="50%">
              <stop offset="0%" stopColor="#FFD700" stopOpacity="0.8" />
              <stop offset="40%" stopColor="#FFA94D" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#FFA94D" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="sparkleGlow2" cx="50%" cy="50%">
              <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.8" />
              <stop offset="40%" stopColor="#7C3AED" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="sparkleGlow3" cx="50%" cy="50%">
              <stop offset="0%" stopColor="#4FC3F7" stopOpacity="0.8" />
              <stop offset="40%" stopColor="#4ECDC4" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#4ECDC4" stopOpacity="0" />
            </radialGradient>
          </defs>
          
          {/* Big golden sparkle — outside top left */}
          <g style={{ animation: 'sparkleFloat1 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards', transformOrigin: '15px 35px' }}>
            <circle cx="15" cy="35" r="14" fill="url(#sparkleGlow1)" />
            <g style={{ animation: 'sparkleSpin 1.2s linear' }} transform="translate(15 35)">
              <path d="M 0 -8 L 2 -2 L 8 0 L 2 2 L 0 8 L -2 2 L -8 0 L -2 -2 Z" fill="#FFD700" />
              <circle cx="0" cy="0" r="1.5" fill="#fff" />
            </g>
          </g>
          
          {/* Big purple sparkle — outside top right */}
          <g style={{ animation: 'sparkleFloat2 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards', transformOrigin: '145px 40px' }}>
            <circle cx="145" cy="40" r="13" fill="url(#sparkleGlow2)" />
            <g style={{ animation: 'sparkleSpin 1.2s linear reverse' }} transform="translate(145 40)">
              <path d="M 0 -7 L 1.8 -1.8 L 7 0 L 1.8 1.8 L 0 7 L -1.8 1.8 L -7 0 L -1.8 -1.8 Z" fill="#A78BFA" />
              <circle cx="0" cy="0" r="1.5" fill="#fff" />
            </g>
          </g>
          
          {/* Big blue sparkle — above head */}
          <g style={{ animation: 'sparkleFloat3 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards', transformOrigin: '80px 10px' }}>
            <circle cx="80" cy="10" r="12" fill="url(#sparkleGlow3)" />
            <g style={{ animation: 'sparkleSpin 1.2s linear' }} transform="translate(80 10)">
              <path d="M 0 -6 L 1.5 -1.5 L 6 0 L 1.5 1.5 L 0 6 L -1.5 1.5 L -6 0 L -1.5 -1.5 Z" fill="#4FC3F7" />
              <circle cx="0" cy="0" r="1.2" fill="#fff" />
            </g>
          </g>
          
          {/* Small twinkling dots around body */}
          <circle cx="20" cy="70" r="1.5" fill="#FFD700" style={{ animation: 'twinkle1 1.2s ease-out forwards' }} />
          <circle cx="140" cy="75" r="1.5" fill="#FF6B9D" style={{ animation: 'twinkle2 1.2s ease-out forwards' }} />
          <circle cx="10" cy="110" r="1.2" fill="#A78BFA" style={{ animation: 'twinkle3 1.2s ease-out forwards' }} />
          <circle cx="150" cy="115" r="1.2" fill="#4FC3F7" style={{ animation: 'twinkle4 1.2s ease-out forwards' }} />
        </g>
      )}
    </svg>
  );
}

