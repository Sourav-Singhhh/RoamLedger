import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  ChevronRight,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import type { ChatActionChip, ChatMessage, PageId, Trip } from '../types/travel';
import { computeTripStats, formatInr, formatTripAmount } from '../data/sampleTravelData';

interface AssistantPageProps {
  trip: Trip | null;
  trips: Trip[];
  onSelectTrip: (tripId: string) => void;
  onNavigate: (page: PageId) => void;
}

const QUICK_PROMPTS = [
  'How much budget remains?',
  'Summarize my Day 1 itinerary',
  'What should I pack for this trip?',
  'Suggest a 3-day budget trip',
];

function buildAssistantReply(prompt: string, trip: Trip | null): {
  text: string;
  actions: ChatActionChip[];
} {
  const q = prompt.toLowerCase();

  if (q.includes('budget') && q.includes('remain') || (q.includes('spent') || q.includes('money') || q.includes('cost')) && !q.includes('suggest')) {
    if (!trip) {
      return {
        text: 'You do not have an active trip selected right now. Create a trip on the Home dashboard or explore sample destinations to set up a budget.',
        actions: [
          { label: 'Go to Home', targetPage: 'home' },
          { label: 'Explore Destinations', targetPage: 'destinations' },
        ],
      };
    }
    const stats = computeTripStats(trip);
    const statusNote =
      stats.remainingBudget < 0
        ? `You are currently over budget by ${formatInr(Math.abs(stats.remainingBudget))}.`
        : stats.isNearOrOverLimit
          ? `Heads up: you have used ${stats.percentUsed}% of your budget, leaving ${formatInr(stats.remainingBudget)}.`
          : `You have ${formatTripAmount(stats.remainingBudget, trip)} remaining out of ${formatTripAmount(stats.totalBudget, trip)} (${stats.percentUsed}% used across ${trip.expenses.length} expenses).`;

    return {
      text: `For **${trip.title}**: Actual spent is ${formatTripAmount(stats.actualSpent, trip)}. ${statusNote}`,
      actions: [
        { label: 'Go to Budget', targetPage: 'budget' },
        { label: 'Open Itinerary', targetPage: 'itinerary' },
      ],
    };
  }

  if (q.includes('day 1') || q.includes('itinerary') || q.includes('schedule')) {
    if (!trip) {
      return {
        text: 'No active trip is selected yet. Open Home to select a trip and view its Day 1 schedule.',
        actions: [{ label: 'Go to Home', targetPage: 'home' }],
      };
    }
    const day1 = trip.itinerary[0];
    if (!day1 || day1.activities.length === 0) {
      return {
        text: `${trip.title} does not have activities on Day 1 yet. You can add your arrival, meals, and sightseeing stops in the Itinerary Planner.`,
        actions: [{ label: 'Open Itinerary', targetPage: 'itinerary' }],
      };
    }
    const lines = day1.activities
      .slice(0, 4)
      .map((a) => `${a.time} — ${a.title} (${a.location})`)
      .join(' • ');
    return {
      text: `Day 1 of ${trip.title} (${day1.dateLabel}): ${lines}.`,
      actions: [
        { label: 'Open Itinerary', targetPage: 'itinerary' },
        { label: 'Go to Budget', targetPage: 'budget' },
      ],
    };
  }

  if (q.includes('pack') || q.includes('outfit') || q.includes('wear') || q.includes('weather')) {
    if (!trip) {
      return {
        text: 'Select a trip first so I can check its sample weather guidance and packing checklist.',
        actions: [{ label: 'Open Outfit Planner', targetPage: 'outfits' }],
      };
    }
    const packed = trip.packingList.filter((i) => i.packed).length;
    const unpacked = trip.packingList
      .filter((i) => !i.packed)
      .slice(0, 3)
      .map((i) => i.label);
    return {
      text: `Based on sample guidance for ${trip.destination} (${trip.weatherLabel}), you have packed ${packed} of ${trip.packingList.length} items.${
        unpacked.length > 0
          ? ` Still unchecked: ${unpacked.join(', ')}.`
          : ' Everything on your checklist is packed!'
      }`,
      actions: [
        { label: 'Open Packing List', targetPage: 'outfits' },
        { label: 'Open Itinerary', targetPage: 'itinerary' },
      ],
    };
  }

  if (q.includes('suggest') || q.includes('3-day') || q.includes('destination') || q.includes('trip')) {
    return {
      text: 'For a crisp 3-day budget trip under ₹26,000: try **Jaipur Royal Forts & Bazaars** (₹22,000 est., Winter/Autumn), **Munnar Misty Tea Highlands** (₹24,000 est., Monsoon/Winter), or **Udaipur Lake Palaces** (₹26,000 est., Monsoon).',
      actions: [
        { label: 'Explore Destinations', targetPage: 'destinations' },
        { label: 'Go to Home', targetPage: 'home' },
      ],
    };
  }

  return {
    text: 'I am a prototype travel assistant using prepared trip-aware responses (not a live AI service). Try asking about your remaining budget, Day 1 itinerary, packing checklist, or a 3-day destination suggestion—or jump straight to a workspace tool below.',
    actions: [
      { label: 'Open Itinerary', targetPage: 'itinerary' },
      { label: 'Go to Budget', targetPage: 'budget' },
      { label: 'Open Outfit Planner', targetPage: 'outfits' },
    ],
  };
}

export const AssistantPage: React.FC<AssistantPageProps> = ({
  trip,
  trips,
  onSelectTrip,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: trip
        ? `Hello! I'm connected to your "${trip.title}" trip context. Ask me about your remaining budget, Day 1 schedule, or packing progress—or pick a quick prompt below.`
        : 'Hello! Select or create a trip above, or ask me for a 3-day destination suggestion.',
      timestamp: 'Now',
      actions: [
        { label: 'Open Itinerary', targetPage: 'itinerary' },
        { label: 'Go to Budget', targetPage: 'budget' },
      ],
    },
  ]);
  const [input, setInput] = useState('');

  const sendPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: 'Just now',
    };

    const reply = buildAssistantReply(trimmed, trip);
    const botMsg: ChatMessage = {
      id: `msg-a-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      timestamp: 'Just now',
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const resetChat = () => {
    setMessages([
      {
        id: `msg-reset-${Date.now()}`,
        sender: 'assistant',
        text: trip
          ? `Started a fresh chat for "${trip.title}". What would you like to check?`
          : 'Started a fresh chat. Choose a quick prompt below to get started.',
        timestamp: 'Now',
        actions: [{ label: 'Go to Home', targetPage: 'home' }],
      },
    ]);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-slate-500 mb-1">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#0D9488] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-[#0F172A]">Travel Assistant</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#0F172A]">Travel Assistant Chatbot</h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold">
              <Sparkles className="w-3 h-3 text-[#0D9488]" />
              Prototype Assistant • Uses simulated trip-aware responses
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={resetChat}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Chat
        </button>
      </div>

      {/* Chat Workspace Card */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[560px]">
        {/* Top Context Strip */}
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Trip Context:</span>
            <select
              value={trip?.id ?? ''}
              onChange={(e) => onSelectTrip(e.target.value)}
              disabled={trips.length === 0}
              aria-label="Trip context for assistant"
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-semibold text-[#0F172A]"
            >
              {trips.length === 0 ? (
                <option value="">No trips available</option>
              ) : (
                trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.startDate})
                  </option>
                ))
              )}
            </select>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
          >
            Return to Dashboard
          </button>
        </div>

        {/* Scrollable Conversation History */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-[#0F172A] text-[#2DD4BF] flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] sm:max-w-[75%] space-y-2 ${
                    isUser ? 'items-end flex flex-col' : ''
                  }`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#0D9488] text-white rounded-tr-xs'
                        : 'bg-slate-100 text-[#0F172A] border border-slate-200 rounded-tl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.actions.map((act) => (
                        <button
                          key={act.label}
                          type="button"
                          onClick={() => onNavigate(act.targetPage)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-slate-300 hover:border-[#0D9488] hover:text-[#0D9488] text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          {act.label}
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 text-[#0D9488] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Prompts + Fixed Bottom Composer */}
        <div className="p-3.5 border-t border-slate-200 bg-slate-50/80 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendPrompt(q)}
                className="px-3 py-1 rounded-full bg-white border border-slate-300 hover:border-[#0D9488] hover:text-[#0D9488] text-[11px] font-semibold text-slate-700 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about remaining budget, Day 1 schedule, packing, or 3-day trips..."
              aria-label="Message travel assistant"
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
