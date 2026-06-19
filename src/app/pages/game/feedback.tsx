import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { GameButton } from "../../components/game/game-button";
import { CoinCounter } from "../../components/game/coin-counter";
import { PiggyBankCounter } from "../../components/game/piggy-bank-counter";
import { useGameSounds } from "../../hooks/use-game-sounds";
import { TrendingDown, Minus } from "lucide-react";

export function GameFeedbackPage() {
  const navigate = useNavigate();
  const { sessionId, participantId } = useParams();
  const [searchParams] = useSearchParams();
  const { playSound } = useGameSounds();
  
  const round = parseInt(searchParams.get("round") || "1");
  const judgment = searchParams.get("judgment") || "just";
  const punish = searchParams.get("punish") === "true";
  const coins = parseInt(searchParams.get("coins") || "10");
  const piggyBank = parseInt(searchParams.get("piggyBank") || "0");
  const totalRounds = parseInt(searchParams.get("totalRounds") || "64");
  
  // Simular culturante (25% de chance - em produção, isso viria do backend)
  const [hasCulturant] = useState(() => Math.random() < 0.25);
  const newPiggyBank = hasCulturant ? piggyBank + 2 : piggyBank;
  
  const [displayCoins, setDisplayCoins] = useState(coins);
  const [displayPiggyBank, setDisplayPiggyBank] = useState(piggyBank);
  const [canContinue, setCanContinue] = useState(false);
  const [showCulturant, setShowCulturant] = useState(false);

  // Tocar som ao carregar a página
  useEffect(() => {
    if (punish) {
      playSound('punish');
    }
    // Não toca som ao não punir - silêncio também é feedback
  }, [punish, playSound]);

  // Animar mudança de moedas (se houve punição)
  useEffect(() => {
    if (punish) {
      const timer = setTimeout(() => {
        setDisplayCoins(coins);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [punish, coins]);

  // Mostrar culturante com delay após feedback principal
  useEffect(() => {
    if (hasCulturant) {
      const timer = setTimeout(() => {
        setShowCulturant(true);
        playSound('culturant');
        // Animar incremento do cofrinho
        setTimeout(() => {
          setDisplayPiggyBank(newPiggyBank);
        }, 300);
      }, 2000); // 2 segundos após feedback principal
      return () => clearTimeout(timer);
    }
  }, [hasCulturant, newPiggyBank, playSound]);

  // Delay antes de permitir continuar
  useEffect(() => {
    const totalDelay = hasCulturant ? 4000 : 1500; // Mais tempo se houver culturante
    const timer = setTimeout(() => {
      setCanContinue(true);
    }, totalDelay);
    return () => clearTimeout(timer);
  }, [hasCulturant]);

  const handleContinue = () => {
    if (!canContinue) return;

    if (round >= totalRounds) {
      // Ir para tela de fim
      navigate(`/session/${sessionId}/participant/${participantId}/end?coins=${coins}&piggyBank=${newPiggyBank}`);
    } else {
      // Próxima rodada
      const nextRound = round + 1;
      navigate(
        `/session/${sessionId}/participant/${participantId}/game?round=${nextRound}&coins=${coins}&piggyBank=${newPiggyBank}`
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col p-4 pb-6">
      <div className="max-w-md w-full mx-auto">
        {/* Counters Display - Ambos visíveis */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <CoinCounter count={displayCoins} />
          <PiggyBankCounter count={displayPiggyBank} />
        </div>

        {/* Feedback Card */}
        <div className="bg-white rounded-3xl p-8 shadow-xl mb-6">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ 
                backgroundColor: punish 
                  ? "rgba(255, 90, 95, 0.1)" 
                  : "rgba(79, 141, 247, 0.1)" 
              }}
            >
              {punish ? (
                <TrendingDown 
                  className="w-10 h-10" 
                  style={{ color: "var(--game-danger)" }}
                  strokeWidth={2.5}
                />
              ) : (
                <Minus 
                  className="w-10 h-10" 
                  style={{ color: "var(--game-primary)" }}
                  strokeWidth={2.5}
                />
              )}
            </div>
          </div>

          {/* Result Message */}
          <h2 
            className="font-nunito font-bold text-2xl text-center mb-4"
            style={{ color: "var(--game-text-primary)" }}
          >
            {punish ? "Você puniu o distribuidor" : "Você decidiu não punir"}
          </h2>

          {punish ? (
            <div className="space-y-3">
              <div 
                className="rounded-2xl p-4"
                style={{ backgroundColor: "rgba(255, 90, 95, 0.1)" }}
              >
                <p 
                  className="font-nunito text-base text-center"
                  style={{ color: "var(--game-text-primary)" }}
                >
                  Você perdeu <span className="font-bold">1 moeda</span>
                </p>
              </div>
              <div 
                className="rounded-2xl p-4"
                style={{ backgroundColor: "rgba(255, 90, 95, 0.1)" }}
              >
                <p 
                  className="font-nunito text-base text-center"
                  style={{ color: "var(--game-text-primary)" }}
                >
                  O distribuidor perdeu <span className="font-bold">3 moedas</span>
                </p>
              </div>
            </div>
          ) : (
            <div 
              className="rounded-2xl p-4"
              style={{ backgroundColor: "rgba(79, 141, 247, 0.1)" }}
            >
              <p 
                className="font-nunito text-base text-center"
                style={{ color: "var(--game-text-primary)" }}
              >
                Suas moedas permanecem as mesmas.
              </p>
            </div>
          )}
        </div>

        {/* Culturant Feedback Card */}
        {showCulturant && (
          <div 
            className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-4 animate-pulse"
            style={{ 
              borderColor: "#FFD700",
              animation: "pulse 1s ease-in-out 2"
            }}
          >
            {/* Icon */}
            <div className="flex justify-center mb-4">
              <div className="text-6xl">🤝</div>
            </div>

            {/* Title */}
            <h2 
              className="font-nunito font-bold text-2xl text-center mb-3"
              style={{ color: "var(--game-success)" }}
            >
              Vocês concordaram!
            </h2>

            {/* Message */}
            <p 
              className="font-nunito text-base text-center mb-4"
              style={{ color: "var(--game-text-primary)" }}
            >
              A dupla ganhou moedas!
            </p>

            {/* Piggy Bank Display */}
            <div 
              className="rounded-2xl p-5 border-2"
              style={{ 
                backgroundColor: "#FFF9E6",
                borderColor: "#FFD700"
              }}
            >
              <div className="flex items-center justify-center gap-3">
                <div className="text-4xl">🤝</div>
                <div className="flex flex-col items-center">
                  <p 
                    className="font-nunito text-sm font-medium mb-1"
                    style={{ color: "#8B7000" }}
                  >
                    Cofrinho da dupla
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🪙</span>
                    <span 
                      className="font-nunito font-bold text-3xl"
                      style={{ color: "#8B7000" }}
                    >
                      {displayPiggyBank}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Continue Button */}
        <GameButton 
          onClick={handleContinue}
          className="w-full"
          disabled={!canContinue}
        >
          {round >= totalRounds ? "Ver Resultado Final" : "Próxima Rodada"}
        </GameButton>
      </div>
    </div>
  );
}