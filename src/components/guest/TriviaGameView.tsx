"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Gamepad2,
  Play,
  RotateCcw,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { TRIVIA_QUESTIONS } from "@/data/seed";
import { useRestaurant } from "@/context/RestaurantContext";
import { cn } from "@/lib/utils";

interface Player {
  name: string;
  score: number;
  color: string;
}

const PLAYER_COLORS = ["#C85A32", "#0284C7", "#059669", "#7C3AED", "#D97706"];

export function TriviaGameView({ tableId }: { tableId: string }) {
  const { state, awardLoyaltyPoints } = useRestaurant();
  const table = state.tables.find((t) => t.id === tableId);

  const [phase, setPhase] = useState<"lobby" | "playing" | "result">("lobby");
  const [players, setPlayers] = useState<Player[]>(() => {
    const initialNames = (table?.diners?.length ? table.diners : ["You", "Priya"]).slice(0, 4);
    return initialNames.map((n, i) => ({
      name: n,
      score: 0,
      color: PLAYER_COLORS[i % PLAYER_COLORS.length],
    }));
  });
  const [newPlayer, setNewPlayer] = useState("");
  const [qIndex, setQIndex] = useState(0);
  const [turnIdx, setTurnIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [rewarded, setRewarded] = useState(false);

  const totalRounds = Math.min(TRIVIA_QUESTIONS.length, 6);
  const currentQ = TRIVIA_QUESTIONS[qIndex % TRIVIA_QUESTIONS.length];
  const currentPlayer = players[turnIdx % players.length];

  useEffect(() => {
    if (phase !== "playing" || pickedOption !== null) return;
    const t = window.setTimeout(() => {
      if (timeLeft <= 1) {
        setTimeLeft(0);
        setPickedOption(-1);
      } else {
        setTimeLeft((s) => s - 1);
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [phase, timeLeft, pickedOption]);

  const startGame = () => {
    setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })));
    setQIndex(0);
    setTurnIdx(0);
    setPickedOption(null);
    setTimeLeft(15);
    setRewarded(false);
    setPhase("playing");
  };

  const addPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newPlayer.trim();
    if (!name || players.length >= 5) return;
    setPlayers((prev) => [
      ...prev,
      { name, score: 0, color: PLAYER_COLORS[prev.length % PLAYER_COLORS.length] },
    ]);
    setNewPlayer("");
  };

  const handleAnswer = (idx: number) => {
    if (pickedOption !== null) return;
    setPickedOption(idx);
    if (idx === currentQ.correctIndex) {
      const speedBonus = Math.max(20, timeLeft * 5);
      const earned = 100 + speedBonus;
      setPlayers((prev) =>
        prev.map((p, i) =>
          i === turnIdx % prev.length ? { ...p, score: p.score + earned } : p
        )
      );
    }
  };

  const handleNext = () => {
    if (qIndex + 1 >= totalRounds) {
      setPhase("result");
      if (!rewarded) {
        awardLoyaltyPoints(50, "Table Trivia Night bonus");
        setRewarded(true);
      }
      return;
    }
    setQIndex((q) => q + 1);
    setTurnIdx((t) => (t + 1) % players.length);
    setPickedOption(null);
    setTimeLeft(15);
  };

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-4 pb-28">
      {/* Header Banner */}
      <div className="rounded-[26px] bg-gradient-to-br from-[#231915] via-[#3A2218] to-[#C85A32] p-5 text-white shadow-md">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
            <Gamepad2 className="h-3.5 w-3.5 text-amber-300" />
            Table {tableId} Multiplayer Arcade
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
            <Award className="h-3 w-3" /> +50 pts reward
          </span>
        </div>
        <h2 className="mt-3 font-serif text-2xl font-semibold">
          Spice &amp; Sizzle Table Trivia
        </h2>
        <p className="mt-1 text-xs text-white/80">
          Pass the phone around while your dishes roast in the tandoor! Fastest correct answers win bonus Ember points.
        </p>
      </div>

      {/* LOBBY */}
      {phase === "lobby" && (
        <div className="rounded-[26px] border border-stone-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <Users className="h-4 w-4 text-[#C85A32]" />
              Players at Table ({players.length}/5)
            </h3>
            <span className="text-xs text-stone-500">{totalRounds} rapid questions</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {players.map((p, idx) => (
              <div
                key={`${p.name}-${idx}`}
                className="flex items-center gap-2 rounded-full border border-stone-200 bg-[#FAF9F6] py-1.5 pr-3 pl-2"
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: p.color }}
                >
                  {p.name[0]?.toUpperCase()}
                </span>
                <span className="text-xs font-semibold text-stone-800">{p.name}</span>
              </div>
            ))}
          </div>

          <form onSubmit={addPlayer} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newPlayer}
              onChange={(e) => setNewPlayer(e.target.value)}
              placeholder="Add another friend's name..."
              className="flex-1 rounded-xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#C85A32]"
            />
            <button
              type="submit"
              disabled={players.length >= 5}
              className="inline-flex items-center gap-1 rounded-xl bg-stone-900 px-3.5 py-2.5 text-xs font-bold text-white disabled:opacity-40"
            >
              <UserPlus className="h-4 w-4" />
              Add
            </button>
          </form>

          <button
            type="button"
            onClick={startGame}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C85A32] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#C85A32]/25 hover:bg-[#A94724]"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Trivia Round
          </button>
        </div>
      )}

      {/* PLAYING */}
      {phase === "playing" && (
        <AnimatePresence mode="wait">
          <motion.div
            key={qIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-4"
          >
            {/* Turn & Countdown Bar */}
            <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: currentPlayer.color }}
                >
                  {currentPlayer.name[0]?.toUpperCase()}
                </span>
                <div>
                  <p className="text-[11px] font-semibold text-stone-500">
                    Question {qIndex + 1} of {totalRounds}
                  </p>
                  <p className="text-sm font-bold text-stone-900">
                    {currentPlayer.name}&apos;s turn
                  </p>
                </div>
              </div>
              <div
                className={cn(
                  "flex items-center gap-1 rounded-full px-3 py-1 font-mono text-sm font-bold tabular-nums",
                  timeLeft <= 5
                    ? "bg-red-100 text-red-700"
                    : "bg-amber-100 text-amber-800"
                )}
              >
                <Clock className="h-3.5 w-3.5" />
                {timeLeft}s
              </div>
            </div>

            {/* Question Card */}
            <div className="rounded-[26px] border border-stone-200 bg-white p-5 shadow-sm">
              <span className="rounded-full bg-[#C85A32]/10 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#A94724] uppercase">
                {currentQ.category}
              </span>
              <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-stone-900">
                {currentQ.question}
              </h3>

              <div className="mt-4 space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const revealed = pickedOption !== null;
                  const isCorrect = idx === currentQ.correctIndex;
                  const isPicked = idx === pickedOption;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleAnswer(idx)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition",
                        !revealed &&
                          "border-stone-200 bg-[#FAF9F6] text-stone-800 hover:border-[#C85A32] hover:bg-[#C85A32]/6",
                        revealed &&
                          isCorrect &&
                          "border-emerald-500 bg-emerald-50 text-emerald-900",
                        revealed &&
                          isPicked &&
                          !isCorrect &&
                          "border-red-400 bg-red-50 text-red-800",
                        revealed &&
                          !isCorrect &&
                          !isPicked &&
                          "border-stone-100 bg-stone-50 text-stone-400"
                      )}
                    >
                      <span>{opt}</span>
                      {revealed && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                      {revealed && isPicked && !isCorrect && (
                        <XCircle className="h-4 w-4 text-red-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedOption !== null && (
                <div className="mt-4 rounded-2xl bg-[#FAF9F6] p-3.5 text-xs leading-relaxed text-stone-600 border border-stone-200">
                  <p className="font-bold text-stone-900">
                    {pickedOption === currentQ.correctIndex
                      ? `Nailed it, ${currentPlayer.name}!`
                      : pickedOption === -1
                      ? "Time's up!"
                      : "Close one!"}
                  </p>
                  <p className="mt-1">{currentQ.funFact}</p>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="mt-3 w-full rounded-xl bg-[#1C1917] py-2.5 text-xs font-bold text-white hover:bg-[#C85A32]"
                  >
                    {qIndex + 1 >= totalRounds ? "See Leaderboard" : "Next Question →"}
                  </button>
                </div>
              )}
            </div>

            {/* Live Scoreboard */}
            <div className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
              <p className="mb-2 text-[10px] font-bold tracking-wider text-stone-400 uppercase">
                Live Table Standings
              </p>
              <div className="flex flex-wrap gap-2">
                {sortedPlayers.map((p) => (
                  <div
                    key={p.name}
                    className="flex items-center gap-2 rounded-full bg-[#FAF9F6] px-3 py-1 text-xs font-semibold border border-stone-200"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                    <span>{p.name}</span>
                    <span className="font-mono font-bold tabular-nums text-[#C85A32]">
                      {p.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* RESULT */}
      {phase === "result" && (
        <div className="rounded-[28px] border border-stone-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <Crown className="h-7 w-7" />
          </div>
          <h3 className="mt-3 font-serif text-2xl font-semibold text-stone-900">
            {sortedPlayers[0]?.name} wins the table!
          </h3>
          <p className="mt-1 text-xs font-semibold text-emerald-700">
            +50 Ember Loyalty Points added to your wallet
          </p>

          <div className="mt-5 space-y-2 text-left">
            {sortedPlayers.map((p, idx) => (
              <div
                key={p.name}
                className={cn(
                  "flex items-center justify-between rounded-2xl border px-4 py-3",
                  idx === 0
                    ? "border-amber-300 bg-amber-50/70"
                    : "border-stone-200 bg-[#FAF9F6]"
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-stone-500">
                    #{idx + 1}
                  </span>
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.name[0]?.toUpperCase()}
                  </span>
                  <span className="text-sm font-bold text-stone-900">{p.name}</span>
                </div>
                <span className="font-mono text-base font-bold tabular-nums text-[#C85A32]">
                  {p.score} pts
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={startGame}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1C1917] py-3.5 text-sm font-bold text-white hover:bg-[#C85A32]"
          >
            <RotateCcw className="h-4 w-4" />
            Play Another Round
          </button>
        </div>
      )}
    </div>
  );
}
