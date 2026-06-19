import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";

function FlatCoinSm() {
  return (
    <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="14" fill="#FFD900" />
      <circle cx="16" cy="16" r="14" stroke="#CE9200" strokeWidth="2.5" />
      <circle cx="16" cy="16" r="10" fill="#F5C400" />
      <text x="16" y="21" textAnchor="middle" fontSize="12" fontWeight="900" fill="#CE9200" fontFamily="sans-serif">$</text>
    </svg>
  );
}

function PiggyIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
      <ellipse cx="18" cy="22" rx="13" ry="11" fill="#FFD900" stroke="#CE9200" strokeWidth="2" />
      <circle cx="28" cy="16" r="7" fill="#FFD900" stroke="#CE9200" strokeWidth="2" />
      <ellipse cx="32" cy="18" rx="3.5" ry="2.5" fill="#F5C400" stroke="#CE9200" strokeWidth="1.5" />
      <circle cx="31" cy="18" r="0.7" fill="#CE9200" />
      <circle cx="33" cy="18" r="0.7" fill="#CE9200" />
      <ellipse cx="26" cy="10" rx="3" ry="2" fill="#FFD900" stroke="#CE9200" strokeWidth="1.5" />
      <circle cx="29" cy="14" r="1.2" fill="#CE9200" />
      <rect x="14" y="11" width="8" height="2.5" rx="1.25" fill="#CE9200" />
      <rect x="10" y="30" width="4" height="5" rx="2" fill="#FFD900" stroke="#CE9200" strokeWidth="1.5" />
      <rect x="18" y="30" width="4" height="5" rx="2" fill="#FFD900" stroke="#CE9200" strokeWidth="1.5" />
    </svg>
  );
}

interface PiggyBankCounterProps {
  count: number;
  label?: string;
}

export function PiggyBankCounter({ count, label = "Juntos" }: PiggyBankCounterProps) {
  const prevCountRef = useRef(count);
  const [showChange, setShowChange] = useState<number>(0);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (count !== prevCountRef.current) {
      const change = count - prevCountRef.current;
      prevCountRef.current = count;
      setShowChange(change);
      setPulse(true);

      const timer = setTimeout(() => {
        setShowChange(0);
        setPulse(false);
      }, 1800);

      return () => clearTimeout(timer);
    }
  }, [count]);

  return (
    <div className="relative flex-shrink-0">
      <AnimatePresence>
        {showChange !== 0 && (
          <motion.div
            key={`change-${showChange}-${Date.now()}`}
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -44, scale: 0.85 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute left-1/2 -translate-x-1/2 z-50 pointer-events-none"
            style={{ bottom: "100%" }}
          >
            <div
              className="font-nunito font-black text-sm px-3 py-1 rounded-xl whitespace-nowrap border-2"
              style={{
                backgroundColor: "#FFD900",
                borderColor: "#CE9200",
                color: "#7A5800",
              }}
            >
              +{showChange}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={pulse ? { scale: [1, 1.12, 1] } : { scale: 1 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="flex items-center gap-2.5 rounded-2xl border-2 border-b-[4px] px-4 py-2.5 cursor-default select-none shadow-md"
        style={{ backgroundColor: "#FFFFFF", borderColor: "#FFD900" }}
      >
        <motion.div
          animate={pulse ? { rotate: [0, -5, 5, -5, 0] } : { rotate: 0 }}
          transition={{ duration: 0.5 }}
        >
          <PiggyIcon />
        </motion.div>
        <div className="flex items-center gap-2">
          {/* Moedas visuais - crescem conforme ganham */}
          {count > 0 && (
            <div className="flex items-center gap-0.5">
              {Array.from({ length: count }, (_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: i * 0.03, type: "spring", stiffness: 450, damping: 18 }}
                >
                  <FlatCoinSm />
                </motion.div>
              ))}
            </div>
          )}
          {/* Número e Label */}
          <div className="flex items-center gap-1.5">
            <span className="font-nunito font-black text-2xl leading-none" style={{ color: "#FFD900" }}>
              {count}
            </span>
            <span
              className="font-nunito font-bold uppercase leading-none"
              style={{ fontSize: "11px", color: "#CE9200", letterSpacing: "0.05em" }}
            >
              {label}
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}