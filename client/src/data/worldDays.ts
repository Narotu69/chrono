// World Days: International / UN World Days + Major Global Public Holidays
// Key: "MM-DD"  →  array of { name, emoji, type }

export type WorldDayType = 'un' | 'international' | 'holiday' | 'awareness';

export interface WorldDay {
  name: string;
  emoji: string;
  type: WorldDayType;
}

export const WORLD_DAYS: Record<string, WorldDay[]> = {
  // ── JANUARY ──────────────────────────────────────────────
  '01-01': [
    { name: "New Year's Day", emoji: '🎆', type: 'holiday' },
    { name: 'World Peace Day', emoji: '☮️', type: 'international' },
  ],
  '01-04': [{ name: 'World Braille Day', emoji: '👆', type: 'un' }],
  '01-06': [{ name: 'Guru Gobind Singh Jayanti (India, 2026)', emoji: '🪯', type: 'holiday' }],
  '01-11': [{ name: 'World Human Trafficking Awareness Day', emoji: '🔗', type: 'un' }],
  '01-12': [{ name: 'National Youth Day / Swami Vivekananda Jayanti (India)', emoji: '🧘', type: 'holiday' }],
  '01-13': [{ name: 'Lohri (Punjab & North India)', emoji: '🔥', type: 'holiday' }],
  '01-14': [
    { name: 'World Logic Day', emoji: '🧠', type: 'un' },
    { name: 'Makar Sankranti (India)', emoji: '🪁', type: 'holiday' },
    { name: 'Pongal (Tamil Nadu, India)', emoji: '🍚', type: 'holiday' },
    { name: 'Uttarayan / Kite Festival (Gujarat, India)', emoji: '🪁', type: 'holiday' },
  ],
  '01-15': [{ name: 'Magh Bihu (Assam)', emoji: '🌾', type: 'holiday' }],
  '01-20': [{ name: 'World Religion Day', emoji: '🕌', type: 'international' }],
  '01-23': [
    { name: 'Vasant Panchami / Saraswati Puja (India, 2026)', emoji: '🌼', type: 'holiday' },
    { name: 'Netaji Subhas Chandra Bose Jayanti / Parakram Diwas (India)', emoji: '🎖️', type: 'holiday' },
  ],
  '01-24': [{ name: 'International Day of Education', emoji: '📚', type: 'un' }],
  '01-25': [{ name: 'World Opposite Day', emoji: '🔄', type: 'international' }],
  '01-26': [
    { name: "Australia Day", emoji: '🇦🇺', type: 'holiday' },
    { name: 'Republic Day (India)', emoji: '🇮🇳', type: 'holiday' },
    { name: 'International Customs Day', emoji: '🛃', type: 'international' },
  ],
  '01-27': [{ name: 'International Holocaust Remembrance Day', emoji: '🕯️', type: 'un' }],
  '01-28': [{ name: 'Data Privacy Day', emoji: '🔐', type: 'international' }],

  // ── FEBRUARY ─────────────────────────────────────────────
  '02-02': [{ name: 'World Wetlands Day', emoji: '🌿', type: 'un' }],
  '02-04': [{ name: 'World Cancer Day', emoji: '🎗️', type: 'un' }],
  '02-06': [{ name: 'International Day of Zero Tolerance for FGM', emoji: '🚫', type: 'un' }],
  '02-10': [{ name: 'World Pulses Day', emoji: '🫘', type: 'un' }],
  '02-11': [
    { name: 'International Day of Women and Girls in Science', emoji: '🔬', type: 'un' },
    { name: 'World Day of the Sick', emoji: '🏥', type: 'international' },
  ],
  '02-12': [{ name: 'Darwin Day', emoji: '🦎', type: 'international' }],
  '02-13': [{ name: 'World Radio Day', emoji: '📻', type: 'un' }],
  '02-14': [{ name: "Valentine's Day", emoji: '❤️', type: 'international' }],
  '02-15': [
    { name: 'International Childhood Cancer Day', emoji: '🎀', type: 'international' },
    { name: 'Maha Shivaratri (India, 2026)', emoji: '🕉️', type: 'holiday' },
  ],
  '02-19': [{ name: 'Chhatrapati Shivaji Maharaj Jayanti (Maharashtra)', emoji: '🏰', type: 'holiday' }],
  '02-20': [{ name: 'World Day of Social Justice', emoji: '⚖️', type: 'un' }],
  '02-21': [{ name: 'International Mother Language Day', emoji: '🗣️', type: 'un' }],
  '02-22': [{ name: 'World Thinking Day', emoji: '💭', type: 'international' }],
  '02-28': [{ name: 'National Science Day (India – C.V. Raman Discovery)', emoji: '🔬', type: 'holiday' }],

  // ── MARCH ────────────────────────────────────────────────
  '03-01': [{ name: 'Zero Discrimination Day', emoji: '🟰', type: 'un' }],
  '03-03': [
    { name: 'World Wildlife Day', emoji: '🦁', type: 'un' },
    { name: 'World Hearing Day', emoji: '👂', type: 'un' },
    { name: 'Holika Dahan / Chhoti Holi (India, 2026)', emoji: '🔥', type: 'holiday' },
  ],
  '03-04': [
    { name: 'World Obesity Day', emoji: '🍏', type: 'international' },
    { name: 'Holi – Festival of Colors (India, 2026)', emoji: '🌈', type: 'holiday' },
  ],
  '03-05': [{ name: 'International Day for Disarmament', emoji: '🕊️', type: 'un' }],
  '03-07': [{ name: "World Book Day (UK)", emoji: '📖', type: 'international' }],
  '03-08': [{ name: "International Women's Day", emoji: '♀️', type: 'un' }],
  '03-14': [{ name: 'Pi Day', emoji: '🥧', type: 'international' }],
  '03-15': [{ name: 'World Consumer Rights Day', emoji: '🛒', type: 'international' }],
  '03-17': [{ name: "St. Patrick's Day", emoji: '☘️', type: 'holiday' }],
  '03-19': [
    { name: 'Ugadi / Telugu & Kannada New Year (India, 2026)', emoji: '🌸', type: 'holiday' },
    { name: 'Gudi Padwa / Marathi New Year (India, 2026)', emoji: '🎏', type: 'holiday' },
    { name: 'Cheti Chand / Sindhi New Year (India, 2026)', emoji: '🌺', type: 'holiday' },
    { name: 'Chaitra Navratri Begins (India, 2026)', emoji: '🪔', type: 'holiday' },
  ],
  '03-20': [
    { name: 'International Day of Happiness', emoji: '😊', type: 'un' },
    { name: 'World Sparrow Day', emoji: '🐦', type: 'international' },
    { name: 'First Day of Spring (Northern Hemisphere)', emoji: '🌸', type: 'international' },
    { name: 'Eid ul-Fitr (India, 2026, approx.)', emoji: '🌙', type: 'holiday' },
  ],
  '03-21': [
    { name: 'International Day for the Elimination of Racial Discrimination', emoji: '✊', type: 'un' },
    { name: 'World Down Syndrome Day', emoji: '🧬', type: 'un' },
    { name: 'World Poetry Day', emoji: '📜', type: 'un' },
    { name: 'World Sleep Day', emoji: '😴', type: 'international' },
    { name: 'World Forestry Day', emoji: '🌲', type: 'un' },
  ],
  '03-22': [{ name: 'World Water Day', emoji: '💧', type: 'un' }],
  '03-23': [{ name: 'World Meteorological Day', emoji: '🌤️', type: 'un' }],
  '03-24': [{ name: 'World Tuberculosis Day', emoji: '🫁', type: 'un' }],
  '03-25': [{ name: 'International Day of Remembrance of Victims of Slavery', emoji: '⛓️', type: 'un' }],
  '03-26': [
    { name: 'Bangladesh Independence Day', emoji: '🇧🇩', type: 'holiday' },
    { name: 'Ram Navami (India, 2026)', emoji: '🏹', type: 'holiday' },
  ],
  '03-27': [{ name: 'World Theatre Day', emoji: '🎭', type: 'international' }],
  '03-31': [{ name: 'Mahavir Jayanti (India, 2026)', emoji: '🕉️', type: 'holiday' }],

  // ── APRIL ────────────────────────────────────────────────
  '04-01': [{ name: "April Fools' Day", emoji: '🤡', type: 'international' }],
  '04-02': [
    { name: 'World Autism Awareness Day', emoji: '🧩', type: 'un' },
    { name: 'International Children\'s Book Day', emoji: '📚', type: 'international' },
  ],
  '04-03': [{ name: 'Good Friday (2026)', emoji: '✝️', type: 'holiday' }],
  '04-04': [{ name: 'International Day for Mine Awareness', emoji: '💣', type: 'un' }],
  '04-05': [
    { name: 'International Day of Conscience', emoji: '🧘', type: 'un' },
    { name: 'Easter Sunday (2026)', emoji: '🐣', type: 'holiday' },
    { name: 'National Maritime Day (India)', emoji: '⚓', type: 'holiday' },
  ],
  '04-07': [
    { name: 'World Health Day', emoji: '🏥', type: 'un' },
    { name: 'Rwandan Genocide Remembrance Day', emoji: '🕯️', type: 'un' },
  ],
  '04-11': [{ name: 'World Parkinson\'s Day', emoji: '🎗️', type: 'international' }],
  '04-12': [{ name: 'International Day of Human Space Flight', emoji: '🚀', type: 'un' }],
  '04-14': [
    { name: 'World Chagas Disease Day', emoji: '🦟', type: 'un' },
    { name: 'Baisakhi / Vaisakhi (Punjab, India)', emoji: '🌾', type: 'holiday' },
    { name: 'Dr. Ambedkar Jayanti (India)', emoji: '📖', type: 'holiday' },
    { name: 'Tamil New Year (Puthandu)', emoji: '🌺', type: 'holiday' },
    { name: 'Vishu (Kerala, India)', emoji: '🌸', type: 'holiday' },
  ],
  '04-15': [{ name: 'Bohag Bihu / Rangali Bihu (Assam)', emoji: '🌺', type: 'holiday' }],
  '04-17': [{ name: 'World Haemophilia Day', emoji: '🩸', type: 'international' }],
  '04-18': [{ name: 'International Day for Monuments and Sites', emoji: '🏛️', type: 'un' }],
  '04-20': [{ name: 'Chinese Language Day', emoji: '🈲', type: 'un' }],
  '04-21': [{ name: 'World Creativity and Innovation Day', emoji: '💡', type: 'un' }],
  '04-22': [
    { name: 'Earth Day', emoji: '🌍', type: 'international' },
    { name: 'International Mother Earth Day', emoji: '🌏', type: 'un' },
  ],
  '04-23': [
    { name: 'World Book and Copyright Day', emoji: '📗', type: 'un' },
    { name: 'English Language Day', emoji: '🇬🇧', type: 'un' },
    { name: 'Spanish Language Day', emoji: '🇪🇸', type: 'un' },
  ],
  '04-24': [{ name: 'World Immunization Week starts', emoji: '💉', type: 'un' }],
  '04-25': [
    { name: 'World Malaria Day', emoji: '🦟', type: 'un' },
    { name: 'Anzac Day', emoji: '🌺', type: 'holiday' },
  ],
  '04-26': [{ name: 'World Intellectual Property Day', emoji: '💡', type: 'un' }],
  '04-28': [{ name: 'World Day for Safety and Health at Work', emoji: '🦺', type: 'un' }],
  '04-30': [{ name: 'International Jazz Day', emoji: '🎷', type: 'un' }],

  // ── MAY ──────────────────────────────────────────────────
  '05-01': [
    { name: 'International Workers\' Day (Labour Day)', emoji: '✊', type: 'holiday' },
    { name: 'Global Love Day', emoji: '💛', type: 'international' },
    { name: 'Maharashtra Day / Gujarat Day (India)', emoji: '🇮🇳', type: 'holiday' },
    { name: 'Buddha Purnima / Vesak (India, 2026)', emoji: '☸️', type: 'holiday' },
  ],
  '05-02': [{ name: 'World Tuna Day', emoji: '🐟', type: 'un' }],
  '05-03': [
    { name: 'World Press Freedom Day', emoji: '📰', type: 'un' },
    { name: 'World Asthma Day', emoji: '💨', type: 'international' },
  ],
  '05-04': [{ name: 'Star Wars Day', emoji: '⚔️', type: 'international' }],
  '05-05': [{ name: 'World Hand Hygiene Day', emoji: '🧼', type: 'un' }],
  '05-08': [
    { name: 'World Red Cross and Red Crescent Day', emoji: '🚑', type: 'international' },
    { name: 'V-E Day (Victory in Europe)', emoji: '✌️', type: 'holiday' },
    { name: 'World Ovarian Cancer Day', emoji: '🎗️', type: 'international' },
  ],
  '05-09': [{ name: 'Europe Day', emoji: '🇪🇺', type: 'holiday' }],
  '05-10': [{ name: 'World Lupus Day', emoji: '🦋', type: 'international' }],
  '05-11': [
    { name: 'World Fibromyalgia Day', emoji: '💜', type: 'international' },
    { name: 'National Technology Day (India)', emoji: '💻', type: 'holiday' },
  ],
  '05-15': [
    { name: 'International Day of Families', emoji: '👨‍👩‍👧‍👦', type: 'un' },
    { name: 'International Day of Peace Nurses', emoji: '🏥', type: 'international' },
  ],
  '05-16': [{ name: 'International Day of Living Together in Peace', emoji: '🕊️', type: 'un' }],
  '05-17': [
    { name: 'World Telecommunication and Information Society Day', emoji: '📡', type: 'un' },
    { name: 'International Day Against Homophobia, Transphobia, and Biphobia', emoji: '🏳️‍🌈', type: 'international' },
    { name: 'World Hypertension Day', emoji: '❤️', type: 'international' },
  ],
  '05-18': [
    { name: 'World AIDS Vaccine Day', emoji: '💉', type: 'international' },
    { name: 'International Museum Day', emoji: '🏛️', type: 'international' },
  ],
  '05-20': [
    { name: 'World Bee Day', emoji: '🐝', type: 'un' },
    { name: 'World Metrology Day', emoji: '📏', type: 'international' },
  ],
  '05-21': [
    { name: 'World Cultural Diversity Day', emoji: '🌈', type: 'un' },
    { name: 'International Tea Day', emoji: '🍵', type: 'un' },
  ],
  '05-22': [{ name: 'International Day for Biological Diversity', emoji: '🌿', type: 'un' }],
  '05-23': [{ name: 'World Turtle Day', emoji: '🐢', type: 'international' }],
  '05-25': [
    { name: 'Africa Day', emoji: '🌍', type: 'international' },
    { name: 'Geek Pride Day', emoji: '🤓', type: 'international' },
  ],
  '05-27': [{ name: 'Eid ul-Adha / Bakrid (India, 2026, approx.)', emoji: '🕌', type: 'holiday' }],
  '05-29': [{ name: 'International Day of UN Peacekeepers', emoji: '🪖', type: 'un' }],
  '05-31': [{ name: 'World No Tobacco Day', emoji: '🚭', type: 'un' }],

  // ── JUNE ─────────────────────────────────────────────────
  '06-01': [
    { name: "International Children's Day", emoji: '👶', type: 'international' },
    { name: 'World Milk Day', emoji: '🥛', type: 'un' },
    { name: 'Global Day of Parents', emoji: '👨‍👩‍👧', type: 'un' },
  ],
  '06-02': [{ name: 'World Bicycle Day', emoji: '🚲', type: 'un' }],
  '06-03': [{ name: 'World Bicycle Day', emoji: '🚲', type: 'un' }],
  '06-04': [{ name: 'International Day of Innocent Children Victims of Aggression', emoji: '☮️', type: 'un' }],
  '06-05': [
    { name: 'World Environment Day', emoji: '🌱', type: 'un' },
    { name: 'World Ocean Day (alt)', emoji: '🌊', type: 'international' },
  ],
  '06-06': [{ name: 'D-Day Anniversary', emoji: '🪖', type: 'holiday' }],
  '06-07': [{ name: 'World Food Safety Day', emoji: '🍽️', type: 'un' }],
  '06-08': [
    { name: 'World Oceans Day', emoji: '🌊', type: 'un' },
    { name: 'World Brain Tumor Day', emoji: '🧠', type: 'international' },
  ],
  '06-12': [{ name: 'World Day Against Child Labour', emoji: '🚸', type: 'un' }],
  '06-13': [{ name: 'International Albinism Awareness Day', emoji: '🦋', type: 'un' }],
  '06-14': [
    { name: 'World Blood Donor Day', emoji: '🩸', type: 'un' },
    { name: 'Flag Day (USA)', emoji: '🇺🇸', type: 'holiday' },
  ],
  '06-15': [{ name: 'World Elder Abuse Awareness Day', emoji: '👴', type: 'un' }],
  '06-16': [{ name: 'International Day of the African Child', emoji: '🌍', type: 'un' }],
  '06-17': [
    { name: 'World Day to Combat Desertification', emoji: '🏜️', type: 'un' },
    { name: 'Germany Unity Prep Day', emoji: '🇩🇪', type: 'international' },
  ],
  '06-18': [{ name: 'Sustainable Gastronomy Day', emoji: '🍴', type: 'un' }],
  '06-19': [
    { name: 'World Sickle Cell Day', emoji: '🩸', type: 'un' },
    { name: 'Juneteenth (USA)', emoji: '🗽', type: 'holiday' },
  ],
  '06-20': [{ name: 'World Refugee Day', emoji: '🏕️', type: 'un' }],
  '06-21': [
    { name: 'International Day of Yoga', emoji: '🧘', type: 'un' },
    { name: 'World Music Day', emoji: '🎵', type: 'international' },
    { name: 'First Day of Summer (Northern Hemisphere)', emoji: '☀️', type: 'international' },
  ],
  '06-23': [
    { name: 'United Nations Public Service Day', emoji: '🏛️', type: 'un' },
    { name: 'International Widow\'s Day', emoji: '💐', type: 'un' },
    { name: 'International Olympic Day', emoji: '🏅', type: 'international' },
  ],
  '06-25': [{ name: 'Day of the Seafarer', emoji: '⚓', type: 'un' }],
  '06-26': [
    { name: 'International Day Against Drug Abuse', emoji: '🚫', type: 'un' },
    { name: 'UN Charter Day', emoji: '🇺🇳', type: 'un' },
  ],
  '06-27': [
    { name: 'Micro-, Small and Medium Enterprises Day', emoji: '🏪', type: 'un' },
    { name: 'Islamic New Year / Muharram 1 AH 1448 (India, 2026, approx.)', emoji: '🕌', type: 'holiday' },
  ],
  '06-28': [{ name: 'Pride Day (Stonewall Anniversary)', emoji: '🏳️‍🌈', type: 'international' }],
  '06-29': [{ name: 'International Day of the Tropics', emoji: '🌴', type: 'un' }],
  '06-30': [{ name: 'International Asteroid Day', emoji: '☄️', type: 'un' }],

  // ── JULY ─────────────────────────────────────────────────
  '07-01': [
    { name: 'Canada Day', emoji: '🇨🇦', type: 'holiday' },
    { name: 'International Joke Day', emoji: '😂', type: 'international' },
    { name: "National Doctors' Day (India)", emoji: '🩺', type: 'holiday' },
  ],
  '07-02': [{ name: 'World UFO Day', emoji: '🛸', type: 'international' }],
  '07-04': [
    { name: 'Independence Day (USA)', emoji: '🇺🇸', type: 'holiday' },
    { name: 'International Day of Cooperatives', emoji: '🤝', type: 'un' },
  ],
  '07-06': [{ name: 'Ashura / Youm-e-Ashura (India, 2026, approx.)', emoji: '🕌', type: 'holiday' }],
  '07-07': [{ name: 'World Chocolate Day', emoji: '🍫', type: 'international' }],
  '07-11': [{ name: 'World Population Day', emoji: '🌐', type: 'un' }],
  '07-12': [{ name: 'World Simplicity Day', emoji: '🌿', type: 'international' }],
  '07-13': [{ name: 'Guru Purnima (India, 2026)', emoji: '🌕', type: 'holiday' }],
  '07-14': [{ name: "Bastille Day (France)", emoji: '🇫🇷', type: 'holiday' }],
  '07-15': [{ name: 'World Youth Skills Day', emoji: '🎓', type: 'un' }],
  '07-16': [{ name: 'Rath Yatra (Puri, India, 2026)', emoji: '🛕', type: 'holiday' }],
  '07-17': [
    { name: 'World Day for International Justice', emoji: '⚖️', type: 'un' },
    { name: 'World Emoji Day', emoji: '😀', type: 'international' },
  ],
  '07-18': [{ name: 'Nelson Mandela International Day', emoji: '✊', type: 'un' }],
  '07-20': [{ name: 'Moon Day (Apollo 11 Landing)', emoji: '🌕', type: 'international' }],
  '07-22': [{ name: 'World Brain Day', emoji: '🧠', type: 'international' }],
  '07-25': [{ name: 'World Drowning Prevention Day', emoji: '🏊', type: 'un' }],
  '07-26': [{ name: 'Disability Independence Day (USA ADA)', emoji: '♿', type: 'holiday' }],
  '07-28': [
    { name: 'World Hepatitis Day', emoji: '🏥', type: 'un' },
    { name: 'Peru Independence Day', emoji: '🇵🇪', type: 'holiday' },
  ],
  '07-30': [
    { name: 'International Day of Friendship', emoji: '🤝', type: 'un' },
    { name: 'World Day Against Trafficking in Persons', emoji: '🔗', type: 'un' },
  ],

  // ── AUGUST ───────────────────────────────────────────────
  '08-01': [
    { name: 'World Lung Cancer Day', emoji: '🫁', type: 'international' },
    { name: 'Swiss National Day', emoji: '🇨🇭', type: 'holiday' },
  ],
  '08-06': [{ name: 'Hiroshima Peace Memorial Day', emoji: '🕊️', type: 'international' }],
  '08-07': [
    { name: 'Purple Heart Day (USA)', emoji: '💜', type: 'holiday' },
    { name: 'National Handloom Day (India)', emoji: '🧵', type: 'holiday' },
  ],
  '08-09': [
    { name: 'International Day of the World\'s Indigenous Peoples', emoji: '🪶', type: 'un' },
    { name: 'Nagasaki Peace Memorial Day', emoji: '🕊️', type: 'international' },
    { name: 'National Women\'s Day (South Africa)', emoji: '♀️', type: 'holiday' },
    { name: 'Quit India Movement Anniversary (India)', emoji: '🇮🇳', type: 'holiday' },
  ],
  '08-12': [
    { name: 'International Youth Day', emoji: '🧑', type: 'un' },
    { name: 'World Elephant Day', emoji: '🐘', type: 'international' },
    { name: 'Hariyali Teej (India, 2026)', emoji: '🌿', type: 'holiday' },
  ],
  '08-13': [{ name: 'International Left-Handers Day', emoji: '🖐️', type: 'international' }],
  '08-15': [
    { name: 'India Independence Day', emoji: '🇮🇳', type: 'holiday' },
    { name: 'South Korea Liberation Day', emoji: '🇰🇷', type: 'holiday' },
    { name: 'World Humanitarian Day', emoji: '❤️', type: 'un' },
  ],
  '08-17': [{ name: 'Navroz / Parsi New Year (India)', emoji: '🎊', type: 'holiday' }],
  '08-18': [{ name: 'Nag Panchami (India, 2026)', emoji: '🐍', type: 'holiday' }],
  '08-19': [{ name: 'World Humanitarian Day', emoji: '🌍', type: 'un' }],
  '08-20': [{ name: 'World Mosquito Day', emoji: '🦟', type: 'international' }],
  '08-21': [{ name: 'World Senior Citizen\'s Day', emoji: '👴', type: 'un' }],
  '08-23': [{ name: 'International Day for the Remembrance of the Slave Trade', emoji: '⛓️', type: 'un' }],
  '08-26': [{ name: "Women's Equality Day (USA)", emoji: '♀️', type: 'holiday' }],
  '08-28': [{ name: 'Raksha Bandhan (India, 2026)', emoji: '🪢', type: 'holiday' }],
  '08-29': [
    { name: 'International Day Against Nuclear Tests', emoji: '☢️', type: 'un' },
    { name: 'National Sports Day / Major Dhyan Chand Jayanti (India)', emoji: '🏑', type: 'holiday' },
  ],
  '08-31': [
    { name: 'Malaysia Independence Day', emoji: '🇲🇾', type: 'holiday' },
    { name: 'International Overdose Awareness Day', emoji: '💜', type: 'international' },
  ],

  // ── SEPTEMBER ────────────────────────────────────────────
  '09-01': [
    { name: 'World Letter Writing Day', emoji: '✉️', type: 'international' },
    { name: 'Onam – Thiruonam / Kerala Harvest Festival (2026)', emoji: '🌸', type: 'holiday' },
  ],
  '09-02': [{ name: 'V-J Day (Japan Surrender WWII)', emoji: '✌️', type: 'holiday' }],
  '09-03': [{ name: 'Ganesh Chaturthi (India, 2026)', emoji: '🐘', type: 'holiday' }],
  '09-04': [{ name: 'Janmashtami (India, 2026)', emoji: '🦚', type: 'holiday' }],
  '09-05': [
    { name: 'International Day of Charity', emoji: '💝', type: 'un' },
    { name: "Teachers' Day (India) / Dr. Sarvepalli Radhakrishnan Jayanti", emoji: '📚', type: 'holiday' },
  ],
  '09-06': [{ name: 'Read a Book Day', emoji: '📖', type: 'international' }],
  '09-07': [{ name: 'Brazil Independence Day', emoji: '🇧🇷', type: 'holiday' }],
  '09-08': [
    { name: 'International Literacy Day', emoji: '📚', type: 'un' },
    { name: 'World Physical Therapy Day', emoji: '💪', type: 'international' },
  ],
  '09-09': [{ name: 'World First Aid Day', emoji: '🩺', type: 'international' }],
  '09-10': [{ name: 'World Suicide Prevention Day', emoji: '💛', type: 'international' }],
  '09-11': [{ name: '9/11 Remembrance Day', emoji: '🕯️', type: 'holiday' }],
  '09-12': [{ name: 'United Nations Day for South-South Cooperation', emoji: '🤝', type: 'un' }],
  '09-13': [{ name: 'World Sepsis Day', emoji: '🏥', type: 'international' }],
  '09-15': [
    { name: 'International Day of Democracy', emoji: '🗳️', type: 'un' },
    { name: 'World Lymphoma Awareness Day', emoji: '🎗️', type: 'international' },
  ],
  '09-16': [{ name: 'International Day for the Preservation of the Ozone Layer', emoji: '🌤️', type: 'un' }],
  '09-17': [{ name: 'World Patient Safety Day', emoji: '🏥', type: 'un' }],
  '09-18': [{ name: 'International Equal Pay Day', emoji: '💰', type: 'un' }],
  '09-19': [{ name: 'International Talk Like a Pirate Day', emoji: '🏴‍☠️', type: 'international' }],
  '09-20': [{ name: 'World Children\'s Day (Germany)', emoji: '🧒', type: 'holiday' }],
  '09-21': [
    { name: 'International Day of Peace', emoji: '☮️', type: 'un' },
    { name: 'World Alzheimer\'s Day', emoji: '🧠', type: 'international' },
  ],
  '09-22': [
    { name: 'First Day of Autumn (Northern Hemisphere)', emoji: '🍂', type: 'international' },
    { name: 'World Rhino Day', emoji: '🦏', type: 'international' },
    { name: 'World Car-Free Day', emoji: '🚶', type: 'international' },
  ],
  '09-23': [{ name: 'International Day of Sign Languages', emoji: '🤟', type: 'un' }],
  '09-25': [{ name: 'World Pharmacist Day', emoji: '💊', type: 'international' }],
  '09-26': [{ name: 'European Day of Languages', emoji: '🗺️', type: 'international' }],
  '09-27': [{ name: 'World Tourism Day', emoji: '✈️', type: 'un' }],
  '09-28': [
    { name: 'World Rabies Day', emoji: '🐕', type: 'international' },
    { name: 'International Right to Know Day', emoji: '📜', type: 'international' },
  ],
  '09-29': [
    { name: 'World Heart Day', emoji: '❤️', type: 'un' },
    { name: 'World Rivers Day', emoji: '🏞️', type: 'international' },
  ],
  '09-30': [{ name: 'International Translation Day', emoji: '🌐', type: 'un' }],

  // ── OCTOBER ──────────────────────────────────────────────
  '10-01': [
    { name: 'International Day of Older Persons', emoji: '👴', type: 'un' },
    { name: 'World Vegetarian Day', emoji: '🥗', type: 'international' },
    { name: 'China National Day', emoji: '🇨🇳', type: 'holiday' },
  ],
  '10-02': [
    { name: 'World Habitat Day', emoji: '🏘️', type: 'un' },
    { name: 'World Farm Animals Day', emoji: '🐄', type: 'international' },
    { name: 'Gandhi Jayanti (India)', emoji: '🇮🇳', type: 'holiday' },
    { name: 'International Day of Non-Violence', emoji: '☮️', type: 'un' },
  ],
  '10-03': [{ name: 'German Unity Day', emoji: '🇩🇪', type: 'holiday' }],
  '10-04': [{ name: 'World Animal Day', emoji: '🐾', type: 'international' }],
  '10-05': [{ name: 'World Teachers\' Day', emoji: '👩‍🏫', type: 'un' }],
  '10-06': [{ name: 'World Cerebral Palsy Day', emoji: '🎗️', type: 'international' }],
  '10-07': [{ name: 'World Habitat Day', emoji: '🏠', type: 'un' }],
  '10-08': [{ name: 'World Sight Day', emoji: '👁️', type: 'un' }],
  '10-09': [
    { name: 'World Post Day', emoji: '📮', type: 'un' },
    { name: 'Hangul Day (South Korea)', emoji: '🇰🇷', type: 'holiday' },
  ],
  '10-10': [
    { name: 'World Mental Health Day', emoji: '🧠', type: 'un' },
    { name: 'World Homeless Day', emoji: '🏚️', type: 'international' },
    { name: 'Navratri Begins (India, 2026)', emoji: '🪔', type: 'holiday' },
  ],

  '10-11': [{ name: 'International Day of the Girl Child', emoji: '👧', type: 'un' }],
  '10-12': [
    { name: 'World Arthritis Day', emoji: '🦴', type: 'international' },
    { name: 'Columbus Day / Indigenous Peoples\' Day (USA)', emoji: '🌍', type: 'holiday' },
    { name: 'Spain National Day', emoji: '🇪🇸', type: 'holiday' },
  ],
  '10-13': [{ name: 'International Day for Disaster Risk Reduction', emoji: '⚠️', type: 'un' }],
  '10-14': [{ name: 'World Standards Day', emoji: '📏', type: 'international' }],
  '10-15': [
    { name: 'International Day of Rural Women', emoji: '👩‍🌾', type: 'un' },
    { name: 'Global Handwashing Day', emoji: '🙌', type: 'un' },
  ],
  '10-16': [{ name: 'World Food Day', emoji: '🍲', type: 'un' }],
  '10-17': [{ name: 'International Day for the Eradication of Poverty', emoji: '🏚️', type: 'un' }],
  '10-19': [{ name: 'Navratri Ends / Dussehra / Vijayadashami (India, 2026)', emoji: '🏹', type: 'holiday' }],
  '10-20': [{ name: 'World Statistics Day', emoji: '📊', type: 'un' }],
  '10-22': [{ name: 'International Stuttering Awareness Day', emoji: '🗣️', type: 'international' }],
  '10-24': [
    { name: 'United Nations Day', emoji: '🇺🇳', type: 'un' },
    { name: 'World Development Information Day', emoji: '📡', type: 'un' },
    { name: 'World Polio Day', emoji: '💉', type: 'international' },
  ],
  '10-26': [{ name: 'World Tripe Day', emoji: '🍖', type: 'international' }],
  '10-27': [{ name: 'World Audio-Visual Heritage Day', emoji: '🎬', type: 'un' }],
  '10-28': [{ name: 'Checklist Day', emoji: '✅', type: 'international' }],
  '10-29': [{ name: 'World Stroke Day', emoji: '🏥', type: 'international' }],
  '10-30': [{ name: 'Karwa Chauth (India, 2026)', emoji: '🌕', type: 'holiday' }],
  '10-31': [
    { name: 'Halloween', emoji: '🎃', type: 'holiday' },
    { name: 'World Cities Day', emoji: '🏙️', type: 'un' },
    { name: 'Rashtriya Ekta Diwas / National Unity Day (Sardar Patel Jayanti, India)', emoji: '🤝', type: 'holiday' },
  ],

  // ── NOVEMBER ─────────────────────────────────────────────
  '11-01': [
    { name: "All Saints' Day", emoji: '😇', type: 'holiday' },
    { name: 'World Vegan Day', emoji: '🌱', type: 'international' },
  ],
  '11-02': [{ name: "All Souls' Day / Day of the Dead", emoji: '💀', type: 'holiday' }],
  '11-05': [
    { name: 'Guy Fawkes Night (UK)', emoji: '🎆', type: 'holiday' },
    { name: 'World Tsunami Awareness Day', emoji: '🌊', type: 'un' },
  ],
  '11-06': [
    { name: 'International Day for Preventing the Exploitation of the Environment in War', emoji: '🌿', type: 'un' },
    { name: 'Dhanteras / Dhantrayodashi (India, 2026)', emoji: '🪙', type: 'holiday' },
  ],
  '11-07': [
    { name: 'World Cancer Awareness Day', emoji: '🎗️', type: 'international' },
    { name: "Marie Curie's Birthday", emoji: '⚗️', type: 'international' },
    { name: 'Naraka Chaturdashi / Choti Diwali (India, 2026)', emoji: '🪔', type: 'holiday' },
  ],
  '11-08': [
    { name: 'World Radiography Day', emoji: '🩻', type: 'international' },
    { name: 'Diwali – Festival of Lights (India, 2026)', emoji: '🪔', type: 'holiday' },
  ],
  '11-09': [{ name: 'Govardhan Puja (India, 2026)', emoji: '🐄', type: 'holiday' }],
  '11-10': [
    { name: 'World Science Day for Peace and Development', emoji: '🔭', type: 'un' },
    { name: 'Sesame Street Day', emoji: '🐤', type: 'international' },
    { name: 'Bhai Dooj (India, 2026)', emoji: '👫', type: 'holiday' },
  ],
  '11-11': [
    { name: 'Armistice / Veterans Day / Remembrance Day', emoji: '🎖️', type: 'holiday' },
    { name: 'Singles\' Day (China)', emoji: '💝', type: 'international' },
  ],
  '11-12': [
    { name: 'World Pneumonia Day', emoji: '🫁', type: 'international' },
    { name: 'Milad-un-Nabi / Eid-e-Milad (India, 2026, approx.)', emoji: '🌙', type: 'holiday' },
  ],
  '11-13': [{ name: 'World Kindness Day', emoji: '🤲', type: 'international' }],
  '11-14': [
    { name: 'World Diabetes Day', emoji: '🩸', type: 'un' },
    { name: "Children's Day (India) – Nehru Jayanti", emoji: '🇮🇳', type: 'holiday' },
    { name: 'Chhath Puja – Sandhya Arghya / Sunset Offering (India, 2026)', emoji: '🌅', type: 'holiday' },
  ],
  '11-15': [{ name: 'World Recycling Day', emoji: '♻️', type: 'international' }],
  '11-16': [
    { name: 'International Day for Tolerance', emoji: '🤝', type: 'un' },
    { name: 'International Day for Road Traffic Victims', emoji: '🚗', type: 'un' },
  ],
  '11-17': [
    { name: 'International Students\' Day', emoji: '🎓', type: 'international' },
    { name: 'World Prematurity Day', emoji: '👶', type: 'international' },
    { name: 'International Day of Epilepsy', emoji: '💜', type: 'international' },
  ],
  '11-19': [
    { name: "World Toilet Day", emoji: '🚽', type: 'un' },
    { name: "International Men's Day", emoji: '♂️', type: 'international' },
  ],
  '11-20': [
    { name: "Universal Children's Day", emoji: '🧒', type: 'un' },
    { name: 'Africa Industrialization Day', emoji: '🏭', type: 'un' },
    { name: "Transgender Day of Remembrance", emoji: '⚧️', type: 'international' },
  ],
  '11-21': [
    { name: 'World Television Day', emoji: '📺', type: 'un' },
    { name: 'World Fisheries Day', emoji: '🐠', type: 'international' },
  ],
  '11-24': [{ name: 'Guru Nanak Jayanti / Gurpurab (India, 2026)', emoji: '🪯', type: 'holiday' }],
  '11-25': [{ name: 'International Day for the Elimination of Violence Against Women', emoji: '🔴', type: 'un' }],
  '11-26': [{ name: 'Constitution Day (Samvidhan Divas, India)', emoji: '📜', type: 'holiday' }],
  '11-29': [{ name: 'International Day of Solidarity with the Palestinian People', emoji: '🕊️', type: 'un' }],
  '11-30': [{ name: "St. Andrew's Day (Scotland)", emoji: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', type: 'holiday' }],

  // ── DECEMBER ─────────────────────────────────────────────
  '12-01': [
    { name: 'World AIDS Day', emoji: '🎗️', type: 'un' },
    { name: 'World Children\'s Day (Germany alt)', emoji: '🧒', type: 'international' },
  ],
  '12-02': [
    { name: 'International Day for the Abolition of Slavery', emoji: '⛓️', type: 'un' },
    { name: 'UAE National Day', emoji: '🇦🇪', type: 'holiday' },
  ],
  '12-03': [
    { name: 'International Day of Persons with Disabilities', emoji: '♿', type: 'un' },
    { name: 'World Disability Day', emoji: '🧩', type: 'international' },
  ],
  '12-04': [{ name: 'International Day of Banks', emoji: '🏦', type: 'un' }],
  '12-05': [
    { name: 'International Volunteer Day', emoji: '🤝', type: 'un' },
    { name: 'World Soil Day', emoji: '🌱', type: 'un' },
  ],
  '12-07': [
    { name: 'International Civil Aviation Day', emoji: '✈️', type: 'un' },
    { name: 'Pearl Harbor Remembrance Day', emoji: '🕯️', type: 'holiday' },
  ],
  '12-09': [
    { name: 'International Day of Commemoration and Dignity of Victims of Genocide', emoji: '🕯️', type: 'un' },
    { name: 'International Anti-Corruption Day', emoji: '🚫', type: 'un' },
  ],
  '12-10': [
    { name: 'Human Rights Day', emoji: '✊', type: 'un' },
    { name: 'Nobel Prize Award Ceremony', emoji: '🏅', type: 'international' },
  ],
  '12-11': [{ name: 'International Mountain Day', emoji: '⛰️', type: 'un' }],
  '12-12': [{ name: 'International Day of Neutrality', emoji: '🕊️', type: 'un' }],
  '12-13': [{ name: 'World Day to Combat Desertification', emoji: '🏜️', type: 'international' }],
  '12-14': [{ name: 'World Energy Conservation Day', emoji: '⚡', type: 'international' }],
  '12-16': [
    { name: 'Bangladesh Victory Day', emoji: '🇧🇩', type: 'holiday' },
    { name: 'Vijay Diwas – 1971 War Victory (India)', emoji: '🎖️', type: 'holiday' },
  ],
  '12-18': [
    { name: 'International Migrants Day', emoji: '🌍', type: 'un' },
    { name: 'Arabic Language Day', emoji: '🕌', type: 'un' },
  ],
  '12-19': [{ name: 'UN South-South Cooperation Day', emoji: '🌐', type: 'un' }],
  '12-20': [{ name: 'International Human Solidarity Day', emoji: '🤝', type: 'un' }],
  '12-21': [
    { name: 'First Day of Winter (Northern Hemisphere)', emoji: '❄️', type: 'international' },
    { name: 'World Basketball Day', emoji: '🏀', type: 'un' },
  ],
  '12-22': [{ name: 'National Mathematics Day / Ramanujan Jayanti (India)', emoji: '🔢', type: 'holiday' }],
  '12-23': [{ name: "National Farmers' Day / Kisan Diwas (India)", emoji: '🌾', type: 'holiday' }],
  '12-24': [{ name: 'Christmas Eve', emoji: '🎄', type: 'holiday' }],
  '12-25': [
    { name: 'Christmas Day', emoji: '🎅', type: 'holiday' },
  ],
  '12-26': [{ name: 'Boxing Day', emoji: '🎁', type: 'holiday' }],
  '12-27': [{ name: 'World Tourism Day (alt)', emoji: '✈️', type: 'international' }],
  '12-28': [{ name: 'Proclamation of Republic Day (Taiwan)', emoji: '🇹🇼', type: 'holiday' }],
  '12-31': [
    { name: "New Year's Eve", emoji: '🎉', type: 'holiday' },
  ],
};

/**
 * Get world days for a specific date.
 */
export function getWorldDaysForDate(date: Date): WorldDay[] {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return WORLD_DAYS[`${mm}-${dd}`] ?? [];
}

/**
 * Get all world days for a given month (as a map of day-number → WorldDay[]).
 */
export function getWorldDaysForMonth(year: number, month: number): Map<number, WorldDay[]> {
  const result = new Map<number, WorldDay[]>();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    const days = WORLD_DAYS[`${mm}-${dd}`];
    if (days && days.length > 0) result.set(d, days);
  }
  return result;
}
