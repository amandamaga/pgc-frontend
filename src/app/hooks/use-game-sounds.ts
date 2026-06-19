import { useCallback } from "react";

// Hook para gerenciar sons do jogo seguindo especificações do experimento acadêmico
export function useGameSounds() {
  const playSound = useCallback((type: 'punish' | 'culturant') => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Volume moderado e discreto
    gainNode.gain.value = 0.15;

    const now = audioContext.currentTime;

    switch (type) {
      case 'punish':
        // Som 1: Som de punição (doação para punir)
        // Impacto leve com tom levemente descendente
        // Duração: 400ms
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(480, now);
        oscillator.frequency.exponentialRampToValueAtTime(320, now + 0.4);
        gainNode.gain.setValueAtTime(0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        oscillator.start(now);
        oscillator.stop(now + 0.4);
        break;

      case 'culturant':
        // Som 2: Som vencedor (consequência cultural)
        // Som positivo curto com sensação leve de recompensa (chime)
        // Duração: 500ms
        oscillator.type = 'sine';
        
        // Sequência de notas ascendentes (chime)
        oscillator.frequency.setValueAtTime(523, now);        // C5
        oscillator.frequency.setValueAtTime(659, now + 0.15); // E5
        oscillator.frequency.setValueAtTime(784, now + 0.3);  // G5
        
        gainNode.gain.setValueAtTime(0.15, now);
        gainNode.gain.setValueAtTime(0.15, now + 0.15);
        gainNode.gain.setValueAtTime(0.15, now + 0.3);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        
        oscillator.start(now);
        oscillator.stop(now + 0.5);
        break;
    }
  }, []);

  const playPunishmentSound = useCallback(() => playSound('punish'), [playSound]);
  const playCulturantSound = useCallback(() => playSound('culturant'), [playSound]);

  return { playSound, playPunishmentSound, playCulturantSound };
}