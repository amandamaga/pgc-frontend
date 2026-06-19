import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { getLang, translations, type Lang } from "../../lib/game-i18n";
import { GameButton } from "../../components/game/game-button";
import { CoinCounter } from "../../components/game/coin-counter";
import { PiggyBankCounter } from "../../components/game/piggy-bank-counter";
import { PartnerCoinCounter } from "../../components/game/partner-coin-counter";
import { motion, AnimatePresence } from "motion/react";
import { useGameSounds } from "../../hooks/use-game-sounds";

import pair1 from "figma:asset/ec875599e3b3e0962fccd17856a6fd86d36d414e.png";
import pair2 from "figma:asset/c99f6425e43d6b458f75fbc39588f282dbc52c07.png";
import pair3 from "figma:asset/bdadaaf150b8478df1427017981703394582ebd3.png";
import pair4 from "figma:asset/f91f9158ecd1957495089e4cfead644c25680c4d.png";
import pair5 from "figma:asset/c8bb8b16f266c34bce8c6085384ad8c47dd8eef4.png";
import pair6 from "figma:asset/0747e5b4fa7551e0ddf7541dae80a91bdfbca5fe.png";
import pair7 from "figma:asset/8f91b12e68c7418507d5d9f7f3bc9780df2e6067.png";
import pair8 from "figma:asset/5607e13031fb30930474fc3a7a56c0c4895cebcb.png";

const characterPairs: { image: string; names: Record<Lang, [string, string]> }[] = [
  { image: pair1, names: { pt: ["Lucas", "Miguel"],     no: ["Erik", "Lars"] } },
  { image: pair2, names: { pt: ["Rafael", "Daniel"],    no: ["Henrik", "Magnus"] } },
  { image: pair3, names: { pt: ["Pedro", "Sofia"],      no: ["Anders", "Astrid"] } },
  { image: pair4, names: { pt: ["João", "Felipe"],      no: ["Olav", "Jonas"] } },
  { image: pair5, names: { pt: ["Ana", "Beatriz"],      no: ["Ingrid", "Linnea"] } },
  { image: pair6, names: { pt: ["Julia", "Mariana"],    no: ["Maja", "Sofie"] } },
  { image: pair7, names: { pt: ["Isabella", "Cecília"], no: ["Emma", "Nora"] } },
  { image: pair8, names: { pt: ["Laura", "Amanda"],     no: ["Frida", "Tuva"] } },
];

const PARTNER_NAMES: Record<Lang, string> = {
  pt: "Maria",
  no: "Mari",
};

const mockRounds = [
  { id: 1, distributorSide: "A" as const, coinA: 6, coinB: 6, pairIndex: 0 },
  { id: 2, distributorSide: "B" as const, coinA: 12, coinB: 0, pairIndex: 1 },
  { id: 3, distributorSide: "A" as const, coinA: 8, coinB: 4, pairIndex: 2 },
  { id: 4, distributorSide: "B" as const, coinA: 4, coinB: 8, pairIndex: 3 },
];

const TOTAL_TRIALS = 4;

type GameStep =
  | "distribute"
  | "distributing"
  | "justice"
  | "punishment"
  | "trial-result";

type TrialResultType = "culturant" | "punished" | "neutral";

// ── Flat coin icon ─────────────────────────────────────────────────────────────
type CoinVariant = "gold" | "silver";

const COIN_PALETTE: Record<CoinVariant, { outer: string; stroke: string; inner: string; text: string }> = {
  gold:   { outer: "#FFD900", stroke: "#CE9200", inner: "#F5C400", text: "#CE9200" },
  silver: { outer: "#D9DDE3", stroke: "#7A8290", inner: "#EEF1F4", text: "#5A6271" },
};

function FlatCoin({ size = 24, variant = "gold" }: { size?: number; variant?: CoinVariant }) {
  const c = COIN_PALETTE[variant];
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="14" fill={c.outer} />
      <circle cx="16" cy="16" r="14" stroke={c.stroke} strokeWidth="2.5" />
      <circle cx="16" cy="16" r="10" fill={c.inner} />
      <text x="16" y="21" textAnchor="middle" fontSize="12" fontWeight="900" fill={c.text} fontFamily="sans-serif">
        $
      </text>
    </svg>
  );
}

// ── Vertical coin pile (stacked) ───────────────────────────────────────────────
function CoinPile({ count, labelColor = "#3C3C3C", hidden = false, variant = "gold" }: { count: number; labelColor?: string; hidden?: boolean; variant?: CoinVariant }) {
  const COIN_SIZE = 24;
  const STEP = 6;
  const visible = hidden ? 0 : count;
  const stackHeight = Math.max(visible, 1) * STEP + COIN_SIZE - STEP;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: COIN_SIZE, height: stackHeight }}>
        <AnimatePresence>
          {hidden ? (
            <motion.div key="hidden" className="absolute flex items-center justify-center"
              style={{ bottom: 0, left: 0, width: COIN_SIZE, height: COIN_SIZE, borderRadius: "50%", backgroundColor: COIN_PALETTE[variant].outer, border: `2px solid ${COIN_PALETTE[variant].stroke}` }}
              initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <span className="font-nunito font-black text-base" style={{ color: COIN_PALETTE[variant].text, lineHeight: 1 }}>?</span>
            </motion.div>
          ) : visible === 0 ? (
            <motion.div key="empty" className="absolute" style={{ bottom: 0, left: 0, opacity: 0.25 }}>
              <FlatCoin size={COIN_SIZE} variant={variant} />
            </motion.div>
          ) : (
            Array.from({ length: visible }, (_, i) => (
              <motion.div
                key={i}
                className="absolute"
                style={{ bottom: i * STEP, left: 0 }}
                initial={{ opacity: 0, y: -(COIN_SIZE + 4) }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -(COIN_SIZE + 4) }}
                transition={{ type: "spring", stiffness: 480, damping: 26 }}
              >
                <FlatCoin size={COIN_SIZE} variant={variant} />
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
      <span className="font-nunito font-black text-lg" style={{ color: labelColor, lineHeight: 1 }}>
        {hidden ? "?" : count}
      </span>
    </div>
  );
}

// ── Player response card ───────────────────────────────────────────────────────
function ResponseCard({ name, color, answer, isYou = false }: {
  name: string; color: string; answer: string | null; isYou?: boolean;
}) {
  const avatarColor = answer ? color : "#CACACA";
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  return (
    <AnimatePresence mode="wait">
      {answer ? (
        <motion.div
          key="answered"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="bg-white rounded-2xl border-2 border-b-[3px] p-2 shadow-sm"
          style={{ borderColor: color }}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0 shadow-sm"
                style={{ backgroundColor: avatarColor, borderColor: "#FFFFFF" }}>
                <span className="font-nunito font-black text-base text-white" style={{ lineHeight: 1 }}>{initial}</span>
              </div>
              <p className="font-nunito font-black text-base truncate" style={{ color: "#3C3C3C" }}>{name}</p>
            </div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, delay: 0.1 }}
              className="px-3 py-1 rounded-lg border-2 border-b-[3px] flex-shrink-0"
              style={{
                backgroundColor: isYou ? "#F0FFF4" : "#E8F7FF",
                borderColor: color
              }}
            >
              <p className="font-nunito font-black text-base" style={{ color }}>{answer}</p>
            </motion.div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="thinking"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-2xl border-2 border-b-[3px] p-2 shadow-sm"
          style={{ borderColor: "#E5E5E5" }}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0 shadow-sm"
                style={{ backgroundColor: "#CACACA", borderColor: "#FFFFFF" }}>
                <span className="font-nunito font-black text-base text-white" style={{ lineHeight: 1 }}>{initial}</span>
              </div>
              <p className="font-nunito font-black text-base truncate" style={{ color: "#8B8B8B" }}>{name}</p>
            </div>
            <div className="flex gap-1.5 flex-shrink-0">
              {[0, 1, 2].map((i) => (
                isYou ? (
                  <div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: "#E5E5E5" }} />
                ) : (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: "#1CB0F6" }}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
                  />
                )
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export function ExperimentFlowVertical() {
  const navigate = useNavigate();
  const { sessionId, participantId } = useParams();
  const T = translations[getLang(sessionId)];
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState<GameStep>("distribute");
  const [revealed, setRevealed] = useState(false);
  const [distributingPhase, setDistributingPhase] = useState<"before" | "after">("before");
  const [coins, setCoins] = useState<number>(10);
  const [partnerCoins] = useState<number>(10);
  const [piggyBank, setPiggyBank] = useState<number>(0);

  const [judgment, setJudgment] = useState<"just" | "unjust" | null>(null);
  const [partnerJudgment, setPartnerJudgment] = useState<"just" | "unjust" | null>(null);
  const [wantsToPunish, setWantsToPunish] = useState<boolean | null>(null);
  const [partnerWantsToPunish, setPartnerWantsToPunish] = useState<boolean | null>(null);
  const [trialResultType, setTrialResultType] = useState<TrialResultType>("neutral");
  const [transferredCount, setTransferredCount] = useState(0);

  const { playCulturantSound } = useGameSounds();

  const imageRef = useRef<HTMLDivElement>(null);
  const [travelDistance, setTravelDistance] = useState(0);

  const currentTrial = parseInt(searchParams.get("round") || "1");
  const stimulusIndex = (currentTrial - 1) % mockRounds.length;
  const currentStimulus = mockRounds[stimulusIndex];
  const lang = getLang(sessionId);
  const rawPair = characterPairs[currentStimulus.pairIndex];
  const [nameA, nameB] = rawPair.names[lang];
  const currentPair = { image: rawPair.image, nameA, nameB };
  const partnerName = PARTNER_NAMES[lang];

  const distributorName = currentStimulus.distributorSide === "A" ? currentPair.nameA : currentPair.nameB;
  const receiverCoins = currentStimulus.distributorSide === "A" ? currentStimulus.coinB : currentStimulus.coinA;
  const distributorIsA = currentStimulus.distributorSide === "A";
  const total = currentStimulus.coinA + currentStimulus.coinB;

  // Base path for navigation (supports preview mode)
  const basePath = sessionId && participantId
    ? `/session/${sessionId}/participant/${participantId}`
    : `/game-preview`;

  // ── Distributing phase animation ──────────────────────────────────────────
  useEffect(() => {
    if (step === "distributing") {
      if (imageRef.current) {
        setTravelDistance(imageRef.current.offsetWidth * 0.5);
      }
      setDistributingPhase("before");
      setTransferredCount(0);
      const coinTimers: ReturnType<typeof setTimeout>[] = [];

      const startTimer = setTimeout(() => {
        setDistributingPhase("after");
        // Increment receiver count as each coin lands (130ms stagger + 700ms flight)
        for (let i = 0; i < receiverCoins; i++) {
          const t = setTimeout(() => setTransferredCount(i + 1), i * 130 + 700);
          coinTimers.push(t);
        }
      }, 1200);

      const endTimer = setTimeout(() => {
        setRevealed(true);
        setStep("justice");
      }, 1200 + receiverCoins * 130 + 900);

      return () => {
        clearTimeout(startTimer);
        clearTimeout(endTimer);
        coinTimers.forEach(clearTimeout);
      };
    }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Culturant sound on trial-result ───────────────────────────────────────
  useEffect(() => {
    if (step === "trial-result" && trialResultType === "culturant") {
      const timer = setTimeout(() => playCulturantSound(), 400);
      return () => clearTimeout(timer);
    }
  }, [step, trialResultType, playCulturantSound]);

  // ── goNext ────────────────────────────────────────────────────────────────
  const goNext = () => {
    setRevealed(false);
    setJudgment(null);
    setPartnerJudgment(null);
    setWantsToPunish(null);
    setPartnerWantsToPunish(null);

    if (currentTrial >= TOTAL_TRIALS) {
      navigate(`${basePath}/end`);
      return;
    }
    setStep("distribute");
    navigate(`${basePath}/flow-vertical?round=${currentTrial + 1}`, { replace: true });
  };

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleJudgment = (choice: "just" | "unjust") => {
    setJudgment(choice);
    setTimeout(() => {
      const mock: "just" | "unjust" = Math.random() > 0.5 ? "just" : "unjust";
      setPartnerJudgment(mock);
      setTimeout(() => setStep("punishment"), 2000);
    }, 1800);
  };

  const handlePunishment = (punish: boolean) => {
    setWantsToPunish(punish);
    setTimeout(() => {
      const partnerPunishes = Math.random() > 0.5;
      setPartnerWantsToPunish(partnerPunishes);
      setTimeout(() => {
        const concordaram = judgment === partnerJudgment;
        const ambosPunem = punish && partnerPunishes;

        if (punish) setCoins((p) => p - 1);

        if (concordaram && ambosPunem) {
          setPiggyBank((p) => p + 3);
          setTrialResultType("culturant");
          setStep("trial-result");
        } else if (punish) {
          setTrialResultType("punished");
          setStep("trial-result");
        } else {
          goNext();
        }
      }, 2000);
    }, 1800);
  };

  return (
    <div className="h-full flex flex-col" style={{ backgroundColor: "#F7F7F7" }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="bg-white flex-shrink-0 border-b-2 shadow-sm" style={{ borderColor: "#E5E5E5" }}>
        <div className="max-w-2xl mx-auto px-4 pt-2 pb-2">
          {/* Coin counters */}
          <div className="flex items-center justify-center gap-3">
            <div className="flex-shrink-0">
              <CoinCounter count={coins} label="Você" />
            </div>
            <div className={`flex justify-center ${piggyBank > 0 ? "flex-1" : "flex-shrink-0"}`}>
              <PiggyBankCounter count={piggyBank} label={T.together} />
            </div>
            <div className="flex-shrink-0">
              <PartnerCoinCounter count={partnerCoins} partnerName={partnerName} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Content: narrow centered column (Duolingo-style) ──────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-lg mx-auto px-4 pt-2 pb-2">

          {/* ══ STEPS: distribute / distributing / justice / punishment ════════ */}
          {(step === "distribute" || step === "distributing" || step === "justice" || step === "punishment") && (
            <div className="space-y-2">

              {/* Character row: [card] [coins ↔ coins] [card] */}
              {(() => {
                let coinA: number, coinB: number;
                let hideA = false, hideB = false;
                if (step === "distributing") {
                  coinA = distributorIsA ? total - transferredCount : transferredCount;
                  coinB = !distributorIsA ? total - transferredCount : transferredCount;
                } else if (step === "distribute") {
                  coinA = distributorIsA ? total : 0;
                  coinB = !distributorIsA ? total : 0;
                  hideA = distributorIsA;
                  hideB = !distributorIsA;
                } else {
                  coinA = currentStimulus.coinA;
                  coinB = currentStimulus.coinB;
                }
                const PHOTO_H = 0; // unused — photo uses aspect-ratio: 1
                const showArrow =
                  (step === "distributing" && distributingPhase === "after") ||
                  step === "justice" ||
                  step === "punishment";
                return (
                  <div className="relative rounded-3xl border-2 border-dashed shadow-sm pt-5 pb-3 px-3"
                    style={{ backgroundColor: "#FAF7F0", borderColor: "#D9D0BB" }}>
                    {/* "A história" label */}
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full border-2 shadow-sm flex items-center gap-1.5 whitespace-nowrap"
                      style={{ backgroundColor: "#FAF7F0", borderColor: "#D9D0BB" }}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path d="M1 7 C 3 4, 5 3, 7 3 S 11 4, 13 7 C 11 10, 9 11, 7 11 S 3 10, 1 7 Z" stroke="#8A7A52" strokeWidth="1.4" fill="none" strokeLinejoin="round" />
                        <circle cx="7" cy="7" r="2.2" fill="#8A7A52" />
                      </svg>
                      <span className="font-nunito font-black" style={{ fontSize: 10, color: "#8A7A52", letterSpacing: 0.5 }}>A HISTÓRIA</span>
                    </div>

                    <div ref={imageRef} className="relative flex items-stretch gap-2">

                    {/* ── Card A ── */}
                    {[
                      { name: currentPair.nameA, isDistributor: distributorIsA, side: "left" as const },
                      { name: currentPair.nameB, isDistributor: !distributorIsA, side: "right" as const },
                    ].map(({ name, isDistributor, side }, idx) => {
                      const isLeft = side === "left";
                      return (
                        <div key={name} className={`relative rounded-3xl border-2 border-b-[4px] shadow-md bg-white overflow-hidden flex flex-col flex-shrink-0 ${isLeft ? "order-1" : "order-3"}`}
                          style={{ borderColor: isDistributor ? "#FFD900" : "#1CB0F6", flex: "3 0 0" }}>
                          {isDistributor && (
                            <div className="absolute top-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full border whitespace-nowrap z-10"
                              style={{ backgroundColor: "#FFD900", borderColor: "#CE9200" }}>
                              <span className="font-nunito font-black" style={{ fontSize: 9, color: "#7A5800" }}>
                                {step === "distribute" || step === "distributing" ? T.distributorBadgePresent : T.distributorBadgePast}
                              </span>
                            </div>
                          )}
                          <div className="w-full" style={{
                            aspectRatio: "1 / 1",
                            backgroundImage: `url(${currentPair.image})`,
                            backgroundSize: "220% auto",
                            backgroundPosition: isLeft ? "15% center" : "85% center",
                            backgroundRepeat: "no-repeat",
                          }} role="img" aria-label={name} />
                          <p className="font-nunito font-black text-xs text-center py-1.5 px-1 leading-tight" style={{ color: "#3C3C3C" }}>{name}</p>
                        </div>
                      );
                    })}

                    {/* ── Center: coin piles + arrow ── */}
                    <div className="order-2 relative flex items-center justify-center gap-1 py-1" style={{ flex: "2 0 0" }}>
                      {/* Vertical separator (subtle, behind everything) */}
                      <div className="absolute pointer-events-none" style={{ left: "50%", top: "10%", bottom: "10%", width: 0, borderLeft: "1px dashed #C0C7D2" }} />
                      {/* Pile A */}
                      <div className="flex-1 flex justify-center">
                        <CoinPile count={coinA} hidden={hideA} labelColor="#3C3C3C" variant="silver" />
                      </div>

                      {/* Direction arrow */}
                      <div className="flex-shrink-0 flex flex-col items-center justify-center" style={{ width: 28 }}>
                        <AnimatePresence>
                          {showArrow && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.5 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ type: "spring", stiffness: 320, damping: 20 }}>
                              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                                <circle cx="14" cy="14" r="13" fill="#EEF1F4" stroke="#7A8290" strokeWidth="1.5" />
                                <path
                                  d={distributorIsA ? "M8 14 L20 14 M16 10 L20 14 L16 18" : "M20 14 L8 14 M12 10 L8 14 L12 18"}
                                  stroke="#5A6271" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                                />
                              </svg>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Pile B */}
                      <div className="flex-1 flex justify-center">
                        <CoinPile count={coinB} hidden={hideB} labelColor="#3C3C3C" variant="silver" />
                      </div>
                    </div>

                    {/* Flying coins (center → side, horizontal arc) */}
                    {step === "distributing" && distributingPhase === "after" && travelDistance > 0 && (
                      <div className="absolute inset-0 pointer-events-none">
                        {Array.from({ length: receiverCoins }, (_, i) => {
                          const travel = travelDistance * 0.42;
                          const startX = distributorIsA ? -travel : travel;
                          const endX = -startX;
                          return (
                            <motion.div
                              key={i}
                              className="absolute"
                              style={{ top: "50%", left: "50%", marginLeft: -11, marginTop: -11 }}
                              initial={{ x: startX, y: 0, opacity: 0, scale: 0.5 }}
                              animate={{
                                x: endX,
                                y: [0, -22, -22, 0],
                                opacity: [0, 1, 1, 0.9],
                                scale: [0.5, 1, 1, 0.85],
                              }}
                              transition={{
                                duration: 0.65,
                                delay: i * 0.13,
                                times: [0, 0.25, 0.8, 1],
                                ease: "easeInOut",
                              }}
                            >
                              <FlatCoin size={22} variant="silver" />
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                    </div>
                  </div>
                );
              })()}

              {/* ── Action area below image ─────────────────────────────── */}
              <AnimatePresence mode="wait">

                {/* DISTRIBUTE: button */}
                {step === "distribute" && (
                  <motion.div key="distribute-button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}>
                    <GameButton variant="primary" size="lg" onClick={() => setStep("distributing")} className="w-full shadow-lg">
                      <span className="flex items-center justify-center gap-2">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                          <path d="M8 5l8 7-8 7V5z" fill="currentColor" />
                        </svg>
                        {T.seeStory}
                      </span>
                    </GameButton>
                  </motion.div>
                )}

                {/* DISTRIBUTING: badge */}
                {step === "distributing" && (
                  <motion.div key="distributing-badge"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex justify-center">
                    <div
                      className="inline-flex items-center gap-2 rounded-2xl border-2 border-b-[4px] px-5 py-2.5 shadow-md"
                      style={{ backgroundColor: "#FFD900", borderColor: "#CE9200" }}>
                      <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
                        <circle cx="14" cy="14" r="12" fill="#CE9200" />
                        <circle cx="14" cy="14" r="8" fill="#FFD900" />
                        <text x="14" y="19" textAnchor="middle" fontSize="10" fontWeight="900" fill="#7A5800" fontFamily="sans-serif">$</text>
                      </svg>
                      <h2 className="font-nunito font-black text-lg" style={{ color: "#7A5800" }}>
                        {T.distributingLabel}
                      </h2>
                    </div>
                  </motion.div>
                )}

                {/* JUSTICE: question + response cards + buttons */}
                {step === "justice" && (
                  <motion.div key="justice-question"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-3">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.1 }}>
                      <div className="relative w-full rounded-2xl border-2 border-b-[3px] px-3 py-2 text-center shadow-sm flex items-center justify-center gap-2"
                        style={{ borderColor: "#FFD900", backgroundColor: "#FFF8E0" }}>
                        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: "#FFD900", border: "2px solid #CE9200" }}>
                          <span className="font-nunito font-black text-base" style={{ color: "#7A5800", lineHeight: 1 }}>?</span>
                        </div>
                        <h2 className="font-nunito font-black text-base leading-tight text-left" style={{ color: "#3C3C3C" }}>
                          {T.justiceQuestion}
                        </h2>
                      </div>
                    </motion.div>

                    <div className="space-y-2">
                      <ResponseCard name="Você" color="#58CC02" answer={judgment ? (judgment === "just" ? "JUSTA" : "INJUSTA") : null} isYou />
                      <ResponseCard name={partnerName} color="#1CB0F6" answer={partnerJudgment ? (partnerJudgment === "just" ? "JUSTA" : "INJUSTA") : null} />
                    </div>

                    {!judgment && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="grid grid-cols-2 gap-3">
                        <GameButton variant="blue" size="lg" onClick={() => handleJudgment("just")} className="w-full">
                          {T.just}
                        </GameButton>
                        <GameButton variant="blue-dark" size="lg" onClick={() => handleJudgment("unjust")} className="w-full">
                          {T.unjust}
                        </GameButton>
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {/* PUNISHMENT: question + response cards + buttons */}
                {step === "punishment" && (
                  <motion.div key="punishment-question"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-3">
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.1 }}>
                      <div className="relative w-full rounded-2xl border-2 border-b-[3px] px-3 py-2 text-center shadow-sm flex items-center justify-center gap-2"
                        style={{ borderColor: "#FFD900", backgroundColor: "#FFF8E0" }}>
                        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: "#FFD900", border: "2px solid #CE9200" }}>
                          <span className="font-nunito font-black text-base" style={{ color: "#7A5800", lineHeight: 1 }}>?</span>
                        </div>
                        <h2 className="font-nunito font-black text-base leading-tight text-left" style={{ color: "#3C3C3C" }}>
                          {T.punishQuestion(distributorName)}
                        </h2>
                      </div>
                    </motion.div>

                    <div className="space-y-2">
                      <ResponseCard name="Você" color="#58CC02" answer={wantsToPunish !== null ? (wantsToPunish ? "SIM" : "NÃO") : null} isYou />
                      <ResponseCard name={partnerName} color="#1CB0F6" answer={partnerWantsToPunish !== null ? (partnerWantsToPunish ? "SIM" : "NÃO") : null} />
                    </div>

                    {wantsToPunish === null && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="grid grid-cols-2 gap-3">
                        <GameButton variant="blue" size="lg" onClick={() => handlePunishment(false)} className="w-full">
                          {T.no}
                        </GameButton>
                        <GameButton variant="danger" size="lg" onClick={() => handlePunishment(true)} className="w-full">
                          {T.yes}
                        </GameButton>
                      </motion.div>
                    )}
                  </motion.div>
                )}

              </AnimatePresence>
            </div>
          )}

          {/* ══ TRIAL RESULT ══════════════════════════════════════════════════ */}
          {step === "trial-result" && (
            <motion.div
              key="trial-result"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.4, type: "spring", stiffness: 180 }}
              className="space-y-5"
            >
              {/* ── CULTURANT ─────────────────────────────────────────────── */}
              {trialResultType === "culturant" && (
                <div className="rounded-3xl border-2 border-b-[5px] p-8 text-center space-y-5 shadow-lg"
                  style={{ backgroundColor: "#58CC02", borderColor: "#46A302" }}>
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 220, damping: 12 }}
                    className="flex justify-center">
                    <div className="w-28 h-28 rounded-full flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: "rgba(255,255,255,0.2)" }}>
                      <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
                        <rect x="24" y="14" width="24" height="28" rx="12" fill="white" />
                        <path d="M12 20 Q12 32 24 32" stroke="white" strokeWidth="6" strokeLinecap="round" fill="none" />
                        <path d="M60 20 Q60 32 48 32" stroke="white" strokeWidth="6" strokeLinecap="round" fill="none" />
                        <rect x="30" y="42" width="12" height="12" fill="white" />
                        <rect x="20" y="54" width="32" height="8" rx="4" fill="white" />
                      </svg>
                    </div>
                  </motion.div>
                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="font-nunito font-black text-4xl text-white leading-tight">
                    {T.youWonCoins}
                  </motion.h2>
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.35, type: "spring", stiffness: 200 }} className="py-2">
                    <p className="font-nunito font-black text-6xl text-white">+3</p>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="flex justify-center gap-3">
                    {[0, 1, 2].map((i) => (
                      <motion.div key={i} initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}
                        transition={{ delay: 0.5 + i * 0.1, type: "spring", stiffness: 250 }}>
                        <FlatCoin size={48} />
                      </motion.div>
                    ))}
                  </motion.div>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="pt-1">
                    <div className="rounded-xl p-4" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
                      <p className="font-nunito font-bold text-base text-white leading-relaxed">
                        {T.culturantMessage.split('\n').map((line, i) => <span key={i}>{line}{i === 0 && <br/>}</span>)}
                      </p>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* ── PUNISHED ──────────────────────────────────────────────── */}
              {trialResultType === "punished" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-3xl border-2 border-b-[5px] p-8 text-center space-y-4 shadow-sm bg-white"
                  style={{ borderColor: "#FF4B4B" }}>
                  <div className="flex justify-center">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "#FFF0F0" }}>
                      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                        <circle cx="20" cy="20" r="18" fill="#FF4B4B" />
                        <path d="M12 20 L28 20 M22 14 L28 20 L22 26" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                  <h2 className="font-nunito font-black text-2xl" style={{ color: "#3C3C3C" }}>
                    {T.youPunished}
                  </h2>
                  <div className="space-y-2.5">
                    <div className="rounded-2xl p-3.5 border-2" style={{ backgroundColor: "#FFF0F0", borderColor: "#FFCACA" }}>
                      <p className="font-nunito font-bold text-base" style={{ color: "#CC2020" }}>
                        {T.youLost1}
                      </p>
                    </div>
                    <div className="rounded-2xl p-3.5 border-2" style={{ backgroundColor: "#FFF8E0", borderColor: "#FFD900" }}>
                      <p className="font-nunito font-bold text-base" style={{ color: "#7A5800" }}>
                        {T.nameLost3(distributorName)}
                      </p>
                    </div>
                    {partnerWantsToPunish !== null && (
                      <div className="rounded-2xl p-3 border-2" style={{ backgroundColor: "#E8F7FF", borderColor: "#1CB0F6" }}>
                        <p className="font-nunito font-bold text-sm" style={{ color: "#1CB0F6" }}>
                          {partnerWantsToPunish ? T.partnerAlsoPunished(partnerName) : T.partnerDidNotPunish(partnerName)}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* ── NEUTRAL ───────────────────────────────────────────────── */}
              {trialResultType === "neutral" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-3xl border-2 border-b-[5px] p-8 text-center space-y-4 shadow-sm bg-white"
                  style={{ borderColor: "#E5E5E5" }}>
                  <div className="flex justify-center">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: "#F5F5F5" }}>
                      <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                        <circle cx="20" cy="20" r="18" fill="#AFAFAF" />
                        <path d="M14 20 L26 20" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                  <h2 className="font-nunito font-black text-2xl" style={{ color: "#3C3C3C" }}>
                    Decisão registrada
                  </h2>
                  <div className="space-y-2.5">
                    <div className="rounded-2xl p-3.5 border-2" style={{ backgroundColor: "#F5F5F5", borderColor: "#E5E5E5" }}>
                      <p className="font-nunito font-bold text-base" style={{ color: "#8B8B8B" }}>
                        Suas moedas permanecem iguais
                      </p>
                    </div>
                    {partnerWantsToPunish !== null && (
                      <div className="rounded-2xl p-3 border-2" style={{ backgroundColor: "#E8F7FF", borderColor: "#1CB0F6" }}>
                        <p className="font-nunito font-bold text-sm" style={{ color: "#1CB0F6" }}>
                          {partnerName} {partnerWantsToPunish ? "decidiu punir" : "também não puniu"}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Continuar button */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: trialResultType === "culturant" ? 0.85 : 0.4 }}>
                <GameButton variant="primary" size="lg" onClick={goNext} className="w-full">
                  {currentTrial >= TOTAL_TRIALS ? T.seeResult : T.continue}
                </GameButton>
              </motion.div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
