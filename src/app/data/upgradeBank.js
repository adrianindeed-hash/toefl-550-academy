export const LISTENING_PART_BC_BANK = [
  {
    id: "lbc-partb-1",
    part: "Part B",
    category: "Long Conversation",
    level: "Intermediate",
    topic: "Listening Part B: Academic Services",
    title: "Interlibrary Loan & Research Deadline",
    intro: "Listen to a conversation between a student and a university librarian.",
    script: [
      {
        speaker: "Woman",
        text: "Excuse me. I've been looking in the stacks for a journal called Marine Ecology Quarterly from 1998, but the shelf is completely empty.",
      },
      {
        speaker: "Man",
        text: "Let me check our catalog. Oh, that volume was sent to our off-site storage facility last semester because we ran out of space on the third floor.",
      },
      {
        speaker: "Woman",
        text: "Off-site? My professor wants our literature review by Friday, and that article has the exact coral data I need.",
      },
      {
        speaker: "Man",
        text: "Don't worry. If you submit a retrieval request online before two o'clock today, our courier brings boxes from storage every morning at nine. Better yet, since it's a single article, we can scan it and email you a PDF within twenty-four hours.",
      },
      {
        speaker: "Woman",
        text: "A PDF would be a lifesaver! Is there a fee for scanning?",
      },
      {
        speaker: "Man",
        text: "It's free for currently enrolled students—just log in with your student ID number at the computer terminal over there.",
      },
    ],
    questions: [
      {
        id: "lbc-partb-1-q1",
        topic: "Listening Part B: Main Problem",
        prompt: "Why does the woman go to see the librarian?",
        options: [
          "To return an overdue journal from 1998",
          "To locate a journal volume missing from the shelf",
          "To pay a fee for a damaged library book",
          "To ask for an extension on her literature review",
        ],
        answerIndex: 1,
        explanation:
          "Pembicara perempuan mencari jurnal Marine Ecology Quarterly tahun 1998 yang raknya kosong. Opsi lain adalah pengecoh bunyi/konteks.",
      },
      {
        id: "lbc-partb-1-q2",
        topic: "Listening Part B: Detail",
        prompt: "Why is the journal no longer on the third floor?",
        options: [
          "Another student checked it out for the semester.",
          "It was damaged by water last semester.",
          "It was moved to off-site storage due to lack of space.",
          "The professor placed it on reserve for a biology class.",
        ],
        answerIndex: 2,
        explanation:
          "Pustakawan menjelaskan secara eksplisit: 'sent to our off-site storage facility last semester because we ran out of space'.",
      },
      {
        id: "lbc-partb-1-q3",
        topic: "Listening Part B: Future Action",
        prompt: "What will the woman most likely do next?",
        options: [
          "Wait until Friday morning to visit the storage building",
          "Pay a small fee at the circulation desk",
          "Submit an online scan request using her student ID",
          "Choose a different topic for her literature review",
        ],
        answerIndex: 2,
        explanation:
          "Pustakawan menawarkan scan PDF gratis dalam 24 jam cukup dengan login pakai student ID di komputer, dan mahasiswi itu antusias menerimanya.",
      },
    ],
  },
  {
    id: "lbc-partb-2",
    part: "Part B",
    category: "Long Conversation",
    level: "Advance 550+",
    topic: "Listening Part B: Schedule Conflict",
    title: "Switching the Organic Chemistry Lab",
    intro: "Listen to a conversation between two college students.",
    script: [
      {
        speaker: "Man",
        text: "Hey Maya, you look stressed. Still struggling with the organic chemistry lecture?",
      },
      {
        speaker: "Woman",
        text: "Actually, the lectures make sense. The real issue is the Thursday afternoon lab. It overlaps by thirty minutes with my new part-time internship at the city clinic.",
      },
      {
        speaker: "Man",
        text: "Can't you transfer to the Tuesday morning lab section? That's the one I'm in, and Dr. Patel runs it.",
      },
      {
        speaker: "Woman",
        text: "I checked the registration portal this morning, and the Tuesday section says full. Wait—do people usually drop out during the first week?",
      },
      {
        speaker: "Man",
        text: "All the time. In fact, two students in my lab mentioned switching majors yesterday. If you go to Dr. Patel's office hours right after lunch and explain the internship conflict, he can sign an override form.",
      },
      {
        speaker: "Woman",
        text: "That's a relief. I'll print out my clinic schedule right now so I have proof before I see him.",
      },
    ],
    questions: [
      {
        id: "lbc-partb-2-q1",
        topic: "Listening Part B: Main Problem",
        prompt: "What is the woman's main problem?",
        options: [
          "She finds the organic chemistry lectures too difficult.",
          "Her chemistry lab conflicts with her internship schedule.",
          "Dr. Patel refused to sign her registration form.",
          "She forgot to register before the portal closed.",
        ],
        answerIndex: 1,
        explanation:
          "Ia menegaskan kuliahnya paham ('lectures make sense'), tetapi jadwal praktikum Kamis bentrok 30 menit dengan magang di klinik.",
      },
      {
        id: "lbc-partb-2-q2",
        topic: "Listening Part B: Inference",
        prompt: "Why does the man think the woman might get into the Tuesday lab despite it being full?",
        options: [
          "The lab room was recently expanded.",
          "Interns are automatically given priority on the portal.",
          "Some students in that section plan to switch majors and drop the class.",
          "Dr. Patel is opening a brand-new afternoon session.",
        ],
        answerIndex: 2,
        explanation:
          "Pembicara laki-laki menyebut dua mahasiswa di lab-nya berencana pindah jurusan, sehingga ada kursi kosong jika dosen menandatangani override form.",
      },
      {
        id: "lbc-partb-2-q3",
        topic: "Listening Part B: Detail",
        prompt: "What does the woman plan to bring to Dr. Patel's office?",
        options: [
          "Her lab manual from last semester",
          "A printed copy of her clinic internship schedule",
          "A recommendation letter from her advisor",
          "A petition signed by other students",
        ],
        answerIndex: 1,
        explanation:
          "Di kalimat terakhir ia berkata: 'I'll print out my clinic schedule right now so I have proof'.",
      },
    ],
  },
  {
    id: "lbc-partc-1",
    part: "Part C",
    category: "Academic Talk",
    level: "Intermediate",
    topic: "Listening Part C: Earth Science",
    title: "Geothermal Energy in Iceland",
    intro: "Listen to part of a lecture in an environmental science class.",
    script: [
      {
        speaker: "Professor",
        text: "Today we're examining how geography shapes renewable energy—specifically, Iceland's remarkable reliance on geothermal power.",
      },
      {
        speaker: "Professor",
        text: "Because Iceland sits directly on the Mid-Atlantic Ridge, where two tectonic plates are pulling apart, molten rock lies unusually close to the Earth's surface. Rainwater seeps deep underground, gets superheated by this magma, and rises back up as high-pressure steam.",
      },
      {
        speaker: "Professor",
        text: "Unlike solar or wind power, which fluctuate depending on weather conditions, geothermal reservoirs produce steady electricity twenty-four hours a day. In fact, nearly ninety percent of Icelandic homes are heated directly by geothermal hot water piped beneath the streets—which even melts winter snow off sidewalks in Reykjavik.",
      },
      {
        speaker: "Professor",
        text: "However, geothermal energy isn't a universal solution. Drilling deep wells is extremely expensive up front, and if plants extract hot water faster than rainfall can replenish it, local pressure drops. Still, for volcanically active regions, it remains one of the cleanest baseload power sources on Earth.",
      },
    ],
    questions: [
      {
        id: "lbc-partc-1-q1",
        topic: "Listening Part C: Main Idea",
        prompt: "What is the main topic of the professor's talk?",
        options: [
          "How winter snowstorms damage power lines in Reykjavik",
          "The causes of volcanic eruptions along the Mid-Atlantic Ridge",
          "How geothermal energy works in Iceland, including its benefits and limits",
          "Why solar energy has replaced geothermal power in Europe",
        ],
        answerIndex: 2,
        explanation:
          "Kuliah membahas mekanisme panas bumi di Islandia, keunggulannya (stabil 24 jam, pemanas rumah/trotoar), dan batasannya (biaya pengeboran & tekanan air).",
      },
      {
        id: "lbc-partc-1-q2",
        topic: "Listening Part C: Comparison",
        prompt: "What advantage of geothermal energy over solar and wind power does the professor mention?",
        options: [
          "It is much cheaper to build initially.",
          "It operates continuously without depending on the weather.",
          "It can be installed in any country regardless of geology.",
          "It requires no underground piping.",
        ],
        answerIndex: 1,
        explanation:
          "Dosen membandingkan: solar & wind berfluktuasi sesuai cuaca, sedangkan geothermal menghasilkan listrik stabil 24 jam sehari.",
      },
      {
        id: "lbc-partc-1-q3",
        topic: "Listening Part C: Detail",
        prompt: "According to the professor, what happens if hot water is extracted too rapidly?",
        options: [
          "The magma cools down permanently.",
          "Sidewalks freeze over in winter.",
          "Underground reservoir pressure decreases.",
          "Tectonic plates stop moving apart.",
        ],
        answerIndex: 2,
        explanation:
          "Disebutkan di bagian akhir: 'if plants extract hot water faster than rainfall can replenish it, local pressure drops'.",
      },
      {
        id: "lbc-partc-1-q4",
        topic: "Listening Part C: Detail",
        prompt: "What secondary benefit of piped geothermal water in Reykjavik is mentioned?",
        options: [
          "It purifies drinking water for rural farms.",
          "It melts snow off city sidewalks in winter.",
          "It powers electric buses across the island.",
          "It prevents coastal flooding.",
        ],
        answerIndex: 1,
        explanation:
          "Pipa air panas di bawah jalanan Reykjavik ikut mencairkan salju musim dingin di trotoar.",
      },
    ],
  },
  {
    id: "lbc-partc-2",
    part: "Part C",
    category: "Academic Talk",
    level: "Advance 550+",
    topic: "Listening Part C: Architecture & Biology",
    title: "Biomimicry & Termite-Inspired Cooling",
    intro: "Listen to a talk by an architecture professor.",
    script: [
      {
        speaker: "Professor",
        text: "When architects design large office buildings in hot climates, air conditioning typically consumes more than half of the building's electricity. That's why many designers are turning to biomimicry—the practice of copying engineering solutions evolved by nature.",
      },
      {
        speaker: "Professor",
        text: "A famous example is the Eastgate Centre in Harare, Zimbabwe. Rather than relying on conventional chillers, architect Mick Pearce studied African termite mounds. Surprisingly, termites don't actually live inside the tall mud towers; they farm a delicate fungus underneath that dies if temperatures vary by even a few degrees.",
      },
      {
        speaker: "Professor",
        text: "To keep the temperature steady, termites open and close tiny vents throughout the day, drawing cool night air into the base and letting warm air escape through the top chimney. Pearce copied this passive airflow using thick concrete slabs that absorb heat during the day and release it at night when fans pull in cool outside air.",
      },
      {
        speaker: "Professor",
        text: "As a result, the Eastgate Centre uses roughly ninety percent less energy for ventilation than a comparable conventional building—proving that sustainable design doesn't always require high-tech machinery.",
      },
    ],
    questions: [
      {
        id: "lbc-partc-2-q1",
        topic: "Listening Part C: Definition",
        prompt: "How does the professor define biomimicry?",
        options: [
          "Using recycled mud to construct modern office towers",
          "Imitating natural biological designs to solve human engineering problems",
          "Installing automated fungi gardens inside shopping centers",
          "Measuring electricity consumption in tropical cities",
        ],
        answerIndex: 1,
        explanation:
          "Biomimicry didefinisikan langsung di awal kuliah sebagai 'the practice of copying engineering solutions evolved by nature'.",
      },
      {
        id: "lbc-partc-2-q2",
        topic: "Listening Part C: Detail",
        prompt: "Why must termites regulate the temperature inside their mounds so strictly?",
        options: [
          "To protect a sensitive fungus they cultivate for food",
          "To prevent predators from entering the vents",
          "To keep the mud walls from cracking in heavy rain",
          "To speed up the growth of concrete slabs",
        ],
        answerIndex: 0,
        explanation:
          "Rayap membudidayakan jamur sensitif ('delicate fungus') di bawah gundukan yang akan mati jika suhu berubah sedikit saja.",
      },
      {
        id: "lbc-partc-2-q3",
        topic: "Listening Part C: Detail",
        prompt: "What role do the thick concrete slabs play in the Eastgate Centre?",
        options: [
          "They block cool night air from entering the offices.",
          "They generate solar electricity on the roof.",
          "They absorb daytime heat and release it at night.",
          "They filter dust out of the ventilation chimneys.",
        ],
        answerIndex: 2,
        explanation:
          "Lempengan beton tebal menyerap panas di siang hari ('absorb heat during the day') dan melepaskannya di malam hari saat udara dingin masuk.",
      },
      {
        id: "lbc-partc-2-q4",
        topic: "Listening Part C: Result",
        prompt: "What impressive outcome did the Eastgate Centre achieve?",
        options: [
          "It cost ninety percent less to construct than other malls.",
          "It eliminated the need for any electric lighting.",
          "It uses about ninety percent less ventilation energy than typical buildings of its size.",
          "It became the tallest building in southern Africa.",
        ],
        answerIndex: 2,
        explanation:
          "Gedung ini menghemat sekitar 90% energi ventilasi dibanding bangunan konvensional seukuran.",
      },
    ],
  },
];

/**
 * Soal Written Expression (Structure Part B - Nomor 16-40)
 * Format segmen agar UI menampilkan GARIS BAWAH + huruf A, B, C, D tepat di bawah kalimat.
 */
export const WRITTEN_EXPRESSION_BANK = [
  {
    id: "we-01",
    level: "Basic",
    topic: "Subject-Verb Agreement",
    parts: [
      { text: "The ", label: null },
      { text: "concentration", label: "A" },
      { text: " of greenhouse gases in the upper atmosphere ", label: null },
      { text: "have", label: "B" },
      { text: " risen ", label: null },
      { text: "steadily", label: "C" },
      { text: " since the ", label: null },
      { text: "industrial", label: "D" },
      { text: " revolution.", label: null },
    ],
    answer: "B",
    correction: "have → has",
    explanation:
      "Coret frasa preposisi 'of greenhouse gases in the upper atmosphere'. Subject aslinya adalah 'The concentration' (tunggal), sehingga Verb wajib tunggal: 'has'.",
  },
  {
    id: "we-02",
    level: "Basic",
    topic: "Parallel Structure",
    parts: [
      { text: "Effective ", label: null },
      { text: "scientific", label: "A" },
      { text: " writing requires ", label: null },
      { text: "clarity", label: "B" },
      { text: ", precision, and ", label: null },
      { text: "to organize", label: "C" },
      { text: " evidence ", label: null },
      { text: "logically", label: "D" },
      { text: ".", label: null },
    ],
    answer: "C",
    correction: "to organize → logical organization / organizing (atau noun 'organization')",
    explanation:
      "Hukum paralel pada 'and': 'clarity' (Noun) dan 'precision' (Noun) harus diikuti bentuk setara (Noun), bukan infinitive 'to organize'.",
  },
  {
    id: "we-03",
    level: "Basic",
    topic: "Word Form (Adj vs Noun)",
    parts: [
      { text: "Astronomers ", label: null },
      { text: "recently", label: "A" },
      { text: " published an ", label: null },
      { text: "importance", label: "B" },
      { text: " study ", label: null },
      { text: "concerning", label: "C" },
      { text: " water vapor on ", label: null },
      { text: "distant", label: "D" },
      { text: " exoplanets.", label: null },
    ],
    answer: "B",
    correction: "importance → important",
    explanation:
      "Di depan kata benda 'study' (setelah artikel 'an') dibutuhkan Kata Sifat (Adjective), bukan Kata Benda. Jadi 'importance' harus diganti 'important'.",
  },
  {
    id: "we-04",
    level: "Basic",
    topic: "Passive Voice & Modals",
    parts: [
      { text: "All laboratory ", label: null },
      { text: "samples", label: "A" },
      { text: " must ", label: null },
      { text: "be store", label: "B" },
      { text: " at ", label: null },
      { text: "sub-zero", label: "C" },
      { text: " temperatures ", label: null },
      { text: "by", label: "D" },
      { text: " the technicians.", label: null },
    ],
    answer: "B",
    correction: "be store → be stored",
    explanation:
      "Pola kalimat pasif dengan modal adalah 'modal + be + V3'. Karena sampel disimpan (pasif, ada sinyal 'by the technicians'), wajib 'be stored'.",
  },
  {
    id: "we-05",
    level: "Intermediate",
    topic: "Irregular Past Participle (V3)",
    parts: [
      { text: "By the time the expedition ", label: null },
      { text: "reached", label: "A" },
      { text: " the summit, the ", label: null },
      { text: "temperature", label: "B" },
      { text: " had ", label: null },
      { text: "fell", label: "C" },
      { text: " well ", label: null },
      { text: "below", label: "D" },
      { text: " freezing.", label: null },
    ],
    answer: "C",
    correction: "fell → fallen",
    explanation:
      "Setelah 'have / has / had' wajib menggunakan V3 (Past Participle). Bentuk V1-V2-V3 adalah fall - fell - fallen, jadi harus 'had fallen'.",
  },
  {
    id: "we-06",
    level: "Intermediate",
    topic: "Word Form (Adv vs Adj)",
    parts: [
      { text: "Although the ", label: null },
      { text: "ancient", label: "A" },
      { text: " manuscript looked ", label: null },
      { text: "fragile", label: "B" },
      { text: ", researchers handled ", label: null },
      { text: "it", label: "C" },
      { text: " remarkable ", label: null },
      { text: "careful", label: "D" },
      { text: ".", label: null },
    ],
    answer: "D",
    correction: "careful → carefully",
    explanation:
      "Untuk menjelaskan kata kerja aksi 'handled', diperlukan Adverb (kata keterangan) 'carefully', bukan Adjective 'careful'. (Catatan: 'looked fragile' benar karena 'look' adalah linking verb).",
  },
  {
    id: "we-07",
    level: "Intermediate",
    topic: "Paired Conjunctions",
    parts: [
      { text: "Neither the ", label: null },
      { text: "original", label: "A" },
      { text: " blueprint ", label: null },
      { text: "or", label: "B" },
      { text: " the revised ", label: null },
      { text: "drawings", label: "C" },
      { text: " survived the ", label: null },
      { text: "1906", label: "D" },
      { text: " earthquake.", label: null },
    ],
    answer: "B",
    correction: "or → nor",
    explanation:
      "Pasangan konjungsi mati: 'Neither ... nor ...' dan 'Either ... or ...'. Karena diawali 'Neither', pasangannya wajib 'nor'.",
  },
  {
    id: "we-08",
    level: "Intermediate",
    topic: "Countable vs Uncountable Quantifiers",
    parts: [
      { text: "During the ", label: null },
      { text: "prolonged", label: "A" },
      { text: " drought, farmers had ", label: null },
      { text: "few", label: "B" },
      { text: " water left ", label: null },
      { text: "to irrigate", label: "C" },
      { text: " their ", label: null },
      { text: "crops", label: "D" },
      { text: ".", label: null },
    ],
    answer: "B",
    correction: "few → little",
    explanation:
      "'Water' adalah kata benda tidak dapat dihitung (uncountable noun). Gunakan 'little' / 'much' untuk uncountable, sedangkan 'few' / 'many' khusus benda jamak yang bisa dihitung.",
  },
  {
    id: "we-09",
    level: "Advance 550+",
    topic: "Subject-Verb (The number of vs A number of)",
    parts: [
      { text: "The number of ", label: null },
      { text: "migratory", label: "A" },
      { text: " birds ", label: null },
      { text: "passing", label: "B" },
      { text: " through the wetland ", label: null },
      { text: "have declined", label: "C" },
      { text: " sharply over the past ", label: null },
      { text: "decade", label: "D" },
      { text: ".", label: null },
    ],
    answer: "C",
    correction: "have declined → has declined",
    explanation:
      "Aturan klasik 550+: 'The number of + plural noun' menggunakan Verb TUNGGAL ('has declined'), sedangkan 'A number of + plural noun' menggunakan Verb JAMAK.",
  },
  {
    id: "we-10",
    level: "Advance 550+",
    topic: "Comparison (Double Comparative Error)",
    parts: [
      { text: "Of all the ", label: null },
      { text: "planets", label: "A" },
      { text: " in our solar system, Venus has the ", label: null },
      { text: "most hottest", label: "B" },
      { text: " surface due to ", label: null },
      { text: "its", label: "C" },
      { text: " dense carbon dioxide ", label: null },
      { text: "atmosphere", label: "D" },
      { text: ".", label: null },
    ],
    answer: "B",
    correction: "most hottest → hottest",
    explanation:
      "Dilarang memakai superlative ganda ('most' + akhiran '-est'). Karena 'hot' hanya 1 suku kata, bentuk superlative yang benar cukup 'the hottest'.",
  },
  {
    id: "we-11",
    level: "Advance 550+",
    topic: "Negative Inversion",
    parts: [
      { text: "Rarely ", label: null },
      { text: "archaeologists have", label: "A" },
      { text: " discovered an ", label: null },
      { text: "intact", label: "B" },
      { text: " bronze vessel ", label: null },
      { text: "dating", label: "C" },
      { text: " back to the ", label: null },
      { text: "fourth", label: "D" },
      { text: " century.", label: null },
    ],
    answer: "A",
    correction: "archaeologists have → have archaeologists",
    explanation:
      "Jika kalimat diawali negative expression seperti 'Rarely, Never, Seldom, Not only', posisi Auxiliary dan Subject wajib dibalik (Inversion): 'Rarely have archaeologists discovered...'.",
  },
  {
    id: "we-12",
    level: "Advance 550+",
    topic: "Pronoun Agreement",
    parts: [
      { text: "Each of the ", label: null },
      { text: "participating", label: "A" },
      { text: " universities agreed to ", label: null },
      { text: "share", label: "B" },
      { text: " ", label: null },
      { text: "their", label: "C" },
      { text: " climate ", label: null },
      { text: "research", label: "D" },
      { text: " data openly.", label: null },
    ],
    answer: "C",
    correction: "their → its",
    explanation:
      "Subject utamanya adalah 'Each' (tunggal), bukan 'universities'. Di standar TOEFL ITP formal, kata ganti kepemilikannya wajib tunggal: 'its', bukan 'their'.",
  },
];
