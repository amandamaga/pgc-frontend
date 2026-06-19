import { useSearchParams, useParams } from "react-router";
import { GameButton } from "../../components/game/game-button";
import { CoinCounter } from "../../components/game/coin-counter";
import { PiggyBankCounter } from "../../components/game/piggy-bank-counter";
import { motion } from "motion/react";
import { getLang, translations } from "../../lib/game-i18n";

export function GameEndPage() {
  const { sessionId } = useParams();
  const T = translations[getLang(sessionId)];
  const [searchParams] = useSearchParams();
  const finalCoins = parseInt(searchParams.get("coins") || "10");
  const finalPiggyBank = parseInt(searchParams.get("piggyBank") || "0");

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 py-8" style={{ backgroundColor: "#F7F7F7" }}>
      <div className="max-w-xl w-full">
        {/* Trophy Animation */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 150, damping: 12 }}
          className="flex justify-center mb-8"
        >
          <div
            className="w-32 h-32 rounded-full flex items-center justify-center shadow-lg border-4"
            style={{ backgroundColor: "#FFD900", borderColor: "#FFFFFF" }}
          >
            <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
              {/* Trophy icon flat design */}
              <rect x="24" y="12" width="24" height="28" rx="12" fill="#CE9200" />
              <path d="M10 18 Q10 32 24 32" stroke="#CE9200" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M62 18 Q62 32 48 32" stroke="#CE9200" strokeWidth="6" strokeLinecap="round" fill="none" />
              <rect x="30" y="40" width="12" height="12" fill="#CE9200" />
              <rect x="20" y="52" width="32" height="8" rx="4" fill="#CE9200" />
            </svg>
          </div>
        </motion.div>

        {/* Result Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl p-8 shadow-sm mb-6 border-2 border-b-[5px]"
          style={{ borderColor: "#58CC02" }}
        >
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-nunito font-black text-4xl text-center mb-3"
            style={{ color: "#3C3C3C" }}
          >
            {T.congrats}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="font-nunito font-bold text-xl text-center mb-8"
            style={{ color: "#58CC02" }}
          >
            {T.completedExperiment}
          </motion.p>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <div className="mb-6">
              <h2
                className="font-nunito font-black text-2xl text-center mb-6"
                style={{ color: "#3C3C3C" }}
              >
                {T.yourResults}
              </h2>
            </div>

            {/* Final Counters */}
            <div className="space-y-5 mb-8">
              {/* Individual Coins */}
              <div>
                <p
                  className="font-nunito font-bold text-sm text-center mb-3"
                  style={{ color: "#3C3C3C" }}
                >
                  {T.yourCoins}
                </p>
                <div className="flex justify-center">
                  <CoinCounter count={finalCoins} />
                </div>
              </div>

              {/* Piggy Bank */}
              <div>
                <p
                  className="font-nunito font-bold text-sm text-center mb-3"
                  style={{ color: "#3C3C3C" }}
                >
                  {T.groupCoins}
                </p>
                <div className="flex justify-center">
                  <PiggyBankCounter count={finalPiggyBank} />
                </div>
              </div>
            </div>

            {/* Thank you message */}
            <div
              className="rounded-2xl p-5 border-2"
              style={{ backgroundColor: "#F0FFF4", borderColor: "#58CC02" }}
            >
              <p
                className="font-nunito font-bold text-base text-center leading-relaxed"
                style={{ color: "#3C3C3C" }}
              >
                {T.thankYou}
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Finish Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <GameButton
            onClick={() => {
              // Em produção, isso enviaria os dados para o servidor
              // e redirecionaria para uma tela de agradecimento
              alert("Experimento concluído! Obrigado pela participação.");
            }}
            className="w-full"
            variant="success"
            size="xl"
          >
            {T.finish}
          </GameButton>
        </motion.div>

        {/* Footer message */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center mt-6 font-nunito font-bold text-sm"
          style={{ color: "#8B8B8B" }}
        >
          {T.canClose}
        </motion.p>
      </div>
    </div>
  );
}