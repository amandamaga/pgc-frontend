import { useParams, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { getLang, translations } from "../../lib/game-i18n";

// Mock data - em produção virá do backend
const mockPartnerName = "Maria";

export function GameWaitingPage() {
  const { sessionId, participantId } = useParams();
  const T = translations[getLang(sessionId)];
  const navigate = useNavigate();
  const [isReady, setIsReady] = useState(false);

  // Mock: simula que o parceiro ficou pronto após 3 segundos
  // Em produção, isso seria via WebSocket/polling
  useEffect(() => {
    const basePath = sessionId && participantId
      ? `/session/${sessionId}/participant/${participantId}`
      : `/game-preview`;

    const timer = setTimeout(() => {
      setIsReady(true);
      // Aguarda mais 1 segundo para mostrar a mensagem de sucesso
      setTimeout(() => {
        navigate(`${basePath}/flow-vertical?round=1`);
      }, 1500);
    }, 3000);

    return () => clearTimeout(timer);
  }, [sessionId, participantId, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-8" style={{ backgroundColor: "#F7F7F7" }}>
      <div className="w-full max-w-md">
        {/* Waiting Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-3xl shadow-sm p-8 text-center border-2 border-b-[5px]"
          style={{ borderColor: isReady ? "#58CC02" : "#1CB0F6" }}
        >
          {/* Icon */}
          <div className="mb-6 flex justify-center">
            <motion.div
              animate={{
                scale: isReady ? [1, 1.15, 1] : 1,
                backgroundColor: isReady ? "#58CC02" : "#1CB0F6"
              }}
              transition={{
                duration: isReady ? 0.5 : 0.3,
                ease: "easeInOut",
                backgroundColor: { duration: 0.5 }
              }}
              className="w-28 h-28 rounded-full flex items-center justify-center border-4 shadow-lg"
              style={{
                borderColor: "#FFFFFF"
              }}
            >
              {isReady ? (
                <motion.svg
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  fill="none"
                >
                  <path
                    d="M16 32 L28 44 L48 20"
                    stroke="white"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </motion.svg>
              ) : (
                <motion.svg
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  width="48"
                  height="48"
                  viewBox="0 0 48 48"
                  fill="none"
                >
                  <circle cx="24" cy="24" r="20" stroke="white" strokeWidth="4" opacity="0.3" />
                  <path
                    d="M44 24a20 20 0 01-20 20"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </motion.svg>
              )}
            </motion.div>
          </div>

          {/* Title */}
          <motion.h1
            key={isReady ? "ready" : "waiting"}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-nunito font-black text-4xl mb-3"
            style={{ color: "#3C3C3C" }}
          >
            {isReady ? T.allReady : T.waitingFor(mockPartnerName)}
          </motion.h1>

          {/* Description */}
          <motion.p
            key={isReady ? "ready-desc" : "waiting-desc"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="font-nunito font-bold text-lg mb-6"
            style={{ color: isReady ? "#58CC02" : "#1CB0F6" }}
          >
            {isReady
              ? T.gameStarting
              : T.partnerNotReady(mockPartnerName)
            }
          </motion.p>

          {/* Loading Animation - Only show when waiting */}
          {!isReady && (
            <div className="flex justify-center gap-2.5">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-3.5 h-3.5 rounded-full"
                  style={{ backgroundColor: "#1CB0F6" }}
                  animate={{ y: [0, -12, 0] }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: i * 0.15,
                  }}
                />
              ))}
            </div>
          )}
        </motion.div>

        {/* Partner Status Info */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6 p-5 rounded-2xl text-center border-2"
          style={{ backgroundColor: "white", borderColor: "#E5E5E5" }}
        >
          <div className="flex items-center justify-center gap-4 mb-3">
            {/* Você (sempre pronto) */}
            <div className="flex flex-col items-center gap-2">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center border-3 shadow-sm relative"
                style={{
                  backgroundColor: "#58CC02",
                  borderColor: "#FFFFFF"
                }}
              >
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <circle cx="14" cy="9" r="5" fill="white" />
                  <ellipse cx="14" cy="21" rx="8" ry="6" fill="white" />
                </svg>
                <div
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 flex items-center justify-center"
                  style={{ backgroundColor: "#58CC02", borderColor: "white" }}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6 L5 9 L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              <p className="font-nunito font-bold text-xs" style={{ color: "#3C3C3C" }}>
                {T.you}
              </p>
            </div>

            {/* Linha conectora */}
            <div className="flex-1 h-0.5 rounded-full" style={{ backgroundColor: isReady ? "#58CC02" : "#E5E5E5" }} />

            {/* Parceiro (estado condicional) */}
            <div className="flex flex-col items-center gap-2">
              <motion.div
                animate={{
                  backgroundColor: isReady ? "#58CC02" : "#CACACA",
                  scale: isReady ? [1, 1.1, 1] : 1
                }}
                transition={{ duration: 0.3 }}
                className="w-14 h-14 rounded-full flex items-center justify-center border-3 shadow-sm relative"
                style={{
                  borderColor: "#FFFFFF"
                }}
              >
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <circle cx="14" cy="9" r="5" fill="white" />
                  <ellipse cx="14" cy="21" rx="8" ry="6" fill="white" />
                </svg>
                {isReady && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 flex items-center justify-center"
                    style={{ backgroundColor: "#58CC02", borderColor: "white" }}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6 L5 9 L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </motion.div>
                )}
              </motion.div>
              <p className="font-nunito font-bold text-xs" style={{ color: isReady ? "#3C3C3C" : "#8B8B8B" }}>
                {mockPartnerName}
              </p>
            </div>
          </div>
          <motion.p
            key={isReady ? "complete" : "waiting-status"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-nunito font-bold text-sm"
            style={{ color: isReady ? "#58CC02" : "#8B8B8B" }}
          >
            {isReady ? T.pairComplete : T.waitingConnection}
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}