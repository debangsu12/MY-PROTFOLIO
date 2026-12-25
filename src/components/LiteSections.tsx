import {useState} from 'react';
import {ChevronDown} from 'lucide-react';
import {PORTFOLIO_TEXT} from '../data/portfolioContent';
import {pickStoryImageSrc, useQualityTier} from '../utils/quality';
import {Reveal} from './Reveal';

const LITE_DISCIPLINES = [
  {
    name: 'Video editing & post-production',
    sub: 'Raw footage into story',
    hue: '#d45242',
    tag: 'Timeline',
    title: 'Cutting footage into a story',
    body: 'A timeline is where raw footage becomes a story. I decide what stays, how fast it moves and where the sound lands, then add effects and polish in post-production. I edit in Adobe Premiere Pro, and I treat every cut as a decision about what the viewer feels next.',
    covers: ['Adobe Premiere Pro', 'Sequencing', 'Visual effects', 'Sound design'],
  },
  {
    name: 'Graphic design & branding',
    sub: 'Thumbnails, concepts, identity',
    hue: '#4f5bd5',
    tag: 'Canvas',
    title: 'Designing for the first glance',
    body: 'Good design reads in a second. I build thumbnails, visual concepts and branding elements around one clear idea, then tune the composition, type and colour until nothing competes with it. The same thinking applies to a single thumbnail or a whole channel identity.',
    covers: ['Thumbnails', 'Visual concepts', 'Branding elements', 'Digital graphics'],
  },
  {
    name: 'Photo editing & retouching',
    sub: 'Colour, compositing, detail',
    hue: '#c07a14',
    tag: 'Develop',
    title: 'Finishing the image',
    body: 'Photo editing starts with colour correction and ends with the small details. I composite, manipulate and retouch images so they feel finished, and I try to improve a photograph without making it look edited.',
    covers: ['Colour correction', 'Compositing', 'Creative manipulation', 'Fine retouching'],
  },
  {
    name: '3D modelling & animation',
    sub: 'Models and motion in Blender',
    hue: '#1a8a76',
    tag: 'Viewport',
    title: 'Building in three dimensions',
    body: 'In Blender I model objects, create digital assets and animate elements. It is a skill I am still developing, and it is where my curiosity about how digital tools actually work shows up most.',
    covers: ['Blender', '3D models', 'Digital assets', 'Animated elements'],
  },
  {
    name: 'YouTube content strategy',
    sub: 'Presentation and audience',
    hue: '#c43862',
    tag: 'Channel',
    title: 'How an audience meets a video',
    body: 'A video is judged before it plays, by its thumbnail, its title and the channel around it. I work with independent creators on presentation, branding and audience engagement, and I keep studying what makes people click and what makes them stay.',
    covers: ['Thumbnails', 'Channel branding', 'Audience engagement', 'Content development'],
  },
];

export function LiteExpertiseDisciplines() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = LITE_DISCIPLINES[selectedIndex];

  return (
    <section
      id="expertise"
      className="border-b border-rule bg-[#fbf4ea] scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-10 lg:py-24">
        <Reveal>
          <p className="font-mono text-xs tabular-nums text-amber-accent">02.</p>
          <h2 className="mt-2 text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-[#2e2620] sm:text-3xl">
            {PORTFOLIO_TEXT.expertise.heading}
          </h2>
          <p className="mt-2 font-mono text-xs tracking-[0.06em] text-[#6f6258]">
            {PORTFOLIO_TEXT.expertise.subtitle}
          </p>
          <p className="mt-5 max-w-[68ch] text-[0.985rem] leading-[1.82] text-[#2e2620]/85">
            {PORTFOLIO_TEXT.expertise.paragraph}
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5" role="tablist" aria-label="Disciplines">
            {LITE_DISCIPLINES.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedIndex(idx)}
                  className={`flex w-full cursor-pointer items-center justify-between border px-4 py-3.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#2e2620] bg-white text-[#2e2620]'
                      : 'border-[#dfd5c7] bg-[#f6ede0] text-[#5c5047] hover:border-[#b9ac9c]'
                  }`}
                >
                  <div>
                    <p className="font-display text-sm font-semibold">{item.name}</p>
                    <p className="mt-0.5 text-xs text-[#6f6258]">{item.sub}</p>
                  </div>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{backgroundColor: item.hue}}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="flex flex-col justify-between border border-[#dfd5c7] bg-white p-6 sm:p-8 lg:col-span-7"
          >
            <div>
              <p
                className="font-mono text-[11px] uppercase tracking-[0.14em]"
                style={{color: active.hue}}
              >
                {active.tag}
              </p>
              <h3 className="mt-2 font-display text-xl font-semibold text-[#2e2620] sm:text-2xl">
                {active.title}
              </h3>
              <p className="mt-4 text-sm leading-[1.82] text-[#2e2620]/85 sm:text-[0.985rem]">
                {active.body}
              </p>
            </div>
            <p className="mt-6 border-t border-[#ece3d6] pt-4 font-mono text-[11px] text-[#6f6258]">
              {active.covers.join(' · ')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LitePortraitWordReveal() {
  const tier = useQualityTier();
  const src = pickStoryImageSrc('/assets/story/portrait-halo', tier);

  return (
    <div className="border-b border-rule bg-[#fbf4ea] px-6 py-16 text-center lg:px-10 lg:py-20">
      <Reveal className="mx-auto max-w-2xl">
        <div className="mx-auto h-52 w-52 overflow-hidden rounded-full border border-[#d6c9b8] bg-[#141414] sm:h-64 sm:w-64">
          <img
            src={src}
            srcSet={
              tier === 'low' || tier === 'verylow'
                ? undefined
                : '/assets/story/portrait-halo-400.webp 400w, /assets/story/portrait-halo-800.webp 800w, /assets/story/portrait-halo-1600.webp 1254w'
            }
            sizes={tier === 'low' || tier === 'verylow' ? undefined : '(max-width: 640px) 208px, 256px'}
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
            alt="Portrait of Debangsu Chakraborty"
            className="h-full w-full object-cover object-top"
          />
        </div>
        <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight text-[#2b211a] sm:text-3xl">
          Debangsu Chakraborty
        </h3>
        <p className="mt-1.5 font-serif text-xl italic text-[#c94a38]">
          Curiosity first. Craft always.
        </p>
      </Reveal>
    </div>
  );
}

export function LiteBrainThoughtJourney() {
  return (
    <div className="border-t border-rule bg-[#fbf4ea] px-6 py-20 lg:px-10 lg:py-24">
      <Reveal className="mx-auto max-w-4xl text-center">
        <svg
          viewBox="0 0 240 160"
          className="mx-auto h-28 w-44 opacity-80"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M44 90 C32 62, 54 28, 96 24 C138 20, 184 36, 196 72 C202 92, 188 116, 166 118 C156 134, 134 140, 122 128 C114 140, 96 138, 92 120 C70 122, 52 110, 44 90 Z"
            stroke="#2a201a"
            strokeWidth="1.5"
            fill="rgba(201,74,56,0.06)"
          />
          <circle cx="88" cy="64" r="4" fill="#c94a38" />
          <circle cx="122" cy="52" r="4" fill="#167a69" />
          <circle cx="156" cy="70" r="4" fill="#b86f14" />
          <circle cx="124" cy="94" r="4" fill="#b8325b" />
          <line x1="88" y1="64" x2="122" y2="52" stroke="#2a201a" strokeWidth="1" opacity="0.4" />
          <line x1="122" y1="52" x2="156" y2="70" stroke="#2a201a" strokeWidth="1" opacity="0.4" />
          <line x1="156" y1="70" x2="124" y2="94" stroke="#2a201a" strokeWidth="1" opacity="0.4" />
          <line x1="124" y1="94" x2="88" y2="64" stroke="#2a201a" strokeWidth="1" opacity="0.4" />
        </svg>

        <blockquote className="mt-8 font-display text-xl font-semibold leading-relaxed tracking-[0.02em] text-[#2a201a] sm:text-2xl">
          <span className="text-[#c94a38]">IMAGINATION</span> MAY INTRODUCE AN IDEA, BUT{' '}
          <span className="text-[#167a69]">RESEARCH</span> GIVES IT PERSPECTIVE,{' '}
          <span className="text-[#b86f14]">PLANNING</span> GIVES IT DIRECTION, AND THOUGHTFUL{' '}
          <span className="text-[#b8325b]">EXECUTION</span> GIVES IT MEANING.
        </blockquote>
      </Reveal>
    </div>
  );
}

const LITE_ACADEMIC_SCENES = [
  {
    color: '#b86f18',
    text: 'In the 2026–27 academic year, I am pursuing my Class 11 education at Valley View School, Jamshedpur, in the Science stream with Physics, Chemistry, Mathematics, and Computer Science (PCMC), while preparing for the JEE Main examination. My academic journey is an important part of my personal and intellectual development, shaping the way I approach challenges, analyse information, and understand the world around me.',
  },
  {
    color: '#1964c8',
    text: 'Studying Physics introduces me to the fundamental principles governing the physical world, encouraging logical reasoning, observation, and an understanding of how things work.',
  },
  {
    color: '#0e8577',
    text: 'Chemistry develops my ability to examine processes, recognise patterns, and understand the relationships between different elements and their interactions.',
  },
  {
    color: '#5643b8',
    text: 'Mathematics strengthens my analytical thinking, problem-solving abilities, and capacity to approach complex situations through structured reasoning and precision. Preparing for JEE Main further challenges me to develop conceptual clarity, consistency, disciplined learning, and the ability to apply theoretical knowledge to unfamiliar problems.',
  },
  {
    color: '#158057',
    text: 'Beyond examinations and academic objectives, I see these subjects as valuable foundations for developing a scientific mindset. The principles I encounter in science often influence how I approach my creative and technical interests. Whether I am planning a visual composition, experimenting with 3D modelling, exploring programming, understanding software, or working through a technical challenge, I try to combine imagination with logical thinking and structured problem-solving.',
  },
  {
    color: '#d07a12',
    text: 'I believe that creativity and analytical reasoning are not opposing abilities; they are complementary ways of understanding and shaping ideas. My education continues to strengthen the logical foundation behind my curiosity, while my independent creative pursuits give me opportunities to apply that curiosity in practical and imaginative ways. As I progress through school, my aim is to build a strong academic foundation while continuing to explore technology, digital creativity, and software development. For me, learning is not limited to a classroom or a particular subject—it is an ongoing process of questioning, understanding, experimenting, and discovering new possibilities.',
  },
];

export function LiteAcademicJourneyExperience() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-20 lg:px-10 lg:py-24">
      <Reveal>
        <p className="font-mono text-xs tabular-nums text-amber-accent">04.</p>
        <h2 className="mt-2 text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[2rem]">
          {PORTFOLIO_TEXT.academics.heading}
        </h2>
      </Reveal>
      <div className="mt-8 space-y-5">
        {LITE_ACADEMIC_SCENES.map((scene, idx) => (
          <Reveal
            key={idx}
            className="border border-rule bg-paper/90 p-5 sm:p-6"
          >
            <div
              className="border-l-2 pl-4 text-[0.97rem] leading-[1.82] text-ink/85"
              style={{borderColor: scene.color}}
            >
              {scene.text}
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function LiteFindMeSpaceZoom() {
  return (
    <section
      id="find-me"
      aria-label="Find Me — Jamshedpur, Jharkhand, India"
      className="bg-[#090d1f] px-6 py-20 text-paper lg:px-10 lg:py-28"
    >
      <Reveal className="mx-auto max-w-4xl text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-full border border-amber-bright/35 bg-[#121a38]"
        >
          <svg viewBox="0 0 100 100" className="h-16 w-16" fill="none">
            <circle cx="50" cy="50" r="36" stroke="rgba(229,162,67,0.45)" strokeWidth="1" />
            <circle cx="50" cy="50" r="22" stroke="rgba(125,211,216,0.45)" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="50" cy="50" r="5" fill="#E5A243" />
          </svg>
        </div>

        <p className="font-mono text-xs tracking-[0.16em] text-amber-bright">
          {PORTFOLIO_TEXT.findMe.heading}
        </p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
          {PORTFOLIO_TEXT.findMe.name}
        </h2>
        <p className="mt-2 font-serif text-2xl italic text-paper/85">
          {PORTFOLIO_TEXT.findMe.location}
        </p>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-paper/75">
          {PORTFOLIO_TEXT.findMe.identity}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`mailto:${PORTFOLIO_TEXT.contact.email}`}
            className="inline-flex items-center gap-2 border border-paper/30 px-5 py-2.5 text-xs font-semibold tracking-wide text-paper transition-colors hover:border-amber-bright hover:text-amber-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-bright"
          >
            <span>{PORTFOLIO_TEXT.contact.email}</span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}

const LITE_FAQS = [
  {
    q: 'Q1. Who are you and what do you do?',
    a: "I'm Debangsu Chakraborty, a student from Jamshedpur (Class 11, 2026–27). I work in video editing, graphic design, photo retouching, 3D modelling and YouTube content strategy, and I'm also exploring programming and technology.",
    accent: '#c94a38',
  },
  {
    q: 'Q2. Are you a student or a professional?',
    a: "Both. I'm a student first, studying Science (PCMC) at Valley View School (2026–27) and preparing for JEE Main. I do creative work alongside my studies and I'm still learning and growing.",
    accent: '#4349a8',
  },
  {
    q: 'Q3. What kind of projects do you take on?',
    a: "Video editing, thumbnails, channel branding, graphic design, photo editing and retouching, and 3D visuals. If you have a different idea, send it and I'll tell you honestly whether I can do it well.",
    accent: '#c27612',
  },
  {
    q: 'Q4. Are you available for projects right now?',
    a: "Yes, I take on a limited number of projects around my studies. Because I'm balancing school, I prefer clear timelines.",
    accent: '#0f8375',
  },
  {
    q: 'Q5. How do you work with clients and creators?',
    a: 'I follow a five-stage workflow: understanding the idea, creating, refining, delivering, and then learning from the result. I keep communication clear so you always know where the project stands.',
    accent: '#b83c60',
  },
  {
    q: 'Q6. What is NOVO PRODUCTION?',
    a: "It's my creative venture, where I bring my editing, design and multimedia work together. It's one part of my journey, not all of it.",
    accent: '#c27612',
  },
  {
    q: 'Q7. What tools do you use?',
    a: "I edit video in Adobe Premiere Pro and I model and animate in Blender. I'm also exploring new software as I learn.",
    accent: '#0f8375',
  },
  {
    q: 'Q8. What are you learning (as of 2026)?',
    a: 'Programming and software development, alongside advanced 3D, design and my school subjects. I like understanding how digital tools work, not only using them.',
    accent: '#4349a8',
  },
  {
    q: 'Q9. What do you want to do in the future?',
    a: "I want to keep building my technical and creative skills, and eventually build useful digital products that combine creativity with technology. That's my goal, and I'm still working toward it.",
    accent: '#c94a38',
  },
  {
    q: 'Q10. How can I contact you?',
    a: 'Use the contact form or email me at debangsuchakraborty382@gmail.com.',
    accent: '#b83c60',
  },
];

export function LiteFaqThinkingFinale() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-4xl px-6 py-20 lg:px-10 lg:py-24">
      <Reveal className="text-center">
        <h2 className="text-balance font-display text-2xl font-semibold tracking-[-0.02em] text-[#2b211a] sm:text-3xl">
          QUESTIONS PEOPLE OFTEN ASK
        </h2>
        <p className="mt-2 font-mono text-xs tracking-[0.06em] text-[#6f6258]">
          Quick answers before we talk
        </p>
      </Reveal>

      <div className="mt-10 space-y-3">
        {LITE_FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.q}
              className="border border-[#e1d5c2] bg-white"
              style={{borderLeftWidth: 3, borderLeftColor: item.accent}}
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#2b211a]"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#6f6258] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="border-t border-[#efe5d5] px-5 pb-4 pt-3 text-sm leading-relaxed text-[#504339]">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Reveal className="mt-16 border-t border-[#dfd2be] pt-12 text-center">
        <p className="font-serif text-4xl font-semibold italic text-[#2b211a] sm:text-5xl">
          Thank you
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#5c4e43]">
          Thanks for visiting my journey. Let&apos;s create something meaningful.
        </p>
      </Reveal>
    </div>
  );
}
