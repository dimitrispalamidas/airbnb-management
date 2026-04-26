"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTranslations } from "next-intl";

/** Brand + chat bar — #F1365D, #030303, footer mint #DCFCE7 */
const CH = {
  pink: "#F1365D",
  green: "#16a34a",
  textTitle: "#030303",
  textBody: "#333333",
  meta: "#888888",
  footerBg: "#dcfce7",
} as const;

interface Msg { side: "left" | "right"; label: string; text: string; time: string; read?: boolean }

function Bubble({ side, label, text, time, read }: Msg) {
  const right = side === "right";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.26, ease: [0.25, 1, 0.5, 1] }}
      className={`font-sans flex flex-col gap-1 ${right ? "items-end" : "items-start"}`}
    >
      <span
        className="px-1 text-[11px] font-medium leading-none"
        style={{ color: CH.meta }}
      >
        {label}
      </span>
      <div
        className={`max-w-[88%] px-3.5 py-2.5 text-[0.875rem] leading-[1.4] shadow-sm ${
          right
            ? "rounded-[15px] rounded-tr-sm text-white"
            : "rounded-[15px] rounded-tl-sm border border-zinc-200/90 bg-white"
        }`}
        style={
          right
            ? { backgroundColor: CH.pink }
            : { color: CH.textBody }
        }
      >
        {text}
      </div>
      <span
        className={`flex items-center gap-1 px-1 text-[11px] leading-none ${
          right ? "text-white/70" : ""
        }`}
        style={!right ? { color: CH.meta } : undefined}
      >
        {time}
        {right && read && (
          <span className="font-medium" style={{ color: CH.green }}>
            ✓✓
          </span>
        )}
      </span>
    </motion.div>
  );
}

function TypingDots({ label }: { label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="font-sans flex flex-col items-end gap-1"
    >
      <span className="px-1 text-[11px] font-medium" style={{ color: CH.meta }}>
        {label}
      </span>
      <div className="flex items-center gap-1.5 rounded-[15px] rounded-tr-sm bg-zinc-200/90 px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-1.5 rounded-full bg-zinc-500 animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </motion.div>
  );
}

const TIMES = ["19:10","19:11","19:14","19:15","19:22","19:23","19:30","19:31","19:38","19:39","19:44","19:45"];
/** ms between each step */
const GUEST_PAUSE  = 2000;  // pause before guest msg appears
const TYPING_PAUSE = 600;   // pause before typing indicator
const TYPING_DUR   = 1800;  // typing indicator duration
const LOOP_PAUSE   = 3000;  // pause at end before restart

/**
 * Decorative hero chat mock.
 * Each Q-A pair animates in like a live conversation, then loops.
 */
export function HeroChatMock() {
  const t = useTranslations("marketing.hero.mock");

  const pairs: [string, string][] = [
    [t("g1"), t("a1")],
    [t("g2"), t("a2")],
    [t("g3"), t("a3")],
    [t("g4"), t("a4")],
    [t("g5"), t("a5")],
    [t("g6"), t("a6")],
  ];

  // Flat list: guest, agent, guest, agent …
  const all: Msg[] = pairs.flatMap(([g, a], i) => [
    { side: "left",  label: t("guestLabel"), text: g, time: TIMES[i * 2],     read: false },
    { side: "right", label: t("agentLabel"), text: a, time: TIMES[i * 2 + 1], read: true  },
  ]);

  const [shown,  setShown]  = useState(0);
  const [typing, setTyping] = useState(false);
  const [key,    setKey]    = useState(0); // bump to reset AnimatePresence
  const ref = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = () => { ref.current.forEach(clearTimeout); ref.current = []; };

  useEffect(() => {
    clear();

    if (shown >= all.length) {
      // end of loop — pause then restart
      ref.current.push(
        setTimeout(() => { setShown(0); setKey((k) => k + 1); }, LOOP_PAUSE)
      );
      return;
    }

    const nextIsAgent = all[shown]?.side === "right";

    if (nextIsAgent) {
      // show typing first
      ref.current.push(
        setTimeout(() => {
          setTyping(true);
          ref.current.push(
            setTimeout(() => {
              setTyping(false);
              setShown((s) => s + 1);
            }, TYPING_DUR)
          );
        }, TYPING_PAUSE)
      );
    } else {
      // guest message
      ref.current.push(
        setTimeout(() => setShown((s) => s + 1), shown === 0 ? 600 : GUEST_PAUSE)
      );
    }

    return clear;
  }, [shown]);

  // auto-scroll container to bottom on each new message / typing
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown, typing]);

  return (
    <div
      className="font-sans relative mx-auto w-full max-w-[420px] overflow-hidden rounded-[1.875rem] border border-black/10 bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12),0_8px_16px_-8px_rgba(0,0,0,0.08)]"
      aria-hidden
    >
      {/* header — Resideful: ~17px title, 12px status, pink avatar */}
      <div className="flex items-center gap-3 border-b border-zinc-100 bg-[#FAFAFA] px-4 py-3.5">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-base font-bold text-white shadow-sm"
          style={{ backgroundColor: CH.pink }}
        >
          M
        </span>
        <div className="min-w-0 flex-1">
          <p
            className="truncate text-[1.0625rem] font-bold leading-tight"
            style={{ color: CH.textTitle }}
          >
            {t("agentName")}
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-medium leading-normal">
            <span className="inline-flex items-center gap-1.5" style={{ color: CH.green }}>
              <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: CH.green }} />
              {t("agentStatus")}
            </span>
            <span className="font-normal" style={{ color: CH.meta }}>
              ·
            </span>
            <span className="font-normal" style={{ color: CH.meta }}>{t("agentResponse")}</span>
          </p>
        </div>
      </div>

      {/* messages — 14px bubbles, 11px meta */}
      <div
        ref={scrollRef}
        className="relative h-[380px] overflow-y-auto overflow-x-hidden [scrollbar-width:thin]"
      >
        <div className="pointer-events-none sticky top-0 z-10 h-6 bg-gradient-to-b from-white to-transparent" />

        <AnimatePresence mode="sync">
          <div key={key} className="flex flex-col gap-4 px-4 pb-4 pt-1">
            {all.slice(0, shown).map((msg, i) => (
              <Bubble key={`${key}-${i}`} {...msg} />
            ))}
            {typing && <TypingDots key={`${key}-typing`} label={t("agentLabel")} />}
          </div>
        </AnimatePresence>
      </div>

      {/* online bar — ~14px, mint bg */}
      <div
        className="flex items-center justify-center gap-1.5 border-t border-emerald-100/80 py-2.5 text-sm font-semibold"
        style={{ backgroundColor: CH.footerBg, color: CH.green }}
      >
        <span className="relative flex size-2 shrink-0">
          <span
            className="absolute inline-flex size-full animate-ping rounded-full opacity-50"
            style={{ backgroundColor: CH.green }}
          />
          <span
            className="relative inline-flex size-2 rounded-full"
            style={{ backgroundColor: CH.green }}
          />
        </span>
        {t("onlineBar")}
      </div>
    </div>
  );
}
