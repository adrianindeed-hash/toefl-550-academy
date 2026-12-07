export const LISTENING_PART_A_BANK = [
  {
    id: "lpa-01",
    level: "Basic",
    trapType: "Similar Sound Trap",
    topic: "Listening Part A: Similar Sound Trap",
    voicePair: { man: "Puck", woman: "Kore" },
    audioUrl: "/audio/listening/lpa-01.mp3",
    directionNote: "Natural casual campus conversation, medium pace.",
    dialogue: [
      { speaker: "Man", text: "Why couldn't Mark come with us to the game?" },
      {
        speaker: "Woman",
        text: "He was searching for a new apartment all afternoon.",
      },
    ],
    question: "What does the woman say about Mark?",
    options: [
      "He was in the department office.",
      "He was looking for a place to live.",
      "He was working on his research project.",
      "He had an appointment at the clinic.",
    ],
    answerIndex: 1,
    keySpeakerIndex: 1,
    paraphraseMap: [
      { audio: "searching for", option: "looking for" },
      { audio: "a new apartment", option: "a place to live" },
    ],
    trapNote:
      "Hindari bunyi mirip: 'apartment' dijebak dengan 'department' (A) dan 'appointment' (D).",
    explanation:
      "Fokus ke Pembicara ke-2: 'searching for a new apartment' diparafrasekan menjadi 'looking for a place to live'.",
  },
  {
    id: "lpa-02",
    level: "Basic",
    trapType: "Negative / Double Negative",
    topic: "Listening Part A: Negative Expressions",
    voicePair: { man: "Fenrir", woman: "Aoede" },
    audioUrl: "/audio/listening/lpa-02.mp3",
    directionNote:
      "Woman sounds curious; Man sounds pleasantly surprised and slightly relieved.",
    dialogue: [
      { speaker: "Woman", text: "How did you like the seminar this morning?" },
      {
        speaker: "Man",
        text: "Actually, it wasn't as boring as I'd expected.",
      },
    ],
    question: "What does the man mean?",
    options: [
      "The seminar was completely boring.",
      "He did not attend the seminar.",
      "The seminar was more interesting than he thought.",
      "He expects the next seminar to be shorter.",
    ],
    answerIndex: 2,
    keySpeakerIndex: 1,
    paraphraseMap: [
      {
        audio: "wasn't as boring as I'd expected",
        option: "more interesting than he thought",
      },
    ],
    trapNote:
      "Jebakan negatif: 'wasn't as boring' bukan berarti membosankan, melainkan lebih menarik dari dugaan awal.",
    explanation:
      "Ungkapan 'not as [sifat negatif] as expected' bermakna positif (lebih menarik dari perkiraan).",
  },
  {
    id: "lpa-03",
    level: "Basic",
    trapType: "Passive Voice",
    topic: "Listening Part A: Passive Restatements",
    voicePair: { man: "Orus", woman: "Leda" },
    audioUrl: "/audio/listening/lpa-03.mp3",
    directionNote: "Friendly, quick everyday exchange between classmates.",
    dialogue: [
      { speaker: "Man", text: "Did Sally go to the bank this morning?" },
      {
        speaker: "Woman",
        text: "Yes, she did. She opened a new checking account.",
      },
    ],
    question: "What does the woman imply?",
    options: [
      "Sally wrote several checks at the bank.",
      "Sally wanted to check up on the bank's hours.",
      "A new checking account was opened.",
      "Sally checked the balance in her old account.",
    ],
    answerIndex: 2,
    keySpeakerIndex: 1,
    paraphraseMap: [
      {
        audio: "She opened a new checking account (Aktif)",
        option: "A new checking account was opened (Pasif)",
      },
    ],
    trapNote:
      "Opsi A, B, dan D menjebak lewat pengulangan bunyi kata 'check/checks/checked'.",
    explanation:
      "TOEFL sering mengubah kalimat aktif pembicara ke-2 menjadi kalimat pasif yang maknanya sama persis.",
  },
  {
    id: "lpa-04",
    level: "Intermediate",
    trapType: "Idiomatic Expression",
    topic: "Listening Part A: Idiomatic Expressions",
    voicePair: { man: "Puck", woman: "Aoede" },
    audioUrl: "/audio/listening/lpa-04.mp3",
    directionNote:
      "Man sounds worried; Woman responds with warm, reassuring tone.",
    dialogue: [
      {
        speaker: "Man",
        text: "I'm really nervous about presenting my thesis to the committee tomorrow.",
      },
      {
        speaker: "Woman",
        text: "Relax, you know your data inside out. You'll pass with flying colors.",
      },
    ],
    question: "What does the woman mean?",
    options: [
      "The man should use brighter colors on his slides.",
      "The man will do very well on his presentation.",
      "The committee prefers outdoor presentations.",
      "The man needs to fly out before tomorrow.",
    ],
    answerIndex: 1,
    keySpeakerIndex: 1,
    paraphraseMap: [
      { audio: "pass with flying colors", option: "do very well / succeed easily" },
      { audio: "know your data inside out", option: "master the material thoroughly" },
    ],
    trapNote:
      "Idiom 'flying colors' jangan diterjemahkan harfiah jadi 'warna cerah' (A) atau 'terbang' (D).",
    explanation:
      "Idiom 'pass with flying colors' artinya lulus atau menyelesaikan sesuatu dengan hasil sangat gemilang.",
  },
  {
    id: "lpa-05",
    level: "Intermediate",
    trapType: "Suggestion",
    topic: "Listening Part A: Suggestions",
    voicePair: { man: "Fenrir", woman: "Kore" },
    audioUrl: "/audio/listening/lpa-05.mp3",
    directionNote:
      "Woman sounds frustrated about her laptop; Man offers a practical suggestion.",
    dialogue: [
      {
        speaker: "Woman",
        text: "My laptop keeps freezing right in the middle of typing my lab report.",
      },
      {
        speaker: "Man",
        text: "Why not use the computers in the engineering lounge until yours is fixed?",
      },
    ],
    question: "What does the man suggest?",
    options: [
      "Buying a brand-new laptop today",
      "Asking the professor for a lab extension",
      "Working on the computers in the engineering lounge",
      "Turning up the heater because the lounge is freezing",
    ],
    answerIndex: 2,
    keySpeakerIndex: 1,
    paraphraseMap: [
      { audio: "Why not use...", option: "suggests working on..." },
    ],
    trapNote:
      "Opsi D menjebak arti ganda kata 'freezing' (macet vs dingin membeku).",
    explanation:
      "Pola 'Why not + V1' adalah bentuk saran langsung (suggestion) agar mahasiswi memakai komputer di engineering lounge.",
  },
  {
    id: "lpa-06",
    level: "Intermediate",
    trapType: "Negative / Double Negative",
    topic: "Listening Part A: Almost Negative",
    voicePair: { man: "Orus", woman: "Kore" },
    audioUrl: "/audio/listening/lpa-06.mp3",
    directionNote:
      "Man asks casually; Woman replies with slight skepticism and emphasis on 'hardly ever'.",
    dialogue: [
      {
        speaker: "Man",
        text: "Do you think Daniel is going to get an A in calculus this term?",
      },
      {
        speaker: "Woman",
        text: "Well, he hardly ever turns in his homework on time.",
      },
    ],
    question: "What does the woman say about Daniel?",
    options: [
      "He works very hard on his calculus assignments.",
      "He almost never submits his homework punctually.",
      "He always turns in his assignments early.",
      "He finds the homework too hard to finish.",
    ],
    answerIndex: 1,
    keySpeakerIndex: 1,
    paraphraseMap: [
      { audio: "hardly ever", option: "almost never" },
      { audio: "turns in", option: "submits" },
      { audio: "on time", option: "punctually" },
    ],
    trapNote:
      "Jangan tertipu bunyi 'hardly' dengan 'works hard' (A) atau 'too hard' (D)—'hardly ever' artinya hampir tidak pernah.",
    explanation:
      "'Hardly ever' termasuk kategori Almost Negative yang sinonim langsungnya adalah 'almost never'.",
  },
  {
    id: "lpa-07",
    level: "Advance 550+",
    trapType: "Contrary-to-Fact / Wish",
    topic: "Listening Part A: Wishes & Conditionals",
    voicePair: { man: "Puck", woman: "Leda" },
    audioUrl: "/audio/listening/lpa-07.mp3",
    directionNote:
      "Woman asks with hopeful tone; Man replies regretfully with a slight sigh.",
    dialogue: [
      {
        speaker: "Woman",
        text: "Are you coming on the weekend camping trip with the hiking club?",
      },
      {
        speaker: "Man",
        text: "I wish I could, but I have to cover my coworker's shifts all weekend.",
      },
    ],
    question: "What does the man mean?",
    options: [
      "He is definitely going camping this weekend.",
      "He cannot join the trip because he has to work.",
      "His coworker will go camping instead of him.",
      "He already went hiking earlier in the week.",
    ],
    answerIndex: 1,
    keySpeakerIndex: 1,
    paraphraseMap: [
      { audio: "I wish I could", option: "He cannot join (fakta berlawanan)" },
      { audio: "cover my coworker's shifts", option: "has to work" },
    ],
    trapNote:
      "Aturan Wish: 'I wish I could' (positif) berarti faktanya negatif — ia TIDAK BISA ikut.",
    explanation:
      "Kalimat pengandaian 'I wish I could' selalu menyatakan kenyataan yang bertolak belakang: ia harus bekerja menggantikan shift rekannya.",
  },
  {
    id: "lpa-08",
    level: "Advance 550+",
    trapType: "Intonation & Surprise",
    topic: "Listening Part A: Emphatic Surprise",
    voicePair: { man: "Fenrir", woman: "Aoede" },
    audioUrl: "/audio/listening/lpa-08.mp3",
    directionNote:
      "Man speaks matter-of-factly; Woman sounds genuinely shocked and emphasizes 'DID' and 'finished'.",
    dialogue: [
      {
        speaker: "Man",
        text: "I finally submitted my forty-page history paper this morning.",
      },
      {
        speaker: "Woman",
        text: "Wait—so you DID finish it before the deadline!",
      },
    ],
    question: "What had the woman assumed about the man?",
    options: [
      "He had already handed in the paper last week.",
      "He would not be able to finish the paper on time.",
      "He decided to drop the history course.",
      "He wrote fewer than forty pages.",
    ],
    answerIndex: 1,
    keySpeakerIndex: 1,
    paraphraseMap: [
      {
        audio: "so you DID finish it! (nada kaget)",
        option: "assumed he would not finish it on time",
      },
    ],
    trapNote:
      "Perhatikan penekanan intonasi pada 'DID'—penekanan auxiliary menandakan dugaan sebelumnya berlawanan dengan fakta.",
    explanation:
      "Ketika pembicara menekankan 'you DID finish it!', itu menyiratkan bahwa sebelumnya ia mengira sang pria tidak akan selesai tepat waktu.",
  },
  {
    id: "lpa-09",
    level: "Advance 550+",
    trapType: "Idiomatic Expression",
    topic: "Listening Part A: Cost & Affordability",
    voicePair: { man: "Orus", woman: "Leda" },
    audioUrl: "/audio/listening/lpa-09.mp3",
    directionNote:
      "Woman asks casually; Man laughs slightly and speaks in an understated, budget-conscious tone.",
    dialogue: [
      {
        speaker: "Woman",
        text: "Did you end up buying that vintage leather jacket downtown?",
      },
      {
        speaker: "Man",
        text: "Are you kidding? It cost an arm and a leg—I couldn't afford it.",
      },
    ],
    question: "Why didn't the man buy the jacket?",
    options: [
      "The sleeves were too short for his arms.",
      "The store downtown was already closed.",
      "The jacket was far too expensive for him.",
      "He preferred a different color.",
    ],
    answerIndex: 2,
    keySpeakerIndex: 1,
    paraphraseMap: [
      {
        audio: "cost an arm and a leg / couldn't afford it",
        option: "far too expensive",
      },
    ],
    trapNote:
      "Opsi A adalah jebakan harfiah dari idiom 'an arm and a leg'.",
    explanation:
      "Idiom 'cost an arm and a leg' dan frasa 'couldn't afford it' keduanya bermakna harganya terlalu mahal.",
  },
  {
    id: "lpa-10",
    level: "Advance 550+",
    trapType: "Contrary-to-Fact / Wish",
    topic: "Listening Part A: Untrue Past Conditional",
    voicePair: { man: "Puck", woman: "Kore" },
    audioUrl: "/audio/listening/lpa-10.mp3",
    directionNote:
      "Man sounds slightly apologetic; Woman replies casually with mild regret.",
    dialogue: [
      {
        speaker: "Man",
        text: "Sorry you missed the guest lecture on artificial intelligence yesterday.",
      },
      {
        speaker: "Woman",
        text: "Had I known Dr. Lin was speaking, I would've rescheduled my dentist appointment.",
      },
    ],
    question: "What does the woman mean?",
    options: [
      "She rescheduled her dentist appointment to hear Dr. Lin.",
      "She knew Dr. Lin was speaking, so she attended.",
      "She did not know Dr. Lin was the speaker, so she missed the lecture.",
      "Dr. Lin had to visit the dentist yesterday.",
    ],
    answerIndex: 2,
    keySpeakerIndex: 1,
    paraphraseMap: [
      {
        audio: "Had I known... I would've rescheduled",
        option: "did not know... so she missed it",
      },
    ],
    trapNote:
      "Inversi Conditional Tipe 3 ('Had I known' = 'If I had known') selalu bermakna kebalikan di masa lampau.",
    explanation:
      "'Had I known' berarti faktanya ia TIDAK tahu Dr. Lin yang berbicara, dan 'would've rescheduled' berarti ia TIDAK menjadwal ulang dokter giginya.",
  },
];
