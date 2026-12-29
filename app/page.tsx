'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/* ---------- Data (verified content, sources numbered as in Sources section) ---------- */

const NAV = [
  ['Biography', '#biography'],
  ['Timeline', '#timeline'],
  ['Speeches & Quotes', '#speeches'],
  ['Vision', '#vision'],
  ['Gallery', '#gallery'],
  ['Quiz', '#quiz'],
  ['My Pledge', '#pledge'],
  ['Sources', '#sources'],
] as const;


declare global {
  interface Window {
    google?: any;
    particlesJS?: any;
    googleTranslateElementInit?: () => void;
  }
}


const CHAPTERS = [
  { tag: '1876 · Early life', title: 'Early Life in Karachi', src: '[1]',
    body: "Muhammad Ali Jinnah, eldest of seven children of merchant Jinnahbhai Poonja and Mithibai, was born in Karachi at Wazir Mansion — today a museum and national monument." },
  { tag: '1887–1896 · Education', title: 'Education — Karachi to London', src: '[1][5]',
    body: "He studied at Sind Madrasat al-Islam and the Christian Missionary Society High School in Karachi, passing matriculation at sixteen. In London he joined Lincoln's Inn, qualified as a barrister in his teens, and returned in 1896." },
  { tag: '1896 onwards · Legal career', title: 'A Brilliant Legal Career', src: '[1]',
    body: "In Bombay he built his own practice and became a leading barrister, famous for logic, preparation and integrity — qualities that later defined his politics." },
  { tag: '1906–1947 · Political career', title: 'From Unity to Pakistan', src: '[1][3]',
    body: 'Jinnah joined the Muslim League in 1913 and brokered the Lucknow Pact of 1916. After his Fourteen Points (1929), he led the League to the Lahore Resolution (1940), a sweeping election mandate (1945–46) and, finally, Pakistan.' },
  { tag: '1947–1948 · Governor-General', title: 'First Governor-General', src: '[1][2]',
    body: 'On 11 August 1947 he laid down equal citizenship and protection for every faith. Three days later Pakistan came into being and he became its first Governor-General.' },
  { tag: '1948 · Death & legacy', title: 'Death and Legacy', src: '[1]',
    body: 'He died in Karachi on 11 September 1948 and is revered as the Father of the Nation. Mazar-e-Quaid and Minar-e-Pakistan keep his memory at the heart of the country he founded.' },
];


type Era = 'early' | 'movement' | 'birth';
const TIMELINE: { date: string; title: string; body: string; src?: string; era: Era }[] = [
  { date: '25 December 1876', title: 'Born in Karachi', era: 'early', src: '[1]', body: 'Muhammad Ali Jinnah is born at Wazir Mansion, Karachi, eldest son of merchant Jinnahbhai Poonja and Mithibai.' },
  { date: '1887 – 1892', title: 'Schooling in Karachi', era: 'early', src: '[1][5]', body: 'Studies at Sind Madrasat al-Islam and the Christian Missionary Society High School; passes Bombay University matriculation at sixteen.' },
  { date: '1893 – 1896', title: "Lincoln's Inn, London", era: 'early', src: '[1]', body: "Joins Lincoln's Inn, qualifies as a barrister in his teens, and returns to India in 1896 to practise law in Bombay." },
  { date: '30 December 1906', title: 'All-India Muslim League founded', era: 'movement', body: 'The Muslim League is founded at Dhaka to safeguard Muslim political interests in British India — the party Jinnah would later lead to Pakistan.' },
  { date: '1913', title: 'Jinnah joins the Muslim League', era: 'movement', src: '[1]', body: "Already a Congress figure, Jinnah joins the League, beginning the leadership he would hold until Pakistan's creation in 1947." },
  { date: 'December 1916', title: 'The Lucknow Pact', era: 'movement', body: 'Congress and the Muslim League present joint constitutional demands; Congress accepts separate electorates. Jinnah is hailed as an ambassador of Hindu–Muslim unity.' },
  { date: 'March 1929', title: 'Fourteen Points', era: 'movement', body: 'After the Nehru Report rejects Muslim safeguards, Jinnah presents his Fourteen Points: federalism, provincial autonomy, separate electorates and protection of Muslim majorities.' },
  { date: '29 December 1930', title: "Iqbal's Allahabad Address", era: 'movement', body: 'Allama Muhammad Iqbal, presiding over the Muslim League session at Allahabad, envisions a consolidated Muslim state in north-western India — the idea Jinnah would turn into a political demand.' },
  { date: '23 March 1940', title: 'Lahore Resolution', era: 'movement', src: '[3]', body: 'At Minto Park, Lahore (22–24 March session), the League adopts the Lahore Resolution — moved by A. K. Fazlul Huq — calling for independent Muslim-majority states. It becomes the foundation of the Pakistan Movement and is marked every year as Pakistan Day.' },
  { date: '1945 – 1946', title: 'Elections & Cabinet Mission', era: 'movement', body: "The Muslim League sweeps the Muslim seats in the 1945–46 elections, proving its claim to speak for India's Muslims; the Cabinet Mission Plan fails to keep India united." },
  { date: '3 June 1947', title: 'The 3 June Plan', era: 'birth', body: 'Lord Mountbatten announces the partition plan: British India will be divided, and power transferred in August 1947.' },
  { date: '11 August 1947', title: 'Address to the Constituent Assembly', era: 'birth', src: '[2]', body: 'As its first President, Jinnah declares equal citizenship: “You are free to go to your temples, you are free to go to your mosques…”' },
  { date: '14 August 1947', title: 'Pakistan is born', era: 'birth', src: '[1]', body: 'Pakistan comes into being; Quaid-e-Azam becomes its first Governor-General, with Liaquat Ali Khan as first Prime Minister.' },
  { date: '11 September 1948', title: 'The Quaid passes away', era: 'birth', src: '[1]', body: 'Quaid-e-Azam dies in Karachi aged 71, just over a year after independence. The nation mourns its Father.' },
];

type QuoteCat = 'citizenship' | 'unity' | 'education' | 'work';
const QUOTES: { when: string; text: string; note: string; src: string; cat: QuoteCat }[] = [
  { when: '11 August 1947 · Constituent Assembly', cat: 'citizenship', src: '[2]',
    text: 'You are free to go to your temples, you are free to go to your mosques or to any other place of worship in this State of Pakistan.',
    note: 'Presidential Address to the first Constituent Assembly of Pakistan, Karachi — his charter of equal citizenship and religious freedom.' },
  { when: '11 August 1947 · Constituent Assembly', cat: 'citizenship', src: '[2][4]',
    text: 'We are starting with this fundamental principle that we are all citizens and equal citizens of one State.',
    note: 'Same address, 11 August 1947 — the foundation of citizenship in Pakistan.' },
  { when: '11 August 1947 · Constituent Assembly', cat: 'citizenship', src: '[2][4]',
    text: 'My guiding principle will be justice and complete impartiality, and I am sure that with your support and co-operation, I can look forward to Pakistan becoming one of the greatest Nations of the world.',
    note: 'Closing words of the 11 August 1947 address.' },
  { when: '23 October 1941 · New Delhi', cat: 'unity', src: '[4]',
    text: 'We stand for Pakistan and for faith, unity and discipline.',
    note: 'Public address at Urdu Park, New Delhi, unfurling the Muslim League flag — the origin of Iman, Ittehad, Tanzeem.' },
  { when: '15 June 1948 · Civic Address', cat: 'unity', src: '[4]',
    text: 'We are now all Pakistanis — not Balochis, Pathans, Sindhis, Bengalis, Punjabis and so on — and as Pakistanis we must feel, behave and act, and we should be proud to be known as Pakistanis and nothing else.',
    note: 'Reply to a Civic Address, 15 June 1948 — unity above provincialism.' },
  { when: '30 October 1947 · Radio Pakistan, Lahore', cat: 'work', src: '[4]',
    text: 'Work, work and work — and we are bound to succeed.',
    note: 'Speech from Radio Pakistan, Lahore, 30 October 1947, where he also reminded the nation: “never forget the motto Unity, Faith and Discipline.”' },
  { when: '30 October 1947 · Lahore', cat: 'work', src: '[4]',
    text: 'There is no power on earth that can undo Pakistan.',
    note: 'Lahore address, 30 October 1947.' },
  { when: '10 March 1944 · Aligarh', cat: 'education', src: '[4]',
    text: 'No nation can rise to the height of glory unless your women are side by side with you.',
    note: 'Speech at the Muslim University Union, Aligarh, 10 March 1944.' },
  { when: '12 April 1948 · Islamia College, Peshawar', cat: 'education', src: '[4]',
    text: 'Develop a sound sense of discipline, character, initiative and a solid academic background. You must devote yourself wholeheartedly to your studies, for that is your first obligation to yourselves, your parents and to the State.',
    note: 'Reply to the address of Islamia College students, Peshawar, 12 April 1948 — his message to students.' },
];


const VISION = [
  { tag: 'Education', title: 'Education First', src: '[4]',
    body: '“The prosperity and advancement of a nation depend upon its intelligentsia,” he said on 24 December 1940, looking to the young generation to lead. Students, he told Peshawar in 1948, must build “a solid academic background” — their first obligation to themselves, their parents and the State.' },
  { tag: 'Unity', title: 'One Nation', src: '[4]',
    body: '“We are now all Pakistanis… and should be proud to be known as Pakistanis and nothing else.” Provincialism and sectarianism were, to him, curses to be given up for national unity.' },
  { tag: 'Progress', title: 'Work & Progress', src: '[4]',
    body: '“Work, work and work — and we are bound to succeed.” Progress, in his vision, came from faith, discipline and selfless devotion to duty, not from slogans.' },
  { tag: 'Minorities', title: 'Rights of Every Citizen', src: '[2]',
    body: '“You are free to go to your temples, you are free to go to your mosques…” — every citizen equal, every faith protected, in the State of Pakistan.' },
];

const GALLERY = [
  { img: '/assets/jinnah-portrait.jpg', title: 'The Quaid', caption: 'Portrait of Muhammad Ali Jinnah · Wikimedia Commons [6]' },
  { img: '/assets/jinnah-1947.jpg', title: '1947 — Year of Independence', caption: 'Jinnah with the Mountbattens · Wikimedia Commons [6]' },
  { img: '/assets/wazir-mansion.jpg', title: 'Wazir Mansion, Karachi', caption: 'Birthplace of the Quaid · Wikimedia Commons [6]' },
  { img: '/assets/minar.jpg', title: 'Minar-e-Pakistan, Lahore', caption: 'Site of the Lahore Resolution · Wikimedia Commons [6]' },
  { img: '/assets/mazar.jpg', title: 'Mazar-e-Quaid, Karachi', caption: 'Mausoleum of the Father of the Nation · Wikimedia Commons [6]' },
];

const QUIZ = [
  { q: 'When was Quaid-e-Azam Muhammad Ali Jinnah born?', opts: ['25 December 1876', '14 August 1947', '23 March 1940'], a: 0, why: 'Born 25 December 1876 in Karachi [1].' },
  { q: 'Where was the Lahore Resolution adopted on 23 March 1940?', opts: ['Karachi', 'Lahore', 'Dhaka'], a: 1, why: 'At the Muslim League session in Lahore [3].' },
  { q: 'What did the Quaid declare in his 11 August 1947 address?', opts: ['Only one faith may worship freely', 'All citizens are equal citizens of one State', 'Provincial identity comes first'], a: 1, why: '“We are all citizens and equal citizens of one State” [2].' },
  { q: "What is the Quaid's motto?", opts: ['Iman, Ittehad, Tanzeem', 'Work, rest, repeat', 'Unity through slogans'], a: 0, why: 'Faith, Unity, Discipline [4].' },
  { q: 'When did Pakistan come into being?', opts: ['3 June 1947', '11 September 1948', '14 August 1947'], a: 2, why: '14 August 1947 [1].' },
];

const PLEDGES = [
  'I will study with discipline and make education my strength.',
  'I will respect every citizen and protect the rights of all.',
  'I will work honestly for the progress of Pakistan.',
  'I will promote unity above province, language and sect.',
] as const;

const SOURCES: { n: number; title: string; note: string; url?: string }[] = [
  { n: 1, title: 'Encyclopaedia Britannica — Mohammed Ali Jinnah', note: 'biography and life events', url: 'https://www.britannica.com/biography/Mohammed-Ali-Jinnah' },
  { n: 2, title: 'National Assembly of Pakistan — Quaid-e-Azam\'s 11 August 1947 Address', note: 'official text of the Constituent Assembly speech', url: 'https://na.gov.pk/en/content.php?id=74' },
  { n: 3, title: 'Lahore Resolution, 23 March 1940', note: 'adopted at the Muslim League session, Lahore', url: 'https://en.wikipedia.org/wiki/Lahore_Resolution' },
  { n: 4, title: 'Wikiquote — Muhammad Ali Jinnah', note: 'sourced quotations with dates and occasions', url: 'https://en.wikiquote.org/wiki/Mohammad_Ali_Jinnah' },
  { n: 5, title: 'Dawn — History: Becoming Jinnah', note: 'schooling and Lincoln\'s Inn', url: 'https://www.dawn.com/news/1728170' },
  { n: 6, title: 'Wikimedia Commons', note: 'all photographs used on this website', url: 'https://commons.wikimedia.org' },
];


/* ---------- Quaid-only chatbot ---------- */
const CHAT_KB: { keys: string[]; answer: string }[] = [
  { keys: ['born', 'birth', 'paida', 'date of birth'], answer: 'Quaid-e-Azam Muhammad Ali Jinnah was born on 25 December 1876 in Karachi, at Wazir Mansion. [1]' },
  { keys: ['died', 'death', 'wafat', 'passed away'], answer: 'Quaid-e-Azam died on 11 September 1948 in Karachi, just over a year after independence. [1]' },
  { keys: ['education', 'study', 'school', 'college', 'lincoln', 'barrister', 'law'], answer: 'He studied in Karachi, then joined Lincoln\'s Inn in London and qualified as a barrister in his teens, returning in 1896. [1][5]' },
  { keys: ['lahore resolution', '23 march', '1940'], answer: 'The Lahore Resolution was adopted on 23 March 1940 at the Muslim League session in Lahore. It is the foundation of the Pakistan Movement. [3]' },
  { keys: ['motto', 'iman', 'ittehad', 'tanzeem', 'faith unity discipline'], answer: 'His motto is Iman, Ittehad, Tanzeem — Faith, Unity, Discipline. [4]' },
  { keys: ['11 august', 'constituent', 'temples', 'mosques', 'equal citizen', 'minorities', 'rights'], answer: 'On 11 August 1947 he declared: “You are free to go to your temples, you are free to go to your mosques…” and “we are all citizens and equal citizens of one State.” [2]' },
  { keys: ['pakistan created', 'independence', '14 august', '1947', 'governor'], answer: 'Pakistan came into being on 14 August 1947, and Quaid-e-Azam became its first Governor-General. [1]' },
  { keys: ['women', 'woman', 'youth', 'students'], answer: 'He said: “No nation can rise to the height of glory unless your women are side by side with you,” and told students to build a solid academic background. [4]' },
  { keys: ['fatima', 'sister', 'family', 'daughter', 'parents', 'father', 'mother'], answer: 'His parents were Jinnahbhai Poonja and Mithibai. His sister Fatima Jinnah stood beside him through the Pakistan Movement and is honoured as Madar-e-Millat. [1]' },
  { keys: ['wazir mansion', 'birthplace'], answer: 'Wazir Mansion in Karachi is his birthplace, today preserved as a museum and national monument. [1][6]' },
  { keys: ['mazar', 'tomb', 'mausoleum', 'buried', 'grave'], answer: 'Mazar-e-Quaid in Karachi is the mausoleum of the Father of the Nation. [6]' },
  { keys: ['minar', 'minar-e-pakistan'], answer: 'Minar-e-Pakistan in Lahore stands where the Lahore Resolution was passed in 1940. [6]' },
  { keys: ['quote', 'quotes', 'speech', 'speeches', 'said'], answer: 'Famous words: “Work, work and work — and we are bound to succeed” and “There is no power on earth that can undo Pakistan.” See the Speeches & Quotes section for more, with sources. [4]' },
  { keys: ['vision', 'education first', 'unity', 'progress'], answer: 'His vision: education first, one united nation, progress through work and discipline, and equal rights for every citizen. See the Vision section. [2][4]' },
  { keys: ['muslim league', 'party', '1913', 'lucknow', 'fourteen points', '14 points'], answer: 'He joined the Muslim League in 1913, brokered the Lucknow Pact in 1916, and presented his Fourteen Points in 1929. [1]' },
  { keys: ['who is', 'quaid-e-azam', 'jinnah', 'quaid'], answer: 'Quaid-e-Azam Muhammad Ali Jinnah (1876–1948) was the founder of Pakistan and its first Governor-General, honoured as the Father of the Nation. Ask me about his life, education, speeches, or the Pakistan Movement. [1]' },
];
const QUAID_WORDS = ['quaid', 'jinnah', 'pakistan movement', 'lahore resolution', 'muslim league', 'mazar', 'minar', 'wazir', 'fatima', 'iman', 'ittehad', 'tanzeem', 'constituent', 'governor-general', 'governor general', 'father of the nation'];
const REFUSAL = 'You cannot search this — it is not related to Quaid-e-Azam. Please search only Quaid-e-Azam related material, such as his life, education, speeches, quotes or the Pakistan Movement.';

/* ---------- Small components ---------- */

function Reveal({ children, className = '', slide = false, delay = 0 }: { children: React.ReactNode; className?: string; slide?: boolean; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('visible'); io.disconnect(); } }),
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${slide ? 'reveal-slide' : ''} ${className}`}>{children}</div>;
}

function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1200);
        setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

function SectionHead({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-10 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">{kicker}</p>
      <h2 className="mt-2 font-display text-3xl font-bold text-pine sm:text-4xl">{title}</h2>
      {sub && <p className="mx-auto mt-3 max-w-2xl text-ink/70">{sub}</p>}
      <div className="mx-auto mt-5 h-1 w-24 rounded bg-gradient-to-r from-transparent via-gold to-transparent" />
    </Reveal>
  );
}

const match = (q: string, ...parts: string[]) =>
  !q || parts.join(' ').toLowerCase().includes(q);

/* ---------- Page ---------- */

export default function Home() {
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState('');
  const [era, setEra] = useState<'all' | Era>('all');
  const [cat, setCat] = useState<'all' | QuoteCat>('all');
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(QUIZ.length).fill(null));
  const [quizStarted, setQuizStarted] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [progress, setProgress] = useState(0);
  const [urdu, setUrdu] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now.getTime() - start.getTime()) / 86400000) % QUOTES.length;
  });
  const [pledgeName, setPledgeName] = useState('');
  const [pledge, setPledge] = useState<(typeof PLEDGES)[number]>(PLEDGES[0]);
  const [pledgeDone, setPledgeDone] = useState(false);
  const [notice, setNotice] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMsgs, setChatMsgs] = useState<{ from: 'bot' | 'user'; text: string }[]>([
    { from: 'bot', text: 'Hi, how can I help you?' },
  ]);

  const q = query.trim().toLowerCase();

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 600);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        document.getElementById('site-search')?.focus();
        document.getElementById('site-search')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };
    window.addEventListener('keydown', onKey);
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* Language change: Google Translate under the hood, driven by the nav selector.
     Original English content, style and features are untouched. */

  /* Particles.js — applied across the whole website */
  useEffect(() => {
    const config = {
      particles: {
        number: { value: 70, density: { enable: true, value_area: 900 } },
        color: { value: ['#c9a227', '#f3dd8f', '#ffffff'] },
        shape: { type: 'circle' },
        opacity: { value: 0.4, random: true },
        size: { value: 3, random: true },
        line_linked: { enable: true, distance: 130, color: '#c9a227', opacity: 0.25, width: 1 },
        move: { enable: true, speed: 1.1, direction: 'none', random: true, out_mode: 'out' },
      },
      interactivity: {
        detect_on: 'window',
        events: { onhover: { enable: true, mode: 'grab' }, onclick: { enable: true, mode: 'push' }, resize: true },
        modes: { grab: { distance: 140, line_linked: { opacity: 0.5 } }, push: { particles_nb: 3 } },
      },
      retina_detect: true,
    };
    const start = () => {
      if (!window.particlesJS) return;
      if (document.getElementById('particles-site')) window.particlesJS('particles-site', config);
    };
    if (window.particlesJS) { start(); return; }
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/particles.js@2.0.0/particles.min.js';
    s.async = true;
    s.onload = start;
    document.body.appendChild(s);
  }, []);


  const stepLightbox = useCallback((d: number) => {
    setLightbox((cur) => (cur === null ? cur : (cur + d + GALLERY.length) % GALLERY.length));
  }, []);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, stepLightbox]);

  const chapters = CHAPTERS.filter((c) => match(q, c.tag, c.title, c.body));
  const timeline = TIMELINE.filter((t) => (era === 'all' || t.era === era) && match(q, t.date, t.title, t.body));
  const quotes = QUOTES.filter((x) => (cat === 'all' || x.cat === cat) && match(q, x.when, x.text, x.note));
  const vision = VISION.filter((v) => match(q, v.tag, v.title, v.body));
  const noResults = q && !chapters.length && !timeline.length && !quotes.length && !vision.length;

  const score = answers.reduce<number>((s, a, i) => s + (a === QUIZ[i].a ? 1 : 0), 0);
  const answered = answers.filter((a) => a !== null).length;

  const copyQuote = async (i: number, text: string) => {
    try { await navigator.clipboard.writeText(`“${text}” — Quaid-e-Azam Muhammad Ali Jinnah`); } catch { /* clipboard unavailable */ }
    setCopied(i);
    setTimeout(() => setCopied(null), 1600);
  };

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) { setNotice('Listening is not supported in this browser.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.lang = 'en-GB';
    window.speechSynthesis.speak(utterance);
    setNotice('Reading aloud… tap Listen again to restart.');
  };

  const shareSite = async () => {
    const data = { title: 'JinnahWorld', text: 'Quaid-e-Azam Muhammad Ali Jinnah — biography, timeline, speeches, vision, gallery and sources in one place.', url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); setNotice('Website link copied. You can paste and share it anywhere.'); }
    } catch { /* user cancelled sharing */ }
  };

  const downloadPledge = () => {
    const name = pledgeName.trim() || 'A proud student of Pakistan';
    const canvas = document.createElement('canvas');
    canvas.width = 1400; canvas.height = 900;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#06301f'; ctx.fillRect(0, 0, 1400, 900);
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 10; ctx.strokeRect(45, 45, 1310, 810);
    ctx.lineWidth = 2; ctx.strokeRect(75, 75, 1250, 750);
    ctx.textAlign = 'center'; ctx.fillStyle = '#c9a227';
    ctx.font = 'bold 42px Georgia'; ctx.fillText('BUILD FOR QUAID', 700, 165);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 64px Georgia'; ctx.fillText('My Pledge for Pakistan', 700, 255);
    ctx.font = '34px Arial'; ctx.fillStyle = '#f3dd8f'; ctx.fillText('Iman  ·  Ittehad  ·  Tanzeem', 700, 330);
    ctx.fillStyle = '#ffffff'; ctx.font = '40px Arial'; ctx.fillText(name, 700, 455);
    ctx.font = '34px Arial';
    const words = pledge.split(' '); const lines: string[] = []; let line = '';
    words.forEach((word) => { if ((line + ' ' + word).trim().length > 52) { lines.push(line.trim()); line = word; } else line += ' ' + word; });
    if (line.trim()) lines.push(line.trim());
    lines.forEach((l, i) => ctx.fillText(l, 700, 545 + i * 48));
    ctx.font = '28px Arial'; ctx.fillStyle = '#d9e8df';
    ctx.fillText('150th Birth Anniversary of Quaid-e-Azam Muhammad Ali Jinnah', 700, 760);
    const a = document.createElement('a');
    a.download = 'My-Pledge-for-Pakistan.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    setNotice('Your pledge card has been downloaded as a PNG image.');
  };

  const askChat = (raw: string) => {
    const question = raw.trim();
    if (!question) return;
    const lower = question.toLowerCase();
    const hit = CHAT_KB.find((k) => k.keys.some((key) => lower.includes(key)));
    const relevant = Boolean(hit) || QUAID_WORDS.some((w) => lower.includes(w));
    const answer = !relevant
      ? REFUSAL
      : hit
        ? hit.answer
        : 'This is related to Quaid-e-Azam, but I do not have the exact answer. You can ask about his life, education, the Lahore Resolution, his 11 August speech, quotes or vision.';
    setChatMsgs((m) => [...m, { from: 'user', text: question }, { from: 'bot', text: answer }]);
    setChatInput('');
  };

  const pill = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${active ? 'bg-pine text-white shadow' : 'bg-white text-pine ring-1 ring-pine/20 hover:ring-gold'}`;

  return (
    <main id="top" className={largeText ? 'large-text' : ''}>
      <div className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent" aria-hidden="true">
        <div className="h-full bg-gradient-to-r from-gold via-yellow-200 to-gold transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>
      <div id="particles-site" className="pointer-events-none fixed inset-0 z-[5]" aria-hidden="true" />
      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-pine/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#top" className="font-display text-lg font-bold text-white">
            Jinnah<span className="gold-shine">World</span>
          </a>
          <nav className="hidden gap-5 lg:flex" aria-label="Main">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="text-sm font-medium text-white/85 transition hover:text-gold">{label}</a>
            ))}
          </nav>
          <button onClick={shareSite} className="hidden rounded-full bg-gold px-4 py-2 text-sm font-bold text-pine transition hover:-translate-y-0.5 sm:block">
            Share website
          </button>
          <button
            onClick={() => setMenu(!menu)}
            aria-expanded={menu}
            aria-label="Toggle menu"
            className="rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold text-white lg:hidden"
          >
            Menu {menu ? '✕' : '☰'}
          </button>
        </div>
        {menu && (
          <nav className="border-t border-white/10 px-4 pb-4 lg:hidden" aria-label="Mobile">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenu(false)}
                 className="block rounded-lg px-3 py-2.5 font-medium text-white/90 hover:bg-white/10">{label}</a>
            ))}
          </nav>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-pine pb-16 pt-28 text-white">
        {/* Background video: Mazar-e-Quaid, Minar-e-Pakistan, Wazir Mansion */}
        <video className="absolute inset-0 h-full w-full object-cover opacity-35" autoPlay muted loop playsInline
               poster="/assets/mazar.jpg" aria-hidden="true">
          <source src="/assets/quaid-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-pine/85 via-emerald2/75 to-pine/95" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="hero-in text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Coding Hawks presents · Build for Quaid · 150th Birth Anniversary
            </p>
            <h1 className="hero-in-2 mt-4 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
              Jinnah: The Untold Legacy – <span className="gold-shine">From a Visionary Leader to the Father of the Nation</span>
            </h1>
            <p className="hero-in-2 mt-3 text-lg font-semibold text-white/90">1876 – 1948 · Father of the Nation</p>
            <p className="hero-in-3 mt-5 max-w-xl leading-relaxed text-white/80">
              His biography, the Pakistan Movement timeline, famous speeches and quotes, his vision, and a photo
              gallery — in one place, with sources.
            </p>
            <div className="hero-in-3 mt-7 flex flex-wrap items-center gap-3">
              {['Iman', 'Ittehad', 'Tanzeem'].map((w) => (
                <span key={w} className="rounded-full border border-gold/60 bg-white/5 px-4 py-1.5 font-display font-bold text-gold">{w}</span>
              ))}
              <span className="text-sm text-white/70">Faith · Unity · Discipline — the motto he gave the nation. [4]</span>
            </div>
            <div className="hero-in-3 mt-8 flex flex-wrap gap-3">
              <a href="#biography" className="rounded-full bg-gold px-6 py-3 font-bold text-pine shadow-lg transition hover:-translate-y-0.5">Read his biography</a>
              <a href="#timeline" className="rounded-full border border-white/40 px-6 py-3 font-bold text-white transition hover:bg-white/10">Explore the timeline</a>
              <a href="#pledge" className="rounded-full border border-gold/70 px-6 py-3 font-bold text-gold transition hover:bg-gold hover:text-pine">Take the student pledge</a>
            </div>
          </div>
          <figure className="hero-in-3 mx-auto w-full max-w-xs">
            <div className="floaty overflow-hidden rounded-t-[10rem] rounded-b-3xl border-4 border-gold/70 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/jinnah-portrait.jpg" alt="Portrait of Quaid-e-Azam Muhammad Ali Jinnah"
                   width={650} height={853} fetchPriority="high" className="h-auto w-full object-cover" />
            </div>
            <figcaption className="mt-3 text-center text-xs text-white/60">
              Quaid-e-Azam Muhammad Ali Jinnah. Photo: Wikimedia Commons. Source [6]
            </figcaption>
          </figure>
        </div>
        {/* Counters */}
        <div className="relative mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-4 px-4 text-center sm:grid-cols-4">
          {[
            { n: 150, s: 'th', label: 'Birth Anniversary' },
            { n: 14, s: '', label: 'Timeline events' },
            { n: 9, s: '', label: 'Sourced quotes' },
            { n: 6, s: '', label: 'Main sources' },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl bg-white/5 px-3 py-4 ring-1 ring-white/10">
              <p className="font-display text-3xl font-bold text-gold"><Counter to={c.n} suffix={c.s} /></p>
              <p className="mt-1 text-xs uppercase tracking-wider text-white/70">{c.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Search */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <Reveal>
          <div className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-pine/10">
            <label htmlFor="site-search" className="font-display text-xl font-bold text-pine">Search this website</label>
            <div className="mt-3 flex gap-2">
              <input
                id="site-search" type="search" value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try: Lahore Resolution, women, 1947, education…"
                className="w-full rounded-full border border-pine/20 px-5 py-3 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/40"
              />
              {query && (
                <button onClick={() => setQuery('')} className="shrink-0 rounded-full bg-pine px-5 py-3 font-semibold text-white">Clear</button>
              )}
            </div>
            {noResults && (
              <p className="mt-3 rounded-xl bg-cream px-4 py-3 font-medium text-pine">
                No results for “{query}”. Try a shorter word, or press Clear to see everything again.
              </p>
            )}
          </div>
        </Reveal>
      </section>

      {/* Student toolkit */}
      <section className="mx-auto max-w-6xl px-4 pt-8" aria-label="Student toolkit">
        <Reveal>
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-pine to-emerald2 text-white shadow-xl ring-1 ring-gold/30">
            <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
              <div className="p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Student toolkit · New interactive features</p>
                <h2 className="mt-2 font-display text-3xl font-bold">Quote of the Day</h2>
                <blockquote className="mt-4 font-display text-xl font-semibold leading-relaxed">“{QUOTES[quoteIndex].text}”</blockquote>
                <p className="mt-3 text-sm text-white/70">{QUOTES[quoteIndex].when} <span className="font-semibold text-gold">{QUOTES[quoteIndex].src}</span></p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button onClick={() => setQuoteIndex((i) => (i + 1) % QUOTES.length)} className="rounded-full bg-gold px-4 py-2 text-sm font-bold text-pine">New quote</button>
                  <button onClick={() => speak(QUOTES[quoteIndex].text)} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/25 hover:ring-gold">Listen</button>
                  <button onClick={() => copyQuote(999, QUOTES[quoteIndex].text)} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/25 hover:ring-gold">{copied === 999 ? 'Copied ✓' : 'Copy quote'}</button>
                </div>
              </div>
              <div className="border-t border-white/10 bg-black/10 p-6 sm:p-8 lg:border-l lg:border-t-0">
                <h3 className="font-display text-xl font-bold text-gold">Make it yours</h3>
                <div className="mt-4 grid gap-2">
                  <button onClick={() => setUrdu(!urdu)} aria-pressed={urdu} className="rounded-2xl bg-white/10 px-4 py-3 text-left font-semibold ring-1 ring-white/15 transition hover:ring-gold">{urdu ? 'Hide Urdu summary' : 'Read summary in Urdu'} <span className="float-right">اردو</span></button>
                  <button onClick={() => setLargeText(!largeText)} aria-pressed={largeText} className="rounded-2xl bg-white/10 px-4 py-3 text-left font-semibold ring-1 ring-white/15 transition hover:ring-gold">{largeText ? 'Use normal text size' : 'Use larger text'} <span className="float-right">A+</span></button>
                  <button onClick={() => window.print()} className="rounded-2xl bg-white/10 px-4 py-3 text-left font-semibold ring-1 ring-white/15 transition hover:ring-gold">Print / save study notes <span className="float-right">⎙</span></button>
                  <button onClick={shareSite} className="rounded-2xl bg-white/10 px-4 py-3 text-left font-semibold ring-1 ring-white/15 transition hover:ring-gold">Share this website <span className="float-right">↗</span></button>
                </div>
              </div>
            </div>
            {notice && <p className="border-t border-white/10 bg-gold/15 px-6 py-3 text-sm font-medium text-yellow-100" role="status">{notice}</p>}
            {urdu && (
              <div dir="rtl" lang="ur" className="pop-in border-t border-white/10 bg-cream px-6 py-6 text-right text-ink sm:px-8">
                <h3 className="font-display text-2xl font-bold text-pine">قائداعظم محمد علی جناح — اردو خلاصہ</h3>
                <p className="mt-3 leading-loose">قائداعظم محمد علی جناح 25 دسمبر 1876 کو کراچی میں پیدا ہوئے۔ آپ نے قانون کی تعلیم لندن سے حاصل کی اور برصغیر کے مسلمانوں کی قیادت کرتے ہوئے 23 مارچ 1940 کو قراردادِ لاہور کی منظوری میں مرکزی کردار ادا کیا۔ آپ کی قیادت میں 14 اگست 1947 کو پاکستان وجود میں آیا اور آپ اس کے پہلے گورنر جنرل بنے۔ آپ کا پیغام ایمان، اتحاد اور تنظیم تھا۔ آپ نے تعلیم، قانون کی حکمرانی، خواتین کی شمولیت اور تمام شہریوں کے مساوی حقوق پر زور دیا۔ قائداعظم 11 ستمبر 1948 کو کراچی میں وفات پا گئے۔ [1][2][3]</p>
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {/* Biography */}
      <section id="biography" className="bg-section-img py-16" style={{ backgroundImage: "linear-gradient(rgba(250,246,234,.94),rgba(250,246,234,.94)), url(/assets/wazir-mansion.jpg)" }}>
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead kicker="Complete biography" title="The Life of Quaid-e-Azam"
            sub="From a merchant's son in Karachi to the founder of a nation — told in six chapters, each with its source." />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {chapters.map((c) => (
              <Reveal key={c.title}>
                <article className="card-hover h-full rounded-3xl border border-pine/10 bg-white p-6 shadow">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold">{c.tag}</p>
                  <h3 className="mt-2 font-display text-xl font-bold text-pine">{c.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink/75">{c.body}</p>
                  <p className="mt-3 text-xs font-semibold text-gold">{c.src}</p>
                </article>
              </Reveal>
            ))}
          </div>
          {q && chapters.length === 0 && <p className="text-center text-ink/60">No biography chapter matches “{query}”.</p>}
        </div>
      </section>

      {/* Timeline */}
      <section id="timeline" className="mx-auto max-w-6xl px-4 py-16">
        <SectionHead kicker="1876 – 1948" title="Timeline — His Life & the Pakistan Movement"
          sub="Use the buttons to filter the journey: his early life, the movement, or the birth of Pakistan." />
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {([['all', 'All events'], ['early', 'Early life'], ['movement', 'Pakistan Movement'], ['birth', 'Birth of Pakistan']] as const).map(([v, label]) => (
            <button key={v} onClick={() => setEra(v)} className={pill(era === v)} aria-pressed={era === v}>{label}</button>
          ))}
        </div>
        <div className="relative mx-auto max-w-3xl">
          <div className="absolute bottom-0 left-4 top-0 w-0.5 bg-gradient-to-b from-gold via-emerald2 to-gold sm:left-1/2" />
          <div className="space-y-8">
            {timeline.map((t, i) => (
              <Reveal key={t.date + t.title}>
                <div className={`relative pl-12 sm:w-1/2 sm:pl-0 ${i % 2 ? 'sm:ml-auto sm:pl-10' : 'sm:pr-10 sm:text-right'}`}>
                  <span className={`absolute top-2 h-4 w-4 rounded-full border-[3px] border-gold bg-pine ${i % 2 ? 'left-[9px] sm:-left-2' : 'left-[9px] sm:-right-2 sm:left-auto'}`} />
                  <article className="card-hover rounded-3xl border border-pine/10 bg-white p-5 text-left shadow">
                    <p className="text-xs font-bold uppercase tracking-wider text-gold">{t.date}</p>
                    <h3 className="mt-1 font-display text-lg font-bold text-pine">{t.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/75">{t.body}</p>
                    {t.src && <p className="mt-2 text-xs font-semibold text-gold">{t.src}</p>}
                  </article>
                </div>
              </Reveal>
            ))}
          </div>
          {timeline.length === 0 && <p className="py-6 text-center text-ink/60">No timeline event matches. Press Clear above or choose “All events”.</p>}
        </div>
      </section>

      {/* Speeches & Quotes */}
      <section id="speeches" className="relative overflow-hidden bg-pine py-16 text-white">
        <div className="bg-section-img absolute inset-0 opacity-20" style={{ backgroundImage: 'url(/assets/jinnah-1947.jpg)' }} aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4">
          <Reveal className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">With sources</p>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Famous Speeches & Quotes</h2>
            <p className="mx-auto mt-3 max-w-2xl text-white/70">
              Only well-documented words are quoted here — each with its date, occasion and source. Filter by theme, or copy a quote for your notebook.
            </p>
            <div className="mx-auto mt-5 h-1 w-24 rounded bg-gradient-to-r from-transparent via-gold to-transparent" />
          </Reveal>
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {([['all', 'All quotes'], ['citizenship', 'Citizenship & rights'], ['unity', 'Unity & discipline'], ['education', 'Education, women & youth'], ['work', 'Work & progress']] as const).map(([v, label]) => (
              <button key={v} onClick={() => setCat(v)} aria-pressed={cat === v}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${cat === v ? 'bg-gold text-pine shadow' : 'bg-white/10 text-white ring-1 ring-white/25 hover:ring-gold'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {quotes.map((x, i) => (
              <Reveal key={x.when + x.text.slice(0, 24)} slide delay={(i % 3) * 140}>
                <figure className="card-hover flex h-full flex-col rounded-3xl bg-white p-6 text-ink shadow">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold">{x.when}</p>
                  <blockquote className="mt-3 font-display text-lg font-semibold leading-snug text-pine">“{x.text}”</blockquote>
                  <figcaption className="mt-3 flex-1 text-sm leading-relaxed text-ink/70">{x.note} <span className="font-semibold text-gold">{x.src}</span></figcaption>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => copyQuote(i, x.text)}
                      className="rounded-full bg-pine px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald2">
                      {copied === i ? 'Copied ✓' : 'Copy quote'}
                    </button>
                    <button onClick={() => speak(x.text)}
                      className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-pine ring-1 ring-pine/20 transition hover:ring-gold">
                      Listen
                    </button>
                  </div>
                </figure>
              </Reveal>
            ))}
          </div>
          {quotes.length === 0 && <p className="text-center text-white/70">No quote matches. Press Clear above or choose “All quotes”.</p>}
        </div>
      </section>

      {/* Vision */}
      <section id="vision" className="mx-auto max-w-6xl px-4 py-16">
        <SectionHead kicker="His vision" title="Education, Unity & Progress"
          sub="The Pakistan Quaid-e-Azam imagined — in his own documented words." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {vision.map((v) => (
            <Reveal key={v.title}>
              <article className="card-hover h-full rounded-3xl border border-pine/10 bg-white p-6 shadow">
                <p className="text-xs font-bold uppercase tracking-wider text-gold">{v.tag}</p>
                <h3 className="mt-2 font-display text-xl font-bold text-pine">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink/75">{v.body}</p>
                <p className="mt-3 text-xs font-semibold text-gold">{v.src}</p>
              </article>
            </Reveal>
          ))}
        </div>
        {q && vision.length === 0 && <p className="text-center text-ink/60">No vision card matches “{query}”.</p>}
      </section>

      {/* Gallery */}
      <section id="gallery" className="bg-section-img py-16" style={{ backgroundImage: "linear-gradient(rgba(250,246,234,.94),rgba(250,246,234,.94)), url(/assets/minar.jpg)" }}>
        <div className="mx-auto max-w-6xl px-4">
          <SectionHead kicker="Photo gallery" title="Gallery — Places & Moments"
            sub="Tap any photo to view it large. Every image carries its caption and source." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {GALLERY.map((g, i) => (
              <Reveal key={g.title} className={i === 0 ? 'sm:row-span-2' : ''}>
                <button onClick={() => setLightbox(i)} className="group block h-full w-full overflow-hidden rounded-3xl text-left shadow ring-1 ring-pine/10 focus:outline-none focus:ring-2 focus:ring-gold"
                        aria-label={`View large: ${g.title}`}>
                  <span className="relative block overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g.img} alt={g.caption} loading="lazy" decoding="async"
                         className={`w-full object-cover transition duration-500 group-hover:scale-105 ${i === 0 ? 'h-96 sm:h-full sm:min-h-[28rem]' : 'h-56'}`} />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-pine/90 to-transparent p-4 pt-10">
                      <span className="block font-display text-lg font-bold text-white">{g.title}</span>
                      <span className="block text-xs text-white/75">{g.caption}</span>
                    </span>
                  </span>
                </button>
              </Reveal>
            ))}
            <Reveal>
              <div className="flex h-full min-h-56 flex-col items-center justify-center rounded-3xl bg-pine p-6 text-center text-white shadow">
                <p className="font-display text-2xl font-bold text-gold">Iman · Ittehad · Tanzeem</p>
                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  Faith, Unity, Discipline — three words that built a country, and a compass for every student who opens this page. [4]
                </p>
                <a href="#quiz" className="mt-5 rounded-full bg-gold px-5 py-2.5 font-bold text-pine transition hover:-translate-y-0.5">Test yourself in the quiz</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Quiz */}
      <section id="quiz" className="mx-auto max-w-6xl px-4 py-16">
        <SectionHead kicker="For students" title="Quick Quiz — How Well Do You Know the Quaid?"
          sub="Press Start your quiz to begin." />
        {!quizStarted ? (
          <Reveal>
            <div className="mx-auto max-w-xl rounded-3xl border border-pine/10 bg-white p-8 text-center shadow">
              <p className="font-display text-2xl font-bold text-pine">Ready to test yourself?</p>
              <p className="mt-2 text-sm text-ink/70">Five questions about Quaid-e-Azam. Tap an answer to check it instantly.</p>
              <button onClick={() => setQuizStarted(true)}
                className="mt-6 rounded-full bg-gold px-8 py-3.5 font-bold text-pine shadow-lg transition hover:-translate-y-0.5">
                Start your quiz
              </button>
            </div>
          </Reveal>
        ) : (
        <div className="mx-auto max-w-3xl space-y-5">
          {QUIZ.map((item, qi) => {
            const chosen = answers[qi];
            return (
              <Reveal key={item.q}>
                <div className="rounded-3xl border border-pine/10 bg-white p-6 shadow">
                  <h3 className="font-display text-lg font-bold text-pine">{qi + 1}. {item.q}</h3>
                  <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    {item.opts.map((opt, oi) => {
                      let cls = 'border-pine/20 bg-cream hover:border-gold';
                      if (chosen !== null && oi === item.a) cls = 'border-emerald2 bg-emerald2 text-white';
                      else if (chosen === oi && oi !== item.a) cls = 'border-red-400 bg-red-50 text-red-800';
                      return (
                        <button key={opt} disabled={chosen !== null}
                          onClick={() => setAnswers((a) => a.map((v, i) => (i === qi ? oi : v)))}
                          className={`rounded-2xl border-2 px-4 py-3 text-sm font-semibold transition ${cls} disabled:cursor-default`}>
                          {opt}{chosen !== null && oi === item.a ? ' ✓' : chosen === oi ? ' ✕' : ''}
                        </button>
                      );
                    })}
                  </div>
                  {chosen !== null && (
                    <p className="pop-in mt-4 rounded-xl bg-cream px-4 py-3 text-sm font-medium text-pine" role="status">
                      {chosen === item.a ? 'Correct! ' : 'Not quite. '}{item.why}
                    </p>
                  )}
                </div>
              </Reveal>
            );
          })}
          <div className="text-center">
            <p className="font-display text-xl font-bold text-pine" role="status">
              {answered === 0
                ? 'Your score will appear here.'
                : answered < QUIZ.length
                  ? `Score so far: ${score} / ${answered} answered`
                  : `Final score: ${score} / ${QUIZ.length}${score === QUIZ.length ? ' — Mashallah, perfect!' : score >= 3 ? ' — well done!' : ' — read the page and try again!'}`}
            </p>
            <button onClick={() => setAnswers(Array(QUIZ.length).fill(null))}
              className="mt-4 rounded-full bg-pine px-6 py-3 font-bold text-white shadow transition hover:bg-emerald2">
              Restart quiz
            </button>
          </div>
        </div>
        )}
      </section>

      {/* Student pledge */}
      <section id="pledge" className="relative overflow-hidden bg-pine py-16 text-white">
        <video className="absolute inset-0 h-full w-full object-cover opacity-25" autoPlay muted loop playsInline
               poster="/assets/minar.jpg" aria-hidden="true">
          <source src="/assets/quaid-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-br from-pine/90 via-emerald2/85 to-pine/95" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-4">
          <Reveal className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">From reading to action</p>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">My Pledge for Pakistan</h2>
            <p className="mx-auto mt-3 max-w-2xl text-white/75">Quaid-e-Azam’s vision becomes real when students live it. Choose one pledge, add your name, and download your own pledge card.</p>
            <div className="mx-auto mt-5 h-1 w-24 rounded bg-gradient-to-r from-transparent via-gold to-transparent" />
          </Reveal>
          <Reveal>
            <div className="grid gap-6 rounded-3xl bg-white p-6 text-ink shadow-2xl sm:p-8 lg:grid-cols-2">
              <div>
                <label htmlFor="pledge-name" className="font-display text-lg font-bold text-pine">Your name</label>
                <input id="pledge-name" value={pledgeName} onChange={(e) => { setPledgeName(e.target.value); setPledgeDone(false); }}
                  placeholder="Example: Esha Jamil" maxLength={48}
                  className="mt-2 w-full rounded-2xl border border-pine/20 px-4 py-3 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/40" />
                <p className="mt-5 font-display text-lg font-bold text-pine">Choose your pledge</p>
                <div className="mt-3 grid gap-2">
                  {PLEDGES.map((item) => (
                    <button key={item} onClick={() => { setPledge(item); setPledgeDone(false); }} aria-pressed={pledge === item}
                      className={`rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition ${pledge === item ? 'border-gold bg-cream text-pine shadow' : 'border-pine/15 bg-white text-ink/75 hover:border-gold/60'}`}>
                      {pledge === item ? '✓ ' : ''}{item}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col rounded-3xl bg-pine p-6 text-center text-white ring-4 ring-gold/50">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">JinnahWorld</p>
                <h3 className="mt-3 font-display text-3xl font-bold">My Pledge for Pakistan</h3>
                <p className="mt-2 font-display font-bold text-gold">Iman · Ittehad · Tanzeem</p>
                <p className="mt-8 font-display text-2xl font-bold">{pledgeName.trim() || 'Your name here'}</p>
                <p className="mx-auto mt-4 max-w-sm leading-relaxed text-white/85">“{pledge}”</p>
                <p className="mt-auto pt-8 text-xs text-white/60">150th Birth Anniversary of Quaid-e-Azam Muhammad Ali Jinnah</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={() => { setPledgeDone(true); setNotice('Pledge accepted. Now download your card and keep Quaid-e-Azam’s vision alive.'); }}
                className="rounded-full bg-gold px-6 py-3 font-bold text-pine shadow-lg transition hover:-translate-y-0.5">
                {pledgeDone ? 'Pledge accepted ✓' : 'I take this pledge'}
              </button>
              <button onClick={downloadPledge} className="rounded-full border border-white/40 px-6 py-3 font-bold text-white transition hover:bg-white/10">
                Download pledge card
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Sources */}
      <section id="sources" className="bg-section-img py-16" style={{ backgroundImage: "linear-gradient(rgba(250,246,234,.95),rgba(250,246,234,.95)), url(/assets/mazar.jpg)" }}>
        <div className="mx-auto max-w-4xl px-4">
          <SectionHead kicker="Every fact verified" title="Sources"
            sub="Only the main sources are listed here. Numbers in the text — like [1] — point to this list." />
          <ol className="space-y-3">
            {SOURCES.map((s, i) => (
              <Reveal key={s.n} slide delay={i * 110}>
              <li className="card-hover rounded-2xl border border-pine/10 bg-white p-4 shadow-sm">
                <p className="text-sm leading-relaxed">
                  <span className="font-bold text-gold">[{s.n}]</span>{' '}
                  <strong className="text-pine">{s.title}</strong>
                  {s.note && <span className="text-ink/70"> ({s.note}).</span>}
                </p>
                {s.url && (
                  <a href={s.url} target="_blank" rel="noopener noreferrer"
                     className="mt-1 block break-all text-xs font-medium text-emerald2 underline decoration-gold/60 underline-offset-2 hover:text-pine">
                    {s.url}
                  </a>
                )}
              </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-pine py-14 text-center text-white">
        <p className="font-display text-2xl font-bold">JinnahWorld · Build for Pakistan</p>
        <p className="mt-3 font-display text-lg font-bold text-gold">Iman · Ittehad · Tanzeem</p>
        <p className="mt-6 text-white/85">
          Created by <strong className="text-white">Esha Jamil</strong> · 5th Semester, BS Computer Science
        </p>
        <p className="mt-1 text-white/70">Coding Hawks, MNS-University of Agriculture, Multan (MNSUAM)</p>
        <p className="mx-auto mt-4 max-w-xl px-4 text-sm text-white/60">
          For the Coding Hawks “Build for Quaid” Website Challenge — 150th Birth Anniversary of Quaid-e-Azam Muhammad Ali Jinnah.
        </p>
        <nav className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm" aria-label="Footer">
          <a href="#top" className="text-white/80 hover:text-gold">Back to top</a>
          <a href="#sources" className="text-white/80 hover:text-gold">Sources</a>
          <a href="#biography" className="text-white/80 hover:text-gold">Biography</a>
        </nav>
      </footer>

      {/* Back to top */}
      {showTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"
          className="pop-in fixed bottom-5 right-5 z-40 rounded-full bg-gold px-4 py-3 font-bold text-pine shadow-xl transition hover:-translate-y-0.5">
          ↑ Top
        </button>
      )}


      {/* Quaid-only chatbot */}
      <button onClick={() => setChatOpen(!chatOpen)} aria-expanded={chatOpen} aria-label="Ask about Quaid-e-Azam"
        className="pop-in fixed bottom-5 left-5 z-40 rounded-full bg-pine px-5 py-3 font-bold text-white shadow-xl ring-2 ring-gold transition hover:-translate-y-0.5">
        💬 Ask about Quaid
      </button>
      {chatOpen && (
        <div className="pop-in fixed bottom-20 left-5 z-40 flex max-h-[70vh] w-[min(22rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-pine/20" role="dialog" aria-label="Quaid chatbot">
          <div className="flex items-center justify-between bg-pine px-5 py-3 text-white">
            <p className="font-display font-bold">JinnahWorld Chatbot</p>
            <button onClick={() => setChatOpen(false)} aria-label="Close chatbot" className="rounded-full bg-white/10 px-2.5 py-1 text-sm font-bold">✕</button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {chatMsgs.map((m, i) => (
              <p key={i} className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === 'user' ? 'ml-auto bg-gold font-medium text-pine' : 'bg-cream text-ink ring-1 ring-pine/10'}`}>{m.text}</p>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 px-4 pb-2">
            {['When was Quaid born?', 'What was the Lahore Resolution?', 'What is his motto?'].map((s) => (
              <button key={s} onClick={() => askChat(s)} className="rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-pine ring-1 ring-pine/15 hover:ring-gold">{s}</button>
            ))}
          </div>
          <form className="flex gap-2 border-t border-pine/10 p-3" onSubmit={(e) => { e.preventDefault(); askChat(chatInput); }}>
            <label className="sr-only" htmlFor="chat-input">Ask about Quaid-e-Azam</label>
            <input id="chat-input" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about Quaid-e-Azam…"
              className="w-full rounded-full border border-pine/20 px-4 py-2.5 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/40" />
            <button type="submit" className="shrink-0 rounded-full bg-pine px-4 py-2.5 text-sm font-bold text-white">Send</button>
          </form>
        </div>
      )}

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true"
             aria-label={GALLERY[lightbox].title} onClick={() => setLightbox(null)}>
          <figure className="pop-in max-h-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={GALLERY[lightbox].img} alt={GALLERY[lightbox].caption}
                 className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl" />
            <figcaption className="mt-4 text-center text-white">
              <span className="block font-display text-xl font-bold">{GALLERY[lightbox].title}</span>
              <span className="mt-1 block text-sm text-white/70">{GALLERY[lightbox].caption}</span>
              <span className="mt-1 block text-xs text-white/50">{lightbox + 1} / {GALLERY.length}</span>
            </figcaption>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button onClick={() => stepLightbox(-1)} className="rounded-full bg-white/10 px-5 py-2.5 font-semibold text-white ring-1 ring-white/30 hover:bg-white/20">← Previous</button>
              <button onClick={() => setLightbox(null)} className="rounded-full bg-gold px-5 py-2.5 font-bold text-pine">Close ✕</button>
              <button onClick={() => stepLightbox(1)} className="rounded-full bg-white/10 px-5 py-2.5 font-semibold text-white ring-1 ring-white/30 hover:bg-white/20">Next →</button>
            </div>
          </figure>
        </div>
      )}
    </main>
  );
}
