// =============================================================
// บทเรียนและคำถามของ English Study
// แก้คำถามหรือบทเรียนที่ไฟล์นี้ไฟล์เดียว ไม่ต้องแก้ไฟล์อื่น
//
// คำถามแต่ละข้อ:
//   topic   = รหัสหัวข้อ (ต้องตรงกับ id ใน LESSONS)
//   q       = โจทย์ ใช้ ____ แทนช่องว่าง
//   choices = ตัวเลือก 4 ข้อ
//   answer  = ลำดับตัวเลือกที่ถูก เริ่มนับที่ 0
//             (เกมสลับลำดับตัวเลือกให้เองทุกรอบ)
//   explain = คำอธิบายในหน้าเฉลย
// =============================================================

const LESSONS = [
  {
    id: "passive",
    title: "Passive Voice",
    thai: "ประโยคที่ประธานเป็นผู้ถูกกระทำ",
    explain:
      "ใช้เมื่อคุณสนใจว่าอะไรถูกทำ มากกว่าใครเป็นคนทำ ประธานของประโยคคือสิ่งที่ถูกกระทำ ถ้าอยากบอกผู้กระทำ ให้เติม by + ผู้กระทำ",
    structure: [
      "Present Simple: is / am / are + V3",
      "Past Simple: was / were + V3",
      "Present Continuous: is / am / are + being + V3",
    ],
    examples: [
      { en: "English is spoken all over the world.", th: "ภาษาอังกฤษถูกใช้พูดทั่วโลก" },
      { en: "This temple was built 200 years ago.", th: "วัดนี้ถูกสร้างเมื่อ 200 ปีก่อน" },
      { en: "The road is being repaired now.", th: "ถนนกำลังถูกซ่อมอยู่ตอนนี้" },
    ],
  },
  {
    id: "reported",
    title: "Reported Speech",
    thai: "การเล่าคำพูดของคนอื่น",
    explain:
      "เวลาเล่าต่อว่าคนอื่นพูดอะไร (said / told) ให้เลื่อน tense ถอยหลัง 1 ขั้น แล้วเปลี่ยนสรรพนามกับคำบอกเวลาให้เข้ากับผู้เล่า ถ้าเป็นคำถาม Yes/No ใช้ if หรือ whether และเรียงคำแบบประโยคบอกเล่า",
    structure: [
      "is / am / are → was / were",
      "will → would,  can → could",
      "tomorrow → the next day,  today → that day",
      "คำถาม: asked + if + ประธาน + กริยา",
    ],
    examples: [
      { en: "\"I am hungry,\" she said. → She said that she was hungry.", th: "เธอบอกว่าเธอหิว" },
      { en: "\"I will help you,\" he said. → He said that he would help me.", th: "เขาบอกว่าเขาจะช่วยฉัน" },
      { en: "\"Are you ready?\" she asked. → She asked if I was ready.", th: "เธอถามว่าฉันพร้อมหรือยัง" },
    ],
  },
  {
    id: "relative",
    title: "Relative Clauses",
    thai: "อนุประโยคขยายคำนาม",
    explain:
      "ใช้ขยายคำนามข้างหน้า ให้ผู้ฟังรู้ว่าหมายถึงใครหรืออะไร เลือกคำเชื่อมตามชนิดของคำนามที่ขยาย",
    structure: [
      "who = ขยายคน",
      "which = ขยายสัตว์หรือสิ่งของ",
      "that = ใช้แทน who หรือ which ได้",
      "whose = แสดงความเป็นเจ้าของ",
    ],
    examples: [
      { en: "The teacher who teaches us English is very kind.", th: "ครูที่สอนภาษาอังกฤษพวกเราใจดีมาก" },
      { en: "I lost the book which you gave me.", th: "ฉันทำหนังสือที่เธอให้ฉันหาย" },
      { en: "She is the girl whose brother is a singer.", th: "เธอคือผู้หญิงที่พี่ชายเป็นนักร้อง" },
    ],
  },
  {
    id: "conditional",
    title: "Conditionals (If-clause)",
    thai: "ประโยคเงื่อนไข",
    explain:
      "แบบที่ 1 ใช้กับเรื่องที่เกิดขึ้นได้จริงในอนาคต แบบที่ 2 ใช้กับเรื่องสมมติที่ไม่ตรงกับความจริงตอนนี้",
    structure: [
      "แบบที่ 1: If + Present Simple, will + V1",
      "แบบที่ 2: If + Past Simple, would + V1",
      "แบบที่ 2 กับ be ใช้ were ได้ทุกประธาน (If I were you, ...)",
    ],
    examples: [
      { en: "If it rains, I will stay at home.", th: "ถ้าฝนตก ฉันจะอยู่บ้าน" },
      { en: "If I had a car, I would drive to school.", th: "ถ้าฉันมีรถ ฉันจะขับรถไปโรงเรียน (ตอนนี้ไม่มีรถ)" },
      { en: "If I were you, I would study harder.", th: "ถ้าฉันเป็นเธอ ฉันจะตั้งใจเรียนมากกว่านี้" },
    ],
  },
  {
    id: "gerund",
    title: "Gerund และ Infinitive",
    thai: "V-ing และ to + V1 หลังคำกริยา",
    explain:
      "กริยาบางตัวตามด้วย V-ing (Gerund) บางตัวตามด้วย to + V1 (Infinitive) คุณต้องจำเป็นคู่",
    structure: [
      "+ V-ing: enjoy, finish, mind, avoid, keep, practice",
      "+ to V1: want, decide, hope, plan, need, learn",
    ],
    examples: [
      { en: "I enjoy playing football.", th: "ฉันชอบเล่นฟุตบอล" },
      { en: "She decided to study abroad.", th: "เธอตัดสินใจไปเรียนต่อต่างประเทศ" },
      { en: "Please keep practicing every day.", th: "ฝึกต่อไปทุกวันนะ" },
    ],
  },
];

const QUESTIONS = [
  // ---------- Passive Voice ----------
  {
    topic: "passive",
    q: "This bridge ____ in 1990.",
    choices: ["was built", "built", "is building", "has build"],
    answer: 0,
    explain: "สะพานถูกสร้างในอดีต (in 1990) ใช้ Past Simple Passive: was + V3",
  },
  {
    topic: "passive",
    q: "English ____ in many countries around the world.",
    choices: ["is spoken", "speaks", "is speaking", "spoke"],
    answer: 0,
    explain: "ภาษาอังกฤษเป็นสิ่งที่ถูกพูด และประโยคนี้เป็นความจริงทั่วไป ใช้ is + V3",
  },
  {
    topic: "passive",
    q: "The classroom ____ by the students right now.",
    choices: ["is being cleaned", "is cleaning", "was cleaned", "cleans"],
    answer: 0,
    explain: "right now บอกว่ากำลังเกิดขึ้น และห้องเรียนเป็นสิ่งที่ถูกทำความสะอาด ใช้ is + being + V3",
  },
  // ---------- Reported Speech ----------
  {
    topic: "reported",
    q: "She said, \"I am tired.\" → She said that she ____ tired.",
    choices: ["was", "is", "were", "has been"],
    answer: 0,
    explain: "เล่าด้วย said ต้องเลื่อน tense: am → was",
  },
  {
    topic: "reported",
    q: "Tom said, \"I will call you tomorrow.\" → Tom said that he ____ call me the next day.",
    choices: ["would", "will", "can", "shall"],
    answer: 0,
    explain: "will เลื่อนเป็น would และ tomorrow เปลี่ยนเป็น the next day",
  },
  {
    topic: "reported",
    q: "\"Do you like pizza?\" he asked me. → He asked me ____ pizza.",
    choices: ["if I liked", "do I like", "that I liked", "if do I like"],
    answer: 0,
    explain: "คำถาม Yes/No ใช้ if + ประธาน + กริยา เรียงแบบบอกเล่า และเลื่อน like เป็น liked",
  },
  // ---------- Relative Clauses ----------
  {
    topic: "relative",
    q: "The girl ____ is sitting next to me is my best friend.",
    choices: ["who", "which", "whose", "where"],
    answer: 0,
    explain: "ขยายคน (the girl) และเป็นประธานของอนุประโยค ใช้ who",
  },
  {
    topic: "relative",
    q: "This is the phone ____ I bought last week.",
    choices: ["which", "who", "whose", "where"],
    answer: 0,
    explain: "ขยายสิ่งของ (the phone) ใช้ which",
  },
  {
    topic: "relative",
    q: "I have a friend ____ father is a doctor.",
    choices: ["whose", "who", "which", "that"],
    answer: 0,
    explain: "พ่อของเพื่อน เป็นความเป็นเจ้าของ ใช้ whose",
  },
  // ---------- Conditionals ----------
  {
    topic: "conditional",
    q: "If it rains tomorrow, we ____ at home.",
    choices: ["will stay", "would stay", "stayed", "staying"],
    answer: 0,
    explain: "เรื่องที่เกิดขึ้นได้จริงในอนาคต ใช้แบบที่ 1: If + Present Simple, will + V1",
  },
  {
    topic: "conditional",
    q: "If I ____ a lot of money, I would travel around the world.",
    choices: ["had", "have", "will have", "has"],
    answer: 0,
    explain: "ประโยคหลังใช้ would จึงเป็นเรื่องสมมติแบบที่ 2 ส่วน If ต้องใช้ Past Simple: had",
  },
  {
    topic: "conditional",
    q: "If she studies hard, she ____ the exam.",
    choices: ["will pass", "would pass", "passed", "passing"],
    answer: 0,
    explain: "If + Present Simple (studies) คู่กับ will + V1 ตามแบบที่ 1",
  },
  // ---------- Gerund & Infinitive ----------
  {
    topic: "gerund",
    q: "I enjoy ____ English songs.",
    choices: ["listening to", "to listen to", "listen to", "listened to"],
    answer: 0,
    explain: "enjoy ตามด้วย V-ing",
  },
  {
    topic: "gerund",
    q: "She wants ____ a doctor in the future.",
    choices: ["to become", "becoming", "become", "became"],
    answer: 0,
    explain: "want ตามด้วย to + V1",
  },
  {
    topic: "gerund",
    q: "He finished ____ his homework before dinner.",
    choices: ["doing", "to do", "do", "did"],
    answer: 0,
    explain: "finish ตามด้วย V-ing",
  },
];
