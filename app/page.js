"use client"
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";
import {
  Heart, Star, Sparkles, MapPin, Coffee, Bike, Music,
  Phone, Calendar, MessageCircle, PartyPopper, Cake,
  Send, ChevronDown, Clock, Laugh, Users, Gift
} from "lucide-react";

// ── Confetti piece ──────────────────────────────────────────────────────────
const COLORS = ["#f472b6","#fb923c","#facc15","#34d399","#60a5fa","#a78bfa","#f87171","#4ade80"];

const seededRandom = (seed) => {
  const value = Math.sin(seed) * 10000;
  return value - Math.floor(value);
};

const heroStars = Array.from({ length: 30 }, (_, i) => {
  const seed = i + 1;

  return {
    id: i,
    left: `${seededRandom(seed * 11) * 100}%`,
    top: `${seededRandom(seed * 17) * 100}%`,
    duration: 2 + seededRandom(seed * 23) * 3,
    delay: seededRandom(seed * 29) * 4,
  };
});

const confettiPieces = Array.from({ length: 60 }, (_, i) => {
  const seed = i + 1;

  return {
    id: i,
    x: seededRandom(seed * 31) * 100,
    delay: seededRandom(seed * 37) * 1.5,
    duration: 3.5 + seededRandom(seed * 41),
    color: COLORS[Math.floor(seededRandom(seed * 43) * COLORS.length)],
    shape: seededRandom(seed * 47) > 0.5 ? "circle" : "rect",
  };
});

function ConfettiPiece({ delay, duration, x, color, shape }) {
  return (
    <motion.div
      className="fixed pointer-events-none z-50"
      style={{ left: `${x}%`, top: -20, backgroundColor: color,
        width: shape === "circle" ? 10 : 8, height: shape === "circle" ? 10 : 12,
        borderRadius: shape === "circle" ? "50%" : "2px" }}
      initial={{ y: -20, rotate: 0, opacity: 1 }}
      animate={{ y: "105vh", rotate: 720, opacity: [1,1,0] }}
      transition={{ duration, delay, ease: "easeIn" }}
    />
  );
}

// ── Floating orb ────────────────────────────────────────────────────────────
function FloatingOrb({ color, size, x, y, delay }) {
  return (
    <motion.div
      className="absolute rounded-full blur-3xl opacity-20 pointer-events-none"
      style={{ background: color, width: size, height: size, left: `${x}%`, top: `${y}%` }}
      animate={{ y: [0, -30, 0], x: [0, 15, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 8 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

// ── Section fade-in wrapper ─────────────────────────────────────────────────
function FadeIn({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ── Timeline data ───────────────────────────────────────────────────────────
const timeline = [
  { icon: <Users size={22}/>, year: "2017", label: "The Beginning", color: "from-pink-500 to-rose-500",
    text: "Two strangers walked into the same campus and fate quietly made its plan." },
  { icon: <Coffee size={22}/>, year: "Late 2017", label: "The Bond Clicked", color: "from-amber-400 to-orange-500",
    text: "Conversations grew longer, laughter louder. A real friendship took root over chai and chaos." },
  { icon: <Bike size={22}/>, year: "2017–2021", label: "Golden Years", color: "from-emerald-400 to-teal-500",
    text: "Bike rides, open skies, no destination but together. Those rides carried more than two people — they carried trust." },
  { icon: <Laugh size={22}/>, year: "Everyday Magic", label: "Shared Dinners", color: "from-violet-500 to-purple-600",
    text: "Late-night food runs and stories that stretched past midnight. Simple plates, genuine company." },
  { icon: <Clock size={22}/>, year: "July 2021", label: "College Ended", color: "from-blue-400 to-cyan-500",
    text: "The corridors went quiet. We walked back into separate worlds — but the friendship learned to travel differently." },
  { icon: <Phone size={22}/>, year: "2021 → Now", label: "Still Connected", color: "from-rose-400 to-pink-500",
    text: "Miles apart, still side by side. One call and it feels exactly like 2018. Real friendships don't need proximity." },
];

// ── Memory cards ────────────────────────────────────────────────────────────
const memories = [
  { icon: <Music size={20}/>, title: "Late Night Rides", color: "bg-pink-50 border-pink-200",
    accent: "text-pink-500", text: "Wind in your face, city lights blurring by — nothing to say and everything to feel." },
  { icon: <Coffee size={20}/>, title: "Shared Dinners", color: "bg-amber-50 border-amber-200",
    accent: "text-amber-500", text: "The best part wasn't what was on the plate. It was who was across the table." },
  { icon: <Heart size={20}/>, title: "The Quiet Support", color: "bg-rose-50 border-rose-200",
    accent: "text-rose-500", text: "Sometimes the best ones just show up — steady, warm, dependable. That's you." },
  { icon: <Phone size={20}/>, title: "Calls That Reconnect", color: "bg-violet-50 border-violet-200",
    accent: "text-violet-500", text: "One call after years apart and we're back in 2018. Time means nothing here." },
  { icon: <Laugh size={20}/>, title: "Inside Jokes", color: "bg-emerald-50 border-emerald-200",
    accent: "text-emerald-500", text: "Some jokes only we understand. That private language of friendship — still fluent." },
  { icon: <Star size={20}/>, title: "Campus Days", color: "bg-sky-50 border-sky-200",
    accent: "text-sky-500", text: "Every corner of that campus holds a memory with you in it, Zaky Bhai." },
];

// ── Wish cards ──────────────────────────────────────────────────────────────
const wishes = [
  { num: "01", title: "Joy", icon: <Sparkles size={16}/>, color: "border-l-pink-400",
    text: "May every day bring you the kind of joy that makes you forget what day it is." },
  { num: "02", title: "Health", icon: <Heart size={16}/>, color: "border-l-emerald-400",
    text: "May your body and mind stay strong for all the adventures still ahead." },
  { num: "03", title: "Growth", icon: <Star size={16}/>, color: "border-l-amber-400",
    text: "May this year open doors that bring you closer to everything you're building." },
  { num: "04", title: "Laughter", icon: <Laugh size={16}/>, color: "border-l-violet-400",
    text: "May your life always have people who laugh at the same things you do." },
  { num: "05", title: "Peace", icon: <Coffee size={16}/>, color: "border-l-sky-400",
    text: "May you find quiet moments to breathe between all the beautiful busyness." },
  { num: "06", title: "Good Times", icon: <Users size={16}/>, color: "border-l-rose-400",
    text: "And most importantly — may we meet soon and relive every golden memory." },
];

// ── Meet Soon Section ───────────────────────────────────────────────────────
function MeetSoonSection() {
  const [sent, setSent] = useState(false);
  const [idea, setIdea] = useState("");

  const ideas = [
    "A long bike ride, just like the old days 🏍️",
    "A late-night dinner run 🍛",
    "That chai place we always talked about ☕",
    "Wherever — just somewhere together 🌟",
  ];

  return (
    <section className="relative py-24 overflow-hidden bg-gradient-to-br from-rose-50 via-pink-50 to-violet-50">
      <FloatingOrb color="#f472b6" size={300} x={-5} y={10} delay={0} />
      <FloatingOrb color="#a78bfa" size={250} x={80} y={60} delay={2} />
      <FloatingOrb color="#fb923c" size={200} x={50} y={-10} delay={4} />

      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
        <FadeIn>
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur border border-pink-200 rounded-full px-4 py-2 text-pink-600 text-sm font-medium mb-8 shadow-sm">
            <Calendar size={14} />
            The Most Important Part
          </div>
        </FadeIn>

        <FadeIn delay={0.1}>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight mb-4">
            We Need to <span className="bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">Meet Soon</span>
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-10">
            Too many shared dinners still waiting to happen. Too much to laugh about. Too much to catch up on.
          </p>
        </FadeIn>

        <FadeIn delay={0.2}>
          <div className="bg-white/90 backdrop-blur rounded-3xl border border-pink-100 shadow-xl shadow-pink-100/50 p-8 text-left">
            <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">Pick our next plan 👇</p>
            <div className="grid grid-cols-1 gap-3 mb-6">
              {ideas.map((i) => (
                <motion.button
                  key={i}
                  onClick={() => setIdea(i)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
                    idea === i
                      ? "border-pink-400 bg-pink-50 text-pink-700"
                      : "border-gray-100 bg-gray-50 text-gray-600 hover:border-pink-200 hover:bg-pink-50/50"
                  }`}
                >
                  {i}
                </motion.button>
              ))}
            </div>

            <AnimatePresence>
              {!sent ? (
                <motion.button
                  key="send"
                  onClick={() => idea && setSent(true)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-semibold text-white transition-all duration-300 ${
                    idea
                      ? "bg-gradient-to-r from-pink-500 to-violet-500 shadow-lg shadow-pink-200 cursor-pointer"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  <Send size={16} />
                  Send the Plan to Zaky Bhai
                </motion.button>
              ) : (
                <motion.div
                  key="confirmed"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-semibold text-center flex items-center justify-center gap-2"
                >
                  <PartyPopper size={16} />
                  Plan locked! See you soon, Zaky Bhai 🎉
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </FadeIn>

        <FadeIn delay={0.3}>
          <p className="mt-8 text-gray-400 text-sm italic">
            "Real friendships don't expire. They just wait."
          </p>
        </FadeIn>
      </div>
    </section>
  );
}

// ── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [showConfetti, setShowConfetti] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  useEffect(() => {
    const confettiTimer = setTimeout(() => setShowConfetti(true), 600);

    return () => clearTimeout(confettiTimer);
  }, []);

  return (
    <div className="min-h-screen font-sans antialiased overflow-x-hidden bg-white">
      {/* Progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-400 via-violet-400 to-amber-400 z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Confetti */}
      {showConfetti && confettiPieces.map(p => <ConfettiPiece key={p.id} {...p} />)}

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-pink-600 via-rose-500 to-orange-400">
        <FloatingOrb color="#fbbf24" size={400} x={70} y={-10} delay={0} />
        <FloatingOrb color="#a78bfa" size={350} x={-10} y={60} delay={1.5} />
        <FloatingOrb color="#34d399" size={250} x={60} y={70} delay={3} />

        {/* Stars bg */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {heroStars.map((star)=>(
            <motion.div key={star.id} className="absolute w-1 h-1 bg-white rounded-full"
              style={{ left: star.left, top: star.top }}
              animate={{ opacity:[0,1,0], scale:[0.5,1.2,0.5] }}
              transition={{ duration: star.duration, repeat:Infinity, delay: star.delay }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center px-6 max-w-3xl">
          <motion.div
            initial={{ scale:0, rotate:-10 }}
            animate={{ scale:1, rotate:0 }}
            transition={{ type:"spring", stiffness:200, damping:15, delay:0.2 }}
            className="text-8xl mb-6 inline-block"
          >
            🎂
          </motion.div>

          <motion.p
            initial={{ opacity:0, y:20 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay:0.5 }}
            className="text-pink-100 text-sm font-semibold tracking-[0.4em] uppercase mb-4"
          >
            Happy Birthday
          </motion.p>

          <motion.h1
            initial={{ opacity:0, y:30 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay:0.7, duration:0.8 }}
            className="text-6xl md:text-8xl font-black text-white leading-none mb-2"
          >
            Zaky
          </motion.h1>
          <motion.h1
            initial={{ opacity:0, y:30 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay:0.85, duration:0.8 }}
            className="text-6xl md:text-8xl font-black leading-none mb-8"
            style={{ WebkitTextStroke:"2px white", color:"transparent" }}
          >
            Bhai 🎉
          </motion.h1>

          <motion.p
            initial={{ opacity:0 }}
            animate={{ opacity:1 }}
            transition={{ delay:1.1 }}
            className="text-pink-100 text-lg md:text-xl font-light leading-relaxed max-w-xl mx-auto mb-10"
          >
            Some friendships don't just happen — they quietly grow into something irreplaceable.
          </motion.p>

          <motion.div
            initial={{ opacity:0, y:20 }}
            animate={{ opacity:1, y:0 }}
            transition={{ delay:1.3 }}
            className="flex items-center justify-center gap-3 flex-wrap"
          >
            {["Zaky Ahmed", "Since 2017", "Forever Yaar"].map((tag,i)=>(
              <span key={i} className="px-4 py-2 bg-white/20 backdrop-blur rounded-full text-white text-sm font-medium border border-white/30">
                {tag}
              </span>
            ))}
          </motion.div>
        </div>

        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/60"
          initial={{ opacity:0 }}
          animate={{ opacity:1 }}
          transition={{ delay:2 }}
        >
          <span className="text-xs tracking-widest uppercase font-medium">Scroll</span>
          <motion.div animate={{ y:[0,8,0] }} transition={{ repeat:Infinity, duration:1.5 }}>
            <ChevronDown size={20} />
          </motion.div>
        </motion.div>
      </section>

      {/* ── TIMELINE ── */}
      <section className="py-24 bg-gray-950">
        <div className="max-w-4xl mx-auto px-6">
          <FadeIn>
            <div className="text-center mb-16">
              <span className="text-pink-400 text-xs font-semibold tracking-widest uppercase">Our Journey</span>
              <h2 className="mt-3 text-4xl md:text-5xl font-black text-white">
                A Story Written in <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-violet-400">Shared Moments</span>
              </h2>
            </div>
          </FadeIn>

          <div className="relative">
            <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-pink-500/30 to-transparent md:-translate-x-1/2" />
            <div className="space-y-12">
              {timeline.map((item, i) => (
                <FadeIn key={i} delay={i * 0.1}>
                  <div className={`relative flex ${i%2===0?"md:flex-row":"md:flex-row-reverse"} gap-8 items-start md:items-center`}>
                    <div className={`${i%2===0?"md:text-right md:pr-8":"md:text-left md:pl-8"} flex-1 pl-16 md:pl-0`}>
                      <span className="text-xs text-gray-500 font-semibold tracking-wide uppercase">{item.year}</span>
                      <h3 className="text-xl font-bold text-white mt-1 mb-2">{item.label}</h3>
                      <p className="text-gray-400 text-sm leading-relaxed">{item.text}</p>
                    </div>
                    <div className={`absolute left-0 md:left-1/2 md:-translate-x-1/2 top-0 flex-shrink-0`}>
                      <motion.div
                        whileHover={{ scale:1.15, rotate:10 }}
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-lg`}
                      >
                        {item.icon}
                      </motion.div>
                    </div>
                    <div className="hidden md:block flex-1" />
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── MEMORIES ── */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <FadeIn>
            <div className="text-center mb-16">
              <span className="text-amber-500 text-xs font-semibold tracking-widest uppercase">What We Carry</span>
              <h2 className="mt-3 text-4xl md:text-5xl font-black text-gray-900">
                Memories That <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-rose-500">Never Fade</span>
              </h2>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {memories.map((m, i) => (
              <FadeIn key={i} delay={i * 0.08}>
                <motion.div
                  whileHover={{ y:-6, shadow:"0 20px 40px rgba(0,0,0,0.1)" }}
                  className={`${m.color} border rounded-2xl p-6 cursor-default transition-shadow`}
                >
                  <div className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center ${m.accent} mb-4 shadow-sm`}>
                    {m.icon}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{m.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{m.text}</p>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── QUOTE ── */}
      <section className="py-24 bg-gradient-to-br from-violet-600 to-indigo-700 relative overflow-hidden">
        <FloatingOrb color="#f472b6" size={300} x={80} y={20} delay={0} />
        <FloatingOrb color="#fbbf24" size={200} x={10} y={60} delay={2} />
        <FadeIn>
          <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
            <div className="text-violet-300 text-9xl font-serif leading-none opacity-30 mb-4">"</div>
            <p className="text-2xl md:text-3xl font-light text-white leading-relaxed italic -mt-8">
              Friendship is not about who you've known the longest.
              It's about who walked into your life and said —
              <span className="text-amber-300 font-semibold not-italic"> "I'm here"</span> — and proved it every single day.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <div className="h-px w-12 bg-violet-300/40" />
              <span className="text-violet-200 text-xs tracking-widest uppercase font-medium">Written for Zaky Ahmed</span>
              <div className="h-px w-12 bg-violet-300/40" />
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ── BIRTHDAY WISHES ── */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-5xl mx-auto px-6">
          <FadeIn>
            <div className="text-center mb-6">
              <motion.span className="text-7xl inline-block"
                animate={{ rotate:[-5,5,-5], scale:[1,1.08,1] }}
                transition={{ repeat:Infinity, duration:2.5 }}>🎂</motion.span>
              <h2 className="mt-4 text-4xl md:text-5xl font-black text-gray-900">
                Six Wishes for <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-amber-500">Year Ahead</span>
              </h2>
            </div>
          </FadeIn>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
            {wishes.map((w, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <motion.div
                  whileHover={{ y:-4 }}
                  className={`bg-white rounded-2xl border border-gray-100 p-6 shadow-sm border-l-4 ${w.color} transition-all`}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-gray-200 text-4xl font-black leading-none">{w.num}</span>
                    <span className="font-bold text-gray-900 text-lg">{w.title}</span>
                  </div>
                  <p className="text-gray-500 text-sm leading-relaxed">{w.text}</p>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── PERSONAL MESSAGE ── */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(6)].map((_,i)=>(
            <div key={i} className="absolute w-64 h-64 rounded-full opacity-5"
              style={{ background:`hsl(${i*50+300},80%,65%)`, left:`${i*20-10}%`, top:`${Math.sin(i)*30+30}%` }} />
          ))}
        </div>
        <div className="max-w-2xl mx-auto px-6 relative z-10">
          <FadeIn>
            <div className="bg-gradient-to-br from-pink-50 to-violet-50 border border-pink-100 rounded-3xl p-8 md:p-12 text-center shadow-xl shadow-pink-100/40 relative overflow-hidden">
              {/* Corner decorations */}
              <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-pink-300 rounded-tl-lg" />
              <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-pink-300 rounded-tr-lg" />
              <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-pink-300 rounded-bl-lg" />
              <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-pink-300 rounded-br-lg" />

              <span className="text-xs text-pink-400 font-semibold tracking-widest uppercase mb-6 block">A Personal Note</span>
              <div className="text-gray-700 text-lg leading-relaxed space-y-4 font-light">
                <p>Zaky Bhai — from the first quiet nod on campus to everything that came after, you've been one of the most <span className="text-pink-500 font-semibold">genuine</span> presences in my life.</p>
                <p>The shared rides, the long dinners, four years of figuring life out together — none of it was ordinary, because <span className="text-violet-500 font-semibold">you</span> were in it.</p>
                <p>Even now, across cities and schedules and everything life has thrown at us, a single call puts us right back where we were. That's not something everyone gets to have.</p>
                <p>I hope this year brings you everything you deserve. And I hope you know —</p>
                <p className="text-xl font-bold text-gray-900">we need to meet soon. 🚀</p>
                <p className="text-sm text-gray-500">Too much to laugh about. Too many dinners waiting. Too many memories left to make.</p>
              </div>

              <div className="mt-10 pt-6 border-t border-pink-200">
                <span className="text-xs text-gray-400 tracking-widest uppercase block mb-2">With love and gratitude — always</span>
                <span className="text-3xl font-black italic bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">Your Friend Sarwar Alam</span>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── MEET SOON ── */}
      <MeetSoonSection />

      {/* ── FOOTER ── */}
      <footer className="bg-gray-950 text-center py-10 border-t border-white/5">
        <motion.div className="text-5xl mb-4 inline-block"
          animate={{ rotate:[-5,5,-5] }} transition={{ repeat:Infinity, duration:3 }}>🎉</motion.div>
        <p className="text-gray-500 text-xs tracking-[0.35em] uppercase font-medium">
          Made with warmth · For Zaky Ahmed · Est. College 2017
        </p>
        <div className="flex items-center justify-center gap-2 mt-3">
          <Heart size={12} className="text-pink-500 fill-pink-500" />
          <span className="text-gray-600 text-xs">Happy Birthday Bhai</span>
          <Heart size={12} className="text-pink-500 fill-pink-500" />
        </div>
      </footer>
    </div>
  );
}
