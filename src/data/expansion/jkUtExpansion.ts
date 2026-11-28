import { CompactQuestion } from '../../types/exam';

/**
 * J&K UT Special Expansion (+60 Questions: 20 Easy, 20 Medium, 20 Hard)
 * Rebalances the official 10-question J&K UT section in every mock test (2 new Qs/test)
 * toward underrepresented syllabus areas: Indus Waters Treaty, RTI Act & Reorganisation Governance,
 * Means of Transport & Tunnels/USBRL, Crops/Horticulture/GI Tags/Economy, Abbreviations, Personalities, & Current Events.
 */

export const EXPANSION_JK_UT_EASY: CompactQuestion[] = [
  // Test 1 (+2)
  [
    'Indus Waters Treaty',
    'direct',
    'Completed in 2024 along the Ravi River near Kathua–Pathankot, which multipurpose dam project allows Punjab and Jammu & Kashmir to harness Eastern River irrigation and hydel power?',
    ['Shahpurkandi Dam Project', 'Uri-II Hydel Project', 'Lower Jhelum Barrage', 'Nimoo Bazgo Dam'],
    0,
    'Under the Indus Waters Treaty, waters of the three Eastern Rivers (Ravi, Beas, Sutlej) are allocated exclusively to India; completion of the Shahpurkandi Barrage downstream of Ranjit Sagar Dam enables J&K (Kathua–Samba) and Punjab to stop unutilized Ravi flow from crossing the border. Uri-II and Lower Jhelum sit on the Jhelum, while Nimoo Bazgo is on the Indus in Ladakh. Revision Recap: Eastern Rivers = Ravi, Beas, Sutlej; Shahpurkandi Dam harnesses Ravi waters for J&K and Punjab.',
  ],
  [
    'Means of Transport',
    'direct',
    'Which twin-tube highway tunnel on NH-44 bypasses steep snowbound Patnitop stretches between Chenani and Nashri in Jammu & Kashmir?',
    ['Dr. Syama Prasad Mookerjee Tunnel', 'Atal Rohtang Tunnel', 'Zojila Tunnel', 'Sela Tunnel'],
    0,
    'Formerly called the Chenani–Nashri Tunnel (~9.28 km, opened 2017), it was renamed after Dr. Syama Prasad Mookerjee and connects Udhampur and Ramban districts all-weather. Atal Tunnel is in Himachal Pradesh, Zojila links Sonamarg–Drass, and Sela Tunnel is in Arunachal Pradesh. Revision Recap: Chenani–Nashri = Dr. Syama Prasad Mookerjee Tunnel on NH-44.',
  ],

  // Test 2 (+2)
  [
    'RTI & Governance',
    'direct',
    'Under Section 7(1) of the Right to Information Act, 2005 applicable across Jammu & Kashmir, within how many days must a Public Information Officer normally supply requested information?',
    [
      '30 days (48 hours if life or liberty is concerned)',
      '90 days (15 days for emergency petitions)',
      '7 days uniformly across all departments',
      '180 days excluding public holidays',
    ],
    0,
    'Section 7(1) of the Central RTI Act, 2005 (extended to J&K post-Reorganisation) mandates that a Public Information Officer furnish requested information within 30 days—and within 48 hours whenever the request concerns a person’s life or liberty. An extra 5 days is allowed if routed via an Assistant PIO. Revision Recap: Standard RTI reply deadline = 30 days; Life/Liberty = 48 hours.',
  ],
  [
    'Crops & GI Tags',
    'direct',
    'Which delicate hand-spun woollen shawl craft from Kathua district earned a separate Geographical Indication (GI) tag in 2023 alongside Basohli folk painting?',
    ['Basohli Pashmina', 'Muga Silk', 'Kullu Tweed', 'Chanderi Brocade'],
    0,
    'Kathua’s centuries-old Basohli Pashmina (hand-woven from fine Changthangi fleece) and vibrant miniature Basohli Painting both earned GI recognition in 2023. Muga Silk is GI-tagged in Assam, Kullu shawl in Himachal Pradesh, and Chanderi in Madhya Pradesh. Revision Recap: Basohli Pashmina & Basohli Painting = Kathua (Jammu division GI tags).',
  ],

  // Test 3 (+2)
  [
    'Abbreviations',
    'direct',
    'In Jammu & Kashmir’s flagship all-weather railway infrastructure project connecting Katra to Banihal, what does the acronym "USBRL" expand to?',
    [
      'Udhampur–Srinagar–Baramulla Rail Link',
      'Union State Border Road Logistics',
      'Upper Sindh Basin Reservoir Line',
      'Urban Suburban Bus Rapid Link',
    ],
    0,
    'USBRL stands for Udhampur–Srinagar–Baramulla Rail Link, a 272-km national railway project cutting across the Pir Panjal and Chenab gorge to connect Kashmir Valley seamlessly with the Indian railway network. The other expansions are distractors. Revision Recap: USBRL = Udhampur–Srinagar–Baramulla Rail Link.',
  ],
  [
    'Famous Personalities',
    'direct',
    'Which Jammu-born Santoor maestro received the Padma Vibhushan for elevating the hundred-string Kashmiri Santoor onto international classical concert stages?',
    ['Pandit Shivkumar Sharma', 'Ustad Amjad Ali Khan', 'Pandit Hariprasad Chaurasia', 'Ustad Bismillah Khan'],
    0,
    'Born in Jammu in 1938, Pandit Shivkumar Sharma adapted the traditional Kashmiri folk Santoor into a solo Hindustani classical concert instrument and was honoured with the Padma Shri and Padma Vibhushan. Ustad Amjad Ali Khan is a Sarod virtuoso, Pandit Hariprasad Chaurasia plays the Bansuri flute, and Ustad Bismillah Khan mastered the Shehnai. Revision Recap: Jammu-born Padma Vibhushan Santoor legend = Pandit Shivkumar Sharma.',
  ],

  // Test 4 (+2)
  [
    'Means of Transport',
    'direct',
    'Built along the USBRL corridor across Reasi district, which iconic railway arch bridge stands as the world’s highest railway bridge above the river bed?',
    ['Chenab Rail Bridge', 'Anji Khad Cable-Stayed Bridge', 'Bogibeel Bridge', 'Pamban Bridge'],
    0,
    'Standing 359 metres above the Chenab river near Kauri/Bakkal in Reasi district, the 1,315-metre steel arch Chenab Rail Bridge surpasses the Eiffel Tower in height. Anji Khad is India’s first cable-stayed railway bridge nearby on USBRL, Bogibeel spans the Brahmaputra in Assam, and Pamban crosses the sea in Tamil Nadu. Revision Recap: Chenab Rail Bridge (359 m, Reasi) = world’s highest railway arch bridge.',
  ],
  [
    'Indus Waters Treaty',
    'direct',
    'Which 1,000-MW hydroelectric project under construction on the Marusudar River (a major Chenab tributary in Kishtwar) will become Jammu & Kashmir’s largest hydel station upon completion?',
    ['Pakal Dul Hydroelectric Project', 'Lower Jhelum Hydel Project', 'Sewa-II Hydel Project', 'Stakna Hydel Project'],
    0,
    'Pakal Dul (1,000 MW), developed by Chenab Valley Power Projects (CVPPPL) across the Marusudar River in Kishtwar, features a 167-m high concrete-face rockfill dam. Lower Jhelum (105 MW) lies on the Jhelum in Baramulla, Sewa-II (120 MW) lies on the Sewa tributary of Ravi in Kathua, and Stakna lies on the Indus in Ladakh. Revision Recap: Pakal Dul (1,000 MW, Marusudar River, Kishtwar) = J&K’s largest upcoming hydel plant.',
  ],

  // Test 5 (+2)
  [
    'Crops & Economy',
    'direct',
    'Which districts in Jammu & Kashmir are world-famous for producing GI-tagged "Kala Zeera" (wild black cumin) and high-grade Bhaderwah Rajmash?',
    ['Doda and Kishtwar (Chenab Valley region)', 'Samba and Kathua plains', 'Ganderbal and Bandipora', 'Kupwara and Baramulla'],
    0,
    'Bhaderwah (Doda) and Kishtwar/Paddar in the Chenab Valley are renowned for GI-tagged Bhaderwah Rajmash (red kidney beans) and highland Kala Zeera / saffron (Kishtwar). Samba/Kathua are Kandi/plain agricultural zones, while the northern Kashmir districts specialize in apples and walnuts. Revision Recap: Bhaderwah Rajmash & Kishtwar Saffron = Chenab Valley GI specialties.',
  ],
  [
    'Abbreviations',
    'direct',
    'In Jammu & Kashmir’s renewable energy sector (promoting solar micro-grids and rooftop installations across off-grid blocks), what does "JAKEDA" stand for?',
    [
      'Jammu and Kashmir Energy Development Agency',
      'Jammu and Kashmir Engineering & Dam Authority',
      'Joint Agriculture & Kisan Extension Directorate',
      'Jammu Kashmir Electronics Dispatch Association',
    ],
    0,
    'JAKEDA (under the UT Department of Science & Technology) stands for Jammu and Kashmir Energy Development Agency, nodal agency for solar parks, PM-KUSUM solar pumps, and micro-hydel schemes across J&K. Revision Recap: JAKEDA = Jammu & Kashmir Energy Development Agency.',
  ],

  // Test 6 (+2)
  [
    'RTI & Governance',
    'direct',
    'Under the three-tier Panchayati Raj system operationalized in Jammu & Kashmir UT with direct maiden elections in late 2020, what is the district-level apex elected body called?',
    [
      'District Development Council (DDC)',
      'Zila Khadi Advisory Board',
      'Tahsildar Welfare Tribunal',
      'Cantonment Revenue Assembly',
    ],
    0,
    'Following the 2020 amendment to the J&K Panchayati Raj Act, 1989, J&K operationalized all three tiers—Halqa Panchayat (village), Block Development Council (block), and District Development Council (DDC, 14 directly elected seats per district). The other three names are distractors. Revision Recap: J&K 3-tier Panchayati Raj = Halqa Panchayat -> Block Development Council (BDC) -> District Development Council (DDC).',
  ],
  [
    'J&K Current Events',
    'direct',
    'In 2023–2024, which traditional woollen winter garment and Basohli folk art form from Jammu & Kashmir earned Geographical Indication (GI) recognition to boost artisan exports?',
    [
      'Basohli Pashmina / Basohli Painting (Kathua) and Kashmiri Mushqbudji rice',
      'Chanderi Silk and Madhubani Painting',
      'Kanjeevaram Silk and Warli Painting',
      'Muga Silk and Patachitra Painting',
    ],
    0,
    'In 2023, Kathua’s Basohli Painting became the first independent GI-tagged handicraft from Jammu division, joined by Basohli Pashmina, Anantnag’s fragrant Mushqbudji rice, Rajouri Chikri woodcraft, and Udhampur Kaladi. Chanderi/Madhubani, Kanjeevaram/Warli, and Muga/Patachitra belong to MP/Bihar, TN/Maharashtra, and Assam/Odisha respectively. Revision Recap: Basohli Painting & Pashmina (Kathua) + Mushqbudji Rice (Anantnag) = J&K GI tags.',
  ],

  // Test 7 (+2)
  [
    'Means of Transport',
    'direct',
    'Renamed in honour of an army officer who made the supreme sacrifice in Pampore (2016), which Northern Railway station on the Jammu–Katra corridor is officially known as Shaheed Captain Tushar Mahajan Station?',
    ['Udhampur Railway Station', 'Banihal Railway Station', 'Anantnag Railway Station', 'Baramulla Railway Station'],
    0,
    'In September 2023, Northern Railway officially renamed Udhampur Railway Station as Martyr Captain Tushar Mahajan (MCTM) Railway Station in tribute to the Jammu-born officer martyred during the 2016 Pampore counter-terror operation. Revision Recap: Udhampur Station = Martyr Captain Tushar Mahajan (MCTM) Railway Station.',
  ],
  [
    'Hydroelectric Power & Economy',
    'direct',
    'What does the abbreviation "JKSPDC", the UT-owned corporation managing Baglihar and Lower Jhelum hydroelectric plants, stand for?',
    [
      'Jammu & Kashmir State Power Development Corporation',
      'Jammu & Kashmir Solar Panel Distribution Council',
      'Joint Kashmir Sub-station Planning & Design Centre',
      'Jammu Kashmir State Petroleum Depot Company',
    ],
    0,
    'JKSPDC (incorporated in 1995) stands for Jammu & Kashmir State Power Development Corporation, operating flagship UT-sector hydro assets including Baglihar I & II (900 MW) and Lower Jhelum (105 MW). Revision Recap: JKSPDC = J&K State Power Development Corporation.',
  ],

  // Test 8 (+2)
  [
    'Famous Personalities',
    'direct',
    'Who was the first Chief Minister of the erstwhile State of Jammu & Kashmir after the title changed from "Prime Minister" (Wazir-e-Azam) in March 1965?',
    ['Ghulam Mohammed Sadiq', 'Sheikh Mohammad Abdullah', 'Bakshi Ghulam Mohammad', 'Mehr Chand Mahajan'],
    0,
    'Following the Sixth Amendment to the J&K Constitution in 1965 replacing Sadr-e-Riyasat/Prime Minister with Governor/Chief Minister, Ghulam Mohammed Sadiq became J&K’s first Chief Minister (having taken office as PM in 1964). Sheikh Abdullah and Bakshi Ghulam Mohammad served earlier as Prime Ministers, while Mehr Chand Mahajan served briefly as PM in 1947–48 and later Chief Justice of India. Revision Recap: First CM of J&K (1965) = Ghulam Mohammed Sadiq.',
  ],
  [
    'Indus Waters Treaty',
    'direct',
    'Where is the Permanent Indus Commission (comprising one Commissioner each from India and Pakistan) mandated to meet annually under the Indus Waters Treaty?',
    [
      'Alternately in India and Pakistan at least once a year',
      'Exclusively inside the UN headquarters in Geneva every five years',
      'Only at the Baglihar dam powerhouse once a decade',
      'Exclusively in London under British Admiralty supervision',
    ],
    0,
    'Article VIII of the Indus Waters Treaty establishes a Permanent Indus Commission that must meet regularly at least once a year, alternating between India and Pakistan, to exchange hydrological data and resolve technical queries. Revision Recap: Permanent Indus Commission meets annually alternating between India and Pakistan.',
  ],

  // Test 9 (+2)
  [
    'Crops & Climate',
    'direct',
    'In Kashmir’s traditional agricultural calendar, during which season are Kharif crops such as paddy (rice) and maize primarily sown and harvested?',
    [
      'Sown in spring/early summer (May–June) and harvested in autumn (September–October)',
      'Sown in peak winter (January) and harvested in March',
      'Sown in late October and harvested under January snow',
      'Grown exclusively inside heated greenhouses in December',
    ],
    0,
    'Kharif crops (paddy, maize, pulses) are sown with warm spring/summer snowmelt-fed moisture (May–June) and harvested before frost in autumn (September–October), whereas Rabi crops (wheat, mustard, oats) are winter crops harvested in spring/early summer. Revision Recap: Kharif = Summer-Autumn (Rice/Maize); Rabi = Winter-Spring (Wheat/Mustard).',
  ],
  [
    'J&K Current Events',
    'direct',
    'Following the first UT-era Jammu & Kashmir Legislative Assembly elections held in September–October 2024, who took oath as the first Chief Minister of the Union Territory of J&K?',
    ['Omar Abdullah', 'Manoj Sinha', 'Farooq Abdullah', 'Kavinder Gupta'],
    0,
    'Omar Abdullah was sworn in as the first Chief Minister of the Union Territory of Jammu & Kashmir on 16 October 2024 after the 2024 Assembly elections, while Manoj Sinha serves as Lieutenant Governor. Farooq Abdullah is former CM of the erstwhile state and Kavinder Gupta served earlier as Deputy CM. Revision Recap: First CM of J&K UT (Oct 2024) = Omar Abdullah; LG = Manoj Sinha.',
  ],

  // Test 10 (+2)
  [
    'Means of Transport',
    'direct',
    'Which newly operational 8.45-km twin-tube railway/road pass tunnel beneath the Banihal-Qazigund corridor serves road commuters on NH-44 as the Navyug Tunnel?',
    [
      'Qazigund–Banihal Road Tunnel (Navyug Tunnel)',
      'Z-Morh Tunnel near Gagangir',
      'Pir Panjal Railway Tunnel (T-80)',
      'Nandni Tunnel series near Jammu',
    ],
    0,
    'The 8.45-km Qazigund–Banihal Navyug Tunnel (opened 2021) bypasses the older avalanche-prone Jawahar Tunnel at lower elevation, shortening the Jammu–Srinagar drive significantly. Z-Morh connects Gagangir–Sonamarg, Pir Panjal T-80 is the 11.2-km rail tunnel, and Nandni tunnels lie between Jammu and Udhampur. Revision Recap: Navyug Tunnel = 8.45 km Qazigund–Banihal NH-44 road tunnel.',
  ],
  [
    'Abbreviations',
    'direct',
    'What does "SKUAST", the twin agricultural and veterinary universities headquartered at Shalimar (Srinagar) and Chatha (Jammu), stand for?',
    [
      'Sher-e-Kashmir University of Agricultural Sciences and Technology',
      'State Knowledge Union of Alpine Soil & Timber',
      'Sub-Himalayan Kendriya University of Arts & Sports Training',
      'Srinagar Kashmir Urban Administration & Sewerage Trust',
    ],
    0,
    'SKUAST stands for Sher-e-Kashmir University of Agricultural Sciences and Technology (established in 1982 and bifurcated into SKUAST-Kashmir at Shalimar and SKUAST-Jammu at Chatha), driving saffron, apple rootstock, and livestock research. Revision Recap: SKUAST-K (Srinagar) and SKUAST-J (Jammu) = J&K Agricultural Universities.',
  ],
];

export const EXPANSION_JK_UT_MEDIUM: CompactQuestion[] = [
  // Test 1 (+2)
  [
    'Indus Waters Treaty',
    'direct',
    'How does the Indus Waters Treaty classify India’s right to generate electricity on the Western Rivers (Jhelum, Chenab, Indus)?',
    [
      'Permits run-of-the-river hydroelectric plants without creating large live-storage reservoirs for consumptive diversion',
      'Prohibits building any hydroelectric turbine whatsoever on Western Rivers',
      'Grants unlimited multi-year reservoir storage on Jhelum and Chenab without design sharing',
      'Restricts generation solely to solar panels floating on Wular Lake',
    ],
    0,
    'Annexure D of the Indus Waters Treaty allows India unrestricted run-of-the-river hydro power (such as Baglihar, Dul Hasti, Kishanganga, Salal, Uri) subject to pondage and spillway design norms, while prohibiting large live consumptive storage beyond specified treaty limits. Revision Recap: India enjoys run-of-the-river hydro generation rights on Western Rivers under Annexure D.',
  ],
  [
    'Means of Transport',
    'direct',
    'Which engineering distinction belongs to the Anji Khad Bridge constructed between Katra and Reasi along the USBRL alignment?',
    [
      'India’s first cable-stayed railway bridge spanning a deep Himalayan gorge',
      'India’s longest subterranean metro tunnel beneath Dal Lake',
      'Asia’s widest four-lane wooden suspension bridge on the Ravi',
      'J&K’s first floating pontoon bridge across Wular Lake',
    ],
    0,
    'Spanning the Anji river (a tributary of the Chenab) near Katra, the 725.5-metre Anji Khad Bridge is Indian Railways’ first cable-stayed bridge anchored by a single 193-metre asymmetric pylon and 96 stay cables. Revision Recap: Chenab Bridge = world’s highest steel arch rail bridge; Anji Khad = India’s first cable-stayed railway bridge.',
  ],

  // Test 2 (+2)
  [
    'RTI & Governance',
    'direct',
    'Under Section 24 of the Central RTI Act, 2005 applicable in J&K UT, intelligence and security organizations listed in the Second Schedule are exempt EXCEPT regarding allegations of:',
    [
      'Corruption and human rights violations',
      'Routine annual uniform procurement tenders',
      'Daily weather forecasts from meteorological stations',
      'Public bus timetables operated by JKRTC',
    ],
    0,
    'Section 24(1) exempts listed intelligence/security bodies (e.g., IB, RAW, BSF, CRPF) from general disclosure, yet explicitly mandates disclosure (subject to Central Information Commission approval for human rights cases) when the request pertains to allegations of corruption or human rights violations. Revision Recap: Section 24 RTI exception = Corruption & Human Rights violations.',
  ],
  [
    'Crops & GI Tags',
    'direct',
    'In addition to Pampore’s saffron, which aromatic short-grain heritage rice grown in Anantnag’s Sagam-Panzgam belt received a GI tag in 2023?',
    ['Mushqbudji rice', 'Basmati 370 (RS Pura alone)', 'Kala Namak (UP)', 'Joha rice (Assam)'],
    0,
    'Mushqbudji is a prized aromatic, short bold-grain Kashmiri rice cultivated in upper Anantnag/Budgam pockets (especially Sagam belt) awarded GI protection in 2023. RS Pura is renowned for Jammu Basmati, Kala Namak belongs to UP, and Joha belongs to Assam. Revision Recap: Mushqbudji (GI rice) = Anantnag; RS Pura = Jammu Basmati.',
  ],

  // Test 3 (+2)
  [
    'Reorganisation & Governance',
    'direct',
    'How many reserved seats for Scheduled Tribes (ST) and Scheduled Castes (SC) respectively were demarcated in the 90-seat J&K UT Legislative Assembly by the 2022 Delimitation Commission?',
    ['9 ST seats and 7 SC seats', '4 ST seats and 12 SC seats', '15 ST seats and 2 SC seats', 'Zero ST seats and 10 SC seats'],
    0,
    'For the first time in J&K’s electoral history, the 2022 Delimitation Commission reserved 9 Assembly constituencies for Scheduled Tribes (Gujjar, Bakarwal, Gaddi, Sippi communities—6 in Jammu division, 3 in Kashmir division) alongside 7 constituencies reserved for Scheduled Castes (all in Jammu division). Revision Recap: J&K UT 90-seat Assembly reservations = 9 ST + 7 SC.',
  ],
  [
    'Famous Personalities',
    'direct',
    'Which renowned Kashmiri Dogri writer and poetess won the Padma Shri and Sahitya Akademi Award, celebrated for works like "Meri Kavita Mere Geet"?',
    ['Padma Sachdev', 'Dina Nath Nadim', 'Rahman Rahi', 'Prof. Shiv Kumar Sharma'],
    0,
    'Padma Sachdev (1940–2021) was the pioneering modern poetess of Dogri, winning the Sahitya Akademi Award in 1971 for "Meri Kavita Mere Geet" and Padma Shri in 2001. Dina Nath Nadim and Rahman Rahi were stalwarts of modern Kashmiri poetry (Rahi won Jnanpith), while Pandit Shiv Kumar Sharma was the legendary Santoor maestro from Jammu. Revision Recap: Padma Sachdev = Dogri poetess ("Meri Kavita Mere Geet"); Rahman Rahi = first Kashmiri Jnanpith winner.',
  ],

  // Test 4 (+2)
  [
    'Means of Transport',
    'direct',
    'Opened in early 2025, the 6.5-km Sonamarg (Z-Morh) Tunnel on NH-1 improves all-weather connectivity between which two points in Ganderbal district?',
    [
      'Gagangir and Sonamarg',
      'Udhampur and Patnitop',
      'Kishtwar and Sinthan Top',
      'Uri and Baramulla',
    ],
    0,
    'The Z-Morh (Sonamarg) Tunnel bypasses avalanche-prone Z-shaped hairpins between Gagangir and Sonamarg on the Srinagar–Leh highway (NH-1), keeping Sonamarg accessible year-round ahead of the adjacent 13-km Zojila Tunnel linking Sonamarg to Drass/Kargil. Revision Recap: Z-Morh Tunnel = Gagangir–Sonamarg; Zojila Tunnel = Sonamarg–Drass/Ladakh.',
  ],
  [
    'Indus Waters Treaty',
    'direct',
    'Which hydroelectric dispute involving an inter-tributary diversion from the Kishenganga (Neelum) river to the Bonar-Madmati nallah into Wular Lake was resolved largely in India’s favour by the Permanent Court of Arbitration in 2013?',
    [
      'Kishanganga Hydroelectric Project (330 MW, Bandipora)',
      'Salal Hydroelectric Project (Reasi)',
      'Dul Hasti Hydroelectric Project (Kishtwar)',
      'Uri-II Hydroelectric Project (Baramulla)',
    ],
    0,
    'The 2013 Hague Permanent Court of Arbitration award affirmed India’s right to divert Kishenganga waters for power generation under the treaty while maintaining a minimum environmental downstream flow (9 cumecs). Salal, Dul Hasti, and Uri lie on Chenab/Jhelum without inter-tributary diversion disputes of that type. Revision Recap: Kishanganga HEP (330 MW, Bandipora) = 2013 Hague PCA environmental-flow ruling.',
  ],

  // Test 5 (+2)
  [
    'Economy & Horticulture',
    'direct',
    'Roughly what share of India’s total domestic apple and walnut production originates from the Union Territory of Jammu & Kashmir?',
    [
      'Over 75% of India’s apples and more than 90% of its walnuts',
      'Less than 10% of India’s apples and 15% of its walnuts',
      'About 35% of India’s apples and zero walnuts',
      'Exactly 50% of India’s coffee and rubber output',
    ],
    0,
    'Horticulture is the backbone of J&K’s rural economy: J&K produces roughly 75–78% of India’s apples (led by Baramulla/Sopore, Shopian, Pulwama, Kulgam) and ~90%+ of India’s walnuts. Coffee and rubber are southern tropical plantation crops. Revision Recap: J&K produces ~75%+ of India’s apples and ~90%+ of its walnuts.',
  ],
  [
    'Abbreviations',
    'direct',
    'In urban and environmental management of Srinagar’s iconic waterbodies, what does "LCMA" (which succeeded LAWDA) stand for?',
    [
      'Lake Conservation and Management Authority',
      'Ladakh Canal Monitoring Agency',
      'Lower Chenab Mining Authority',
      'Local Civil Municipal Association',
    ],
    0,
    'The erstwhile Lakes and Waterways Development Authority (LAWDA) was reconstituted as the J&K Lake Conservation and Management Authority (LCMA) to spearhead Dal and Nigeen Lake desilting, sewerage interception, and shoreline preservation. Revision Recap: LCMA = Lake Conservation and Management Authority (Dal & Nigeen lakes).',
  ],

  // Test 6 (+2)
  [
    'RTI & Governance',
    'direct',
    'If a Public Information Officer in Jammu & Kashmir fails to provide information within 30 days or denies a request unlawfully under the RTI Act 2005, what is the first appellate remedy and deadline for the citizen?',
    [
      'First Appeal to the designated First Appellate Authority (senior officer within the same department) within 30 days',
      'Direct writ petition solely before the International Court of Justice',
      'Second Appeal to the District Panchayat Sarpanch within 7 days',
      'Filing a fresh criminal FIR at the local traffic booth',
    ],
    0,
    'Under Section 19(1) of the RTI Act 2005, an aggrieved applicant files a First Appeal within 30 days to the departmental First Appellate Authority (FAA); only thereafter does a Second Appeal under Section 19(3) lie before the Central Information Commission within 90 days. Revision Recap: RTI Escalation = PIO (30 days) -> FAA (within 30 days) -> CIC (within 90 days).',
  ],
  [
    'J&K Current Events',
    'direct',
    'Why was the historic "Darbar Move"—the biannual shifting of civil secretariat offices and physical records between Srinagar and Jammu—formally discontinued in 2021?',
    [
      'Transition to digitized e-Office governance saved roughly ₹200 crore annually while keeping both Jammu and Srinagar secretariats functional year-round',
      'Because rail tracks between Jammu and Srinagar were dismantled permanently',
      'Because Supreme Court banned all civil administration inside Jammu',
      'To relocate the UT secretariat permanently to Leh',
    ],
    0,
    'Full adoption of the e-Office digital paperless suite enabled both Civil Secretariats (Jammu and Srinagar) to operate simultaneously 12 months a year, ending the 149-year-old biannual truck convoy and saving ~₹200 crore/year. Revision Recap: e-Office digitization enabled ending the 149-year Darbar Move in 2021.',
  ],

  // Test 7 (+2)
  [
    'Means of Transport',
    'direct',
    'Constructed on the Katra–Banihal section of USBRL, the 11.215-km Pir Panjal Railway Tunnel (T-80) connects which two stations across the Pir Panjal range?',
    [
      'Banihal and Qazigund',
      'Jammu Tawi and Samba',
      'Katra and Reasi',
      'Baramulla and Sopore',
    ],
    0,
    'Opened in 2013, the 11.215-km Pir Panjal Railway Tunnel (Tunnel T-80) cuts straight through the Pir Panjal ridge between Banihal (Ramban) and Hillar/Qazigund (Anantnag), reducing that crossing from 35 km by mountain road to 11 km by rail. Revision Recap: Pir Panjal Rail Tunnel (T-80, 11.2 km) links Banihal and Qazigund.',
  ],
  [
    'Hydroelectric Power & Economy',
    'direct',
    'Which 1,000-MW hydroelectric project under construction on the Marusudar river (a major right-bank tributary of the Chenab in Kishtwar district) is being developed by Chenab Valley Power Projects Pvt. Ltd. (CVPPPL)?',
    ['Pakal Dul Hydroelectric Project', 'Uri-I Hydroelectric Project', 'Lower Jhelum Project', 'Nimoo Bazgo Project'],
    0,
    'Pakal Dul (1,000 MW, located on the Marusudar river near Kishtwar alongside Kiru 624 MW and Kwar 540 MW) is J&K’s largest under-construction storage-backed project via CVPPPL (NHPC + JKSPDC joint venture). Uri-I and Lower Jhelum are on Jhelum, while Nimoo Bazgo is on Indus in Leh. Revision Recap: Kishtwar’s Marusudar/Chenab CVPPPL trio = Pakal Dul (1000 MW), Kiru (624 MW), Kwar (540 MW).',
  ],

  // Test 8 (+2)
  [
    'Famous Personalities',
    'direct',
    'Which legendary Kashmiri literary titan won India’s highest literary honour, the Jnanpith Award (2007, awarded for the year 2004), becoming the first Kashmiri-language author to receive it?',
    ['Prof. Rahman Rahi', 'G. M. Mehjoor', 'Zinda Kaul (Masterji)', 'Rasul Mir'],
    0,
    'Abdur Rahman Rahi (1925–2023) became the first Kashmiri writer to win the Jnanpith Award (for his poetic works including "Siyah Rood Jaren Manz"). Peerzada Ghulam Ahmad Mehjoor and Zinda Kaul were pioneering modern poets (Zinda Kaul won the first Kashmiri Sahitya Akademi Award in 1956), and Rasul Mir was a 19th-century romantic poet. Revision Recap: First Kashmiri Jnanpith = Rahman Rahi; First Kashmiri Sahitya Akademi = Zinda Kaul.',
  ],
  [
    'Indus Waters Treaty',
    'direct',
    'Which three major Indian hydroelectric dams on the Eastern Rivers (Ravi, Beas, Sutlej) harness India’s unrestricted treaty allocation under the 1960 Indus Waters Treaty?',
    [
      'Ranjit Sagar (Ravi), Pong (Beas), and Bhakra (Sutlej)',
      'Baglihar (Chenab), Uri (Jhelum), and Nimoo Bazgo (Indus)',
      'Tehri (Bhagirathi), Hirakud (Mahanadi), and Nagarjuna Sagar (Krishna)',
      'Sardar Sarovar (Narmada), Koyna (Koyna), and Idukki (Periyar)',
    ],
    0,
    'India’s Eastern River storage infrastructure comprises Ranjit Sagar / Thein Dam (on Ravi bordering Kathua–Pathankot), Pong & Pandoh Dams (on Beas), and Bhakra–Nangal (on Sutlej). Baglihar/Uri/Nimoo Bazgo lie on Western Rivers, while the remaining dams are in peninsular/central basins. Revision Recap: Eastern River treaty dams = Ranjit Sagar (Ravi), Pong (Beas), Bhakra (Sutlej).',
  ],

  // Test 9 (+2)
  [
    'Crops & GI Tags',
    'direct',
    'Which delicate, high-value handicraft from Jammu division—distinct from Kashmiri needlework—features fine carved floral motifs on pale, close-grained wood from Rajouri district and earned GI status in 2023?',
    ['Rajouri Chikri Woodcraft', 'Khatamband ceiling work', 'Sozni embroidery', 'Paper-mâché (Naqashi)'],
    0,
    'Rajouri Chikri Woodcraft (carved from dense, honey-pale Chikri boxwood found in Rajouri’s Thanamandi hills into spoons, combs, and decorative ware) received GI certification in 2023. Khatamband, Sozni, and Paper-mâché are Kashmir Valley crafts. Revision Recap: Rajouri Chikri Woodcraft + Udhampur Kaladi + Ramban Sulai Honey = Jammu GI products.',
  ],
  [
    'J&K Current Events',
    'direct',
    'Under the J&K Police and UT disaster-response modernization drive, which emergency helpline number unifies Police, Fire, and Ambulance dispatch across Jammu & Kashmir?',
    ['112 (Emergency Response Support System — ERSS)', '1099', '1818', '1444'],
    0,
    'Dial 112 (ERSS) integrates Police (formerly 100), Fire (101), Ambulance (108), and Women/Disaster alerts into a single GIS-enabled response control room across J&K UT. Revision Recap: Unified Emergency Helpline across India & J&K = 112 (ERSS).',
  ],

  // Test 10 (+2)
  [
    'Means of Transport',
    'direct',
    'Why was the newly launched Katra–Srinagar Vande Bharat Express semi-high-speed train specially engineered for Jammu & Kashmir compared to standard plain-route rakes?',
    [
      'Equipped with heated windshields, insulated water/bio-toilet tanks, and snow-clearance skirts for sub-zero Himalayan winters',
      'Powered strictly by coal-fired steam boilers across the Pir Panjal',
      'Built without any brakes to descend steep grades faster',
      'Designed exclusively to float across Dal Lake embankments',
    ],
    0,
    'Special winterized Vande Bharat rakes built at ICF for USBRL incorporate silicone heating pads for water tanks/valves, heated driver windshields against frost/snow, and sub-zero battery insulation. Revision Recap: USBRL Vande Bharat rakes feature anti-freeze heating for sub-zero Kashmir winters.',
  ],
  [
    'Abbreviations',
    'direct',
    'In Jammu & Kashmir public works and village connectivity projects, what does "PMGSY", responsible for paving thousands of kilometres of all-weather rural roads across hilly panchayats, stand for?',
    [
      'Pradhan Mantri Gram Sadak Yojana',
      'Prime Minister Geo-Survey Mapping System',
      'Public Mountain Guard & Security Yard',
      'Provincial Municipal Goods Storage Yojana',
    ],
    0,
    'PMGSY stands for Pradhan Mantri Gram Sadak Yojana, which has connected thousands of previously isolated habitations in Doda, Kishtwar, Kupwara, Rajouri, and Poonch to all-weather blacktopped roads. Revision Recap: PMGSY = Pradhan Mantri Gram Sadak Yojana (all-weather rural connectivity).',
  ],
];

export const EXPANSION_JK_UT_HARD: CompactQuestion[] = [
  // Test 1 (+2)
  [
    'Indus Waters Treaty',
    'statement',
    'Evaluate the following statutory and technical provisions of the Indus Waters Treaty (1960):',
    ['Only one', 'Only two', 'All three', 'None'],
    1,
    'Statements 1 and 3 are accurate: Article III restricts India’s consumptive use on the Western Rivers to domestic, non-consumptive, agricultural (capped acreage), and run-of-the-river hydroelectric generation under Annexure D, while Article IX provides a three-tier dispute ladder (Permanent Indus Commission -> Neutral Expert for technical differences -> Court of Arbitration for legal disputes). Statement 2 is false because the treaty sets NO expiration date or unilateral termination clause, requiring mutual consent or renegotiation (India invoked Article XII(3) notices in 2023–2024 seeking modification, not automatic expiry). Revision Recap: IWT 1960 has no sunset clause; Article IX dispute tiers = Commission -> Neutral Expert -> Court of Arbitration.',
    [
      '1. Under Article III and Annexure D, India may construct run-of-the-river hydroelectric plants on the Chenab and Jhelum subject to pondage and design-data sharing norms.',
      '2. The Indus Waters Treaty contained an automatic 60-year sunset clause causing all provisions to lapse automatically in September 2020.',
      '3. Article IX distinguishes technical "differences" (resolved by a Neutral Expert) from formal "disputes" (referred to a seven-member Court of Arbitration).',
    ],
  ],
  [
    'RTI & Reorganisation Governance',
    'direct',
    'Under the Jammu and Kashmir Reorganisation Act, 2019 (Section 14 & Section 53), how does the UT of Jammu & Kashmir differ constitutionally from the UT of Puducherry versus the UT of Ladakh?',
    [
      'J&K UT follows Article 239A (with a Legislative Assembly & Council of Ministers capped at 10% of Assembly strength), whereas Ladakh is a UT without a legislature',
      'Ladakh has a 100-member Legislative Assembly while J&K has none',
      'J&K retains its own separate Constitution and separate Ranbir Penal Code forever',
      'Both J&K and Ladakh share a joint High Court located in Chandigarh',
    ],
    0,
    'Section 13 applies Article 239A (the Puducherry model) to J&K UT with a Legislative Assembly and a Council of Ministers capped at 10% of total Assembly members (Section 53), while Ladakh has no legislature; Section 95–96 replaced RPC with IPC/CrPC (now BNS/BNSS) and continued the common High Court of J&K and Ladakh. Revision Recap: J&K UT = Article 239A model (with Assembly, 10% CoM cap); Ladakh = UT without legislature; Common HC = High Court of J&K and Ladakh.',
  ],

  // Test 2 (+2)
  [
    'Means of Transport & Tunnels',
    'match',
    'Match each landmark Jammu & Kashmir transport engineering asset with its exact district location / corridor:',
    ['A-3, B-1, C-4, D-2', 'A-1, B-3, C-2, D-4', 'A-3, B-4, C-1, D-2', 'A-2, B-1, C-4, D-3'],
    0,
    'Chenab Rail Bridge (A-3) spans the Chenab gorge at Bakkal–Kauri in Reasi district; Dr. Syama Prasad Mookerjee Tunnel (B-1) connects Chenani (Udhampur) to Nashri (Ramban); Z-Morh / Sonamarg Tunnel (C-4) connects Gagangir to Sonamarg in Ganderbal district; Pir Panjal Railway Tunnel T-80 (D-2) links Banihal to Qazigund across Ramban–Anantnag. Revision Recap: Map key J&K tunnels and rail bridges accurately by district.',
    undefined,
    {
      listITitle: 'Transport Infrastructure',
      listIITitle: 'Corridor / District',
      pairs: [
        { leftLabel: 'A', leftText: 'Chenab Rail Arch Bridge (359 m)', rightLabel: '1', rightText: 'Chenani (Udhampur) – Nashri (Ramban) on NH-44' },
        { leftLabel: 'B', leftText: 'Dr. Syama Prasad Mookerjee Tunnel', rightLabel: '2', rightText: 'Banihal – Qazigund USBRL Rail Link' },
        { leftLabel: 'C', leftText: 'Z-Morh (Sonamarg) Tunnel', rightLabel: '3', rightText: 'Bakkal – Kauri in Reasi District' },
        { leftLabel: 'D', leftText: 'Pir Panjal Tunnel (T-80)', rightLabel: '4', rightText: 'Gagangir – Sonamarg in Ganderbal District' },
      ],
    },
  ],
  [
    'Crops, GI Tags & Economy',
    'incorrect',
    'Identify the single INCORRECT claim regarding Jammu & Kashmir’s GI-tagged agricultural/handicraft heritage and horticulture economy:',
    [
      'Pampore saffron is harvested exclusively inside flooded rice paddies at sea-level elevation.',
      'Ramban Sulai honey derives its distinctive pale clarity from wild white-flowered Sulai (Plectranthus rugosus) shrubs.',
      'Udhampur Kaladi is a dense, pan-seared fermented cheese traditionally prepared from raw cow or buffalo milk by Gujjar/local herders.',
      'Kani shawls woven in Kanihama (Budgam) employ small wooden bobbins called "tujis" rather than embroidery needles.',
    ],
    0,
    'Kashmir Saffron is NEVER grown in flooded paddies—it thrives strictly on well-drained, dry elevated Karewa (lacustrine alluvial) plateaus at ~1,600 m altitude around Pampore (Pulwama) and Kishtwar; excess standing water rots saffron corms. The facts on Ramban Sulai honey, Udhampur Kaladi cheese, and Kanihama Kani wooden-bobbin weaving are completely true. Revision Recap: Saffron thrives on well-drained Karewa plateaus (~1,600 m), NOT flooded paddy fields.',
  ],

  // Test 3 (+2)
  [
    'RTI & Governance',
    'statement',
    'Examine the following statements regarding the Right to Information framework in Jammu & Kashmir UT:',
    ['Only one', 'Only two', 'All three', 'None'],
    2,
    'All three statements are accurate: the J&K Reorganisation (Removal of Difficulties) / Adaptation orders abolished the erstwhile J&K State Information Commission and brought UT authorities under the Central Information Commission; Section 4(1)(b) obligates proactive suo-motu disclosure of budgets, manuals, and directories; and Section 20 empowers the CIC to impose penalties of ₹250/day up to ₹25,000 on erring PIOs for malafide refusal or unreasonable delay. Revision Recap: RTI Act 2005 penalty = ₹250/day capped at ₹25,000; Section 4 = suo-motu proactive disclosure.',
    [
      '1. Post-reorganization, second appeals against UT departments of Jammu & Kashmir lie before the Central Information Commission (CIC).',
      '2. Section 4 of the RTI Act, 2005 requires public authorities to proactively publish organizational directories, budgets, and norm manuals.',
      '3. Under Section 20, the Information Commission can fine a defaulting PIO ₹250 per day of delay up to a maximum of ₹25,000.',
    ],
  ],
  [
    'Famous Personalities',
    'match',
    'Match each eminent personality of Jammu & Kashmir with their defining historical, literary, or judicial contribution:',
    ['A-2, B-4, C-1, D-3', 'A-4, B-2, C-3, D-1', 'A-2, B-1, C-4, D-3', 'A-3, B-4, C-1, D-2'],
    0,
    'Pandit Shiv Kumar Sharma (A-2) elevated the Kashmiri folk Santoor onto the global Hindustani classical stage; Justice Mehr Chand Mahajan (B-4) served as J&K PM (1947–48) and 3rd Chief Justice of India; Brig. Rajinder Singh (C-1) earned the first Maha Vir Chakra (posthumous) defending Uri–Baramulla in Oct 1947; Habba Khatoon (D-3) pioneered romantic Kashmiri "Lol" lyrics in the 16th century. Revision Recap: Know J&K’s foundational judicial, military, musical, and literary figures.',
    undefined,
    {
      listITitle: 'Personality',
      listIITitle: 'Defining Contribution',
      pairs: [
        { leftLabel: 'A', leftText: 'Pt. Shiv Kumar Sharma', rightLabel: '1', rightText: 'First Maha Vir Chakra (1947) — "Saviour of Kashmir"' },
        { leftLabel: 'B', leftText: 'Justice Mehr Chand Mahajan', rightLabel: '2', rightText: 'Elevated Santoor to classical concert stage' },
        { leftLabel: 'C', leftText: 'Brig. Rajinder Singh', rightLabel: '3', rightText: '16th-century Kashmiri "Lol" poetess (Nightingale)' },
        { leftLabel: 'D', leftText: 'Habba Khatoon', rightLabel: '4', rightText: '3rd Chief Justice of India & 1947 J&K Prime Minister' },
      ],
    },
  ],

  // Test 4 (+2)
  [
    'Indus Waters Treaty',
    'direct',
    'Which hydro-engineering distinction explains the central controversy surrounding the 850-MW Ratle Hydroelectric Project on the Chenab river in Kishtwar district under the Indus Waters Treaty?',
    [
      'Objections regarding pondage volume, spillway gate placement (submerged vs ungated), and freeboard height under Annexure D run-of-the-river criteria',
      'Use of nuclear reactors inside the dam powerhouse',
      'Diverting the entire Chenab river directly into the Bay of Bengal',
      'Operating thermal coal turbines directly along the Line of Control',
    ],
    0,
    'Both Kishanganga and Ratle technical queries revolve around Annexure D engineering parameters—specifically maximum pondage, intake depth, spillway orifice vs surface design, and freeboard allowances—designed to prevent sudden artificial flood/drought manipulation. The remaining options are fabrications. Revision Recap: Kishanganga & Ratle treaty disputes center on Annexure D pondage, intake, and spillway geometry.',
  ],
  [
    'J&K Current Events',
    'direct',
    'Which major constitutional bench verdict delivered by a five-judge Supreme Court bench on 11 December 2023 upheld the Union Government’s 2019 abrogation of Article 370?',
    [
      'Held that Article 370 was a temporary transitional provision and J&K retained no internal sovereignty after acceding to India, while directing restoration of statehood and assembly polls',
      'Struck down the J&K Reorganisation Act 2019 in full and reinstated the Sadar-e-Riyasat office',
      'Transferred Ladakh to Himachal Pradesh and Jammu to Punjab',
      'Ruled that the Indian Constitution applies to J&K only during emergencies',
    ],
    0,
    'In *In Re: Article 370 of the Constitution* (11 Dec 2023), a 5-judge Constitution Bench unanimously held Article 370 was temporary, upheld CO 272/273’s effect of applying the entire Indian Constitution to J&K, upheld Ladakh’s carving out as a UT, noted the Solicitor General’s assurance on restoring J&K statehood, and directed ECI to conduct Assembly elections by Sept 2024. Revision Recap: 11 Dec 2023 SC 5-judge bench upheld abrogation of Article 370 as a temporary provision.',
  ],

  // Test 5 (+2)
  [
    'Abbreviations & Institutions',
    'match',
    'Match each Jammu & Kashmir UT statutory/technical acronym with its accurate institutional expansion:',
    ['A-3, B-1, C-4, D-2', 'A-1, B-3, C-2, D-4', 'A-3, B-4, C-1, D-2', 'A-2, B-1, C-4, D-3'],
    0,
    'SKUAST (A-3) = Sher-e-Kashmir University of Agricultural Sciences and Technology (separate campuses in Jammu and Kashmir); JKBOPEE (B-1) = Board of Professional Entrance Examinations; JKIMPARD (C-4) = Institute of Management, Public Administration and Rural Development; SKIMS (D-2) = Sher-i-Kashmir Institute of Medical Sciences (Soura, Srinagar). Revision Recap: Know J&K’s flagship university, medical, civil-service, and exam boards.',
    undefined,
    {
      listITitle: 'Acronym',
      listIITitle: 'Official Expansion',
      pairs: [
        { leftLabel: 'A', leftText: 'SKUAST', rightLabel: '1', rightText: 'Board of Professional Entrance Examinations' },
        { leftLabel: 'B', leftText: 'JKBOPEE', rightLabel: '2', rightText: 'Sher-i-Kashmir Institute of Medical Sciences' },
        { leftLabel: 'C', leftText: 'JKIMPARD', rightLabel: '3', rightText: 'Sher-e-Kashmir Univ. of Agricultural Sciences & Tech' },
        { leftLabel: 'D', leftText: 'SKIMS', rightLabel: '4', rightText: 'Inst. of Management, Public Admin & Rural Development' },
      ],
    },
  ],
  [
    'Means of Transport',
    'statement',
    'Assess the following statements regarding rail and road connectivity milestones in Jammu & Kashmir:',
    ['Only one', 'Only two', 'All three', 'None'],
    1,
    'Statements 1 and 2 are accurate: Katra–Banihal (111 km) constituted the final, geologically toughest mountain stretch of USBRL connecting Baramulla–Srinagar–Banihal to Katra–Jammu, and Sangaldan–Reasi features multiple long tunnels (including T-49/T-50 exceeding 12.7 km, India’s longest operational railway tunnel!). Statement 3 is false because Jammu Tawi and Katra operate broad-gauge (1,676 mm) electrified lines—not narrow-gauge steam tracks like Kalka–Shimla. Revision Recap: USBRL uses 1,676 mm electrified broad gauge; Tunnel T-50 (12.77 km) surpassed T-80 as India’s longest rail tunnel.',
    [
      '1. The 111-km Katra–Banihal mountain leg completed the continuous 272-km USBRL broad-gauge rail link between Kashmir Valley and the national grid.',
      '2. The USBRL corridor between Khari, Sumber, and Sangaldan includes Tunnel T-50 (~12.77 km), surpassing the Pir Panjal tunnel as India’s longest operational railway tunnel.',
      '3. All trains running north of Udhampur to Baramulla operate exclusively on 762-mm narrow-gauge steam tracks.',
    ],
  ],

  // Test 6 (+2)
  [
    'Crops, Climate & Economy',
    'direct',
    'How does high-density apple plantation (HDAP) promoted across Kashmir Valley differ agriculturally from traditional seedling apple orchards?',
    [
      'Dwarf clonal rootstocks allow 1,200–2,500+ trees/hectare, begin fruiting in 2–3 years instead of 8–10, and triple yield with trellis/drip support',
      'Requires flooding orchards knee-deep in stagnant water year-round',
      'Produces fruit only once every seven years at altitudes above 5,000 metres',
      'Replaces apples entirely with tropical coconut palms across Shopian',
    ],
    0,
    'Supported by J&K’s Holistic Agriculture Development Programme (HADP), imported/clonal rootstocks (like M9) allow tight high-density spacing, early commercial bearing (year 2–3), uniform grading, and hail-net compatibility, boosting orchardist income dramatically. Revision Recap: HADP + High-Density Apple Plantation (M9 rootstock) delivers early bearing & ~3x yield.',
  ],
  [
    'RTI & Governance',
    'incorrect',
    'Which single statement concerning the J&K Reorganisation Act, 2019 (Fifth Schedule central laws & police administration) is INCORRECT?',
    [
      'Public order and Police in the Union Territory of Jammu & Kashmir are controlled exclusively by the elected Chief Minister under Entry 1 of the State List.',
      'Over 100 central enactments—including the Aadhaar Act, Right to Education Act, and Whistle Blowers Protection Act—became applicable across J&K UT.',
      'The Lieutenant Governor exercises discretionary powers over Police, Public Order, All India Services, and Anti-Corruption Bureau.',
      'The erstwhile Legislative Council (Upper House) of Jammu & Kashmir was abolished by Section 57 of the Act.',
    ],
    0,
    'Under Section 32 read with the Puducherry/Delhi-inspired UT framework and Transaction of Business Rules, the J&K UT Legislative Assembly CANNOT legislate on "Public Order" and "Police" (Entries 1 & 2 of State List), which remain reserved subjects under the Lieutenant Governor / Union Ministry of Home Affairs! The abolition of the Legislative Council (Sec 57), extension of central statutes (Fifth Schedule), and LG control over AIS/ACB are all exact legal facts. Revision Recap: In J&K UT, Police & Public Order are reserved under the LG/MHA, and Section 57 abolished the Legislative Council.',
  ],

  // Test 7 (+2)
  [
    'Indus Waters Treaty',
    'direct',
    'Which major tributary of the Indus rises in Tibet, enters Ladakh near Demchok, flows past Leh, and later joins the Shyok/Gilgit before entering Gilgit-Baltistan?',
    [
      'Mainstem Indus (Sindhu) River itself',
      'Jhelum River rising at Verinag',
      'Tawi River rising at Kailash Kund',
      'Ujh River flowing through Kathua',
    ],
    0,
    'Originating near Mount Kailash / Sengge Khabab in Tibet, the mainstem Indus enters India at Demchok (Ladakh), flows northwest past Nyoma and Leh, receives the Zanskar at Nimmu, and flows through Batalik toward Skardu. Jhelum rises at Verinag (Anantnag), while Tawi and Ujh are Jammu region rivers. Revision Recap: Indus enters India at Demchok (Ladakh); Jhelum rises at Verinag (Anantnag).',
  ],
  [
    'J&K Current Events',
    'direct',
    'What landmark heritage and geological conservation initiative was launched in 2023–2024 across Pampore and Baramulla to safeguard Kashmir’s Pleistocene Karewa ("Wudur") formations?',
    [
      'Strict restriction on unauthorized clay/earth excavation and promotion of fossil-park heritage mapping of ancient Karewa lakebeds',
      'Paving the entire Dal Lake basin into an asphalt expressway',
      'Relocating all saffron farms from Pampore to coastal Gujarat',
      'Demolishing all Chinar trees under 50 years of age',
    ],
    0,
    'Karewas ("Wudur" in Kashmiri) are ancient lacustrine deposits holding 2–4 million-year-old fossil records, prized saffron topsoil, and groundwater recharge zones; administrative curbs against illegal earth-cutting protect both saffron cultivation and geo-heritage. Revision Recap: Karewas ("Wudur") = fertile Pleistocene lacustrine tablelands supporting Kashmir Saffron and almond orchards.',
  ],

  // Test 8 (+2)
  [
    'Hydroelectric Power & Economy',
    'direct',
    'Why does Jammu & Kashmir experience sharp winter power deficits despite possessing ~20,000 MW of estimated hydroelectric potential?',
    [
      'Most operational plants are run-of-the-river schemes whose river discharge drops 60–75% during winter freeze, just when residential heating demand peaks',
      'Because J&K has zero transmission lines connecting Jammu and Srinagar',
      'Because solar panels stop working permanently above 500 metres altitude',
      'Because the Indus Waters Treaty bans operating generators between November and March',
    ],
    0,
    'Because IWT design limits prohibit massive multi-season live storage on Western Rivers, run-of-the-river stations (Baglihar, Salal, Uri, Dul Hasti) plummet to ~20–30% output during lean frozen winter months (Dec–Feb) exactly when electric heating spikes demand. Revision Recap: Winter lean river flows + run-of-the-river limits + heating spikes explain J&K’s seasonal winter power deficit.',
  ],
  [
    'Famous Personalities',
    'direct',
    'Which distinguished Kashmiri poet, freedom fighter, and cultural chronicler authored the landmark patriotic poem "Volo Ha Baghwano" ("Come, O Gardener") awakening Kashmiri social consciousness in the 1930s?',
    ['Peerzada Ghulam Ahmad Mehjoor', 'Mahmood Gami', 'Parmanand', 'Nund Rishi (Sheikh Noor-ud-din)'],
    0,
    'Known as "Shair-e-Kashmir" (Poet of Kashmir), Mehjoor (1887–1952) bridged classical mysticism and modern social awakening with "Volo Ha Baghwano". Mahmood Gami (1765–1855) introduced Persian ghazal/masnavi forms into Kashmiri, Parmanand wrote bhakti verse, and Nund Rishi founded the Rishi Sufi order in the 14th–15th century. Revision Recap: Mehjoor ("Shair-e-Kashmir") = "Volo Ha Baghwano"; Nund Rishi = Alamdar-e-Kashmir.',
  ],

  // Test 9 (+2)
  [
    'Means of Transport',
    'direct',
    'Which major all-weather tunnel project—featured as Asia’s longest bi-directional single-tube/escape tunnel at ~3,528 m elevation—links Sonamarg (Kashmir) to Minamarg/Drass (Ladakh) beneath the Great Himalayan divide?',
    ['Zojila Tunnel (~13.15 km main tunnel)', 'Banihal-Qazigund Navyug Tunnel', 'Chattergala Tunnel', 'Shinkun La Tunnel'],
    0,
    'The Zojila Tunnel (~13.15 km) beneath Zojila Pass will eliminate the 6-month winter closure of NH-1 between Srinagar and Kargil/Leh once commissioned. Navyug lies on NH-44, Chattergala is planned between Kathua–Doda, and Shinkun La links Himachal (Lahaul) to Zanskar (Ladakh). Revision Recap: Zojila Tunnel = Srinagar–Sonamarg–Drass–Leh all-weather link on NH-1.',
  ],
  [
    'Crops, GI Tags & Economy',
    'statement',
    'Evaluate the following statements regarding J&K’s unique handicrafts and agro-industrial economy:',
    ['Only one', 'Only two', 'All three', 'None'],
    2,
    'All three statements are accurate: Kashmiri Pashmina uses ultra-fine undercoat fleece (~12–16 microns) combed from Changthangi goats of Ladakh and hand-spun/woven in Kashmir; Kashmir Willow (Salix alba) grown around Bijbehara–Sangam supplies India’s domestic cricket-bat industry; and Kashmiri Walnut Wood Carving uses centuries-old seasoned Juglans regia timber in intricate lattice ("pinjrakari") and floral relief motifs. Revision Recap: Changthangi wool -> Kashmiri Pashmina; Sangam/Bijbehara -> Kashmir Willow bats; Juglans regia -> Walnut wood carving.',
    [
      '1. GI-tagged Kashmiri Pashmina is hand-spun from the fine undercoat cashmere wool of Changthangi goats reared on the high Changthang plateau.',
      '2. Sangam and Bijbehara in Anantnag district form the hub of India’s Kashmir Willow (Salix alba) cricket-bat manufacturing cluster.',
      '3. Authentic Kashmiri walnut wood carving utilizes seasoned Juglans regia timber across engraved, undercut, and lattice styles.',
    ],
  ],

  // Test 10 (+2)
  [
    'RTI & Governance',
    'direct',
    'Under the J&K Public Services Guarantee Act (PSGA), 2011 (retained in force in J&K UT alongside the Central RTI Act), what core right is guaranteed to citizens?',
    [
      'Time-bound delivery of notified citizen services (such as domicile, income, and birth certificates) with fines on officials for unjustified delay',
      'Lifetime free air tickets for every government employee',
      'Mandatory exemption from paying municipal property water charges',
      'Automatic recruitment without written or physical examination',
    ],
    0,
    'J&K was among India’s pioneer jurisdictions enacting the Public Services Guarantee Act (2011), legally obligating designated officers to deliver notified services (revenue extracts, domicile, utility connections, caste certificates) within fixed days or face statutory monetary penalties per day of delay. Revision Recap: J&K PSGA 2011 = legally binding time-bound public service delivery.',
  ],
  [
    'J&K Current Events',
    'direct',
    'Which flagship UT-wide initiative launched by the Jammu & Kashmir Government integrates 29 agricultural, horticultural, livestock, and sericulture projects over five years to double farm GDP?',
    [
      'Holistic Agriculture Development Programme (HADP)',
      'Operation Flood Phase I',
      'Green Revolution Coastal Mission',
      'Desert Development Canal Scheme',
    ],
    0,
    'The Holistic Agriculture Development Programme (HADP), backed by ~₹5,013 crore and complemented by Kisan Khidmat Ghars and Daksh Kisan digital training, transforms J&K’s 29 agri-allied value chains including high-density orchards, saffron, apiculture, dairy, and fisheries. Revision Recap: HADP = J&K’s 29-project Holistic Agriculture Development Programme.',
  ],
];
