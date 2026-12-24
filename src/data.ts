export type CategoryMode = 'subcategory' | 'aptitude' | 'situational';

export type StreamId =
  | 'INT01'
  | 'INT02'
  | 'INT03'
  | 'INT04'
  | 'INT05'
  | 'INT06'
  | 'INT07';

export type StreamWeights = Partial<Record<StreamId, number>>;

export interface StreamDefinition {
  id: StreamId;
  name: string;
  examples: string;
}

export interface CareerCardMapping {
  title: string;
  image: string;
}

export const STREAMS: StreamDefinition[] = [
  {
    id: 'INT01',
    name: 'Business & Entrepreneurship',
    examples: 'Business, startups, management',
  },
  {
    id: 'INT02',
    name: 'Finance & Economics',
    examples: 'Banking, accounting, economics',
  },
  {
    id: 'INT03',
    name: 'Technology & Engineering',
    examples: 'IT, engineering, robotics',
  },
  {
    id: 'INT04',
    name: 'Science & Research',
    examples: 'Physics, chemistry, biology',
  },
  {
    id: 'INT05',
    name: 'Healthcare & Life Sciences',
    examples: 'Medicine, psychology, fitness',
  },
  {
    id: 'INT06',
    name: 'Creative Arts & Design, Media & Communication',
    examples: 'Graphic design, fashion, architecture, journalism, content, filmmaking',
  },
  {
    id: 'INT07',
    name: 'Education, Law & Public Services',
    examples: 'Law, civil services, defence, teaching, counselling',
  },
];

/**
 * Mapping used ONLY for the single top career-deciding card on the results page.
 * Original stream names (INT01-INT07) are preserved everywhere else.
 * Per requirement: if INT06 (Creative Arts & Design, Media & Communication) is the
 * top-scoring stream, display "The Entrepreneur" card while showing the original
 * INT06 stream name directly beneath it.
 */
export const CAREER_CARD_MAP: Record<StreamId, CareerCardMapping> = {
  INT01: {
    title: 'The Entrepreneur',
    image: '/careers/Entrepreneur.webp',
  },
  INT02: {
    title: 'The Financer',
    image: '/careers/Financer.webp',
  },
  INT03: {
    title: 'The Engineer',
    image: '/careers/Engineer.webp',
  },
  INT04: {
    title: 'The Researcher',
    image: '/careers/Researcher.webp',
  },
  INT05: {
    title: 'Medical Science',
    image: '/careers/Medical Science.webp',
  },
  INT06: {
    title: 'The Entrepreneur',
    image: '/careers/Entrepreneur.webp',
  },
  INT07: {
    title: 'The Advocator & Educator',
    image: '/careers/Advocator and Educator.webp',
  },
};

export interface QuestionOption {
  code: 'A' | 'B' | 'C' | 'D';
  text: string;
  /** Subcategory name awarded +1 point when selected (used by subcategory mode). */
  mappedTo?: string;
  /** Exact stream weights from BaseCamp Atlas v1 assessment. */
  streamWeights: StreamWeights;
}

export interface Question {
  id: string;
  text: string;
  /** Short skill label shown on Aptitude questions. */
  skillLabel?: string;
  /** Question-level mapping label (used by Aptitude & Emotional Intelligence). */
  mappingLabel?: string;
  /** Correct option code for Aptitude questions. */
  correctCode?: 'A' | 'B' | 'C' | 'D';
  options: QuestionOption[];
}

export interface MainCategory {
  id: string;
  number: number;
  title: string;
  objective: string;
  mode: CategoryMode;
  questions: Question[];
}

export const CATEGORIES: MainCategory[] = [
  {
    id: 'interest',
    number: 1,
    title: 'Interest',
    objective:
      'What subjects, activities and fields naturally attract you? Understand what activities you enjoy and which professional fields you might be interested in.',
    mode: 'subcategory',
    questions: [
      {
        id: 'interest_q1',
        text: 'If you could choose a school project, which would you most like to work on?',
        options: [
          {
            code: 'A',
            text: 'Build a small business or organise a business activity.',
            mappedTo: 'Business & Entrepreneurship',
            streamWeights: { INT01: 3, INT02: 1 },
          },
          {
            code: 'B',
            text: 'Create a design, artwork, video or creative presentation.',
            mappedTo: 'Creative Arts & Design',
            streamWeights: { INT06: 3 },
          },
          {
            code: 'C',
            text: 'Conduct a science experiment or research project.',
            mappedTo: 'Science & Research',
            streamWeights: { INT04: 3, INT03: 1 },
          },
          {
            code: 'D',
            text: 'Organise a social awareness or community initiative.',
            mappedTo: 'Social Sciences & Social Impact',
            streamWeights: { INT07: 3, INT05: 1 },
          },
        ],
      },
      {
        id: 'interest_q2',
        text: 'Which topic would you voluntarily spend time learning about?',
        options: [
          {
            code: 'A',
            text: 'How businesses make money and manage finances.',
            mappedTo: 'Finance & Economics',
            streamWeights: { INT01: 1, INT02: 3 },
          },
          {
            code: 'B',
            text: 'How computers, software and technology work.',
            mappedTo: 'Technology & Engineering',
            streamWeights: { INT03: 3 },
          },
          {
            code: 'C',
            text: 'How the human body and mind function.',
            mappedTo: 'Healthcare & Life Sciences',
            streamWeights: { INT05: 3, INT04: 1 },
          },
          {
            code: 'D',
            text: 'How laws, governments and societies work.',
            mappedTo: 'Law & Humanities',
            streamWeights: { INT07: 3 },
          },
        ],
      },
      {
        id: 'interest_q3',
        text: 'Which kind of content would you most enjoy following for a month?',
        options: [
          {
            code: 'A',
            text: 'Startups, business ideas and entrepreneurs.',
            mappedTo: 'Business',
            streamWeights: { INT01: 3 },
          },
          {
            code: 'B',
            text: 'Filmmaking, photography and design.',
            mappedTo: 'Media & Creative Arts',
            streamWeights: { INT06: 3 },
          },
          {
            code: 'C',
            text: 'Inventions, engineering and technology.',
            mappedTo: 'Technology & Engineering',
            streamWeights: { INT03: 3, INT04: 1 },
          },
          {
            code: 'D',
            text: 'Psychology, history and human behaviour.',
            mappedTo: 'Social Sciences & Humanities',
            streamWeights: { INT07: 2, INT05: 1, INT04: 1 },
          },
        ],
      },
      {
        id: 'interest_q4',
        text: 'Which activity sounds most exciting to you?',
        options: [
          {
            code: 'A',
            text: 'Analysing financial data and understanding investments.',
            mappedTo: 'Finance & Economics',
            streamWeights: { INT02: 3, INT01: 1 },
          },
          {
            code: 'B',
            text: 'Designing a building, product or visual experience.',
            mappedTo: 'Design & Architecture',
            streamWeights: { INT06: 2, INT03: 1 },
          },
          {
            code: 'C',
            text: 'Working in a hospital, laboratory or healthcare environment.',
            mappedTo: 'Healthcare & Science',
            streamWeights: { INT05: 3, INT04: 1 },
          },
          {
            code: 'D',
            text: 'Teaching, mentoring or helping someone learn.',
            mappedTo: 'Education & Social Impact',
            streamWeights: { INT07: 3 },
          },
        ],
      },
      {
        id: 'interest_q5',
        text: 'If you could explore one professional field for a year, which would you choose?',
        options: [
          {
            code: 'A',
            text: 'Marketing, advertising and communication.',
            mappedTo: 'Media & Marketing',
            streamWeights: { INT06: 3, INT01: 1 },
          },
          {
            code: 'B',
            text: 'Law, public administration or civil services.',
            mappedTo: 'Law & Public Services',
            streamWeights: { INT07: 3 },
          },
          {
            code: 'C',
            text: 'Engineering, robotics or computer science.',
            mappedTo: 'Technology & Engineering',
            streamWeights: { INT03: 3 },
          },
          {
            code: 'D',
            text: 'Entrepreneurship, management or business development.',
            mappedTo: 'Business & Entrepreneurship',
            streamWeights: { INT01: 3, INT02: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'personality',
    number: 2,
    title: 'Personality',
    objective:
      'How do you tend to behave, approach challenges and work with others?',
    mode: 'subcategory',
    questions: [
      {
        id: 'personality_q1',
        text: 'When given a difficult task, what is your usual approach?',
        options: [
          {
            code: 'A',
            text: 'Take the initiative and start working on it.',
            mappedTo: 'Leadership',
            streamWeights: { INT01: 2, INT07: 1 },
          },
          {
            code: 'B',
            text: 'Understand the problem and plan my approach.',
            mappedTo: 'Organisation & Decision-making',
            streamWeights: { INT02: 2, INT03: 1 },
          },
          {
            code: 'C',
            text: 'Look for an unconventional or creative solution.',
            mappedTo: 'Creativity',
            streamWeights: { INT06: 2, INT03: 1 },
          },
          {
            code: 'D',
            text: 'Discuss it with others and seek their perspectives.',
            mappedTo: 'Teamwork',
            streamWeights: { INT07: 2, INT01: 1 },
          },
        ],
      },
      {
        id: 'personality_q2',
        text: 'When something you worked hard on does not go as planned, what do you usually do?',
        options: [
          {
            code: 'A',
            text: 'Try again with a different approach.',
            mappedTo: 'Perseverance',
            streamWeights: { INT01: 1, INT03: 1, INT06: 1 },
          },
          {
            code: 'B',
            text: 'Analyse what went wrong before trying again.',
            mappedTo: 'Analytical thinking',
            streamWeights: { INT02: 2, INT04: 1 },
          },
          {
            code: 'C',
            text: 'Feel disappointed but eventually move on.',
            mappedTo: 'Resilience',
            streamWeights: { INT05: 1, INT07: 1 },
          },
          {
            code: 'D',
            text: 'Seek guidance or support from someone.',
            mappedTo: 'Collaboration',
            streamWeights: { INT07: 2, INT05: 1 },
          },
        ],
      },
      {
        id: 'personality_q3',
        text: 'Which statement describes you best?',
        options: [
          {
            code: 'A',
            text: 'I enjoy taking charge and making decisions.',
            mappedTo: 'Leadership',
            streamWeights: { INT01: 2, INT07: 1 },
          },
          {
            code: 'B',
            text: 'I prefer working independently and figuring things out.',
            mappedTo: 'Independence',
            streamWeights: { INT03: 1, INT04: 2 },
          },
          {
            code: 'C',
            text: 'I enjoy coming up with new ideas and experimenting.',
            mappedTo: 'Creativity',
            streamWeights: { INT06: 2, INT03: 1 },
          },
          {
            code: 'D',
            text: 'I enjoy working with people and exchanging ideas.',
            mappedTo: 'Teamwork',
            streamWeights: { INT07: 2, INT01: 1 },
          },
        ],
      },
      {
        id: 'personality_q4',
        text: 'Your school announces a completely new activity. What would you do?',
        options: [
          {
            code: 'A',
            text: 'Sign up immediately and explore it.',
            mappedTo: 'Adaptability',
            streamWeights: { INT01: 1, INT06: 1, INT03: 1 },
          },
          {
            code: 'B',
            text: 'Find out more about it before deciding.',
            mappedTo: 'Curiosity',
            streamWeights: { INT04: 2, INT02: 1 },
          },
          {
            code: 'C',
            text: 'Wait until I understand whether I am good at it.',
            mappedTo: 'Risk orientation',
            streamWeights: { INT02: 1, INT04: 1 },
          },
          {
            code: 'D',
            text: 'Ask my friends if they want to participate with me.',
            mappedTo: 'Social orientation',
            streamWeights: { INT07: 2, INT06: 1 },
          },
        ],
      },
      {
        id: 'personality_q5',
        text: 'How do you usually manage schoolwork and other responsibilities?',
        options: [
          {
            code: 'A',
            text: 'Plan everything in advance and follow my schedule.',
            mappedTo: 'Organisation & Self-discipline',
            streamWeights: { INT02: 2, INT03: 1 },
          },
          {
            code: 'B',
            text: 'Make a rough plan but adjust it when needed.',
            mappedTo: 'Adaptability',
            streamWeights: { INT01: 1, INT03: 1, INT06: 1 },
          },
          {
            code: 'C',
            text: 'Work best when a deadline is approaching.',
            mappedTo: 'Deadline-driven working style',
            streamWeights: { INT01: 1, INT06: 1 },
          },
          {
            code: 'D',
            text: 'Complete tasks as they come rather than planning everything.',
            mappedTo: 'Flexibility',
            streamWeights: { INT06: 1, INT07: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'aptitude',
    number: 3,
    title: 'Aptitude',
    objective:
      'Try each problem independently. These questions have objectively scored answers, and stream weights are awarded only for correct answers.',
    mode: 'aptitude',
    questions: [
      {
        id: 'aptitude_q1',
        skillLabel: 'Numerical reasoning',
        mappingLabel: 'Numerical reasoning',
        correctCode: 'B',
        text: 'A shopkeeper buys a product for ₹400 and sells it for ₹500. What is the profit percentage?',
        options: [
          { code: 'A', text: '20%', streamWeights: {} },
          { code: 'B', text: '25%', streamWeights: { INT02: 2, INT01: 1 } },
          { code: 'C', text: '30%', streamWeights: {} },
          { code: 'D', text: '15%', streamWeights: {} },
        ],
      },
      {
        id: 'aptitude_q2',
        skillLabel: 'Logical reasoning',
        mappingLabel: 'Logical reasoning',
        correctCode: 'C',
        text: 'Find the missing number:\n3, 6, 12, 24, 48, ?',
        options: [
          { code: 'A', text: '72', streamWeights: {} },
          { code: 'B', text: '84', streamWeights: {} },
          { code: 'C', text: '96', streamWeights: { INT03: 2, INT04: 1 } },
          { code: 'D', text: '108', streamWeights: {} },
        ],
      },
      {
        id: 'aptitude_q3',
        skillLabel: 'Verbal reasoning',
        mappingLabel: 'Verbal reasoning',
        correctCode: 'B',
        text: 'Choose the word closest in meaning to “innovative”.',
        options: [
          { code: 'A', text: 'Traditional', streamWeights: {} },
          { code: 'B', text: 'Creative', streamWeights: { INT06: 2, INT01: 1 } },
          { code: 'C', text: 'Ordinary', streamWeights: {} },
          { code: 'D', text: 'Repetitive', streamWeights: {} },
        ],
      },
      {
        id: 'aptitude_q4',
        skillLabel: 'Abstract reasoning',
        mappingLabel: 'Abstract reasoning and pattern recognition',
        correctCode: 'B',
        text: 'Which shape comes next?\n○ △ ○ △ ○ ?',
        options: [
          { code: 'A', text: '○', streamWeights: {} },
          { code: 'B', text: '△', streamWeights: { INT03: 1, INT04: 1, INT06: 1 } },
          { code: 'C', text: '□', streamWeights: {} },
          { code: 'D', text: '☆', streamWeights: {} },
        ],
      },
      {
        id: 'aptitude_q5',
        skillLabel: 'Data interpretation',
        mappingLabel: 'Numerical reasoning and data interpretation',
        correctCode: 'B',
        text: 'A school has 200 students. 40% choose Science, 35% choose Commerce and the rest choose Arts.\nHow many choose Arts?',
        options: [
          { code: 'A', text: '40', streamWeights: {} },
          { code: 'B', text: '50', streamWeights: { INT02: 1, INT04: 1 } },
          { code: 'C', text: '60', streamWeights: {} },
          { code: 'D', text: '70', streamWeights: {} },
        ],
      },
    ],
  },
  {
    id: 'eq',
    number: 4,
    title: 'Emotional Intelligence',
    objective:
      'Consider how you typically respond. Choose the option closest to your usual behaviour.',
    mode: 'situational',
    questions: [
      {
        id: 'eq_q1',
        mappingLabel: 'Emotional regulation, self-awareness and motivation',
        text: 'You have an important examination tomorrow and feel anxious because you have not finished preparing. What would you do?',
        options: [
          {
            code: 'A',
            text: 'Panic and keep thinking about how unprepared I am.',
            streamWeights: { INT05: 1 },
          },
          {
            code: 'B',
            text: 'Take a short break, organise the remaining topics and start preparing.',
            streamWeights: { INT02: 1, INT03: 1 },
          },
          {
            code: 'C',
            text: 'Avoid studying because I feel overwhelmed.',
            streamWeights: {},
          },
          {
            code: 'D',
            text: 'Talk to someone who can help me feel more confident.',
            streamWeights: { INT07: 2, INT05: 1 },
          },
        ],
      },
      {
        id: 'eq_q2',
        mappingLabel: 'Empathy and pro-social behaviour',
        text: 'Your friend is upset because they performed poorly in an examination. How would you respond?',
        options: [
          {
            code: 'A',
            text: 'Tell them they should have studied harder.',
            streamWeights: {},
          },
          {
            code: 'B',
            text: 'Listen to them and understand how they feel.',
            streamWeights: { INT07: 2, INT05: 1 },
          },
          {
            code: 'C',
            text: 'Tell them not to worry because examinations are not important.',
            streamWeights: { INT07: 1 },
          },
          {
            code: 'D',
            text: 'Help them understand what they can improve next time.',
            streamWeights: { INT07: 2, INT01: 1 },
          },
        ],
      },
      {
        id: 'eq_q3',
        mappingLabel: 'Conflict management and emotional regulation',
        text: 'You and a classmate strongly disagree during a group project. What would you do?',
        options: [
          {
            code: 'A',
            text: 'Insist that my idea is better.',
            streamWeights: { INT01: 1 },
          },
          {
            code: 'B',
            text: 'Avoid the discussion to prevent an argument.',
            streamWeights: {},
          },
          {
            code: 'C',
            text: 'Listen to their reasoning and discuss both ideas.',
            streamWeights: { INT07: 2, INT01: 1 },
          },
          {
            code: 'D',
            text: 'Ask another team member to make the decision.',
            streamWeights: { INT07: 1 },
          },
        ],
      },
      {
        id: 'eq_q4',
        mappingLabel: 'Emotional self-awareness and emotional regulation',
        text: 'Someone criticises you in front of your classmates. How do you react?',
        options: [
          {
            code: 'A',
            text: 'Immediately respond angrily.',
            streamWeights: {},
          },
          {
            code: 'B',
            text: 'Feel embarrassed but try to understand the criticism.',
            streamWeights: { INT05: 1, INT07: 1 },
          },
          {
            code: 'C',
            text: 'Ignore the person completely.',
            streamWeights: {},
          },
          {
            code: 'D',
            text: 'Calmly explain my perspective and discuss the issue.',
            streamWeights: { INT01: 1, INT07: 1 },
          },
        ],
      },
      {
        id: 'eq_q5',
        mappingLabel: 'Motivation, emotional self-efficacy and resilience',
        text: 'You have worked towards a goal for several months but are not seeing the results you expected. What would you do?',
        options: [
          {
            code: 'A',
            text: 'Stop working towards it because it is not working.',
            streamWeights: {},
          },
          {
            code: 'B',
            text: 'Continue with exactly the same approach.',
            streamWeights: { INT01: 1 },
          },
          {
            code: 'C',
            text: 'Review my progress and change my approach if necessary.',
            streamWeights: { INT02: 1, INT03: 1, INT04: 1 },
          },
          {
            code: 'D',
            text: 'Ask someone experienced for guidance and encouragement.',
            streamWeights: { INT07: 2, INT01: 1 },
          },
        ],
      },
    ],
  },
  {
    id: 'orientation',
    number: 5,
    title: 'Orientation Style',
    objective:
      'Choose the task or environment that best matches how you prefer to work.',
    mode: 'subcategory',
    questions: [
      {
        id: 'orientation_q1',
        text: "You are asked to organise your school's annual day. Which responsibility would you prefer?",
        options: [
          {
            code: 'A',
            text: 'Create the schedule, manage tasks and coordinate arrangements.',
            mappedTo: 'Organiser',
            streamWeights: { INT01: 1, INT02: 1 },
          },
          {
            code: 'B',
            text: 'Research activities and gather information.',
            mappedTo: 'Investigator',
            streamWeights: { INT04: 1, INT02: 1 },
          },
          {
            code: 'C',
            text: 'Develop the theme, decorations and creative concepts.',
            mappedTo: 'Creator',
            streamWeights: { INT06: 2 },
          },
          {
            code: 'D',
            text: 'Host the event and coordinate with participants.',
            mappedTo: 'Connector',
            streamWeights: { INT07: 2, INT06: 1 },
          },
        ],
      },
      {
        id: 'orientation_q2',
        text: 'You are given a complicated problem to solve. What would you enjoy doing most?',
        options: [
          {
            code: 'A',
            text: 'Break it into smaller tasks and create a systematic plan.',
            mappedTo: 'Organiser',
            streamWeights: { INT02: 1, INT03: 1 },
          },
          {
            code: 'B',
            text: 'Research the problem and study available information.',
            mappedTo: 'Investigator',
            streamWeights: { INT04: 2, INT02: 1 },
          },
          {
            code: 'C',
            text: 'Think of different possibilities and unconventional solutions.',
            mappedTo: 'Creator',
            streamWeights: { INT06: 2, INT03: 1 },
          },
          {
            code: 'D',
            text: 'Discuss it with people and understand their perspectives.',
            mappedTo: 'Connector',
            streamWeights: { INT07: 2, INT01: 1 },
          },
        ],
      },
      {
        id: 'orientation_q3',
        text: 'Which type of environment would you feel most comfortable working in?',
        options: [
          {
            code: 'A',
            text: 'A structured environment with clear responsibilities and processes.',
            mappedTo: 'Organiser',
            streamWeights: { INT02: 1, INT03: 1 },
          },
          {
            code: 'B',
            text: 'An environment where I can investigate, analyse and learn.',
            mappedTo: 'Investigator',
            streamWeights: { INT04: 2, INT03: 1 },
          },
          {
            code: 'C',
            text: 'An environment where I have freedom to experiment and create.',
            mappedTo: 'Creator',
            streamWeights: { INT06: 2, INT01: 1 },
          },
          {
            code: 'D',
            text: 'An environment where I interact and collaborate with people.',
            mappedTo: 'Connector',
            streamWeights: { INT07: 2, INT01: 1 },
          },
        ],
      },
      {
        id: 'orientation_q4',
        text: 'Your school gives you an opportunity to participate in a competition. Which would you choose?',
        options: [
          {
            code: 'A',
            text: 'Planning and managing the competition.',
            mappedTo: 'Organiser',
            streamWeights: { INT01: 2, INT02: 1 },
          },
          {
            code: 'B',
            text: 'Participating in a quiz or research-based competition.',
            mappedTo: 'Investigator',
            streamWeights: { INT04: 2, INT02: 1 },
          },
          {
            code: 'C',
            text: 'Participating in an art, design or innovation competition.',
            mappedTo: 'Creator',
            streamWeights: { INT06: 2, INT03: 1 },
          },
          {
            code: 'D',
            text: 'Participating in a debate, public speaking or group activity.',
            mappedTo: 'Connector',
            streamWeights: { INT07: 2, INT06: 1 },
          },
        ],
      },
      {
        id: 'orientation_q5',
        text: 'What gives you the greatest satisfaction after completing a project?',
        options: [
          {
            code: 'A',
            text: 'Knowing everything was completed properly and on time.',
            mappedTo: 'Organiser',
            streamWeights: { INT02: 1, INT03: 1 },
          },
          {
            code: 'B',
            text: 'Knowing I discovered or understood something new.',
            mappedTo: 'Investigator',
            streamWeights: { INT04: 2, INT03: 1 },
          },
          {
            code: 'C',
            text: 'Seeing an original idea turn into something real.',
            mappedTo: 'Creator',
            streamWeights: { INT06: 2, INT01: 1 },
          },
          {
            code: 'D',
            text: 'Knowing I helped people or achieved something together.',
            mappedTo: 'Connector',
            streamWeights: { INT07: 2, INT05: 1 },
          },
        ],
      },
    ],
  },
];
