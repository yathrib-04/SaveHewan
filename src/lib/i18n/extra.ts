// NEW COPY that the prototype did not contain but the build spec requires.
// Triples are [en, am, om]. Every am/om string here MUST be checked by a native speaker
// on the team before launch (listed in docs/NEW_COPY_REVIEW.md).
export const EXTRA = {
  suWelcome: ['Welcome to SaveHewan', 'እንኳን ወደ SaveHewan በደህና መጣሽ', 'Baga gara SaveHewan dhufte'],
  suIntro: [
    'Choose a secret code. After this, the app looks like a weather site. To open SaveHewan, type your code in the city search.',
    'ሚስጥራዊ ኮድ ምረጪ። ከዚህ በኋላ መተግበሪያው የአየር ሁኔታ ገጽ ይመስላል። SaveHewanን ለመክፈት ኮድሽን በከተማ መፈለጊያው ውስጥ ጻፊ።',
    "Koodii iccitii filadhu. Kana booda appiin marsariitii haala qilleensaa fakkaata. SaveHewan banuuf, koodii kee barbaacha magaalaa keessatti barreessi.",
  ],
  suCode: ["Secret code (4–8 digits)", 'ሚስጥራዊ ኮድ (ከ4 እስከ 8 ቁጥሮች)', 'Koodii iccitii (lakkoofsa 4 hanga 8)'],
  suRepeat: ['Confirm', 'እንደገና ጻፊው', 'Irra deebi\'ii barreessi'],
  suPinWarn: ["Don't use your phone's PIN.", 'ከስልክሽ መክፈቻ ኮድ (PIN) የተለየ ኮድ ተጠቀሚ።', 'Koodii PIN bilbila keetii irraa adda ta\'e fayyadami.'],
  suDecoy: ['Decoy code (optional)', 'የማታለያ ኮድ (አማራጭ)', 'Koodii gowwoomsaa (filannoo)'],
  suDecoyHelp: [
    'If someone forces you to open the app, type this code. It opens an empty page and quietly alerts your trusted people.',
    'አንድ ሰው መተግበሪያውን እንድትከፍቺ ቢያስገድድሽ ይህን ኮድ ጻፊ። ባዶ ገጽ ይከፍታል፤ የምታምኛቸውን ሰዎች በዝምታ ያሳውቃል።',
    'Namni tokko akka appii bantu yoo si dirqisiise, koodii kana barreessi. Fuula duwwaa bana, namoota amanamoo kees callisaan beeksisa.',
  ],
  suMismatch: ["Codes don't match.", 'ሁለቱ ኮዶች አንድ አይደሉም።', 'Koodiiwwan lamaan tokko miti.'],
  suBadLen: ["Use 4–8 digits.", 'ከ4 እስከ 8 ቁጥሮች ተጠቀሚ።', 'Lakkoofsa 4 hanga 8 fayyadami.'],
  suSame: ['The decoy code must be different from your secret code.', 'የማታለያ ኮዱ ከሚስጥራዊ ኮድሽ የተለየ መሆን አለበት።', 'Koodiin gowwoomsaa koodii iccitii kee irraa adda ta\'uu qaba.'],
  suStart: ['Save and start', 'አስቀምጪና ጀምሪ', 'Kuusii jalqabi'],
  showCode: ['Show code', 'ኮዱን አሳዪ', 'Koodii agarsiisi'],
  hideCode: ['Hide code', 'ኮዱን ደብቂ', 'Koodii dhoksi'],
  // Hewan on Gemini (prompt 1). The old hewanNote / bIntro said "answers only from checked information",
  // which is no longer true for free text, so these replace them on the Hewan screen.
  hewanNoteAi: [
    'Hewan is an AI and can make mistakes. It never makes legal or medical decisions. Danger checks run on your phone first. This chat is deleted when you leave.',
    'ሄዋን AI ናት፤ ልትሳሳት ትችላለች። የሕግ ወይም የሕክምና ውሳኔ አትሰጥም። የአደጋ ፍተሻ መጀመሪያ በስልክሽ ላይ ይካሄዳል። ስትወጪ ውይይቱ ይጠፋል።',
    "Hewan AI dha, dogoggora hojjechuu dandeessi. Murtee seeraa ykn fayyaa hin kennitu. Sakatta'iinsi balaa dura bilbila kee irratti hojjeta. Yeroo baatu haasaan ni haqama.",
  ],
  bIntroAi: [
    'Hello, I am Hewan, an AI helper. Choose a question below, or write to me in your own words. For big decisions, talk to a person.',
    'ሰላም፣ እኔ ሄዋን ነኝ፤ የAI ረዳት ነኝ። ከታች ጥያቄ ምረጪ፣ ወይም በራስሽ ቃላት ጻፊልኝ። ለትልቅ ውሳኔ ከሰው ጋር ተነጋገሪ።',
    "Akkam, ani Hewan, gargaartuu AI dha. Gaaffii armaan gadii filadhu, ykn jecha keetiin naaf barreessi. Murtee guddaaf nama waliin dubbadhu.",
  ],
  bOffline: [
    "Hewan's AI is offline right now. Here is what I can still help with:",
    'የሄዋን AI አሁን አይሰራም። አሁንም በእነዚህ ልረዳሽ እችላለሁ፦',
    "AI Hewan amma hin hojjetu. Kanneen armaan gadiitiin amma iyyuu si gargaaruu nan danda'a:",
  ],
  bRate: [
    'You have sent many messages in a short time. Please wait a few minutes, or choose one of these:',
    'በአጭር ጊዜ ብዙ መልዕክት ልከሻል። እባክሽ ጥቂት ደቂቃዎች ጠብቂ፣ ወይም ከእነዚህ አንዱን ምረጪ፦',
    "Yeroo gabaabaa keessatti ergaa baay'ee ergiteetta. Maaloo daqiiqaa muraasa eegi, ykn kanneen keessaa tokko filadhu:",
  ],
  // Self-harm support card. REVIEW: domain lead must approve this wording in all three languages.
  bSupport: [
    "You matter. You don't have to go through this alone. Please talk to someone now: a trained person can listen.",
    'አንቺ ዋጋ አለሽ። ይህን ብቻሽን ማለፍ የለብሽም። እባክሽ አሁን ከአንድ ሰው ጋር ተነጋገሪ፤ የሰለጠነ ሰው ሊያዳምጥሽ ይችላል።',
    "Ati barbaachisaa dha. Kana kophaa kee keessa darbuu hin qabdu. Maaloo amma nama waliin dubbadhu: namni leenji'e si dhaggeeffachuu danda'a.",
  ],
  chOnline: ['Someone is threatening me online', 'አንድ ሰው በኢንተርኔት እያስፈራራኝ ነው', "Namni tokko interneeta irratti na sodaachisaa jira"],
  bOnline: [
    'Do not pay, and do not send more photos or messages. Save screenshots that show the date, and keep them in Keep it safe: each one gets a time stamp. Report the account on the app or site where it happened. This also covers fake photos or videos of you, your private details being posted, and someone pretending to be you. You do not have to face this alone: talk to a person.',
    'ገንዘብ አትክፈዪ፤ ተጨማሪ ፎቶ ወይም መልዕክት አትላኪ። ቀኑ የሚታይበትን ስክሪንሾት አስቀምጪና በ"በሚስጥር አስቀምጪ" ውስጥ አኑሪው፤ እያንዳንዱ የጊዜ ማህተም ያገኛል። አካውንቱን በተፈጠረበት መተግበሪያ ወይም ድረ-ገጽ ላይ ሪፖርት አድርጊ። ይህ ስለ አንቺ የተሰሩ ሐሰተኛ ፎቶዎችን ወይም ቪዲዮዎችን፣ የግል መረጃሽ መለጠፉን እና አንድ ሰው አንቺን መስሎ መቅረቡንም ይመለከታል። ይህን ብቻሽን መጋፈጥ የለብሽም፤ ከሰው ጋር ተነጋገሪ።',
    "Hin kaffalin, suuraa ykn ergaa dabalataa hin ergin. Suuraa iskiriinii guyyaa agarsiisu kuusii, \"Iccitiin kaa'i\" keessa kaa'i: tokkoon tokkoon isaanii mallattoo yeroo argata. Akkaawuntii sana appii ykn marsariitii itti raawwatame irratti gabaasi. Kun suuraa ykn viidiyoo sobaa kee, odeeffannoo dhuunfaa kee maxxanfamuu fi nama si fakkeessee dhiyaatus ni ilaallata. Kana kophaa kee hin dandamattu: nama waliin dubbadhu.",
  ],
  // REVIEW: medical/domain lead. Deliberately no hour limits.
  chAssault: ['After sexual assault', 'ከወሲባዊ ጥቃት በኋላ', 'Miidhaa saalaa booda'],
  bAssault: [
    'I am sorry this happened to you. It is not your fault. If you can, go to a One-Stop Centre as soon as possible: some treatments, and collecting evidence, work best soon after. You decide what happens next. Getting care does not mean you have to report. (Our medical lead checks this answer.)',
    'ይህ ስለደረሰብሽ አዝናለሁ። ያንቺ ጥፋት አይደለም። ከቻልሽ በተቻለ ፍጥነት ወደ አንድ ማዕከል (One-Stop Centre) ሂጂ፤ አንዳንድ ህክምናዎችና የማስረጃ አሰባሰብ ቶሎ ሲደረጉ የተሻለ ይሰራሉ። ቀጥሎ የሚሆነውን አንቺ ትወስኛለሽ። ህክምና ማግኘት ሪፖርት ማድረግ አለብሽ ማለት አይደለም። (የህክምና ባለሙያችን ይህን መልስ ያረጋግጣል።)',
    "Kun waan si qunnameef nan gadda. Dogoggora kee miti. Yoo dandeesse, battalumatti Giddugala Tajaajila Tokkoo (One-Stop Centre) dhaqi: yaaliiwwan tokko tokkoo fi walitti qabiinsi ragaa yeroo dhiyootti yoo ta'e caalaatti hojjetu. Itti aansee maal akka ta'u ati murteessita. Yaalii argachuun gabaasuu qabda jechuu miti. (Hogganaan fayyaa keenya deebii kana ni mirkaneessa.)",
  ],
  suSaving: ["Saving…", 'እየተቆለፈ ነው…', 'Cufamaa jira…'],
  // REVIEW: native speaker
  audioSoon: ['Audio for this language is coming soon.', 'ለዚህ ቋንቋ ድምፅ በቅርቡ ይመጣል።', 'Sagaleen afaan kanaatiif dhiheenyatti ni dhufa.'],
  // REVIEW: native speaker
  listen: ['Listen', 'አዳምጪ', 'Dhaggeeffadhu'],
  // REVIEW: native speaker
  stopListen: ['Stop', 'አቁሚ', 'Dhaabi'],
  netError: ['Could not connect. Try again, or call 991 or 7711.', 'መገናኘት አልተቻለም። እንደገና ሞክሪ፣ ወይም 991 ወይም 7711 ደውዪ።', 'Walqunnamuun hin danda\'amne. Irra deebi\'ii yaali, ykn 991 ykn 7711 bilbili.'],
  preciseLoc: ['Send my exact location with alerts', 'ከማንቂያዎች ጋር ትክክለኛ ቦታዬን ላክ', 'Akeekkachiisa wajjin bakka koo sirrii ergi'],
  preciseLocSub: ['Off: only your sub-city is sent.', 'ጠፍቷል፦ የሚላከው ክፍለ ከተማሽ ብቻ ነው።', 'Cufaa: kan ergamu kutaa magaalaa kee qofa.'],
  waitingCentre: ["Waiting for the centre to enter the code…", 'ማዕከሉ ኮዱን እስኪጽፍ በመጠበቅ ላይ…', 'Hanga giddugalli koodii barreessutti eegaa jira…'],
  play: ['Play', 'አጫውቺ', 'Taphachiisi'],
  centreSignIn: ['Sign in', 'ግቢ', 'Seeni'],
  centrePick: ['Choose your centre', 'ማዕከልሽን ምረጪ', 'Giddugala kee filadhu'],
  // ---- Prompt 2: the 8 forms of abuse from the organisers' training deck ----
  // REVIEW: native speaker
  tHarmful: ['harmful practices', 'ጎጂ ልማዳዊ ድርጊቶች', 'aadaa miidhaa geessisu'],
  // REVIEW: native speaker
  tTrafficking: ['trafficking or exploitation', 'ሕገወጥ የሰዎች ዝውውር ወይም ብዝበዛ', 'daldala namaa ykn saamicha'],
  // REVIEW: native speaker
  tOther: ['other / not sure', 'ሌላ / እርግጠኛ አይደለሁም', 'kan biraa / hin beeku'],
  // Short hints under the choices in My story. REVIEW: native speaker
  hEmotional: ['Threats, insults, control', 'ማስፈራራት፣ ስድብ፣ ቁጥጥር', "Doorsisa, arrabsoo, to'annoo"],
  // REVIEW: native speaker
  hEconomic: ['Control of money and resources', 'ገንዘብንና ንብረትን መቆጣጠር', "Maallaqaa fi qabeenya to'achuu"],
  // REVIEW: native speaker
  hHarmful: ['FGM, child marriage', 'የሴት ልጅ ግርዛት፣ ያለ ዕድሜ ጋብቻ', 'Dhaqna qabaa, heeruma ijoollummaa'],
  // REVIEW: native speaker
  hOnline: ['Harassment, stalking, image-based abuse', 'ትንኮሳ፣ መከታተል፣ በምስል የሚፈጸም ጥቃት', 'Dararaa, hordoffii, miidhaa suuraan raawwatamu'],
  // Hewan "Is this abuse?" now asks 7 questions. REVIEW: native speaker
  bAbuseStart2: ['Let us check together. 7 short questions. You can stop at any time.', 'አብረን እንመልከት። 7 አጭር ጥያቄዎች። በማንኛውም ጊዜ ማቆም ትችያለሽ።', 'Waliin haa ilaallu. Gaaffii gaggabaabaa 7. Yeroo kamiyyuu dhaabuu dandeessa.'],
  // REVIEW: native speaker
  aq5: [
    'Is someone forcing you, or a girl in your family, into marriage or into cutting (FGM)?',
    'አንድ ሰው አንቺን ወይም በቤተሰብሽ ያለችን ልጅ ለጋብቻ ወይም ለግርዛት እያስገደደ ነው?',
    'Namni tokko si ykn intala maatii kee keessaa heerumaaf ykn dhaqna qabaaf dirqisiisaa jiraa?',
  ],
  // REVIEW: native speaker
  aq6: [
    'Has someone taken your ID or papers, made you work without pay, or kept you somewhere you cannot leave?',
    'አንድ ሰው መታወቂያሽን ወይም ሰነዶችሽን ወስዷል፣ ያለ ክፍያ አሰርቶሻል፣ ወይስ መውጣት በማትችዪበት ቦታ አስቀምጦሻል?',
    "Namni tokko eenyummeessaa ykn waraqaalee kee fudhateera, kaffaltii malee si hojjechiiseera, ykn bakka itti ba'uu hin dandeenye si kaa'eeraa?",
  ],
  // ---- My story: "Where did it happen?" (private spaces, digital spaces, the world of work) ----
  // REVIEW: native speaker
  placeQ: ['Where did it happen?', 'የት ነው የተፈጠረው?', 'Eessatti raawwatame?'],
  // REVIEW: native speaker
  pHome: ['At home', 'ቤት ውስጥ', 'Mana keessatti'],
  // REVIEW: native speaker
  pOnline: ['Online', 'በኢንተርኔት', 'Interneetii irratti'],
  // REVIEW: native speaker
  pWork: ['At work or school', 'በሥራ ቦታ ወይም በትምህርት ቤት', 'Bakka hojii ykn mana barumsaa'],
  // REVIEW: native speaker
  pOther: ['Somewhere else', 'ሌላ ቦታ', 'Bakka biraa'],
  // REVIEW: native speaker
  kPlace: ['Where it happened', 'የተፈጠረበት ቦታ', 'Bakka itti raawwatame'],
  // ---- Dig deeper card decks and Your rights (Prompt 2) ----
  // REVIEW: native speaker
  digDeeper: ['Dig deeper', 'ጠለቅ ብለሽ ተማሪ', 'Gadi fageessii baradhu'],
  // REVIEW: native speaker
  cardOf: ['Card {n} of {m}', 'ካርድ {n} ከ{m}', 'Kaardii {n} kan {m} keessaa'],
  // REVIEW: native speaker + legal lead
  rightsFooter: ['Simple summary, not legal advice. Reviewed by: [legal lead name]', 'ቀላል ማጠቃለያ ነው፤ የሕግ ምክር አይደለም። የገመገመው፦ [የሕግ ባለሙያ ስም]', 'Cuunfaa salphaa dha, gorsa seeraa miti. Kan sakatta\'e: [maqaa ogeessa seeraa]'],
  // REVIEW: native speaker
  findLegalAid: ["Find free legal aid nearby", 'በአቅራቢያዬ ነፃ የሕግ ድጋፍ ፈልጊ', 'Deeggarsa seeraa bilisaa naannoo koo barbaadi'],
  // ---- Rebuild: long-term work and money support (Prompt 2) ----
  // REVIEW: native speaker
  work: ['Work and money support', 'የሥራና የገንዘብ ድጋፍ', 'Deeggarsa hojii fi maallaqaa'],
  // REVIEW: native speaker
  workSub: ['For the long term: skills training, savings groups and help to earn a living.', 'ለረጅም ጊዜ፦ የሙያ ስልጠና፣ የቁጠባ ቡድኖችና ኑሮን ለመምራት የሚረዳ ድጋፍ።', "Yeroo dheeraaf: leenjii ogummaa, gareewwan qusannaa fi deeggarsa jireenya ittiin geggeessan."],
  // REVIEW: native speaker
  chRebuild: ['Work and money support', 'የሥራና የገንዘብ ድጋፍ', 'Deeggarsa hojii fi maallaqaa'],
  // REVIEW: native speaker + domain lead
  bRebuild: [
    'Support does not stop after the crisis. Skills training, savings groups and help to earn a living can make you more independent over time. I can show you places (sample entries for now).',
    'ድጋፍ ከችግሩ በኋላ አያበቃም። የሙያ ስልጠና፣ የቁጠባ ቡድኖችና ኑሮን ለመምራት የሚረዳ ድጋፍ ቀስ በቀስ በራስሽ እንድትቆሚ ሊረዱሽ ይችላሉ። ቦታዎችን ላሳይሽ እችላለሁ (ለአሁኑ ናሙናዎች ናቸው)።',
    "Deeggarsi rakkoo booda hin dhaabbatu. Leenjiin ogummaa, gareewwan qusannaa fi deeggarsi jireenyaa yeroo keessa of danda'uu si gargaaruu danda'u. Bakkeewwan sii agarsiisuu nan danda'a (amma fakkeenya qofa).",
  ],
  // REVIEW: native speaker
  actFinderWork: ['See work and money support', 'የሥራና የገንዘብ ድጋፍ እዪ', 'Deeggarsa hojii fi maallaqaa ilaali'],
  // ---- Anonymous counts (opt-in, My story) and the /insights dashboard (Prompt 2) ----
  // REVIEW: native speaker
  countMe: ['Add my story to anonymous counts', 'ታሪኬን ስም-አልባ በሆነ ቆጠራ ውስጥ ጨምሪ', "Seenaa koo lakkoofsa maqaa malee keessatti dabali"],
  // REVIEW: native speaker
  countMeSub: [
    'Helps services plan. Only your sub-city, the type of abuse and the month are counted, never your words or who you are. Needs internet now: nothing is sent later.',
    'አገልግሎቶች እንዲያቅዱ ይረዳል። የሚቆጠረው ክፍለ ከተማሽ፣ የጥቃቱ አይነትና ወሩ ብቻ ነው፤ ቃላትሽ ወይም ማንነትሽ በፍጹም አይቆጠርም። አሁን ኢንተርኔት ያስፈልጋል፤ በኋላ ምንም አይላክም።',
    "Tajaajiloonni akka karoorsatan gargaara. Kan lakkaa'amu kutaa magaalaa kee, gosa miidhaa fi ji'a qofa, jechoota kee ykn eenyummaa kee gonkumaa miti. Amma interneetii barbaada: booda homtuu hin ergamu.",
  ],
  // REVIEW: native speaker
  insTitle: ['Anonymous GBV insights', 'ስም-አልባ የጾታዊ ጥቃት መረጃ', "Odeeffannoo miidhaa saalaa maqaa malee"],
  // REVIEW: native speaker
  insSub: [
    'Counts only, by sub-city, type of abuse and month. For partner organisations.',
    'ቁጥሮች ብቻ፣ በክፍለ ከተማ፣ በጥቃት አይነትና በወር። ለአጋር ድርጅቶች።',
    "Lakkoofsa qofa, kutaa magaalaa, gosa miidhaa fi ji'aan. Dhaabbilee hiriyaa ta'aniif.",
  ],
  // REVIEW: native speaker
  insRule: [
    'Privacy rule: any count below 10 shows as "fewer than 10", and a second count is hidden when one could be worked out from a total. No text, no dates finer than a month, no device IDs, no single record.',
    'የግላዊነት ደንብ፦ ከ10 በታች የሆነ ማንኛውም ቁጥር «ከ10 በታች» ተብሎ ይታያል፤ አንድ ቁጥር ከድምሩ ሊገኝ የሚችል ከሆነ ሌላ ቁጥርም ይደበቃል። ጽሑፍ፣ ከወር ያነሰ ቀን፣ የመሣሪያ መለያ ወይም የአንድ ሰው መዝገብ የለም።',
    "Seera dhuunfaa: lakkoofsi 10 gadii kamiyyuu «10 gadi» jedhamee mul'ata; lakkoofsi tokko ida'ama irraa argamuu yoo danda'e, lakkoofsi biraas ni dhokata. Barreeffamni, guyyaan ji'a gadii, eenyummeessaan meeshaa ykn galmeen nama tokkoo hin jiru.",
  ],
  // REVIEW: native speaker
  insFewer: ['fewer than 10', 'ከ10 በታች', '10 gadi'],
  // REVIEW: native speaker
  insSynthetic: ['SYNTHETIC demo data: not real reports.', 'ሰው ሠራሽ የሙከራ መረጃ፦ እውነተኛ ሪፖርቶች አይደሉም።', "Odeeffannoo fakkeenyaa SYNTHETIC: gabaasa dhugaa miti."],
  // REVIEW: native speaker
  insMonth: ['Month', 'ወር', "Ji'a"],
  // REVIEW: native speaker
  insAllMonths: ['All 6 months', 'ሁሉም 6 ወራት', "Ji'oota 6 hunda"],
  // REVIEW: native speaker
  insType: ['Type of abuse', 'የጥቃት አይነት', 'Gosa miidhaa'],
  // REVIEW: native speaker
  insAllTypes: ['All types', 'ሁሉም አይነቶች', 'Gosa hunda'],
  // REVIEW: native speaker
  insBySub: ['Reports by sub-city', 'ሪፖርቶች በክፍለ ከተማ', 'Gabaasa kutaa magaalaatiin'],
  // REVIEW: native speaker
  insTable: ['Sub-city by type of abuse', 'ክፍለ ከተማ በጥቃት አይነት', 'Kutaa magaalaa gosa miidhaatiin'],
  // REVIEW: native speaker
  insTotal: ['Total', 'ድምር', "Ida'ama"],
  // REVIEW: native speaker
  insSubcity: ['Sub-city', 'ክፍለ ከተማ', 'Kutaa magaalaa'],
  // REVIEW: native speaker
  insNotGiven: ['Not given', 'አልተገለጸም', 'Hin kennamne'],
  // REVIEW: native speaker
  insLogin: ['Partner sign-in', 'የአጋር መግቢያ', 'Seensa hiriyaa'],
  // REVIEW: native speaker
  insEmail: ['Email', 'ኢሜይል', 'Imeelii'],
  // REVIEW: native speaker
  insPassword: ['Password', 'የይለፍ ቃል', 'Jecha darbii'],
  // REVIEW: native speaker
  insBadLogin: ['Sign-in failed, or this account is not a partner.', 'መግባት አልተቻለም፣ ወይም ይህ አካውንት አጋር አይደለም።', "Seenuun hin danda'amne, ykn akkaawuntiin kun hiriyaa miti."],
  // REVIEW: native speaker
  insSignOut: ['Sign out', 'ውጪ', "Ba'i"],
  // ---- Offline mode (Prompt 2) ----
  // REVIEW: native speaker
  offline: ['Offline', 'ከመስመር ውጭ', 'Toora ala'],
  // ---- Silent alert by SMS (Help now): her own SMS app, no server ----
  // REVIEW: native speaker (overrides the prototype text "No sound, nothing on screen": her SMS app now opens)
  silentAlertSub: ['A ready SMS to your trusted people with your area and location. No call, no sound.', 'ለምታምኛቸው ሰዎች አካባቢሽንና ቦታሽን የያዘ የተዘጋጀ ኤስኤምኤስ። ጥሪ የለም፣ ድምፅ የለም።', "SMS qophaa'e kan naannoo fi bakka kee qabu, namoota amanamoo keetiif. Bilbila hin qabu, sagalee hin qabu."],
  // REVIEW: native speaker
  smsTitle: ['Send an SMS to your trusted people', 'ለምታምኛቸው ሰዎች ኤስኤምኤስ ላኪ', 'Namoota amanamoo keetiif SMS ergi'],
  // REVIEW: native speaker
  smsSub: ['Your SMS app opens with the message ready. Press Send there. It uses the normal phone network, not data.', 'የኤስኤምኤስ መተግበሪያሽ መልእክቱ ተዘጋጅቶ ይከፈታል። እዚያ «ላክ»ን ተጫኚ። የሚጠቀመው መደበኛውን የስልክ መስመር ነው እንጂ ዳታ አይደለም።', "Appiin SMS kee ergaa qophaa'een bana. Achitti 'Ergi' tuqi. Kun sarara bilbilaa idilee fayyadama, daataa miti."],
  // REVIEW: native speaker. The SMS she sends; {area} is her sub-city. Plural "you" in am/om: it may go to several people.
  smsAlertMsg: ["I am in danger and need help now. I am near {area}. Please come, or call the police on 991. Do not call me, it may not be safe to answer.", "አደጋ ላይ ነኝ፤ አሁኑኑ እርዳታ እፈልጋለሁ። {area} አካባቢ ነኝ። እባካችሁ ኑ፣ ወይም ለፖሊስ በ991 ደውሉ። አትደውሉልኝ፤ ስልኩን ማንሳት ለእኔ አደገኛ ሊሆን ይችላል።", "Balaa keessan jira, amma gargaarsa nan barbaada. Naannoo {area} nan jira. Maaloo kottaa, ykn poolisiidhaaf 991 irratti bilbilaa. Anaaf hin bilbilinaa, bilbila kaasuun naaf balaa ta'uu danda'a."],
  // REVIEW: native speaker. Sent when only her usual area (from setup) is known; {area} is that sub-city.
  smsAlertUsual: ["I am in danger and need help now. My usual area is {area}. Please come, or call the police on 991. Do not call me, it may not be safe to answer.", "አደጋ ላይ ነኝ፤ አሁኑኑ እርዳታ እፈልጋለሁ። ብዙ ጊዜ የምገኘው {area} አካባቢ ነው። እባካችሁ ኑ፣ ወይም ለፖሊስ በ991 ደውሉ። አትደውሉልኝ፤ ስልኩን ማንሳት ለእኔ አደገኛ ሊሆን ይችላል።", "Balaa keessan jira, amma gargaarsa nan barbaada. Naannoon ani yeroo baay'ee itti argamu {area} dha. Maaloo kottaa, ykn poolisiidhaaf 991 irratti bilbilaa. Anaaf hin bilbilinaa, bilbila kaasuun naaf balaa ta'uu danda'a."],
  // REVIEW: native speaker. Sent when her phone found where she is; a map link follows the colon.
  smsAlertLoc: ["I am in danger and need help now. Please come, or call the police on 991. Do not call me, it may not be safe to answer. My location on Google Maps:", "አደጋ ላይ ነኝ፤ አሁኑኑ እርዳታ እፈልጋለሁ። እባካችሁ ኑ፣ ወይም ለፖሊስ በ991 ደውሉ። አትደውሉልኝ፤ ስልኩን ማንሳት ለእኔ አደገኛ ሊሆን ይችላል። ያለሁበት ቦታ (Google Maps)፦", "Balaa keessan jira, amma gargaarsa nan barbaada. Maaloo kottaa, ykn poolisiidhaaf 991 irratti bilbilaa. Anaaf hin bilbilinaa, bilbila kaasuun naaf balaa ta'uu danda'a. Bakki ani jiru (Google Maps):"],
  // REVIEW: native speaker. Her nickname alone, after the code word, at the start of her SMS (no "This is").
  smsFrom: ["{name}.", "{name}።", "{name}."],
  // REVIEW: native speaker. The code word alone, first in her SMS: never labelled as a code word.
  smsCode: ["{word}.", "{word}።", "{word}."],
  // REVIEW: native speaker
  smsAreaNow: ['Where are you now?', 'አሁን የት ነሽ?', 'Amma eessa jirta?'],
  // REVIEW: native speaker
  smsLoc: ['Add my exact location', 'ትክክለኛ ቦታዬን ጨምሪ', 'Bakka koo sirrii dabali'],
  // REVIEW: native speaker
  smsLocWait: ['Finding your location…', 'ቦታሽ እየተፈለገ ነው…', 'Bakki kee barbaadamaa jira…'],
  // REVIEW: native speaker
  smsLocOk: ['Your exact location is added as a map link. It goes only into this SMS.', 'ትክክለኛ ቦታሽ እንደ ካርታ ሊንክ ተጨምሯል። የሚገባው በዚህ ኤስኤምኤስ ውስጥ ብቻ ነው።', "Bakki kee sirriin akka liinkii kaartaatti dabalameera. Kan galu SMS kana qofa keessa."],
  // REVIEW: native speaker
  smsLocNo: ['Your location was not found.', 'ቦታሽ አልተገኘም።', 'Bakki kee hin argamne.'],
  // REVIEW: native speaker
  smsLocRetry: ['Try again', 'እንደገና ሞክሪ', "Irra deebi'ii yaali"],
  // REVIEW: native speaker
  smsPreview: ['Your message', 'መልእክትሽ', 'Ergaa kee'],
  // REVIEW: native speaker
  smsToAll: ["Message all {n}", 'ኤስኤምኤሱን ለሁሉም ({n}) ክፈቺ', 'SMS hunda isaaniif ({n}) bani'],
  // REVIEW: native speaker
  smsEach: ['If it does not reach everyone, send to one person at a time:', 'ለሁሉም ካልደረሰ፣ ለእያንዳንዱ ሰው ለየብቻ ላኪ፦', 'Yoo hunda isaanii hin geenye, nama tokko tokkoof ergi:'],
  // REVIEW: native speaker
  smsOpened: ['Opened', 'ተከፍቷል', 'Banameera'],
  // REVIEW: native speaker
  smsWarn: ['This SMS will stay in your sent messages. Delete it afterwards.', 'ይህ ኤስኤምኤስ በተላኩ መልእክቶችሽ ውስጥ ይቀራል። ከዚያ በኋላ አጥፊው።', "SMS kun ergaawwan erganne keessatti hafa. Booda haqi."],
  // REVIEW: native speaker
  smsOpen: ["Open SMS app", 'ኤስኤምኤሱን ክፈቺ', 'SMS bani'],
  // REVIEW: native speaker
  needsNet: ["No internet connection. Connect and try again. Nothing is saved to send later.", 'ኢንተርኔት ያስፈልጋል። ተገናኚና እንደገና ሞክሪ። በኋላ ለመላክ ምንም አይቀመጥም።', "Interneetii barbaada. Walqunnamiitii irra deebi'ii yaali. Booda erguuf homtuu hin kuufamu."],
  // ---- Custom safety timer ----
  // REVIEW: native speaker
  ciCustom: ['Custom time', 'የራስሽ ጊዜ', 'Yeroo mataa kee'],
  // REVIEW: native speaker
  ciHours: ['Hours', 'ሰዓት', "Sa'aatii"],
  // REVIEW: native speaker
  ciMinutes: ['Minutes', 'ደቂቃ', 'Daqiiqaa'],
  // REVIEW: native speaker
  ciRange: ['Choose from 1 minute to 4 hours.', 'ከ1 ደቂቃ እስከ 4 ሰዓት ምረጪ።', "Daqiiqaa 1 hanga sa'aatii 4 filadhu."],
  // ---- English wording pass (Dec 2026): English only; am/om copied unchanged from am.ts/om.ts ----
  // REVIEW: native speaker
  helpNowSub: ["Silent alert, emergency calls, safe places", "ዝምተኛ ማንቂያ፣ ጥሪ፣ ቅርብ ቦታዎች", "Akeekkachiisa callisaa, bilbila, bakka dhihoo"],
  // REVIEW: native speaker
  findPlace: ["Find safe places nearby", "በአቅራቢያዬ አስተማማኝ ቦታ ፈልግ", "Bakka nagaa dhihoo koo barbaadi"],
  // REVIEW: native speaker
  typeHere: ["Message Hewan…", "ለሄዋን ጻፊ…", "Hewaniif barreessi…"],
  // REVIEW: native speaker
  s1: ["What happened? Select all that apply.", "ምን ተፈጠረ? የሚስማሙትን ሁሉ ምረጪ።", "Maaltu ta'e? Kan sitti mijatu hunda filadhu."],
  // REVIEW: native speaker
  lockStory: ["Save and lock", "ታሪኬን ቆልፊ", "Seenaa koo cufi"],
  // REVIEW: native speaker
  edit: ["Edit story", "ታሪኬን ቀይሪ", "Seenaa koo jijjiiri"],
  // REVIEW: native speaker
  stamp: ["Add", "አትሚ", "Chaappessi"],
  // REVIEW: native speaker
  summary: ["Create evidence summary", "የማስረጃ ማጠቃለያ አዘጋጂ", "Cuunfaa ragaa qopheessi"],
  // REVIEW: native speaker
  needStory: ["Save your story first, then you can share it.", "መጀመሪያ ታሪክሽን አስቀምጪ። ከዚያ ማጋራት ትችያለሽ።", "Dursa seenaa kee kuusi. Achiin booda qooduu dandeessa."],
  // REVIEW: native speaker
  codeSub: ["Valid once, for 24 hours. No one can read your story until you allow it on your phone.", "አንድ ጊዜ፣ ለ24 ሰዓት ይሰራል። በስልክሽ አዎ እስክትዪ ድረስ ማንም ታሪክሽን ማንበብ አይችልም።", "Al tokko, sa'aatii 24f hojjeta. Hanga bilbila kee irratti eeyyee jettutti namni seenaa kee dubbisuu hin danda'u."],
  // REVIEW: native speaker
  consentTitle: ["{c} wants to read your story", "{c} ታሪክሽን ማንበብ ይፈልጋል። ትፈቅጃለሽ?", "{c} seenaa kee dubbisuu barbaada. Ni heyyamtaa?"],
  // REVIEW: native speaker
  allow: ["Allow", "አዎ፣ ፍቀጂ", "Eeyyee, heyyami"],
  // REVIEW: native speaker
  deny: ["Don't allow", "አይ", "Lakki"],
  // REVIEW: native speaker
  accessLog: ["Access history", "ማን ከፈተው", "Eenyutu bane"],
  // REVIEW: native speaker
  stopShare: ["Stop sharing", "አሁኑኑ ማጋራት አቁሚ", "Amma qooduu dhaabi"],
  // REVIEW: native speaker
  denied: ["You declined. Nothing was shared.", "አይ ብለሻል። ምንም አልተጋራም።", "Lakki jette. Homtuu hin qoodamne."],
  // REVIEW: native speaker
  newCode: ["Create a new code", "አዲስ ኮድ ፍጠሪ", "Koodii haaraa uumi"],
  // REVIEW: native speaker
  enterCode: ["Enter share code", "ኮዷን አስገቢ", "Koodii ishee galchi"],
  // REVIEW: native speaker
  requestAccess: ["Request access", "ፈቃዷን ጠይቂ", "Hayyama ishee gaafadhu"],
  // REVIEW: native speaker
  codeHint: ["Enter the code shown on her phone. Nothing opens until she allows it.", "በስልኳ ላይ ያለውን ኮድ ጻፊ። ምንም ከመከፈቱ በፊት እሷ አዎ ማለት አለባት።", "Koodii bilbila ishee irratti mul'atu barreessi. Homtuu osoo hin banamin ishee eeyyee jechuu qabdi."],
  // REVIEW: native speaker
  badCode: ["This code is invalid or has expired.", "ይህ ኮድ አይሰራም።", "Koodiin kun hin hojjetu."],
  // REVIEW: native speaker
  centreReads: ["Shared story (read-only)", "ታሪኳ (ለንባብ ብቻ)", "Seenaa ishee (dubbisuuf qofa)"],
  // REVIEW: native speaker
  centreStopped: ["Access closed. She stopped sharing or declined.", "ማጋራቱን አቁማለች ወይም አልፈቀደችም። መዳረሻው ተዘግቷል።", "Qooduu dhaabde ykn hin heyyamne. Seensi cufameera."],
  // REVIEW: native speaker
  ciSafe: ["Timer stopped. No one was alerted.", "ጥሩ። ሰዓቱ ቆሟል፤ ማንም አልተነገረውም።", "Gaarii. Sa'aatiin dhaabbateera; namni hin beeksifamne."],
  // REVIEW: native speaker
  lgSub: ["5 levels. Learn the facts and earn your certificate.", "5 ደረጃዎች። እውነቱን ተማሪ፣ የምስክር ወረቀትሽን አሸንፊ።", "Sadarkaa 5. Dhugaa baradhuu waraqaa ragaa kee mo'adhu."],
  // REVIEW: native speaker
  seeCert: ["View certificate", "የምስክር ወረቀትሽን እዪ", "Waraqaa ragaa kee ilaali"],
  // REVIEW: native speaker
  digTitle: ["Keep learning", "የበለጠ ማወቅ ትፈልጊያለሽ? ጠለቅ ብለሽ ተማሪ፦", "Dabalataan beekuu barbaadda? Gadi fageessii baradhu:"],
  // ---- Her name for alerts the server sends (Dec 2026) ----
  // REVIEW: native speaker
  myName: ["Nickname (what your close people call you)", "የቅጽል ስምሽ (የቅርብ ሰዎችሽ የሚጠሩሽ)", "Maqaa waamichaa (akka namoonni sitti dhihoo si waaman)"],
  // REVIEW: native speaker
  myNameSub: ["Added to the start of your alerts, exactly as you write it, so they know it is you. Optional.", "አንቺ መሆንሽን እንዲያውቁ፣ እንደጻፍሽው በማንቂያዎችሽ መጀመሪያ ላይ ይጨመራል። አማራጭ ነው።", "Akka si ta'uu beekaniif, akkuma barreessitetti jalqaba akeekkachiisa keetii irratti dabalama. Filannoodha."],
  // REVIEW: native speaker. Label for the optional code word on the trusted people screen.
  codeWord: ["Code word (agree on it with your trusted people)", "የሚስጥር ቃል (ከምታምኛቸው ሰዎች ጋር ተስማሙበት)", "Jecha icciitii (namoota amanamoo wajjin irratti waliigalaa)"],
  // REVIEW: native speaker
  codeWordSub: ["A word you agree on with them in person. Your SMS alert includes just the word, so they know it is really you and not a scam. Not your secret code. Optional.", "ከእነሱ ጋር በአካል የምትስማሙበት ቃል። እውነትም አንቺ መሆንሽን እንጂ ማጭበርበር አለመሆኑን እንዲያውቁ የኤስኤምኤስ ማንቂያሽ ቃሉን ብቻ ይይዛል። የመክፈቻ ኮድሽ አይደለም። አማራጭ ነው።", "Jecha isaan wajjin fuulduraan irratti waliigaltan. Akka dhugumaan si ta'uu fi gowwoomsaa akka hin taane beekaniif, ergaan SMS kee jecha qofa of keessaa qaba. Koodii icciitii kee miti. Filannoodha."],
  // REVIEW: native speaker. Section title on the trusted people screen.
  peopleList: ["People who get your alerts", "ማንቂያሽን የሚቀበሉ ሰዎች", "Namoota akeekkachiisa kee argatan"],
  // REVIEW: native speaker
  noPeopleYet: ["No one added yet.", "እስካሁን ማንም አልተጨመረም።", "Hanga ammaatti namni hin dabalamne."],
  // REVIEW: native speaker. Label for the phone field when adding a trusted person.
  phoneNumber: ["Phone number", "ስልክ ቁጥር", "Lakkoofsa bilbilaa"],
  // REVIEW: native speaker. Section title: nickname and code word.
  itsYou: ["How they know it is you", "አንቺ መሆንሽን እንዴት ያውቃሉ", "Akkamitti akka si taate beeku"],
  // REVIEW: native speaker. Before a preview of how her SMS alert starts.
  smsStarts: ["Your SMS alert starts:", "የኤስኤምኤስ ማንቂያሽ እንዲህ ይጀምራል፦", "Ergaan SMS kee akkas jalqaba:"],
  // REVIEW: native speaker
  saveBtn: ["Save", "አስቀምጪ", "Olkaa'i"],
  // REVIEW: native speaker
  savedOk: ["Saved", "ተቀምጧል", "Olkaa'ameera"],
  // REVIEW: native speaker. Footer of the trusted people screen.
  savedHere: ["Everything on this screen is saved encrypted, on this phone only.", "በዚህ ገጽ ያለው ሁሉ በዚህ ስልክ ላይ ብቻ በምስጢር ይቀመጣል።", "Wanti fuula kana irra jiru hundi bilbila kana qofa irratti icciitiidhaan olkaa'ama."],
  // ---- Location: usual area and live location (Dec 2026) ----
  // REVIEW: native speaker
  usualArea: ['Your usual area', 'ብዙ ጊዜ የምትገኚበት አካባቢ', "Naannoo kee isa yeroo baay'ee"],
  // REVIEW: native speaker
  usualAreaSub: ['Used in an alert only when your phone cannot find where you are.', 'ስልክሽ ያለሽበትን ቦታ ማግኘት ካልቻለ ብቻ በማንቂያ ውስጥ ይገባል።', 'Yoo bilbilli kee bakka ati jirtu argachuu baate qofa akeekkachiisa keessa galcha.'],
  // REVIEW: native speaker
  locTitle: ['Location for alerts', 'ለማንቂያዎች ቦታ', 'Bakka akeekkachiisaaf'],
  // REVIEW: native speaker
  locWhy: ['Allow location now, on a calm day. Then an alert can add where you are without asking you in an emergency.', 'አሁን በተረጋጋ ጊዜ ቦታ መጠቀምን ፍቀጂ። ከዚያ በአደጋ ጊዜ ሳይጠይቅሽ ማንቂያው ያለሽበትን ቦታ ሊጨምር ይችላል።', "Amma yeroo tasgabbii bakka fayyadamuu heyyami. Achiin booda yeroo balaa osoo si hin gaafatin akeekkachiisni bakka ati jirtu dabaluu danda'a."],
  // REVIEW: native speaker
  locCheck: ['Check my location', 'ቦታዬን አረጋግጪ', 'Bakka koo mirkaneessi'],
  // REVIEW: native speaker
  locWorks: ['Location works on this phone.', 'ቦታ በዚህ ስልክ ላይ ይሰራል።', 'Bakki bilbila kana irratti ni hojjeta.'],
  // REVIEW: native speaker
  locBlocked: ['Location is blocked for this site. Allow it in your browser settings.', 'ለዚህ ገጽ ቦታ ታግዷል። በአሳሽሽ ቅንብሮች ውስጥ ፍቀጂው።', "Bakki marsariitii kanaaf dhorkameera. Qindaa'ina browser kee keessatti heyyami."],
  // REVIEW: native speaker
  locFail: ['Your location could not be found right now. Try again later.', 'ቦታሽ አሁን ሊገኝ አልቻለም። ቆይተሽ እንደገና ሞክሪ።', "Bakki kee amma argamuu hin dandeenye. Booda irra deebi'ii yaali."],
  // REVIEW: native speaker
  autoLocSub: ['For the decoy code and the safety timer. Off: only a sub-city is sent.', 'ለማታለያ ኮዱና ለደህንነት ሰዓቱ። ጠፍቶ ከሆነ፦ የሚላከው ክፍለ ከተማ ብቻ ነው።', "Koodii gowwoomsaa fi sa'aatii nageenyaatiif. Yoo cufame: kan ergamu kutaa magaalaa qofa."],
  // REVIEW: native speaker
  ciWhere: ['Where are you going?', 'ወዴት ነው የምትሄጂው?', 'Eessa deemaa jirta?'],
  // REVIEW: native speaker
  ciLoc: ['Also share my exact location', 'ትክክለኛ ቦታዬንም አጋሪ', 'Bakka koo sirrii illee qoodi'],
  // REVIEW: native speaker
  ciLocSub: ['Your latest location goes with the alert only if you do not check in. It is deleted when you tap "I am OK" or once the alert is sent.', 'ካልተመለስሽ ብቻ የቅርብ ጊዜ ቦታሽ ከማንቂያው ጋር ይላካል። «ደህና ነኝ»ን ስትጫኚ ወይም ማንቂያው እንደተላከ ይጠፋል።', "Yoo mirkaneessuu baatte qofa bakki kee isa dhumaa akeekkachiisa wajjin ergama. Yeroo \"Nagaa dha\" tuqxu ykn akeekkachiisni akkuma ergameen ni haqama."],
} as const satisfies Record<string, readonly [string, string, string]>;
