export const SPRINT_5_DAYS = [
  {
    day: 1,
    badge: "Hari 1",
    section: "Structure",
    accent: "indigo",
    title: "Pondasi Kalimat & Rumus Anti-Kena-Prank",
    targetScoreTip: "Target Structure 550+: minimal 32/40 benar.",
    summary:
      "Kuasai hukum 1 Subject + 1 Verb, cara mencoret Preposition & Appositive, rumus Connector, serta trik Reduced Adjective Clause (baca sampai titik!).",
    rules: [
      {
        heading: "Hukum Besi Subject + Verb",
        detail:
          "Setiap kalimat wajib punya minimal 1 Subject dan 1 Verb utama. Kata setelah preposisi (in, on, at, of, with, by) TIDAK bisa jadi Subject.",
      },
      {
        heading: "Jebakan Appositive & Connector",
        detail:
          "Sisipan di antara dua koma adalah keterangan tambahan (coret saja). Rumus 2 klausa: Jumlah Connector = Jumlah Verb - 1. Ingat: then, later, however BUKAN connector FANBOYS.",
      },
      {
        heading: "Rumus Anti-Kena-Prank (Participle / Reduced Clause)",
        detail:
          "Ketemu pola 'Subject + ___ + V-ing/V3'? WAJIB baca sampai titik! Kalau di belakang SUDAH ada Verb lain, jangan pilih is/are/was/were—pilih adverb (now, just, recently). Kalau TIDAK ada Verb lain sampai titik, baru wajib pilih to be.",
      },
    ],
    quickCompare: [
      {
        label: "Sudah ada Verb di belakang",
        example: "The bread [recently] baked in the oven SMELLS amazing.",
        note: "Aslinya: 'The bread (which was) recently baked...'",
      },
      {
        label: "Belum ada Verb sampai titik",
        example: "The letters [were] written by the author last year.",
        note: "Wajib pakai 'were' agar kalimat punya Verb utama.",
      },
    ],
    targetModules: [
      { id: "basic-struct-sv", code: "Modul 01", label: "Subject-Verb & Preposition" },
      { id: "basic-struct-tenses", code: "Modul 04", label: "Tenses & Time Signal" },
      { id: "inter-struct-clauses", code: "Modul 11", label: "Clauses & Connectors" },
      { id: "adv-struct-1", code: "Modul 15", label: "Inversion & Reduced Clause" },
    ],
    recommendedAction: {
      label: "Buka 18 Modul Kurikulum",
      targetTab: "legacy_modules",
    },
  },
  {
    day: 2,
    badge: "Hari 2",
    section: "Structure",
    accent: "indigo",
    title: "4 Pola Penyakit Written Expression (No. 16–40)",
    targetScoreTip: "Porsi 25 dari 40 soal—tambang emas skor Structure.",
    summary:
      "Pembuat soal TOEFL mengulang 4 pola kesalahan utama: Subject-Verb Agreement, Parallel Structure, Word Form, dan Pasangan Mati Kata Kerja.",
    rules: [
      {
        heading: "1. Subject–Verb Agreement",
        detail:
          "Coret frasa preposisi di tengah. Kata 'Each, Every, Someone, The number of' WAJIB Verb tunggal (is/was/has/V-s).",
      },
      {
        heading: "2. Parallel Structure (Kiri = Kanan)",
        detail:
          "Di sekitar 'and, but, or, both...and, neither...nor', jenis kata wajib setara (Noun = Noun, Adj = Adj, V-ing = V-ing).",
      },
      {
        heading: "3. Word Form (Ketukar Jenis Kata)",
        detail:
          "Adjective menempel di depan Noun ('important discovery', bukan 'importance discovery'). Adverb (-ly) menjelaskan Verb atau Adjective ('works carefully').",
      },
      {
        heading: "4. Pasangan Wajib Kata Kerja",
        detail:
          "Modal + V1 polos (must finish); Have/Has/Had + V3 (has spoken, bukan has spoke); Pasif = be + V3 (must be followed by...).",
      },
    ],
    quickCompare: [
      {
        label: "Word Form",
        example: "Salah: an importance discovery  ->  Benar: an important discovery",
        note: "Akhiran -ance/-tion = Noun; -ant/-al/-ive = Adjective.",
      },
      {
        label: "Pasif + Modal",
        example: "Salah: must be follow by  ->  Benar: must be followed by",
        note: "Ada sinyal 'by' = pasif (modal + be + V3).",
      },
    ],
    targetModules: [
      { id: "basic-struct-nouns", code: "Modul 02", label: "Nouns & Pronouns" },
      { id: "inter-struct-passive", code: "Modul 09", label: "Passive Voice" },
      { id: "inter-struct-gerund", code: "Modul 10", label: "Gerund & Infinitive" },
      { id: "adv-struct-2", code: "Modul 16", label: "Parallelism & Word Form" },
    ],
    recommendedAction: {
      label: "Drill Written Expression (Part B)",
      targetTab: "practice_we",
    },
  },
  {
    day: 3,
    badge: "Hari 3",
    section: "Listening",
    accent: "blue",
    title: "Listening Survival: Part A, B & C",
    targetScoreTip: "Target Listening 550+: minimal 37/50 benar.",
    summary:
      "Kuasai 3 Aturan Emas Part A (30 soal) dan strategi 'Curi Start' baca opsi jawaban sebelum audio berputar di Part B & C.",
    rules: [
      {
        heading: "Fokus 90% ke Pembicara Kedua (Part A)",
        detail:
          "Jawaban hampir selalu ada di baris kedua. Kalau kalimat pertama terlewat, jangan panik—kunci fokus ke orang kedua.",
      },
      {
        heading: "Cari Sinonim & HARAM Pilih Bunyi Mirip",
        detail:
          "Jawaban benar memparafrasekan audio ('couldn't afford it' → 'too expensive'). Opsi yang mengulang bunyi mirip ('apartment' vs 'department') hampir pasti jebakan.",
      },
      {
        heading: "Curi Start 6 Detik (Part B & C)",
        detail:
          "Manfaatkan jeda sebelum audio untuk memindai 4 opsi jawaban agar kamu langsung tahu topik pembicaraan dan detail apa yang harus ditangkap.",
      },
    ],
    quickCompare: [
      {
        label: "Almost Negative",
        example: "Audio: 'hardly ever'  →  Opsi: 'almost never'",
        note: "Jangan terjebak kata 'hard' / 'work hard'.",
      },
      {
        label: "Wish / Conditional",
        example: "Audio: 'I wish I could'  →  Fakta: 'He cannot'",
        note: "Pengandaian selalu berlawanan dengan fakta.",
      },
    ],
    targetModules: [
      { id: "basic-listen-1", code: "Modul 05", label: "Fokus Pembicara ke-2" },
      { id: "basic-listen-2", code: "Modul 06", label: "Sinonim & Bunyi Mirip" },
      { id: "inter-listen-1", code: "Modul 12", label: "Negatives & Suggestions" },
      { id: "adv-listen-1", code: "Modul 17", label: "Part B & C Talks" },
    ],
    recommendedAction: {
      label: "Masuk Listening Studio (1x Play)",
      targetTab: "practice_listening",
    },
  },
  {
    day: 4,
    badge: "Hari 4",
    section: "Reading",
    accent: "emerald",
    title: "Reading Speed & Hacks Tanpa Baca Semua Teks",
    targetScoreTip: "Target Reading 550+: minimal 39/50 benar.",
    summary:
      "Kelola 55 menit untuk 5 bacaan (50 soal) menggunakan Skimming kalimat pertama, Scanning kata kunci, dan konteks kalimat untuk kosakata sulit.",
    rules: [
      {
        heading: "Main Idea = Kalimat Pertama Tiap Paragraf",
        detail:
          "Baca cepat kalimat pertama setiap paragraf untuk menangkap topik besar tanpa menghabiskan waktu membaca seluruh teks.",
      },
      {
        heading: "Stated Detail & Pronoun Referent",
        detail:
          "Cari kata kunci soal di teks, lalu baca 1 kalimat di sekitarnya. Untuk Pronoun ('it/they/which'), jawaban hampir selalu ada SEBELUM kata ganti tersebut.",
      },
      {
        heading: "Vocabulary in Context & Inference",
        detail:
          "Tebak makna kata sulit lewat petunjuk koma, definisi ('or', 'such as'), atau kontras ('however', 'unlike') di kalimat yang sama.",
      },
    ],
    quickCompare: [
      {
        label: "Manajemen Waktu",
        example: "5 bacaan dalam 55 menit = maksimal 10–11 menit per bacaan",
        note: "Jangan habiskan >90 detik di satu soal Inference; tandai dan lanjut.",
      },
    ],
    targetModules: [
      { id: "basic-read-1", code: "Modul 07", label: "Main Idea & Topic" },
      { id: "basic-read-2", code: "Modul 08", label: "Pronoun & Vocabulary" },
      { id: "inter-read-1", code: "Modul 14", label: "Stated & Unstated Detail" },
      { id: "adv-read-1", code: "Modul 18", label: "Inference & Tone" },
    ],
    recommendedAction: {
      label: "Buka Reading Lab (5 Bacaan)",
      targetTab: "practice_reading",
    },
  },
  {
    day: 5,
    badge: "Hari 5",
    section: "Simulation",
    accent: "amber",
    title: "Simulasi Penuh, Bedah Error Log & Recovery",
    targetScoreTip: "Kunci skor stabil 550+ sebelum hari-H.",
    summary:
      "Uji stamina dalam 1 sesi simulasi penuh, lunasi semua soal di Error Log (wajib 2x benar berturut-turut), lalu istirahat cukup.",
    rules: [
      {
        heading: "Luluskan Error Log (Aturan 2x Benar)",
        detail:
          "Jangan hafalkan materi baru di H-1. Fokus tuntaskan daftar kesalahan pribadimu sampai seluruh soal berstatus 'Lulus'.",
      },
      {
        heading: "Simulasi Ketat + Cek Konversi Skor 310–677",
        detail:
          "Lihat gap skor per section di Dashboard Analitik untuk menentukan strategi keamanan poin saat hari-H.",
      },
      {
        heading: "Backup Progres & Tidur Cukup",
        detail:
          "Simpan backup JSON progresmu jika mau review lewat HP besok pagi, dan hindari begadang karena Listening butuh fokus telinga maksimal.",
      },
    ],
    quickCompare: [
      {
        label: "Formula Skor 550+",
        example:
          "Listening 55 (37/50) + Structure 55 (32/40) + Reading 55 (39/50) = 550",
        note: "Kalau satu section 52, section lain cukup 57–58 untuk menutupnya.",
      },
    ],
    recommendedAction: {
      label: "Mulai Simulasi TOEFL ITP",
      targetTab: "practice_full",
    },
  },
];
