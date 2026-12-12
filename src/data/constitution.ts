export type ConstBlock = {
  kind: "p" | "sub" | "list" | "note";
  text?: string;
  items?: string[];
};

export interface Article {
  id: string;
  no: string;
  title: string;
  blocks: ConstBlock[];
}

export const coreValues = [
  "Confidentiality",
  "Honesty",
  "Patriotism",
  "Respect for oneself",
  "Respect for others",
  "Assertiveness",
  "Self-confidence",
  "Discipline",
  "Trustworthiness",
  "Integrity",
  "Being responsible",
  "Being accountable",
  "Gender equity and inclusion",
  "Respect for diversity and human rights",
  "Serving and caring for others",
  "Team spirit",
  "Being proud to be a TUSEME member",
];

export const quickFacts = [
  { label: "General Assembly quorum", value: "½", detail: "of registered members" },
  { label: "Executive quorum", value: "⅔", detail: "of voting members" },
  { label: "Executive term", value: "1 year", detail: "renewable only once" },
  { label: "Annual elections", value: "December", detail: "not later than" },
  { label: "GA spending approval", value: "GHS 1,000+", detail: "above this threshold" },
  { label: "Constitutional amendment", value: "⅔", detail: "of members present & voting" },
];

export const preamble: string[] = [
  "We, the members of the TUSEME Club of Cape Coast Technical University, convinced that every young person has the right to be heard, to speak freely, and to participate in shaping the decisions that affect their lives, education, and communities;",
  "recognising the power of theatre, dialogue, and creative expression as tools for empowerment, advocacy, and social change; and committed to promoting gender equality, human rights, and the welfare of students, particularly girls and other vulnerable groups,",
  "do hereby establish this Constitution to govern the operations, leadership, and conduct of the TUSEME Club, and commit ourselves to abide by it. Ratified by the General Assembly of the TUSEME Club.",
];

export const articles: Article[] = [
  {
    id: "article-1",
    no: "01",
    title: "Name, Vision, Mission & Core Values",
    blocks: [
      { kind: "sub", text: "1. Name" },
      {
        kind: "p",
        text: "The name of this club shall be the “TUSEME CLUB” of Cape Coast Technical University, hereinafter referred to as “the Club.” TUSEME is a Kiswahili word meaning “Let Us Speak Out.”",
      },
      { kind: "sub", text: "2. Vision" },
      {
        kind: "p",
        text: "A learning community in which every student, especially girls and other vulnerable groups, is empowered to speak out, participate fully, and lead positive change.",
      },
      { kind: "sub", text: "3. Mission" },
      {
        kind: "p",
        text: "To empower members with the knowledge, confidence, and skills to identify challenges affecting their education and wellbeing, and to address them through participatory theatre, dialogue, advocacy, and peer mentorship.",
      },
      { kind: "sub", text: "4. Core Values" },
      {
        kind: "p",
        text: "The Club shall be guided by the following core values, together with any others the members may decide upon:",
        },
      {
        kind: "list",
        items: [
          "Confidentiality, honesty, integrity and trustworthiness",
          "Patriotism and pride in being a TUSEME member",
          "Respect for oneself, respect for others, and respect for diversity and human rights",
          "Assertiveness, self-confidence and discipline",
          "Being responsible and accountable",
          "Gender equity and inclusion",
          "Serving and caring for others, and team spirit",
        ],
      },
    ],
  },
  {
    id: "article-2",
    no: "02",
    title: "Objectives",
    blocks: [
      { kind: "p", text: "The objectives of the Club shall be to:" },
      {
        kind: "list",
        items: [
          "Provide a safe space for members to identify, discuss, and find solutions to challenges affecting their academic, social, and personal lives.",
          "Use participatory theatre, role play, poetry, debate, and other creative media as tools for self-expression and advocacy.",
          "Promote gender equality and champion the rights and welfare of girls and other vulnerable members of the institution.",
          "Build members' skills in public speaking, critical thinking, leadership, and problem-solving.",
          "Advocate, in a constructive and lawful manner, for policies and practices within the institution that improve student welfare.",
          "Sensitise the wider student body and community on gender-based violence, sexual and reproductive health, substance abuse, mental health, and academic pressure.",
          "Collaborate with the institution's administration, guidance and counselling department, and relevant partner organisations in furtherance of the Club's objectives.",
          "Mentor and induct new members to ensure the sustainability and continuity of the Club.",
        ],
      },
    ],
  },
  {
    id: "article-3",
    no: "03",
    title: "Membership",
    blocks: [
      { kind: "sub", text: "1. Eligibility" },
      {
        kind: "p",
        text: "Membership shall be open to all bona fide students of Cape Coast Technical University who subscribe to the objectives and values of the Club, regardless of gender, race, ethnicity, religion, disability, or academic programme.",
      },
      { kind: "sub", text: "2. Categories of Membership" },
      {
        kind: "list",
        items: [
          "2.1 Ordinary Member — any registered student who has been formally admitted into the Club.",
          "2.2 Executive Member — an ordinary member elected or appointed to serve on the Executive Committee.",
          "2.3 Patron/Matron — a member of staff appointed to guide and supervise the Club (non-voting, advisory).",
          "2.4 Honorary Member — a person, not being a registered student, admitted in recognition of exceptional support to the Club, upon approval of the Executive Committee.",
        ],
      },
      { kind: "sub", text: "3. Admission" },
      {
        kind: "p",
        text: "An interested student shall apply for membership by completing a membership form and paying the prescribed registration fee, if any. Membership shall be confirmed upon approval by the Executive Committee and entry into the Club's Register of Members.",
      },
      { kind: "sub", text: "4. Rights of Members" },
      {
        kind: "list",
        items: [
          "To attend and participate in all Club meetings, activities, and elections.",
          "To vote and be voted for into any Executive position, subject to eligibility criteria.",
          "To access Club resources, training, and mentorship opportunities.",
          "To air grievances through the procedures set out in this Constitution.",
        ],
      },
      { kind: "sub", text: "5. Obligations of Members" },
      {
        kind: "list",
        items: [
          "To abide by this Constitution and any lawful rules or code of conduct made under it.",
          "To attend meetings and participate actively in Club activities.",
          "To conduct themselves with integrity, respect, and professionalism at all times.",
          "To pay any subscriptions or dues as may be determined by the General Assembly.",
        ],
      },
      { kind: "sub", text: "6. Cessation of Membership" },
      {
        kind: "p",
        text: "Membership shall cease upon: (a) completion or discontinuation of studies at the institution; (b) voluntary resignation in writing to the Secretary; (c) expulsion by the Executive Committee for gross misconduct, subject to the disciplinary procedure in Article 9; or (d) failure to renew membership where annual renewal is required.",
      },
    ],
  },
  {
    id: "article-4",
    no: "04",
    title: "Organisational Structure",
    blocks: [
      { kind: "p", text: "The organs of the Club shall be:" },
      {
        kind: "list",
        items: [
          "The General Assembly.",
          "The Executive Committee.",
          "The Patron/Matron.",
          "Sub-Committees, as may be established from time to time.",
        ],
      },
    ],
  },
  {
    id: "article-5",
    no: "05",
    title: "The General Assembly",
    blocks: [
      {
        kind: "p",
        text: "The General Assembly shall consist of all registered members of the Club and shall be the supreme organ of the Club.",
      },
      { kind: "sub", text: "5.1 Functions" },
      {
        kind: "list",
        items: [
          "To elect and, where necessary, remove members of the Executive Committee.",
          "To approve the Club's annual plan of activities and budget.",
          "To amend this Constitution in accordance with Article 12.",
          "To receive and approve annual reports from the Executive Committee.",
          "To make final decisions on matters referred to it by the Executive Committee.",
        ],
      },
      { kind: "sub", text: "5.2 Meetings" },
      {
        kind: "p",
        text: "The General Assembly shall meet at least twice per semester/trimester in Ordinary Meetings. A Special/Emergency General Meeting may be convened by the Executive Committee or upon a written petition signed by at least one-third (1/3) of registered members. A quorum for any General Assembly meeting shall be at least half (1/2) of registered members, or as otherwise set by the Executive Committee and ratified by the Assembly.",
      },
    ],
  },
  {
    id: "article-6",
    no: "06",
    title: "The Executive Committee",
    blocks: [
      { kind: "sub", text: "6.1 Composition" },
      {
        kind: "p",
        text: "The Executive Committee shall consist of the following elected officials, and such other portfolios as the General Assembly may from time to time approve:",
      },
      {
        kind: "list",
        items: [
          "Chairperson — must be a girl",
          "Vice-Chairperson",
          "Secretary",
          "Treasurer",
          "Drama/Creative Coordinator",
          "Public Relations / Communications Officer",
          "Two (2) Year Representatives, elected to represent each level of study",
        ],
      },
      { kind: "sub", text: "6.2 Eligibility for Executive Office" },
      {
        kind: "list",
        items: [
          "Must be a registered member in good standing for at least one semester/trimester prior to nomination.",
          "Must not be on any active disciplinary record with the institution.",
          "Must demonstrate a satisfactory record of attendance and participation in Club activities.",
          "Must have at least one full semester/trimester remaining before completion of studies, at the time of election.",
        ],
      },
      { kind: "sub", text: "6.3 Term of Office" },
      {
        kind: "p",
        text: "Members of the Executive Committee shall serve a term of one (1) academic year, renewable only once in the same or a different position, subject to re-election.",
      },
      { kind: "sub", text: "6.4 Functions of the Executive Committee" },
      {
        kind: "list",
        items: [
          "To manage the day-to-day affairs of the Club between General Assembly meetings.",
          "To plan, organise, and supervise Club activities, performances, and outreach programmes.",
          "To prepare and present financial and activity reports to the General Assembly.",
          "To enforce this Constitution and any rules made under it.",
          "To liaise with the institution's administration, the Patron/Matron, and external partners.",
        ],
      },
      { kind: "sub", text: "6.5 Duties of Specific Officials" },
      {
        kind: "list",
        items: [
          "Chairperson: Presides over all General Assembly and Executive Committee meetings; is the official spokesperson and representative of the Club; ensures implementation of this Constitution.",
          "Vice-Chairperson: Deputies for the Chairperson in their absence; coordinates sub-committees; performs duties assigned by the Chairperson.",
          "Secretary: Keeps accurate minutes and records of all meetings; handles official correspondence; maintains the Register of Members.",
          "Treasurer: Manages Club funds and financial records; presents financial reports at every Ordinary Meeting; ensures funds are used per the approved budget.",
          "Drama/Creative Coordinator: Leads scripting, rehearsals, and production of theatre and performance pieces used for advocacy.",
          "Public Relations / Communications Officer: Publicises Club activities; manages the Club's communication platforms and event documentation.",
          "Year Representatives: Relay information between the Executive Committee and members of their respective classes/years; mobilise participation.",
        ],
      },
    ],
  },
  {
    id: "article-7",
    no: "07",
    title: "The Patron / Matron",
    blocks: [
      {
        kind: "p",
        text: "The institution's administration shall appoint one or more members of staff to serve as Patron/Matron of the Club. The TUSEME teacher is a full founding member of the TUSEME Club.",
      },
      { kind: "sub", text: "7.1 Role" },
      { kind: "p", text: "The role of the TUSEME Patron/Matron is to:" },
      {
        kind: "list",
        items: [
          "Advise the TUSEME student leadership on the implementation of TUSEME activities.",
          "Monitor the implementation of TUSEME activities on a day-to-day basis.",
          "Create an enabling environment for the implementation of TUSEME activities in school, in tune with the plan of action.",
          "Prepare and present regular reports to school management on TUSEME, in collaboration with the TUSEME members.",
          "Liaise with school management on issues affecting the TUSEME Club, in consultation with TUSEME club members.",
          "Encourage TUSEME Club members to participate actively in all school activities and to vie for school leadership positions.",
          "Observe gender balance in the selection of TUSEME teachers as well as TUSEME club members.",
          "Offer guidance, mentorship, and continuity to the Club.",
          "Attend Executive Committee meetings in an advisory, non-voting capacity.",
          "Safeguard the welfare and conduct of members, particularly in respect of child protection and safeguarding where applicable.",
          "Co-sign, alongside the Treasurer and Chairperson, on the Club's financial accounts, where such accounts exist.",
          "Undertake any other role as may be decided upon by the TUSEME Club.",
        ],
      },
    ],
  },
  {
    id: "article-8",
    no: "08",
    title: "Elections",
    blocks: [
      {
        kind: "list",
        items: [
          "Elections to the Executive Committee shall be held annually, not later than December, through a process organised by an Electoral Committee appointed by the outgoing Executive Committee and approved by the Patron/Matron.",
          "Nominations shall be invited at least two (2) weeks before the election date and shall require the endorsement of at least five (5) ordinary members.",
          "Voting shall be by secret ballot, and each member present shall have one vote per position.",
          "A candidate shall be declared elected upon obtaining a simple majority of the valid votes cast.",
          "In the event of a tie, a runoff vote shall be held immediately between the tied candidates.",
          "Any member may lodge a complaint regarding the conduct of an election with the Electoral Committee within forty-eight (48) hours of the announcement of results.",
          "A vacancy arising in the Executive Committee before the end of a term shall be filled by co-option, subject to ratification by the General Assembly at its next meeting.",
        ],
      },
    ],
  },
  {
    id: "article-9",
    no: "09",
    title: "Code of Conduct & Discipline",
    blocks: [
      { kind: "sub", text: "1. Code of Conduct" },
      {
        kind: "p",
        text: "Members shall use appropriate language, follow school rules, be punctual, and demonstrate socially acceptable and ethical behaviour. Members shall be hardworking, smart and presentable, kind and polite, and shall refrain from any form of harassment, discrimination, or abuse. Every member is expected to be a role model and good example, to seek to improve their academic performance, and to uphold the good name of the Club and the institution.",
      },
      { kind: "sub", text: "2. Disciplinary Procedure" },
      {
        kind: "list",
        items: [
          "2.1 A complaint of misconduct against a member shall be submitted in writing to the Welfare and Discipline Coordinator or the Secretary.",
          "2.2 The Executive Committee shall investigate the complaint and give the accused member a fair opportunity to be heard before any decision is made.",
          "2.3 Disciplinary measures may include a verbal or written warning, suspension from Club activities for a defined period, or expulsion from the Club, depending on the severity of the misconduct.",
          "2.4 A member subject to suspension or expulsion may appeal, in writing, to the General Assembly within fourteen (14) days of the decision, whose ruling shall be final.",
          "2.5 Matters involving criminal conduct, sexual harassment, or safeguarding concerns shall additionally be referred to the institution's relevant disciplinary or child/student protection office, in line with institutional policy.",
        ],
      },
    ],
  },
  {
    id: "article-10",
    no: "10",
    title: "Finances",
    blocks: [
      {
        kind: "list",
        items: [
          "The Club's funds shall be derived from membership contributions, fundraising activities, grants, donations, and any allocation from the institution's students' association or administration.",
          "All funds shall be deposited into a Club account, where one is permitted by the institution, operated under joint signatories comprising the Treasurer, Chairperson, and Patron/Matron.",
          "The Treasurer shall maintain proper books of account and present a financial report at every Ordinary General Assembly meeting.",
          "An annual audit or review of the Club's accounts may be conducted by a person(s) appointed by the General Assembly or the institution's administration.",
          "No expenditure above GHS 300 shall be incurred without prior approval of the Executive Committee, and no expenditure above GHS 1,000 shall be incurred without approval of the General Assembly.",
        ],
      },
    ],
  },
  {
    id: "article-11",
    no: "11",
    title: "Meetings & Quorum",
    blocks: [
      {
        kind: "list",
        items: [
          "The Executive Committee shall meet at least once a month during term/semester time.",
          "Notice of at least three (3) days shall be given for Ordinary Meetings, and at least twenty-four (24) hours for Special/Emergency Meetings, except where impracticable.",
          "A quorum for an Executive Committee meeting shall be at least two-thirds (2/3) of its voting members.",
          "Decisions shall, as far as possible, be reached by consensus; where a vote is necessary, decisions shall be by simple majority of those present, with the Chairperson holding a casting vote in the event of a tie.",
          "Minutes of every meeting shall be recorded by the Secretary and confirmed at the following meeting.",
        ],
      },
    ],
  },
  {
    id: "article-12",
    no: "12",
    title: "Amendment of the Constitution",
    blocks: [
      {
        kind: "list",
        items: [
          "A proposal to amend this Constitution may be made by the Executive Committee or by written petition of at least one-third (1/3) of registered members.",
          "Proposed amendments shall be circulated to all members at least two (2) weeks before the General Assembly meeting at which they are to be considered.",
          "An amendment shall be adopted upon the affirmative vote of at least two-thirds (2/3) of members present and voting at a General Assembly meeting at which a quorum is present.",
          "No amendment shall take effect until endorsed by the Patron/Matron and, where required, the institution's administration.",
        ],
      },
    ],
  },
  {
    id: "article-13",
    no: "13",
    title: "Affiliation & Relationship with the Institution",
    blocks: [
      {
        kind: "p",
        text: "The Club shall operate as a recognised student club/society of Cape Coast Technical University and shall conduct its activities in accordance with the rules, regulations, and policies of the institution. Where the Club is affiliated to the national TUSEME programme or any partner organisation, it shall additionally observe the guidelines of that body, to the extent that they do not conflict with the policies of the institution.",
      },
    ],
  },
  {
    id: "article-14",
    no: "14",
    title: "Dissolution",
    blocks: [
      {
        kind: "list",
        items: [
          "The Club may be dissolved by a resolution passed by at least two-thirds (2/3) of registered members at a General Assembly meeting convened specifically for that purpose, or by directive of the institution's administration.",
          "Upon dissolution, any remaining assets or funds of the Club shall, after settlement of liabilities, be handed over to the institution's students' association, guidance and counselling department, or another body with similar objectives, as the final General Assembly may resolve.",
        ],
      },
    ],
  },
  {
    id: "article-15",
    no: "15",
    title: "Miscellaneous",
    blocks: [
      {
        kind: "list",
        items: [
          "This Constitution shall come into force upon its adoption by the General Assembly and endorsement by the Patron/Matron and the institution's administration.",
          "In case of any inconsistency between this Constitution and the policies of the institution, the policies of the institution shall prevail.",
          "Any matter not provided for in this Constitution shall be decided by the Executive Committee, subject to ratification by the General Assembly.",
        ],
      },
    ],
  },
];

export const signatories = [
  { name: "Chairperson, TUSEME Club", date: "" },
  { name: "Secretary, TUSEME Club", date: "" },
  { name: "Patron/Matron, TUSEME Club", date: "" },
  { name: "Dean of Students / Institutional Representative", date: "" },
];
