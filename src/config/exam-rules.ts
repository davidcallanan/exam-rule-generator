/**
 * Exam rule options shown as dropdowns in the form and printed in the PDF.
 *
 * To change what users can pick, edit this file only. The UI and PDF read it
 * automatically.
 *
 * - A section is a heading in the PDF (e.g. "During the exam").
 * - A category is one dropdown in the form (e.g. "Calculators").
 * - An option is one choice in that dropdown. `label` is what the user sees in
 *   the dropdown; `text` is the sentence printed in the PDF.
 * - Every category automatically gets a "Leave this out" choice, so you don't
 *   need to add one.
 * - Set `allowCustom: true` to also offer a "Write your own text" choice, where the
 *   user types the rule text themselves.
 * - `defaultOptionId` is pre-selected in the form; leave it out to default to
 *   "Leave this out".
 * - Keep ids stable once in use: they are what the form sends to the server.
 */

export type RuleOption = {
  id: string;
  label: string;
  text: string;
};

export type RuleCategory = {
  id: string;
  label: string;
  defaultOptionId?: string;
  /** Offer a "Write your own text" choice with a text box. */
  allowCustom?: boolean;
  options: RuleOption[];
};

export type RuleSection = {
  id: string;
  title: string;
  categories: RuleCategory[];
};

export const RULE_SECTIONS: RuleSection[] = [
  {
    id: "arrival",
    title: "Before the exam",
    categories: [
      {
        id: "identification",
        label: "Identification",
        defaultOptionId: "student-card",
        options: [
          {
            id: "student-card",
            label: "Student ID card",
            text: "Bring your student ID card and place it face up on your desk for the duration of the exam.",
          },
          {
            id: "photo-id",
            label: "Any photo ID",
            text: "Bring a valid photo ID (student card, passport or driving licence) and place it face up on your desk.",
          },
          {
            id: "none",
            label: "Not required",
            text: "You do not need to bring identification to this exam.",
          },
        ],
      },
      {
        id: "late-entry",
        label: "Late entry",
        defaultOptionId: "after-30-min",
        allowCustom: true,
        options: [
          {
            id: "after-15-min",
            label: "No late entry after 15 minutes",
            text: "No late entry after 15 minutes.",
          },
          {
            id: "after-30-min",
            label: "No late entry after 30 minutes",
            text: "No late entry after 30 minutes.",
          },
          {
            id: "invigilator-discretion",
            label: "Late entry is at the discretion of the invigilation team",
            text: "Late entry is at the discretion of the invigilation team.",
          },
          {
            id: "permitted",
            label: "Late entry is permitted",
            text: "Late entry is permitted.",
          },
        ],
      },
    ],
  },
  {
    id: "materials",
    title: "Permitted materials",
    categories: [
      {
        id: "physical-notes",
        label: "Physical notes",
        defaultOptionId: "not-allowed",
        allowCustom: true,
        options: [
          {
            id: "not-allowed",
            label: "Not allowed",
            text: "No physical notes, books or printed material are permitted.",
          },
          {
            id: "one-a4",
            label: "One A4 sheet",
            text: "You may bring one A4 sheet of notes (both sides). It must be handed in with your answer booklet.",
          },
          {
            id: "open-book",
            label: "Open book",
            text: "This is an open-book exam. You may consult any printed or handwritten material.",
          },
        ],
      },
      {
        id: "online-notes",
        label: "Online notes",
        defaultOptionId: "not-allowed",
        allowCustom: true,
        options: [
          {
            id: "not-allowed",
            label: "Not allowed",
            text: "Online notes and resources are not permitted.",
          },
          {
            id: "moodle-only",
            label: "Moodle course page only",
            text: "You may access the course Moodle page only. No other websites or online resources are permitted.",
          },
          {
            id: "any-no-ai",
            label: "Any resource except AI tools",
            text: "You may access any online resource, except AI tools. Communicating with anyone else is not permitted.",
          },
        ],
      },
      {
        id: "calculator",
        label: "Calculators",
        defaultOptionId: "approved-list",
        options: [
          {
            id: "not-allowed",
            label: "Not allowed",
            text: "Calculators are not permitted.",
          },
          {
            id: "approved-list",
            label: "Approved list only",
            text: "Physical calculators on the university's final exam calculator approval list are permitted.",
          },
        ],
      },
      {
        id: "writing",
        label: "Writing materials",
        defaultOptionId: "pen-only",
        options: [
          {
            id: "pen-only",
            label: "Blue or black pen only",
            text: "Answers must be written in blue or black pen. Pencil may be used for diagrams only.",
          },
          {
            id: "pen-or-pencil",
            label: "Pen or pencil",
            text: "Answers may be written in pen or pencil.",
          },
        ],
      },
      {
        id: "pencil-case",
        label: "Pencil cases",
        defaultOptionId: "clear-only",
        options: [
          {
            id: "clear-only",
            label: "Clear cases only",
            text: "Writing materials must be kept in a clear, see-through pencil case.",
          },
          {
            id: "not-allowed",
            label: "Not allowed",
            text: "Pencil cases are not permitted on desks. Place writing materials directly on your desk.",
          },
        ],
      },
    ],
  },
  {
    id: "devices",
    title: "Electronic devices",
    categories: [
      {
        id: "phones",
        label: "Mobile phones",
        defaultOptionId: "off-in-bag",
        options: [
          {
            id: "off-in-bag",
            label: "Switched off, in bag",
            text: "Mobile phones must be switched off (not on silent) and stored in your bag at the front of the room.",
          },
          {
            id: "handed-in",
            label: "Handed to invigilator",
            text: "Mobile phones must be switched off and handed to an invigilator before the exam begins.",
          },
          {
            id: "not-permitted",
            label: "Not permitted in venue",
            text: "Mobile phones are not permitted in the exam venue under any circumstances.",
          },
        ],
      },
      {
        id: "smart-devices",
        label: "Smartwatches and earbuds",
        defaultOptionId: "removed",
        options: [
          {
            id: "removed",
            label: "Must be removed",
            text: "Smartwatches, fitness trackers and earbuds must be removed and stored with your belongings.",
          },
          {
            id: "not-permitted",
            label: "Not permitted in venue",
            text: "Smartwatches, fitness trackers and earbuds are not permitted in the exam venue.",
          },
        ],
      },
      {
        id: "laptops",
        label: "Laptops",
        options: [
          {
            id: "not-allowed",
            label: "Not allowed",
            text: "Laptops and tablets are not permitted.",
          },
          {
            id: "lockdown-browser",
            label: "Allowed with lockdown browser",
            text: "Laptops are permitted only with the approved lockdown browser running. All other applications must be closed.",
          },
        ],
      },
    ],
  },
  {
    id: "conduct",
    title: "During the exam",
    categories: [
      {
        id: "communication",
        label: "Communication",
        defaultOptionId: "silence",
        options: [
          {
            id: "silence",
            label: "Strict silence",
            text: "Silence must be maintained at all times. Raise your hand if you need to speak to an invigilator.",
          },
        ],
      },
      {
        id: "leaving-early",
        label: "Leaving early",
        defaultOptionId: "not-first-last-30",
        options: [
          {
            id: "not-allowed",
            label: "Not allowed",
            text: "Candidates may not leave the exam venue before the exam ends.",
          },
          {
            id: "not-first-last-30",
            label: "Not in first or last 30 min",
            text: "You may not leave during the first 30 minutes or the last 30 minutes of the exam.",
          },
          {
            id: "anytime",
            label: "Any time",
            text: "You may leave at any time after handing your answer booklet to an invigilator. Re-entry is not permitted.",
          },
        ],
      },
      {
        id: "restroom",
        label: "Bathroom breaks",
        defaultOptionId: "escorted",
        options: [
          {
            id: "escorted",
            label: "Escorted",
            text: "Bathroom breaks are permitted only when escorted by an invigilator. Time will not be added.",
          },
          {
            id: "one-at-a-time",
            label: "One at a time",
            text: "Only one candidate may leave for the bathroom at a time. Sign out and in with an invigilator.",
          },
          {
            id: "not-allowed",
            label: "Not allowed",
            text: "Bathroom breaks are not permitted during this exam.",
          },
        ],
      },
      {
        id: "food-drink",
        label: "Food and drink",
        defaultOptionId: "water-only",
        options: [
          {
            id: "water-only",
            label: "Clear water only",
            text: "Only water in a clear, label-free bottle is permitted. No food is allowed.",
          },
          {
            id: "drinks-snacks",
            label: "Drinks and quiet snacks",
            text: "Drinks and quiet, non-disruptive snacks are permitted.",
          },
          {
            id: "none",
            label: "Nothing permitted",
            text: "No food or drink is permitted in the exam venue.",
          },
        ],
      },
    ],
  },
  {
    id: "integrity",
    title: "Academic integrity",
    categories: [
      {
        id: "misconduct",
        label: "Misconduct warning",
        defaultOptionId: "standard",
        options: [
          {
            id: "standard",
            label: "Standard warning",
            text: "Any attempt to cheat, including possessing unauthorised material, will be reported and may result in a mark of zero.",
          },
          {
            id: "strict",
            label: "Strict warning",
            text: "Any breach of these rules will be treated as academic misconduct and may lead to disciplinary action, including expulsion.",
          },
        ],
      },
      {
        id: "end-of-exam",
        label: "End of exam",
        defaultOptionId: "stop-writing",
        options: [
          {
            id: "stop-writing",
            label: "Stop writing immediately",
            text: "When told to stop, put down your pen immediately and remain seated until all scripts are collected.",
          },
          {
            id: "stop-and-hand-in",
            label: "Hand in all materials",
            text: "When told to stop, put down your pen and hand in your answer booklet, question paper and any rough work.",
          },
        ],
      },
    ],
  },
];

/** Value used in the form for a category the user has left out. */
export const NOT_INCLUDED = "";

/** Value used in the form when the user writes their own text for a category. */
export const CUSTOM_OPTION = "__custom__";
