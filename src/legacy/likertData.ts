export interface Question {
  id: string;
  text: string;
}

export interface Category {
  id: string;
  title: string;
  questions: Question[];
}

export const DATA: Category[] = [
  {
    id: "mind",
    title: "Mind",
    questions: [
      { id: "q1", text: "You enjoy vibrant social events with lots of people." },
      { id: "q2", text: "You often spend time exploring unrealistic yet intriguing ideas." },
      { id: "q3", text: "Your travel plans are more likely to look like a rough list of ideas than a detailed itinerary." }
    ]
  },
  {
    id: "energy",
    title: "Energy",
    questions: [
      { id: "q4", text: "You regularly make new friends and enjoy striking up conversations with strangers." },
      { id: "q5", text: "You prefer to completely finish one project before starting another." }
    ]
  },
  {
    id: "nature",
    title: "Nature",
    questions: [
      { id: "q6", text: "You are very sensitive to your surroundings and notice small changes easily." },
      { id: "q7", text: "You feel more energetic after spending time in nature." }
    ]
  }
];

export const SCALE_OPTIONS = [
  { value: 3,  label: "Strongly Agree",    sizeClass: "size-lg", colorClass: "circle-agree",    checkSize: 24 },
  { value: 2,  label: "Agree",             sizeClass: "size-md", colorClass: "circle-agree",    checkSize: 20 },
  { value: 1,  label: "Slightly Agree",    sizeClass: "size-sm", colorClass: "circle-agree",    checkSize: 16 },
  { value: 0,  label: "Neutral",           sizeClass: "size-xs", colorClass: "circle-neutral",  checkSize: 14 },
  { value: -1, label: "Slightly Disagree", sizeClass: "size-sm", colorClass: "circle-disagree", checkSize: 16 },
  { value: -2, label: "Disagree",          sizeClass: "size-md", colorClass: "circle-disagree", checkSize: 20 },
  { value: -3, label: "Strongly Disagree", sizeClass: "size-lg", colorClass: "circle-disagree", checkSize: 24 }
];
