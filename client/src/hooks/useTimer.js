import { useState, useEffect, useRef } from 'react';

/**
 * useTimer — computes a countdown from server timestamps.
 *
 * Rather than trusting a client-side setInterval drift,
 * we calculate remaining time from the server-provided roundEndTime
 * and the current Date.now() each tick.
 *
 * @param {number|null} roundEndTime - Server epoch ms when round ends
 * @param {number|null} roundStartTime - Server epoch ms when round started
 * @returns {{ secondsLeft: number, fraction: number, isExpired: boolean }}
 */
export function useTimer(roundEndTime, roundStartTime) {
  const [tick, setTick] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!roundEndTime) {
      clearInterval(intervalRef.current);
      setTick(0);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTick((t) => t + 1);
    }, 250); // update 4x/second for smooth countdown

    return () => clearInterval(intervalRef.current);
  }, [roundEndTime]);

  if (!roundEndTime) return { secondsLeft: 0, fraction: 0, isExpired: false };

  const now = Date.now();
  const totalMs = roundStartTime ? roundEndTime - roundStartTime : 80_000;
  const remainingMs = Math.max(0, roundEndTime - now);
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const fraction = remainingMs / totalMs;

  return { secondsLeft, fraction: Math.max(0, Math.min(1, fraction)), isExpired: remainingMs <= 0 };
}
