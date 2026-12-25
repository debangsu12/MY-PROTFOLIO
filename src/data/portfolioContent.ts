export interface StoryMedia {
  id: string;
  src: string;
  alt: string;
  chapterLabel: string;
  storyNote: string;
  aspectClass: string;
}

export const STORY_MEDIA = {
  hero3dCraft: {
    id: 'hero-3d-craft',
    src: '/assets/story/hero-3d-craft-800.webp',
    alt: 'A sculptural 3D geometric polyhedron transitioning from precision wireframe lines into brushed aluminum and smoked glass under warm amber rim lighting',
    chapterLabel: 'Visual Frame 01 · Geometry, 3D & Precision',
    storyNote:
      'Replaces the original unrelated stock chart on the cover. This wireframe-to-glass polyhedron represents one creative mind connecting science, 3D modelling, design, and structured thinking.',
    aspectClass: 'aspect-[4/3]',
  },
  expertiseStudio: {
    id: 'expertise-studio',
    src: '/assets/story/expertise-studio-800.webp',
    alt: 'Dual calibrated post-production monitors displaying warm amber and cool teal color-grading curves beside a graphic pen tablet, cinema lens, and studio headphones',
    chapterLabel: 'Visual Frame 02 · Post-Production & Multimedia Craft',
    storyNote:
      'Replaces the original financial pie-chart graphic. Shows the real world behind video editing, color grading, graphic design, photo retouching, and multimedia ownership.',
    aspectClass: 'aspect-[4/3]',
  },
  workflowSketch: {
    id: 'workflow-sketch',
    src: '/assets/story/portrait-halo-800.webp',
    alt: 'Portrait of Debangsu Chakraborty smiling against a dark background with a subtle red halo glow',
    chapterLabel: 'Debangsu Chakraborty · Creative Workflow',
    storyNote: 'Personal portrait of Debangsu Chakraborty.',
    aspectClass: 'aspect-square',
  },
  roadAheadHorizon: {
    id: 'road-ahead-horizon',
    src: '/assets/story/road-ahead-horizon-1600.webp',
    alt: 'Minimalist concrete and glass corridor opening outward toward a calm golden-blue sunrise horizon over misty layered hills',
    chapterLabel: 'Visual Frame 04 · The Road Ahead',
    storyNote:
      'Replaces the original unrelated stock portrait. An open architectural horizon looking out at dawn symbolizes curiosity, steady growth, and building what does not yet exist.',
    aspectClass: 'aspect-[16/9]',
  },
} as const satisfies Record<string, StoryMedia>;

export const PORTFOLIO_TEXT = {
  hero: {
    title: 'THE WORLD BEHIND MY CREATIVE MIND',
    subtitle: 'A Journey of Learning, Creativity & Innovation',
  },
  intro: {
    heading: 'MULTIPLE SKILLS. ONE CREATIVE MIND.',
    subtitle: 'SCIENCE STUDENT. MULTIMEDIA SPECIALIST.',
    paragraph:
      "I'm a Class 11 student who builds things, from edited videos and designs to 3D models and, soon, software. I believe good work comes from learning patiently, paying attention to detail, and never treating a finished project as the end of the lesson.",
  },
  identity: {
    heading: 'THE CREATIVE IDENTITY',
    subtitle: 'ONE MIND, MANY MEDIUMS',
    paragraphs: [
      "I'm Debangsu Chakraborty, a creative individual from Jamshedpur, driven by a passion for visual storytelling, digital creativity, and technology. My journey brings together multiple disciplines, including video editing, graphic design, photo retouching, 3D modelling and animation, each offering a different way to explore ideas and express imagination. I enjoy transforming ordinary concepts into engaging visual experiences, whether through carefully crafted video sequences, distinctive graphic compositions, detailed image enhancements, or imaginative 3D creations. For me, these skills are not isolated abilities; they complement and strengthen one another, allowing me to approach creative challenges from different perspectives and bring ideas to life with greater depth and originality.",
      'Beyond the creative field, I have a strong interest in computers, programming, software development, and emerging technologies. I enjoy discovering new tools, understanding how digital systems work, experimenting with innovative possibilities, and continuously expanding my knowledge. I believe creativity and technology have tremendous potential when brought together, and that belief motivates me to keep learning, exploring, and developing new capabilities. As I continue my academic journey alongside my creative pursuits, my goal is to build a broader understanding of the digital world and create meaningful work that reflects curiosity, imagination, technical growth, and a constant desire to improve',
    ],
  },
  expertise: {
    heading: 'MY EXPERTISE & RESPONSIBILITIES',
    subtitle: 'WHAT I TAKE OWNERSHIP OF',
    paragraph:
      'From the first cut of raw footage to the final thumbnail, I take responsibility for shaping every visual element that contributes to a piece of digital content. My approach goes beyond simply editing clips or creating graphics; it involves understanding the purpose behind each project, developing a clear visual direction, and paying attention to every detail throughout the creative process. Whether I am refining video sequences, enhancing photographs, designing compelling thumbnails, developing visual identities, or experimenting with 3D elements, I focus on maintaining consistency, quality, and a strong sense of visual storytelling. I believe every creative decision has a purpose, and I aim to approach each project with care, accountability, and a commitment to delivering work that communicates its intended message effectively.',
    disciplines: [
      'VIDEO EDITING & POST-PRODUCTION:',
      'GRAPHIC DESIGN & BRANDING',
      'PHOTO EDITING & RETOUCHING',
      '3D MODELLING & ANIMATION',
      'YOUTUBE CONTENT STRATEGY',
    ],
  },
  spectrum: {
    heading: 'THE CREATIVE SPECTRUM',
    subtitle: 'WHERE DESIGN, MOTION AND TECHNOLOGY MEET',
    paragraph:
      "I don't see editing, design and 3D as separate boxes. Moving between them helps me solve problems from more than one angle, and it keeps my work from looking repetitive.",
    line: 'Visual Storytelling · Creative Direction · Digital Multimedia · Technology Exploration',
  },
  workflow: {
    question: 'Is creativity a skill, or a way of seeing the world?',
    heading: 'MY CREATIVE WORKFLOW',
    subtitle: 'HOW AN IDEA BECOMES FINISHED WORK',
    stageHeading: 'CONCEPT & DISCOVERY',
    paragraph:
      "Every successful creative project begins with a clear understanding of the idea behind it. I start by identifying the project's purpose, understanding the expectations, and exploring the vision that needs to be brought to life. This involves researching relevant references, analysing creative possibilities, studying visual styles, and gathering inspiration to establish a strong foundation. Once the direction becomes clear, I organise the ideas, define the creative approach, identify the essential requirements, and develop a structured plan for execution. This initial stage ensures that every creative decision has a purpose and that the project moves forward with clarity, direction, and a well-defined vision.",
    quote:
      'IMAGINATION MAY INTRODUCE AN IDEA, BUT RESEARCH GIVES IT PERSPECTIVE, PLANNING GIVES IT DIRECTION, AND THOUGHTFUL EXECUTION GIVES IT MEANING.',
  },
  academics: {
    heading: 'MY ACADEMIC JOURNEY',
    paragraphs: [
      'I am currently pursuing my Class 11 education at Valley View School, Jamshedpur, in the Science stream with Physics, Chemistry, and Mathematics (PCM), while preparing for the JEE Main examination. My academic journey is an important part of my personal and intellectual development, shaping the way I approach challenges, analyse information, and understand the world around me. Studying Physics introduces me to the fundamental principles governing the physical world, encouraging logical reasoning, observation, and an understanding of how things work. Chemistry develops my ability to examine processes, recognise patterns, and understand the relationships between different elements and their interactions. Mathematics strengthens my analytical thinking, problem-solving abilities, and capacity to approach complex situations through structured reasoning and precision. Preparing for JEE Main further challenges me to develop conceptual clarity, consistency, disciplined learning, and the ability to apply theoretical knowledge to unfamiliar problems. Beyond examinations and academic objectives, I see these subjects as valuable foundations for developing a scientific mindset. The principles I encounter in science often influence how I approach my creative and technical interests. Whether I am planning a visual composition, experimenting with 3D modelling, exploring programming, understanding software, or working through a technical challenge, I try to combine imagination with logical thinking and structured problem-solving.',
      'I believe that creativity and analytical reasoning are not opposing abilities; they are complementary ways of understanding and shaping ideas. My education continues to strengthen the logical foundation behind my curiosity, while my independent creative pursuits give me opportunities to apply that curiosity in practical and imaginative ways. As I progress through school, my aim is to build a strong academic foundation while continuing to explore technology, digital creativity, and software development. For me, learning is not limited to a classroom or a particular subject—it is an ongoing process of questioning, understanding, experimenting, and discovering new possibilities.',
    ],
  },
  mindset: {
    heading: 'THE MINDSET BEHIND MY WORK',
    subtitle: 'HOW I THINK, CREATE AND SOLVE PROBLEMS',
    paragraph:
      'Curiosity drives the way I think, learn, and create. I naturally find myself asking, “How does this work, and how can I make it better?” Whether I\'m exploring a new technology or working through a creative challenge, I enjoy understanding the process rather than simply following it. I approach complex tasks by breaking them into smaller problems, experimenting with different solutions, and refining the results along the way. I value attention to detail, adaptability, and continuous improvement, believing that meaningful progress comes from understanding, experimentation, and consistency—not shortcuts.',
  },
  roadAhead: {
    heading: 'THE ROAD AHEAD',
    subtitle: "WHERE I'M HEADING",
    paragraph:
      'WHAT DOES IT MEAN TO BUILD SOMETHING THAT DOES NOT YET EXIST – AND HOW FAR CAN CURIOSITY TAKE A MIND WILLING TO EXPLORE THE UNKNOWN? PERHAPS THE BOUNDARY BETWEEN CREATIVITY AND TECHNOLOGY IS NOT AS DISTINCT AS IT SEEMS; ONE GIVES AN IDEA ITS IMAGINATION, WHILE THE OTHER OFFERS IT A WAY TO EXIST. I FIND MYSELF DRAWN TOWARDS THAT INTERSECTION, WHERE QUESTIONS BECOME EXPERIMENTS, EXPERIMENTS BECOME POSSIBILITIES, AND POSSIBILITIES GRADUALLY TAKE THE SHAPE OF SOMETHING USEFUL. I HAVE NOT YET REACHED THE DESTINATION I ENVISION, BUT PERHAPS THAT IS PRECISELY THE POINT – TO KEEP LEARNING, QUESTIONING, AND CREATING BEYOND WHAT I ALREADY KNOW.',
  },
  contact: {
    heading: "LET'S CREATE SOMETHING MEANINGFUL",
    subtitle: 'HAVE AN IDEA, A PROJECT OR A CONVERSATION IN MIND?',
    paragraph: "I'm always open to learning, collaborating and creating. Reach out and let's talk.",
    contactLine: 'Contact: [debangsuchakraborty382@gmail.com] · [Instagram ID:- luxury_realtor21].',
    email: 'debangsuchakraborty382@gmail.com',
    instagramLabel: 'MY INSTAGRAM',
    instagramUrl: 'https://www.instagram.com/luxury_realtor21/',
  },
  numbers: {
    heading: 'THE NUMBERS BEHIND MY JOURNEY',
    subtitle: 'SMALL FACTS THAT EXPLAIN A BIG DIRECTION',
    statement:
      "I don't measure my journey in followers or fame. I measure it in what I'm learning, what I'm building, and how many directions I'm growing in.",
    subheading: 'A FEW THINGS THAT DEFINE MY JOURNEY',
    bullets: [
      'CLASS 11 :- VALLEY VIEW SCHOOL',
      "JEE Main :- The exam I'm preparing for",
      '5+ disciplines Video, design, photo, 3D, content strategy',
      '1 tool I know well PREMIER PRO',
      'Always learning Programming and emerging tech',
    ],
  },
  faqsHeading: 'FAQS',
  faqs: [
    {
      q: 'Q1. Who are you and what do you do?',
      a: "I'm Debangsu Chakraborty, a Class 11 student from Jamshedpur. I work in video editing, graphic design, photo retouching, 3D modelling and YouTube content strategy, and I'm also exploring programming and technology.",
    },
    {
      q: 'Q2. Are you a student or a professional?',
      a: "Both. I'm a student first, studying Science (PCMC) at Valley View School and preparing for JEE Main. I do creative work alongside my studies and I'm still learning and growing.",
    },
    {
      q: 'Q3. What kind of projects do you take on?',
      a: "Video editing, thumbnails, channel branding, graphic design, photo editing and retouching, and 3D visuals. If you have a different idea, send it and I'll tell you honestly whether I can do it well.",
    },
    {
      q: 'Q4. Are you available for projects right now?',
      a: "Yes, I take on a limited number of projects around my studies. Because I'm balancing school, I prefer clear timelines.",
    },
    {
      q: 'Q5. How do you work with clients and creators?',
      a: 'I follow a five-stage workflow: understanding the idea, creating, refining, delivering, and then learning from the result. I keep communication clear so you always know where the project stands.',
    },
    {
      q: 'Q6. What is NOVO PRODUCTION?',
      a: "It's my creative venture, where I bring my editing, design and multimedia work together. It's one part of my journey, not all of it.",
    },
    {
      q: 'Q7. What tools do you use?',
      a: "Blender for 3D and the video and photo software. I'm also exploring new software as I learn.",
    },
    {
      q: 'Q8. What are you learning right now?',
      a: 'Programming and software development, alongside advanced 3D, design and my school subjects. I like understanding how digital tools work, not only using them.',
    },
    {
      q: 'Q9. What do you want to do in the future?',
      a: "I want to keep building my technical and creative skills, and eventually build useful digital products that combine creativity with technology. That's my goal, and I'm still working toward it.",
    },
    {
      q: 'Q10. How can I contact you?',
      a: "Use the contact form or email me at [debangsuchakraborty382@gmail.com]. For privacy, I don't share my address or personal phone number publicly.",
    },
  ],
  findMe: {
    heading: 'LOCATION',
    name: 'Debangsu Chakraborty',
    location: 'Jamshedpur, Jharkhand, India',
    identity:
      'Video Editor, Graphic Designer, Photo Retoucher, 3D Artist and Technology Enthusiast.',
  },
  legalLinks: {
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
  },
} as const;
