export type CategoryMode = 'subcategory' | 'aptitude' | 'situational';

export interface QuestionOption {
  code: 'A' | 'B' | 'C' | 'D';
  text: string;
  /** Subcategory name awarded +1 point when selected (used by subcategory mode). */
  mappedTo?: string;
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
      'Understand what naturally attracts the student, what activities they enjoy and which professional fields they might be interested in. These questions should measure genuine interest rather than perceived career prestige or salary.',
    mode: 'subcategory',
    questions: [
      {
        id: 'interest_q1',
        text: 'If you were given an opportunity to work on any project at school, which would you choose?',
        options: [
          { code: 'A', text: 'Build a small business or organise a business activity.', mappedTo: 'Business & Entrepreneurship' },
          { code: 'B', text: 'Create a design, artwork, video or creative presentation.', mappedTo: 'Creative Arts & Design' },
          { code: 'C', text: 'Conduct a science experiment or research project.', mappedTo: 'Science & Research' },
          { code: 'D', text: 'Organise a social awareness or community initiative.', mappedTo: 'Social Sciences & Social Impact' },
        ],
      },
      {
        id: 'interest_q2',
        text: 'Which of these topics would you voluntarily spend time learning about?',
        options: [
          { code: 'A', text: 'How businesses make money and manage finances.', mappedTo: 'Finance & Economics' },
          { code: 'B', text: 'How computers, software and technology work.', mappedTo: 'Technology & Engineering' },
          { code: 'C', text: 'How the human body and mind function.', mappedTo: 'Healthcare & Life Sciences' },
          { code: 'D', text: 'How laws, governments and societies work.', mappedTo: 'Law & Humanities' },
        ],
      },
      {
        id: 'interest_q3',
        text: 'Imagine you have to choose a YouTube channel to follow for an entire month. Which would you prefer?',
        options: [
          { code: 'A', text: 'A channel about startups, business ideas and entrepreneurs.', mappedTo: 'Business' },
          { code: 'B', text: 'A channel about filmmaking, photography and design.', mappedTo: 'Media & Creative Arts' },
          { code: 'C', text: 'A channel about inventions, engineering and technology.', mappedTo: 'Technology & Engineering' },
          { code: 'D', text: 'A channel about psychology, history and human behaviour.', mappedTo: 'Social Sciences & Humanities' },
        ],
      },
      {
        id: 'interest_q4',
        text: 'Which activity sounds most exciting to you?',
        options: [
          { code: 'A', text: 'Analysing financial data and understanding investments.', mappedTo: 'Finance & Economics' },
          { code: 'B', text: 'Designing a building, product or visual experience.', mappedTo: 'Design & Architecture' },
          { code: 'C', text: 'Working in a hospital, laboratory or healthcare environment.', mappedTo: 'Healthcare & Science' },
          { code: 'D', text: 'Teaching, mentoring or helping someone learn.', mappedTo: 'Education & Social Impact' },
        ],
      },
      {
        id: 'interest_q5',
        text: 'If you could spend one year exploring a professional field, which would you choose?',
        options: [
          { code: 'A', text: 'Marketing, advertising and communication.', mappedTo: 'Media & Marketing' },
          { code: 'B', text: 'Law, public administration or civil services.', mappedTo: 'Law & Public Services' },
          { code: 'C', text: 'Engineering, robotics or computer science.', mappedTo: 'Technology & Engineering' },
          { code: 'D', text: 'Entrepreneurship, management or business development.', mappedTo: 'Business & Entrepreneurship' },
        ],
      },
    ],
  },
  {
    id: 'personality',
    number: 2,
    title: 'Personality',
    objective:
      "Understand the student's behavioural tendencies, personal characteristics and how they approach everyday situations.",
    mode: 'subcategory',
    questions: [
      {
        id: 'personality_q1',
        text: 'When you are given a difficult task, what is your usual approach?',
        options: [
          { code: 'A', text: 'I take the initiative and start working on it immediately.', mappedTo: 'Leadership' },
          { code: 'B', text: 'I first understand the problem and plan my approach.', mappedTo: 'Organisation & Decision-making' },
          { code: 'C', text: 'I look for an unconventional or creative solution.', mappedTo: 'Creativity' },
          { code: 'D', text: 'I discuss it with others and seek their perspectives.', mappedTo: 'Teamwork' },
        ],
      },
      {
        id: 'personality_q2',
        text: 'When something you worked hard on does not go as planned, what do you usually do?',
        options: [
          { code: 'A', text: 'Try again with a different approach.', mappedTo: 'Perseverance' },
          { code: 'B', text: 'Analyse what went wrong before trying again.', mappedTo: 'Analytical thinking' },
          { code: 'C', text: 'Feel disappointed but eventually move on.', mappedTo: 'Resilience' },
          { code: 'D', text: 'Seek guidance or support from someone.', mappedTo: 'Collaboration' },
        ],
      },
      {
        id: 'personality_q3',
        text: 'Which statement describes you best?',
        options: [
          { code: 'A', text: 'I enjoy taking charge and making decisions.', mappedTo: 'Leadership' },
          { code: 'B', text: 'I prefer working independently and figuring things out.', mappedTo: 'Independence' },
          { code: 'C', text: 'I enjoy coming up with new ideas and experimenting.', mappedTo: 'Creativity' },
          { code: 'D', text: 'I enjoy working with people and exchanging ideas.', mappedTo: 'Teamwork' },
        ],
      },
      {
        id: 'personality_q4',
        text: 'Your school announces a completely new activity that you have never tried before. What would you do?',
        options: [
          { code: 'A', text: 'Sign up immediately and explore it.', mappedTo: 'Adaptability' },
          { code: 'B', text: 'Find out more about it before deciding.', mappedTo: 'Curiosity' },
          { code: 'C', text: 'Wait until I understand whether I am good at it.', mappedTo: 'Risk orientation' },
          { code: 'D', text: 'Ask my friends if they want to participate with me.', mappedTo: 'Social orientation' },
        ],
      },
      {
        id: 'personality_q5',
        text: 'How do you usually manage your schoolwork and other responsibilities?',
        options: [
          { code: 'A', text: 'I plan everything in advance and follow my schedule.', mappedTo: 'Organisation & Self-discipline' },
          { code: 'B', text: 'I make a rough plan but adjust it whenever needed.', mappedTo: 'Adaptability' },
          { code: 'C', text: 'I work best when there is a deadline approaching.', mappedTo: 'Deadline-driven working style' },
          { code: 'D', text: 'I prefer completing tasks as they come rather than planning everything.', mappedTo: 'Flexibility' },
        ],
      },
    ],
  },
  {
    id: 'aptitude',
    number: 3,
    title: 'Aptitude',
    objective:
      "Identify the student's ability to understand information, recognise patterns, reason logically and solve problems. Unlike the other dimensions, these questions have objectively correct answers.",
    mode: 'aptitude',
    questions: [
      {
        id: 'aptitude_q1',
        skillLabel: 'Numerical reasoning',
        mappingLabel: 'Numerical reasoning',
        correctCode: 'B',
        text: 'A shopkeeper buys a product for ₹400 and sells it for ₹500. What is the profit percentage?',
        options: [
          { code: 'A', text: '20%' },
          { code: 'B', text: '25%' },
          { code: 'C', text: '30%' },
          { code: 'D', text: '15%' },
        ],
      },
      {
        id: 'aptitude_q2',
        skillLabel: 'Logical reasoning',
        mappingLabel: 'Logical reasoning',
        correctCode: 'C',
        text: 'Find the missing number:\n3, 6, 12, 24, 48, ?',
        options: [
          { code: 'A', text: '72' },
          { code: 'B', text: '84' },
          { code: 'C', text: '96' },
          { code: 'D', text: '108' },
        ],
      },
      {
        id: 'aptitude_q3',
        skillLabel: 'Verbal reasoning',
        mappingLabel: 'Verbal reasoning',
        correctCode: 'B',
        text: 'Choose the word that is closest in meaning to Innovative.',
        options: [
          { code: 'A', text: 'Traditional' },
          { code: 'B', text: 'Creative' },
          { code: 'C', text: 'Ordinary' },
          { code: 'D', text: 'Repetitive' },
        ],
      },
      {
        id: 'aptitude_q4',
        skillLabel: 'Abstract reasoning',
        mappingLabel: 'Abstract reasoning and pattern recognition',
        correctCode: 'B',
        text: 'Which of the following comes next in the sequence?\n○ △ ○ △ ○ ?',
        options: [
          { code: 'A', text: '○' },
          { code: 'B', text: '△' },
          { code: 'C', text: '□' },
          { code: 'D', text: '☆' },
        ],
      },
      {
        id: 'aptitude_q5',
        skillLabel: 'Data interpretation',
        mappingLabel: 'Numerical reasoning and data interpretation',
        correctCode: 'B',
        text: 'A school has 200 students. 40% of them choose Science, 35% choose Commerce and the remaining students choose Arts.\nHow many students choose Arts?',
        options: [
          { code: 'A', text: '40' },
          { code: 'B', text: '50' },
          { code: 'C', text: '60' },
          { code: 'D', text: '70' },
        ],
      },
    ],
  },
  {
    id: 'eq',
    number: 4,
    title: 'Emotional Intelligence',
    objective:
      'Understand how students recognise emotions, respond to challenges, interact with people and manage difficult situations. These questions use situational judgement rather than right-or-wrong knowledge tests.',
    mode: 'situational',
    questions: [
      {
        id: 'eq_q1',
        mappingLabel: 'Emotional regulation, self-awareness and motivation',
        text: "You have an important examination tomorrow, but you are feeling anxious because you haven't completed your preparation. What would you do?",
        options: [
          { code: 'A', text: 'Panic and keep thinking about how unprepared I am.' },
          { code: 'B', text: 'Take a short break, organise my remaining topics and start preparing.' },
          { code: 'C', text: 'Avoid studying because I feel overwhelmed.' },
          { code: 'D', text: 'Talk to someone who can help me feel more confident.' },
        ],
      },
      {
        id: 'eq_q2',
        mappingLabel: 'Empathy and pro-social behaviour',
        text: 'Your friend is upset because they performed poorly in an examination. How would you respond?',
        options: [
          { code: 'A', text: 'Tell them that they should have studied harder.' },
          { code: 'B', text: 'Listen to them and understand how they feel.' },
          { code: 'C', text: "Tell them not to worry because examinations aren't important." },
          { code: 'D', text: 'Help them understand what they can improve next time.' },
        ],
      },
      {
        id: 'eq_q3',
        mappingLabel: 'Conflict management and emotional regulation',
        text: 'You and your classmate strongly disagree while working on a group project. What would you do?',
        options: [
          { code: 'A', text: 'Insist that my idea is better.' },
          { code: 'B', text: 'Avoid the discussion to prevent an argument.' },
          { code: 'C', text: 'Listen to their reasoning and discuss both ideas.' },
          { code: 'D', text: 'Ask another team member to make the decision.' },
        ],
      },
      {
        id: 'eq_q4',
        mappingLabel: 'Emotional self-awareness and emotional regulation',
        text: 'Someone criticises you in front of your classmates. How do you react?',
        options: [
          { code: 'A', text: 'Immediately respond angrily.' },
          { code: 'B', text: 'Feel embarrassed but try to understand the criticism.' },
          { code: 'C', text: 'Ignore the person completely.' },
          { code: 'D', text: 'Calmly explain my perspective and discuss the issue.' },
        ],
      },
      {
        id: 'eq_q5',
        mappingLabel: 'Motivation, emotional self-efficacy and resilience',
        text: 'You have been working towards a goal for several months but are not seeing the results you expected. What would you do?',
        options: [
          { code: 'A', text: "Stop working towards it because it isn't working." },
          { code: 'B', text: 'Continue with exactly the same approach.' },
          { code: 'C', text: 'Review my progress and change my approach if necessary.' },
          { code: 'D', text: 'Ask someone experienced for guidance and encouragement.' },
        ],
      },
    ],
  },
  {
    id: 'orientation',
    number: 5,
    title: 'Orientation Style',
    objective:
      'Identify how students naturally prefer to approach tasks, process information and interact with their surroundings: Organiser (Administrative), Investigator (Informative), Creator (Creative), and Connector (People-oriented).',
    mode: 'subcategory',
    questions: [
      {
        id: 'orientation_q1',
        text: "You are asked to organise your school's annual day. Which responsibility would you prefer?",
        options: [
          { code: 'A', text: 'Creating the schedule, managing tasks and coordinating arrangements.', mappedTo: 'Organiser' },
          { code: 'B', text: 'Researching activities and gathering information.', mappedTo: 'Investigator' },
          { code: 'C', text: 'Developing the theme, decorations and creative concepts.', mappedTo: 'Creator' },
          { code: 'D', text: 'Hosting the event and coordinating with participants.', mappedTo: 'Connector' },
        ],
      },
      {
        id: 'orientation_q2',
        text: 'You are given a complicated problem to solve. What would you enjoy doing most?',
        options: [
          { code: 'A', text: 'Breaking it into smaller tasks and creating a systematic plan.', mappedTo: 'Organiser' },
          { code: 'B', text: 'Researching the problem and studying available information.', mappedTo: 'Investigator' },
          { code: 'C', text: 'Thinking of different possibilities and unconventional solutions.', mappedTo: 'Creator' },
          { code: 'D', text: 'Discussing it with people and understanding their perspectives.', mappedTo: 'Connector' },
        ],
      },
      {
        id: 'orientation_q3',
        text: 'Which type of environment would you feel most comfortable working in?',
        options: [
          { code: 'A', text: 'A structured environment with clear responsibilities and processes.', mappedTo: 'Organiser' },
          { code: 'B', text: 'An environment where I can investigate, analyse and learn.', mappedTo: 'Investigator' },
          { code: 'C', text: 'An environment where I have freedom to experiment and create.', mappedTo: 'Creator' },
          { code: 'D', text: 'An environment where I interact and collaborate with people.', mappedTo: 'Connector' },
        ],
      },
      {
        id: 'orientation_q4',
        text: 'Your school gives you an opportunity to participate in a competition. Which would you choose?',
        options: [
          { code: 'A', text: 'Planning and managing the competition.', mappedTo: 'Organiser' },
          { code: 'B', text: 'Participating in a quiz or research-based competition.', mappedTo: 'Investigator' },
          { code: 'C', text: 'Participating in an art, design or innovation competition.', mappedTo: 'Creator' },
          { code: 'D', text: 'Participating in a debate, public speaking or group activity.', mappedTo: 'Connector' },
        ],
      },
      {
        id: 'orientation_q5',
        text: 'What gives you the greatest satisfaction after completing a project?',
        options: [
          { code: 'A', text: 'Knowing that everything was completed properly and on time.', mappedTo: 'Organiser' },
          { code: 'B', text: 'Knowing that I discovered or understood something new.', mappedTo: 'Investigator' },
          { code: 'C', text: 'Seeing an original idea turn into something real.', mappedTo: 'Creator' },
          { code: 'D', text: 'Knowing that I helped people or achieved something together with others.', mappedTo: 'Connector' },
        ],
      },
    ],
  },
];
