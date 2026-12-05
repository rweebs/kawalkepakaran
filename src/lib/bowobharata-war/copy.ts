// Every screen string of the war mode (Kurukshetra: Perang), in Indonesian and English, with identical keys. Pure epic:
// nothing here maps to the case pages, their data or anyone real. One calm narrator: a defeated figure "tumbang" or
// "falls"; nothing gory, nobody shown struck. The dice prologue's opponent is never named. The 3D canvas holds no text, so
// every word the player reads comes from here. The banned words live in tests/bowobharata-war-banned.ts.

/** A narrated still card of the campaign strip. */
export interface DayCard {
  title: string;
  lines: [string, string];
}

/** A boss's two lines as the battle opens, and two as he falls. */
export interface BossLines {
  intro: [string, string];
  defeat: [string, string];
}

export interface WarCopy {
  title: string;
  /** Page meta description, 70 to 160 characters. */
  description: string;
  /** The site banner on the war pages. */
  fictionNote: string;
  /** The campaign screen and the buttons of the other screens. */
  menu: {
    campaign: string;
    prologue: string;
    day: string;
    /** Also the results' way on. */
    continue: string;
    settings: string;
    coming: string;
    locked: string;
    throw: string;
    nextDay: string;
    retry: string;
  };
  /** Day 18's locked battles, shown on its "coming" entry, in this order: Bhima's mace duel with Duryodhana,
   * Yudhishthira against Shalya, the cavalry day. */
  comingBattles: [string, string, string];
  /** The HUD and the touch buttons' labels. */
  hud: {
    hp: string; brahmastra: string; chakra: string; boss: string; bossOpen: string; sun: string; laju: string; dodge: string; score: string;
    /** The touch steer zone's aria-label. */
    steer: string;
    /** The battle's on-screen pause button. */
    pause: string;
    /** The Chakra's state on the HUD; `off` when the day does not allow it. */
    chakraStates: { ready: string; winding: string; used: string; off: string };
  };
  /** The control hints, per device. */
  hints: { keys: string; touch: string; pad: string };
  pause: { title: string; resume: string; campaign: string };
  results: { won: string; fallen: string; sunset: string; score: string; best: string };
  /** The eight stakes of the dice game, in order; the last is the hall's insult. */
  diceStakes: [string, string, string, string, string, string, string, string];
  /** Shown once, after the last lost throw. */
  diceLost: string;
  exile: string;
  dayCards: Record<number, DayCard>;
  /** The playable days' intros. */
  battleIntros: Record<10 | 14 | 17 | 18, [string, string]>;
  bosses: { bhishma: BossLines; jayadratha: BossLines; karna: BossLines };
  noWebgl: string;
  /** The battle's panel after its 3D view was lost (the browser can show it: entering the day again makes a new one). */
  lostContext: string;
  noscript: string;
  credits: string;
  creditsLabel: string;
  creditSource: string;
}

const id: WarCopy = {
  title: 'Kurukshetra: Perang',
  description: 'Permainan dari kisah Mahabharata. Kemudikan kereta Krishna, lepaskan panah Arjuna, dan jalani delapan belas hari perang Kurukshetra.',
  fictionNote: 'Permainan ini diambil dari wiracarita Mahabharata. Semua tokohnya berasal dari kisah itu, bukan orang nyata.',
  menu: {
    campaign: 'Delapan belas hari',
    prologue: 'Prolog: dadu Hastinapura',
    day: 'Hari',
    continue: 'Lanjutkan',
    settings: 'Pengaturan',
    coming: 'Menyusul',
    locked: 'Terkunci',
    throw: 'Lempar dadu',
    nextDay: 'Hari berikutnya',
    retry: 'Ulangi hari ini',
  },
  comingBattles: ['Bhima dan gadanya: duel dengan Duryodhana', 'Yudhishthira menghadapi Shalya', 'Nakula dan Sahadeva: hari pasukan berkuda'],
  hud: {
    hp: 'Daya tahan', brahmastra: 'Brahmastra', chakra: 'Cakra', boss: 'Lawan utama', bossOpen: 'Terbuka',
    sun: 'Matahari', laju: 'Laju', dodge: 'Elak', score: 'Skor', steer: 'Kemudi', pause: 'Jeda',
    chakraStates: { ready: 'Siap', winding: 'Bersiap', used: 'Sudah dipakai', off: 'Tidak tersedia' },
  },
  hints: {
    keys: 'WASD atau tombol panah: kemudi. Tetikus: bidik. Klik kiri atau J: lepaskan panah. Shift: Laju. Spasi: elak. Q: Brahmastra. R: Cakra. Esc: jeda.',
    touch: 'Ibu jari kiri: kemudi, dengan tombol Laju dan Elak. Ketuk atau seret di separuh kanan layar: bidik dan lepaskan panah; bidikan mencari sasaran terdekat.',
    pad: 'Stik kiri: kemudi. Stik kanan: bidik. RT: lepaskan panah. A: maju. LT: rem. X: Laju. Y: elak. LB: Brahmastra. RB: Cakra. Start: jeda.',
  },
  pause: { title: 'Jeda', resume: 'Kembali ke medan', campaign: 'Kembali ke daftar hari' },
  results: {
    won: 'Hari ini dimenangkan.',
    fallen: 'Kereta Arjuna dan Krishna terpaksa mundur dari medan.',
    sunset: 'Matahari terbenam sebelum Jayadratha tumbang.',
    score: 'Skor',
    best: 'Terbaik',
  },
  diceStakes: [
    'Yudhishthira mempertaruhkan perbendaharaan kerajaan.',
    'Ia mempertaruhkan kereta-kereta perangnya.',
    'Ia mempertaruhkan seluruh bala tentaranya.',
    'Ia mempertaruhkan kerajaan Indraprastha.',
    'Ia mempertaruhkan Nakula dan Sahadeva.',
    'Ia mempertaruhkan Bhima dan Arjuna.',
    'Ia mempertaruhkan dirinya sendiri.',
    'Draupadi dipanggil ke balairung dan dihina di depan seluruh istana, sementara para tetua diam.',
  ],
  diceLost: 'Dadu tidak berpihak kepadanya.',
  exile: 'Para Pandawa kehilangan segalanya: dua belas tahun di hutan, lalu satu tahun hidup menyamar.',
  dayCards: {
    1: { title: 'Gita', lines: ['Dua barisan besar berhadapan di Kurukshetra, dan Arjuna menurunkan busurnya.', 'Krishna berbicara kepadanya tentang kewajiban, dan perang pun dimulai.'] },
    2: { title: 'Arjuna dan sang kakek', lines: ['Arjuna menghadapi Bhishma untuk pertama kali, dan panah keduanya bertemu di udara.', 'Di sayap lain, Bhima mematahkan barisan Kalinga.'] },
    3: { title: 'Cakra di tangan Krishna', lines: ['Bhishma mendesak barisan Pandawa, dan Arjuna masih menahan diri terhadap kakeknya.', 'Krishna turun dari kereta dengan Cakra di tangan; Arjuna menahannya dan berjanji bertempur sepenuh hati.'] },
    4: { title: 'Bhima dan Ghatotkacha', lines: ['Bhima menerobos barisan Kurawa dan menghadapi saudara-saudara Duryodhana.', 'Ghatotkacha, putranya, memukul mundur barisan Kurawa sebelum malam tiba.'] },
    5: { title: 'Barisan makara', lines: ['Bhishma menyusun pasukannya dalam barisan makara, dan Pandawa membalas dengan barisan elang.', 'Bhima menahan serbuan Bhishma, dan Arjuna menjaga sayap yang goyah.'] },
    6: { title: 'Bhima seorang diri', lines: ['Bhima turun dari keretanya dan masuk seorang diri ke tengah barisan Kurawa.', 'Dhrishtadyumna menyusulnya, dan keduanya kembali ke barisan Pandawa saat senja.'] },
    7: { title: 'Hari tanding satu lawan satu', lines: ['Di seluruh medan, para kesatria bertemu satu lawan satu.', 'Drona menghadapi Virata, dan Arjuna sekali lagi menahan Bhishma.'] },
    8: { title: 'Iravan', lines: ['Iravan, putra Arjuna, bertempur dengan gagah di garis depan.', 'Menjelang senja ia tumbang, dan Bhima maju menggantikannya.'] },
    9: { title: 'Malam di tenda Bhishma', lines: ['Sepanjang hari tak ada yang sanggup menahan Bhishma.', 'Malamnya para Pandawa mendatanginya, dan sang kakek sendiri memberi tahu cara mengalahkannya.'] },
    10: { title: 'Bhishma', lines: ['Shikhandi berdiri di depan Arjuna, dan Bhishma tak mau mengangkat senjata melawan Shikhandi.', 'Di bawah hujan panah sang kakek tumbang, dan pasukan Kurawa kehilangan panglimanya.'] },
    11: { title: 'Drona memimpin', lines: ['Drona menjadi panglima Kurawa, dan Karna akhirnya turun ke medan.', 'Duryodhana ingin Yudhishthira ditawan hidup-hidup, tetapi Arjuna tak pernah jauh darinya.'] },
    12: { title: 'Para samsaptaka', lines: ['Para samsaptaka bersumpah menahan Arjuna jauh dari Yudhishthira.', 'Arjuna kembali tepat waktu, dan Bhagadatta tumbang dari punggung gajahnya.'] },
    13: { title: 'Formasi cakra', lines: ['Drona menyusun formasi cakra, dan hanya Abhimanyu yang tahu jalan masuknya.', 'Ia masuk seorang diri dan tumbang di dalamnya, jauh dari ayahnya.'] },
    14: { title: 'Sebelum matahari terbenam', lines: ['Arjuna bersumpah: Jayadratha harus tumbang sebelum matahari terbenam.', 'Krishna memacu kereta menembus tiga barisan menuju Jayadratha.'] },
    15: { title: 'Drona meletakkan senjata', lines: ['Kabar tentang Ashwatthama, setengah benar, sampai ke telinga Drona.', 'Sang guru meletakkan senjatanya di atas kereta, lalu ia tumbang.'] },
    16: { title: 'Janji Karna', lines: ['Karna memimpin pasukan Kurawa dan mencari Arjuna di seluruh medan.', 'Ia mengalahkan Nakula, Sahadeva dan Yudhishthira, lalu melepaskan mereka sesuai janjinya kepada Kunti.'] },
    17: { title: 'Karna dan Vijaya', lines: ['Karna menghadapi Arjuna dengan busur Vijaya, dan Shalya mengemudikan keretanya.', 'Roda kereta Karna terbenam ke dalam tanah, dan di sanalah ia tumbang.'] },
    18: { title: 'Hari terakhir', lines: ['Shalya memimpin sisa pasukan Kurawa dan tumbang di hadapan Yudhishthira.', 'Duryodhana bersembunyi di dalam danau sampai para Pandawa memanggilnya keluar, dan ia menghadapi Bhima dengan gada.'] },
  },
  battleIntros: {
    10: ['Tembus barisan pelindung Bhishma dan dekati sang kakek.', 'Saat pertahanannya terbuka, hujani dia dengan panah.'],
    14: ['Matahari sudah condong, dan Jayadratha berlindung di belakang barisan Kurawa.', 'Capai dan kalahkan dia sebelum matahari terbenam.'],
    17: ['Karna menunggu dengan Vijaya. Hari ini Krishna tidak memakai Cakra: duel ini milik Arjuna seorang.', 'Hujani dia dengan panah sampai roda keretanya terbenam, lalu tuntaskan selagi roda itu tertahan. Simpan Brahmastra untuk saat roda itu terbenam.'],
    18: ['Hari terakhir perang. Tiga pertempuran menanti para Pandawa.', 'Ketiganya menyusul.'],
  },
  bosses: {
    bhishma: {
      intro: ['Bhishma, sang kakek, berdiri tegak di atas keretanya.', 'Para pelindungnya membentuk dinding perisai di sekelilingnya.'],
      defeat: ['Bhishma tumbang di atas ranjang panah.', 'Di sana ia akan menunggu matahari bergerak ke utara.'],
    },
    jayadratha: {
      intro: ['Jayadratha bersembunyi jauh di belakang barisan.', 'Matahari terus turun.'],
      defeat: ['Jayadratha tumbang sebelum matahari terbenam.', 'Sumpah Arjuna terpenuhi.'],
    },
    karna: {
      intro: ['Karna mengangkat Vijaya.', 'Dua pemanah terbesar di medan ini akhirnya bertemu.'],
      defeat: ['Roda keretanya tertahan bumi, dan Karna tumbang.', 'Medan Kurukshetra menjadi sunyi.'],
    },
  },
  noWebgl: 'Peramban ini tidak dapat menampilkan medan perang 3D. Kartu tiap hari dan kisahnya tetap bisa dibaca.',
  lostContext: 'Tampilan pertempuran terputus. Kembali ke daftar hari, lalu masuki hari ini lagi.',
  noscript: 'Memuat permainan… Jika tidak muncul, aktifkan JavaScript.',
  credits: 'Kredit model 3D',
  creditsLabel: 'Kredit model 3D',
  creditSource: 'Sumber',
};

const en: WarCopy = {
  title: 'Kurukshetra: War',
  description: "A game from the Mahabharata. Drive Krishna's chariot, loose Arjuna's arrows and live through the eighteen days of the Kurukshetra war.",
  fictionNote: 'This game is drawn from the Mahabharata epic. Every figure in it comes from that story, not from real life.',
  menu: {
    campaign: 'The eighteen days',
    prologue: 'Prologue: the dice of Hastinapura',
    day: 'Day',
    continue: 'Continue',
    settings: 'Settings',
    coming: 'Coming later',
    locked: 'Locked',
    throw: 'Throw the dice',
    nextDay: 'Next day',
    retry: 'Try the day again',
  },
  comingBattles: ["Bhima's mace duel with Duryodhana", 'Yudhishthira against Shalya', 'Nakula and Sahadeva: the cavalry day'],
  hud: {
    hp: 'Endurance', brahmastra: 'Brahmastra', chakra: 'Chakra', boss: 'Foe', bossOpen: 'Open',
    sun: 'Sun', laju: 'Surge', dodge: 'Dodge', score: 'Score', steer: 'Steer', pause: 'Pause',
    chakraStates: { ready: 'Ready', winding: 'Winding up', used: 'Used', off: 'Not available' },
  },
  hints: {
    keys: 'WASD or the arrow keys: drive. Mouse: aim. Left click or J: loose an arrow. Shift: Surge. Space: dodge. Q: Brahmastra. R: Chakra. Esc: pause.',
    touch: 'Left thumb: steer, with the Surge and Dodge buttons. Tap or drag on the right half of the screen: aim and loose an arrow; the aim finds the nearest target.',
    pad: 'Left stick: steer. Right stick: aim. RT: loose an arrow. A: drive. LT: brake. X: Surge. Y: dodge. LB: Brahmastra. RB: Chakra. Start: pause.',
  },
  pause: { title: 'Paused', resume: 'Back to the field', campaign: 'Back to the day list' },
  results: {
    won: 'The day is won.',
    fallen: "Arjuna and Krishna's chariot is forced from the field.",
    sunset: 'The sun sets before Jayadratha falls.',
    score: 'Score',
    best: 'Best',
  },
  diceStakes: [
    'Yudhishthira stakes the royal treasury.',
    'He stakes his war chariots.',
    'He stakes his whole army.',
    'He stakes the kingdom of Indraprastha.',
    'He stakes Nakula and Sahadeva.',
    'He stakes Bhima and Arjuna.',
    'He stakes himself.',
    'Draupadi is summoned to the hall and insulted before the whole court, while the elders stay silent.',
  ],
  diceLost: 'The dice fall against him.',
  exile: 'The Pandavas lose everything: twelve years in the forest, then one year in hiding.',
  dayCards: {
    1: { title: 'The Gita', lines: ['Two great hosts face each other on Kurukshetra, and Arjuna lowers his bow.', 'Krishna speaks to him of duty, and the war begins.'] },
    2: { title: 'Arjuna and the grandsire', lines: ['Arjuna meets Bhishma for the first time, and their arrows cross in the air.', 'On the other wing, Bhima breaks the Kalinga ranks.'] },
    3: { title: "The Chakra in Krishna's hand", lines: ['Bhishma presses the Pandava ranks, and Arjuna still holds back against his grandsire.', 'Krishna steps down from the chariot with the Chakra in hand; Arjuna stops him and vows to fight in earnest.'] },
    4: { title: 'Bhima and Ghatotkacha', lines: ["Bhima drives into the Kaurava ranks and faces Duryodhana's brothers.", 'Ghatotkacha, his son, turns the Kaurava lines back before nightfall.'] },
    5: { title: 'The makara array', lines: ['Bhishma sets his army in the makara array, and the Pandavas answer with the hawk.', "Bhima stands against Bhishma's charge, and Arjuna guards the wavering wing."] },
    6: { title: 'Bhima alone', lines: ['Bhima leaves his chariot and goes alone into the heart of the Kaurava ranks.', 'Dhrishtadyumna rides after him, and both return to the Pandava lines at dusk.'] },
    7: { title: 'The day of single combats', lines: ['All across the field, warriors meet one against one.', 'Drona faces Virata, and Arjuna holds Bhishma once more.'] },
    8: { title: 'Iravan', lines: ["Iravan, Arjuna's son, fights bravely at the front.", 'Near dusk he falls, and Bhima steps forward in his place.'] },
    9: { title: "Night in Bhishma's tent", lines: ['All day long no one can stand against Bhishma.', 'That night the Pandavas go to him, and the grandsire himself tells them how he may be overcome.'] },
    10: { title: 'Bhishma', lines: ['Shikhandi stands before Arjuna, and Bhishma will not raise a weapon against Shikhandi.', 'Under a rain of arrows the grandsire falls, and the Kaurava army loses its commander.'] },
    11: { title: 'Drona takes command', lines: ['Drona becomes the Kaurava commander, and Karna at last takes the field.', 'Duryodhana wants Yudhishthira taken alive, but Arjuna is never far from him.'] },
    12: { title: 'The samsaptakas', lines: ['The samsaptakas swear to keep Arjuna far from Yudhishthira.', "Arjuna returns in time, and Bhagadatta falls from his elephant's back."] },
    13: { title: 'The wheel formation', lines: ['Drona sets the wheel formation, and only Abhimanyu knows the way in.', 'He goes in alone and falls inside it, far from his father.'] },
    14: { title: 'Before sunset', lines: ['Arjuna vows that Jayadratha will fall before the sun sets.', 'Krishna drives the chariot through three formations toward Jayadratha.'] },
    15: { title: 'Drona lays down his arms', lines: ['Word of Ashwatthama, half true, reaches Drona.', 'The teacher lays down his weapons in his chariot, and then he falls.'] },
    16: { title: "Karna's promise", lines: ['Karna leads the Kaurava army and seeks Arjuna across the field.', 'He overcomes Nakula, Sahadeva and Yudhishthira, and lets each go, as he promised Kunti.'] },
    17: { title: 'Karna and Vijaya', lines: ['Karna meets Arjuna with the bow Vijaya, and Shalya drives his chariot.', "The wheel of Karna's chariot sinks into the earth, and there he falls."] },
    18: { title: 'The last day', lines: ['Shalya leads what is left of the Kaurava army and falls before Yudhishthira.', 'Duryodhana hides in a lake until the Pandavas call him out, and he meets Bhima with the mace.'] },
  },
  battleIntros: {
    10: ["Break through Bhishma's shield-bearers and close in on the grandsire.", 'When his guard opens, bring down a rain of arrows.'],
    14: ['The sun is already low, and Jayadratha shelters behind the Kaurava ranks.', 'Reach him and defeat him before sunset.'],
    17: ["Karna waits with Vijaya. Today Krishna holds back the Chakra: this duel is Arjuna's alone.", 'Wear him down with your arrows until his wheel sinks, then strike while it is held. Keep the Brahmastra for the moment the wheel sinks.'],
    18: ['The last day of the war. Three battles await the Pandavas.', 'All three are coming later.'],
  },
  bosses: {
    bhishma: {
      intro: ['Bhishma, the grandsire, stands tall in his chariot.', 'His shield-bearers form a wall around him.'],
      defeat: ['Bhishma falls onto a bed of arrows.', 'There he will wait for the sun to turn north.'],
    },
    jayadratha: {
      intro: ['Jayadratha hides far behind the ranks.', 'The sun keeps sinking.'],
      defeat: ['Jayadratha falls before the sun goes down.', "Arjuna's vow is kept."],
    },
    karna: {
      intro: ['Karna raises Vijaya.', 'The two greatest archers on the field meet at last.'],
      defeat: ['His wheel is held fast by the earth, and Karna falls.', 'Kurukshetra falls silent.'],
    },
  },
  noWebgl: 'This browser cannot show the 3D battlefield. The day cards and their story can still be read.',
  lostContext: 'The battle view was interrupted. Go back to the day list and enter the day again.',
  noscript: 'Loading the game… If it does not appear, enable JavaScript.',
  credits: '3D model credits',
  creditsLabel: '3D model credits',
  creditSource: 'Source',
};

export const WAR_COPY: { id: WarCopy; en: WarCopy } = { id, en };
