// Ported verbatim from the prototype (prototype/Main.dc.html, prototype/Ussd.dc.html).
// Triples are [en, am, om]. Do not edit copy here without the domain lead.
export type Tri = [string, string, string];
export interface Question { q: Tri; opts: Tri[]; c: number; e: Tri }
export interface Level { name: Tri; qs: Question[] }
export interface SetupTab { trigger: string; steps: { n: number; t: string }[]; note: string }
export type TopicKey = "signs" | "friend" | "plan" | "online" | "rights";
export type PhoneTab = "android" | "iphone" | "basic";

export const LEVELS: Level[] = [
 {
  "name": [
   "Know the signs",
   "ምልክቶቹን እወቂ",
   "Mallattoolee beeki"
  ],
  "qs": [
   {
    "q": [
     "He insults her every day but never hits her. Is this abuse?",
     "በየቀኑ ይሰድባታል ግን አይመታትም። ይህ ጥቃት ነው?",
     "Guyyaa guyyaan ishee arrabsa garuu hin rukutu. Kun miidhaa dha?"
    ],
    "opts": [
     [
      "Yes, it is abuse",
      "አዎ፣ ጥቃት ነው",
      "Eeyyee, miidhaa dha"
     ],
     [
      "No, it is normal",
      "አይ፣ የተለመደ ነው",
      "Lakki, idilee dha"
     ]
    ],
    "c": 0,
    "e": [
     "Emotional abuse is abuse, even without hitting.",
     "ስሜታዊ ጥቃት ያለ ድብደባም ጥቃት ነው።",
     "Miidhaan miiraa rukuttaa malees miidhaa dha."
    ]
   },
   {
    "q": [
     "Which one is a warning sign?",
     "የትኛው የማስጠንቀቂያ ምልክት ነው?",
     "Kamtu mallattoo akeekkachiisaa ti?"
    ],
    "opts": [
     [
      "He asks how your day was",
      "ቀንሽ እንዴት እንደነበር ይጠይቃል",
      "Guyyaan kee akkam akka ture gaafata"
     ],
     [
      "He decides who you can see",
      "ማንን ማየት እንደምትችዪ እሱ ይወስናል",
      "Eenyu akka argitu inni murteessa"
     ]
    ],
    "c": 1,
    "e": [
     "Controlling who you see is a warning sign of abuse.",
     "ማንን እንደምታዪ መቆጣጠር የጥቃት ምልክት ነው።",
     "Eenyu akka argitu to'achuun mallattoo miidhaati."
    ]
   },
   // REVIEW: native speaker (added for Prompt 2: harmful practices)
   {
    "q": [
     "Her family plans to marry her to a man when she is 14. Is this abuse?",
     "ቤተሰቧ በ14 ዓመቷ ለአንድ ሰው ሊድሯት አቅደዋል። ይህ ጥቃት ነው?",
     "Maatiin ishee yeroo umuriin ishee 14 ta'etti nama tokkoof heerumsiisuuf karoorfataniiru. Kun miidhaa dha?"
    ],
    "opts": [
     [
      "Yes, child marriage is a harmful practice",
      "አዎ፣ ያለ ዕድሜ ጋብቻ ጎጂ ልማድ ነው",
      "Eeyyee, heerumni ijoollummaa aadaa miidhaa geessisu dha"
     ],
     [
      "No, it is family tradition",
      "አይ፣ የቤተሰብ ባህል ነው",
      "Lakki, aadaa maatii ti"
     ]
    ],
    "c": 0,
    "e": [
     "Child marriage and FGM are harmful practices. Ethiopia's Criminal Code makes both of them crimes.",
     "ያለ ዕድሜ ጋብቻና የሴት ልጅ ግርዛት ጎጂ ልማዳዊ ድርጊቶች ናቸው። የኢትዮጵያ የወንጀል ሕግ ሁለቱንም ወንጀል አድርጓቸዋል።",
     "Heerumni ijoollummaa fi dhaqna qabaan aadaa miidhaa geessisanii dha. Seerri Yakkaa Itoophiyaa lachuu yakka taasiseera."
    ]
   }
  ]
 },
 {
  "name": [
   "Not your fault",
   "ጥፋትሽ አይደለም",
   "Dogoggora kee miti"
  ],
  "qs": [
   {
    "q": [
     "\"If he says sorry, it will not happen again.\"",
     "«ይቅርታ ከጠየቀ ዳግም አይደገምም።»",
     "«Yoo dhiifama gaafate, irra deebi'ee hin uumamu.»"
    ],
    "opts": [
     [
      "Myth",
      "አፈ ታሪክ",
      "Soba"
     ],
     [
      "Fact",
      "እውነት",
      "Dhugaa"
     ]
    ],
    "c": 0,
    "e": [
     "Abuse often comes back in a cycle. Apologies are often part of it.",
     "ጥቃት ብዙ ጊዜ በዑደት ይመለሳል። ይቅርታ ብዙውን ጊዜ የዑደቱ አካል ነው።",
     "Miidhaan yeroo baay'ee marsaan deebi'a. Dhiifamni yeroo baay'ee kutaa isaati."
    ]
   },
   {
    "q": [
     "\"If she stays, it is her own fault.\"",
     "«ከቆየች የራሷ ጥፋት ነው።»",
     "«Yoo turte, dogoggora ishee mataa isheeti.»"
    ],
    "opts": [
     [
      "Myth",
      "አፈ ታሪክ",
      "Soba"
     ],
     [
      "Fact",
      "እውነት",
      "Dhugaa"
     ]
    ],
    "c": 0,
    "e": [
     "Fear, money, children and family pressure keep women in danger. She needs support, not blame.",
     "ፍርሃት፣ ገንዘብ፣ ልጆችና የቤተሰብ ጫና ሴቶችን በአደጋ ውስጥ ያቆያሉ። የሚያስፈልጋት ድጋፍ እንጂ ወቀሳ አይደለም።",
     "Sodaan, maallaqni, ijoolleen fi dhiibbaan maatii dubartoota balaa keessatti hambisu. Deeggarsa barbaaddi malee komii miti."
    ]
   }
  ]
 },
 {
  "name": [
   "Money and control",
   "ገንዘብና ቁጥጥር",
   "Maallaqa fi to'annoo"
  ],
  "qs": [
   {
    "q": [
     "\"Controlling a woman's money is a form of abuse.\"",
     "«የሴትን ገንዘብ መቆጣጠር የጥቃት አይነት ነው።»",
     "«Maallaqa dubartii to'achuun gosa miidhaati.»"
    ],
    "opts": [
     [
      "Myth",
      "አፈ ታሪክ",
      "Soba"
     ],
     [
      "Fact",
      "እውነት",
      "Dhugaa"
     ]
    ],
    "c": 1,
    "e": [
     "Economic abuse keeps women dependent and makes leaving harder.",
     "ኢኮኖሚያዊ ጥቃት ሴቶችን ጥገኛ ያደርጋል፤ መውጣትንም ያከብዳል።",
     "Miidhaan diinagdee dubartoota hirkattoota taasisa, ba'uus ni cimsa."
    ]
   },
   {
    "q": [
     "He takes her salary and gives her a little each week. What is this?",
     "ደሞዟን ወስዶ በየሳምንቱ ትንሽ ይሰጣታል። ይህ ምንድን ነው?",
     "Mindaa ishee fudhatee torbanitti xiqqoo kennaaf. Kun maali?"
    ],
    "opts": [
     [
      "Normal family budgeting",
      "የተለመደ የቤተሰብ በጀት",
      "Baajata maatii idilee"
     ],
     [
      "Economic abuse",
      "ኢኮኖሚያዊ ጥቃት",
      "Miidhaa diinagdee"
     ]
    ],
    "c": 1,
    "e": [
     "Taking her income and controlling it is economic abuse.",
     "ገቢዋን ወስዶ መቆጣጠር ኢኮኖሚያዊ ጥቃት ነው።",
     "Galii ishee fudhatanii to'achuun miidhaa diinagdeeti."
    ]
   },
   // REVIEW: native speaker (added for Prompt 2: trafficking)
   {
    "q": [
     "A man offers her a job in another city. When she arrives, he keeps her ID and her pay, and she cannot leave. What is this?",
     "አንድ ሰው በሌላ ከተማ ሥራ ያቀርብላታል። ስትደርስ መታወቂያዋንና ደሞዟን ይይዛል፤ መውጣትም አትችልም። ይህ ምንድን ነው?",
     "Namni tokko magaalaa biraatti hojii isheef dhiyeessa. Yeroo geessu eenyummeessaa fi mindaa ishee qabata, isheenis ba'uu hin dandeessu. Kun maali?"
    ],
    "opts": [
     [
      "A normal job",
      "የተለመደ ሥራ",
      "Hojii idilee"
     ],
     [
      "Trafficking or exploitation",
      "ሕገወጥ የሰዎች ዝውውር ወይም ብዝበዛ",
      "Daldala namaa ykn saamicha"
     ]
    ],
    "c": 1,
    "e": [
     "Taking her papers and pay so she cannot leave is trafficking or exploitation. It is a crime, and she can get help.",
     "ሰነዶቿንና ደሞዟን ይዞ እንዳትወጣ ማድረግ ሕገወጥ የሰዎች ዝውውር ወይም ብዝበዛ ነው። ወንጀል ነው፤ እርዳታም ማግኘት ትችላለች።",
     "Akka hin baane waraqaa fi mindaa ishee qabachuun daldala namaa ykn saamicha dha. Yakka dha, isheenis gargaarsa argachuu dandeessi."
    ]
   }
  ]
 },
 {
  "name": [
   "Safe online",
   "በበይነ መረብ ደህንነት",
   "Interneetii irratti nageenya"
  ],
  "qs": [
   {
    "q": [
     "Someone threatens to post her private photos unless she pays. What should she do first?",
     "አንድ ሰው ካልከፈለች የግል ፎቶዎቿን እንደሚለጥፍ ያስፈራራታል። መጀመሪያ ምን ማድረግ አለባት?",
     "Namni tokko yoo hin kaffalle suuraa dhuunfaa ishee akka maxxansu doorsisa. Dursa maal gochuu qabdi?"
    ],
    "opts": [
     [
      "Pay quickly",
      "በፍጥነት መክፈል",
      "Dafee kaffaluu"
     ],
     [
      "Save screenshots and get help",
      "ስክሪንሾት አስቀምጦ እርዳታ መጠየቅ",
      "Iskiriinshootii kuusuu fi gargaarsa gaafachuu"
     ]
    ],
    "c": 1,
    "e": [
     "Do not pay. Save the proof and ask for help. It is never her fault.",
     "አትክፈል። ማስረጃውን አስቀምጦ እርዳታ መጠየቅ። ጥፋቷ በፍጹም አይደለም።",
     "Hin kaffalin. Ragaa kuusii gargaarsa gaafadhu. Gonkumaa dogoggora ishee miti."
    ]
   },
   {
    "q": [
     "\"Checking her phone every night is a sign of love.\"",
     "«በየምሽቱ ስልኳን መፈተሽ የፍቅር ምልክት ነው።»",
     "«Halkan halkan bilbila ishee sakatta'uun mallattoo jaalalaa ti.»"
    ],
    "opts": [
     [
      "Myth",
      "አፈ ታሪክ",
      "Soba"
     ],
     [
      "Fact",
      "እውነት",
      "Dhugaa"
     ]
    ],
    "c": 0,
    "e": [
     "Constant checking is control, not love.",
     "የማያቋርጥ ፍተሻ ቁጥጥር እንጂ ፍቅር አይደለም።",
     "Sakatta'iinsi itti fufaa to'annoo malee jaalala miti."
    ]
   }
  ]
 },
 {
  "name": [
   "Getting help",
   "እርዳታ ማግኘት",
   "Gargaarsa argachuu"
  ],
  "qs": [
   {
    "q": [
     "Your friend tells you she is being hurt. What do you do first?",
     "ጓደኛሽ እየተጎዳች እንደሆነ ትነግርሻለች። መጀመሪያ ምን ታደርጊያለሽ?",
     "Hiriyaan kee akka miidhamaa jirtu sitti himti. Dursa maal goota?"
    ],
    "opts": [
     [
      "Listen and believe her",
      "አዳምጪና እመኛት",
      "Dhaggeeffadhuu amani"
     ],
     [
      "Tell her to keep the family together",
      "ቤተሰቡን እንድታቆይ ንገሪያት",
      "Akka maatii walitti qabdu itti himi"
     ]
    ],
    "c": 0,
    "e": [
     "Listening and believing her is the best first step.",
     "ማዳመጥና ማመን ምርጥ የመጀመሪያ እርምጃ ነው።",
     "Dhaggeeffachuu fi amanuun tarkaanfii jalqabaa gaarii dha."
    ]
   },
   {
    "q": [
     "Someone is in danger right now. Which number can she call?",
     "አንድ ሰው አሁን አደጋ ላይ ነው። የትኛውን ቁጥር መደወል ትችላለች?",
     "Namni tokko amma balaa keessa jira. Lakkoofsa kam bilbiluu dandeessi?"
    ],
    "opts": [
     [
      "991 Police",
      "991 ፖሊስ",
      "991 Poolisii"
     ],
     [
      "There is no number",
      "ምንም ቁጥር የለም",
      "Lakkoofsi hin jiru"
     ]
    ],
    "c": 0,
    "e": [
     "Police 991, helpline 7711. SaveHewan can also send a silent alert.",
     "ፖሊስ 991፣ የእርዳታ መስመር 7711። SaveHewan ዝምተኛ ማንቂያም መላክ ይችላል።",
     "Poolisii 991, sarara gargaarsaa 7711. SaveHewan akeekkachiisa callisaas erguu danda'a."
    ]
   }
  ]
 }
];

/** topics[key][langIndex] = [title, body][] */
export const TOPICS: Record<TopicKey, [string, string][][]> = {
 "signs": [
  [
   [
    "Physical",
    "Hitting, pushing, burning, choking, or locking you in."
   ],
   [
    "Sexual",
    "Any sexual act without your free consent, by anyone."
   ],
   [
    "Emotional",
    "Insults, threats, constant control, cutting you off from family and friends."
   ],
   [
    "Economic",
    "Taking your money or stopping you from working or studying."
   ]
  ],
  [
   [
    "አካላዊ",
    "መምታት፣ መግፋት፣ ማቃጠል፣ ማነቅ ወይም ቤት ውስጥ መቆለፍ።"
   ],
   [
    "ጾታዊ",
    "ያለ ነፃ ፈቃድሽ የሚፈጸም ማንኛውም ጾታዊ ድርጊት፣ በማንም ቢሆን።"
   ],
   [
    "ስሜታዊ",
    "ስድብ፣ ማስፈራራት፣ የማያቋርጥ ቁጥጥር፣ ከቤተሰብና ከጓደኞች ማግለል።"
   ],
   [
    "ኢኮኖሚያዊ",
    "ገንዘብሽን መውሰድ ወይም እንዳትሰሪ ወይም እንዳትማሪ መከልከል።"
   ]
  ],
  [
   [
    "Kan qaamaa",
    "Rukutuu, dhiibuu, gubuu, hudhuu ykn mana keessatti cufuu."
   ],
   [
    "Kan saalaa",
    "Gocha saalaa fedhii kee bilisaa malee raawwatamu kamiyyuu, nama kamiinuu."
   ],
   [
    "Kan miiraa",
    "Arrabsoo, doorsisa, to'annaa itti fufaa, maatii fi hiriyoota irraa si adda baasuu."
   ],
   [
    "Kan diinagdee",
    "Maallaqa kee fudhachuu ykn akka hin hojjenne ykn hin baranne dhorkuu."
   ]
  ]
 ],
 "friend": [
  [
   [
    "Listen and believe her",
    "Let her speak. Do not doubt her story."
   ],
   [
    "Do not blame her",
    "Abuse is never her fault, whatever she did or wore."
   ],
   [
    "Respect her choices",
    "Do not push her to leave before she is ready. Leaving can be the most dangerous time."
   ],
   [
    "Share help quietly",
    "Tell her about SaveHewan or the USSD code. If she is in danger now, call 991."
   ]
  ],
  [
   [
    "አዳምጪና እመኛት",
    "እንድትናገር ፍቀጂላት። ታሪኳን አትጠራጠሪ።"
   ],
   [
    "አትውቀሻት",
    "ምንም ብታደርግ ወይም ብትለብስ ጥቃቱ ጥፋቷ አይደለም።"
   ],
   [
    "ውሳኔዋን አክብሪ",
    "ዝግጁ ሳትሆን እንድትለቅ አታስገድጃት። መልቀቅ በጣም አደገኛው ጊዜ ሊሆን ይችላል።"
   ],
   [
    "እርዳታን በጸጥታ አካፍዪ",
    "ስለ SaveHewan ወይም ስለ USSD ኮዱ ንገሪያት። አሁን አደጋ ላይ ከሆነች 991 ደውዪ።"
   ]
  ],
  [
   [
    "Dhaggeeffadhuu amani",
    "Akka dubbattu heyyami. Seenaa ishee hin shakkin."
   ],
   [
    "Ishee hin komatin",
    "Maal iyyuu haa goottu ykn haa uffattu, miidhaan dogoggora ishee miti."
   ],
   [
    "Filannoo ishee kabaji",
    "Osoo hin qophaa'in akka gadhiiftu hin dirqisiisin. Gadhiisuun yeroo balaa guddaa ta'uu danda'a."
   ],
   [
    "Gargaarsa callisaan qoodi",
    "Waa'ee SaveHewan ykn koodii USSD itti himi. Amma balaa keessa yoo jiraatte, 991 bilbili."
   ]
  ]
 ],
 "plan": [
  [
   [
    "Ready bag",
    "Keep your ID, some money and important papers together, or with someone you trust."
   ],
   [
    "Code word",
    "Agree on a word with someone you trust that means \"call for help\"."
   ],
   [
    "Know your way out",
    "Think about the safest way out of your home and where you could go."
   ],
   [
    "Phone ready",
    "Keep it charged and switch on Instant SOS from the home screen."
   ]
  ],
  [
   [
    "የተዘጋጀ ቦርሳ",
    "መታወቂያሽን፣ ጥቂት ገንዘብና አስፈላጊ ሰነዶችን በአንድ ቦታ ወይም ከምታምኛት ሰው ጋር አስቀምጪ።"
   ],
   [
    "ሚስጥራዊ ቃል",
    "«እርዳታ ጥሪ» ማለት የሆነ ቃል ከምታምኛት ሰው ጋር ተስማሙ።"
   ],
   [
    "መውጫሽን እወቂ",
    "ከቤትሽ በጣም አስተማማኝ መውጫና መሄድ የምትችዪበትን ቦታ አስቢ።"
   ],
   [
    "ስልክሽ ዝግጁ ይሁን",
    "ቻርጅ አድርጊውና ከዋናው ገጽ ፈጣን የአደጋ ጥሪን አብሪ።"
   ]
  ],
  [
   [
    "Boorsaa qophaa'e",
    "Eenyummeessaa, maallaqa muraasaa fi waraqaalee barbaachisoo bakka tokkotti ykn nama amanattu bira kaa'i."
   ],
   [
    "Jecha iccitii",
    "Nama amanattu wajjin jecha «gargaarsa waami» jedhu irratti waliigalaa."
   ],
   [
    "Karaa ba'umsaa beeki",
    "Karaa mana keetii irraa nagaan ittiin baatuu fi bakka deemuu dandeessu yaadi."
   ],
   [
    "Bilbila qophaa'e",
    "Chaarjii godhiitii fuula jalqabaa irraa SOS ariifachiisaa bani."
   ]
  ]
 ],
 "online": [
  [
   [
    "Save proof first",
    "Take screenshots with the date before you block or report."
   ],
   [
    "Lock your accounts",
    "Change passwords and turn on two-step login."
   ],
   [
    "Check your phone",
    "Look for apps you did not install and location sharing you did not switch on."
   ],
   [
    "Report the post",
    "Use the report button on the platform and tell someone you trust."
   ]
  ],
  [
   [
    "መጀመሪያ ማስረጃ አስቀምጪ",
    "ከማገድሽ ወይም ሪፖርት ከማድረግሽ በፊት ቀን ያለበት ስክሪንሾት አንሺ።"
   ],
   [
    "አካውንቶችሽን ቆልፊ",
    "የይለፍ ቃሎችን ቀይሪና ባለሁለት ደረጃ መግቢያን አብሪ።"
   ],
   [
    "ስልክሽን ፈትሺ",
    "ያልጫንሻቸውን መተግበሪያዎችና ያላበራሽውን የቦታ ማጋራት ፈልጊ።"
   ],
   [
    "ልጥፉን ሪፖርት አድርጊ",
    "በመድረኩ ላይ ያለውን የሪፖርት ቁልፍ ተጠቀሚና ለምታምኛት ሰው ንገሪ።"
   ]
  ],
  [
   [
    "Dursa ragaa kuusi",
    "Osoo hin cufin ykn hin gabaasin dura iskiriinshootii guyyaa qabu kaasi."
   ],
   [
    "Herrega kee cufi",
    "Jecha darbii jijjiiriitii seensa tarkaanfii lamaa bani."
   ],
   [
    "Bilbila kee sakatta'i",
    "Appii ati hin feene fi qooddii bakkaa ati hin banne barbaadi."
   ],
   [
    "Maxxansa gabaasi",
    "Furtuu gabaasaa marsariitii irratti fayyadamiitii nama amanattu itti himi."
   ]
  ]
 ],
 "rights": [
  [
   [
    "You have the right to be safe",
    "Violence against you is not a private family matter. You can ask for help."
   ],
   [
    "[Legal lead writes this]",
    "What the law says about domestic violence, rape, early marriage and FGM, in plain words."
   ]
  ],
  [
   [
    "በደህንነት የመኖር መብት አለሽ",
    "በአንቺ ላይ የሚደርስ ጥቃት የግል የቤተሰብ ጉዳይ አይደለም። እርዳታ መጠየቅ ትችያለሽ።"
   ],
   [
    "[የሕግ ባለሙያ ይጽፈዋል]",
    "ሕጉ ስለ ቤት ውስጥ ጥቃት፣ አስገድዶ መድፈር፣ ያለ ዕድሜ ጋብቻና የሴት ልጅ ግርዛት የሚለው፣ በቀላል ቃላት።"
   ]
  ],
  [
   [
    "Nageenyaan jiraachuuf mirga qabda",
    "Miidhaan sirratti raawwatamu dhimma maatii dhuunfaa miti. Gargaarsa gaafachuu dandeessa."
   ],
   [
    "[Ogeessi seeraa ni barreessa]",
    "Seerri waa'ee miidhaa manaa, gudeeddii, heerumaa umurii malee fi dhaqna qabaa maal akka jedhu, jecha salphaan."
   ]
  ]
 ]
};

/** setup[tab][langIndex] */
export const SETUP: Record<PhoneTab, SetupTab[]> = {
 "android": [
  {
   "trigger": "Press the power button 5 times",
   "steps": [
    {
     "n": 1,
     "t": "Open Settings, then Safety and emergency, then Emergency SOS."
    },
    {
     "n": 2,
     "t": "Tap Start setup. Use Change number to set 991."
    },
    {
     "n": 3,
     "t": "Add your trusted people and allow location sharing."
    },
    {
     "n": 4,
     "t": "Keep the 5-second countdown so you can cancel a mistake."
    }
   ],
   "note": "Needs Android 12 or later. It does not work with Battery Saver or airplane mode on. Live location needs mobile data or Wi-Fi. Samsung, Xiaomi and Huawei have their own version in safety settings."
  },
  {
   "trigger": "የማብሪያ ቁልፉን 5 ጊዜ ተጫኚ",
   "steps": [
    {
     "n": 1,
     "t": "Settings ክፈቺ፣ ከዚያ Safety & emergency፣ ከዚያ Emergency SOS።"
    },
    {
     "n": 2,
     "t": "Start setup ንኪ። በChange number 991 አስገቢ።"
    },
    {
     "n": 3,
     "t": "የምታምኛቸውን ሰዎች ጨምሪና ቦታ ማጋራትን ፍቀጂ።"
    },
    {
     "n": 4,
     "t": "ስህተትን ለመሰረዝ የ5 ሰከንድ ቆጠራውን ተዪው።"
    }
   ],
   "note": "አንድሮይድ 12 ወይም ከዚያ በላይ ያስፈልጋል። Battery Saver ወይም airplane mode ሲበራ አይሰራም። የቀጥታ ቦታ ዳታ ወይም Wi-Fi ይፈልጋል። ሳምሰንግ፣ ሻኦሚና ሁዋዌ በደህንነት ቅንብሮቻቸው ውስጥ የራሳቸው ስሪት አላቸው።"
  },
  {
   "trigger": "Furtuu banaa al 5 tuqi",
   "steps": [
    {
     "n": 1,
     "t": "Settings bani, itti aansuun Safety & emergency, itti aansuun Emergency SOS."
    },
    {
     "n": 2,
     "t": "Start setup tuqi. Change number fayyadamiitii 991 galchi."
    },
    {
     "n": 3,
     "t": "Namoota amanamoo kee dabaliitii qooddii bakkaa heyyami."
    },
    {
     "n": 4,
     "t": "Dogoggora haquuf lakkoofsa sekondii 5 dhiisi."
    }
   ],
   "note": "Android 12 ykn isaa ol barbaachisa. Battery Saver ykn airplane mode yoo banamee jiraate hin hojjetu. Bakki yeroo ammaa daataa ykn Wi-Fi barbaada. Samsung, Xiaomi fi Huawei qindaa'ina nageenyaa isaanii keessatti kan mataa isaanii qabu."
  }
 ],
 "iphone": [
  {
   "trigger": "Triple-tap the back of the phone",
   "steps": [
    {
     "n": 1,
     "t": "In Shortcuts, make a shortcut: Get Current Location, then Send Message to your trusted people."
    },
    {
     "n": 2,
     "t": "Turn off Show When Run so it sends without asking."
    },
    {
     "n": 3,
     "t": "Open Settings, Accessibility, Touch, Back Tap, and choose Triple Tap."
    },
    {
     "n": 4,
     "t": "Pick your SaveHewan shortcut."
    }
   ],
   "note": "Back Tap needs iPhone 8 or later with iOS 14 or later. Triple Tap avoids most accidental alerts."
  },
  {
   "trigger": "የስልኩን ጀርባ ሶስት ጊዜ መታ አድርጊ",
   "steps": [
    {
     "n": 1,
     "t": "በShortcuts ውስጥ አቋራጭ ፍጠሪ፦ Get Current Location፣ ከዚያ Send Message ለምታምኛቸው ሰዎች።"
    },
    {
     "n": 2,
     "t": "ሳይጠይቅ እንዲልክ Show When Run አጥፊ።"
    },
    {
     "n": 3,
     "t": "Settings፣ Accessibility፣ Touch፣ Back Tap ክፈቺና Triple Tap ምረጪ።"
    },
    {
     "n": 4,
     "t": "የSaveHewan አቋራጭሽን ምረጪ።"
    }
   ],
   "note": "Back Tap iPhone 8 ወይም ከዚያ በኋላና iOS 14 ወይም ከዚያ በላይ ያስፈልገዋል። Triple Tap በስህተት የሚላኩ ማንቂያዎችን ይቀንሳል።"
  },
  {
   "trigger": "Duuba bilbilaa al sadi tuqi",
   "steps": [
    {
     "n": 1,
     "t": "Shortcuts keessatti gabaabsaa uumi: Get Current Location, itti aansuun Send Message namoota amanamoo keetiif."
    },
    {
     "n": 2,
     "t": "Osoo hin gaafatin akka ergu Show When Run cufi."
    },
    {
     "n": 3,
     "t": "Settings, Accessibility, Touch, Back Tap bani, Triple Tap filadhu."
    },
    {
     "n": 4,
     "t": "Gabaabsaa SaveHewan kee filadhu."
    }
   ],
   "note": "Back Tap iPhone 8 ykn isaa booda fi iOS 14 ykn isaa ol barbaachisa. Triple Tap akeekkachiisa dogoggoraa hir'isa."
  }
 ],
 "basic": [
  {
   "trigger": "Dial the SaveHewan code, then press 1",
   "steps": [
    {
     "n": 1,
     "t": "Dial the SaveHewan USSD code. No internet or smartphone needed."
    },
    {
     "n": 2,
     "t": "Press 1, \"I am in danger now\". Your trusted people get an SMS."
    },
    {
     "n": 3,
     "t": "Save your trusted people once in the USSD menu or at a partner centre."
    }
   ],
   "note": "On a basic phone the network knows the area of the nearest tower, not exact GPS. The alert says this honestly."
  },
  {
   "trigger": "የSaveHewan ኮድን ደውዪ፣ ከዚያ 1 ተጫኚ",
   "steps": [
    {
     "n": 1,
     "t": "የSaveHewan USSD ኮድን ደውዪ። ኢንተርኔት ወይም ስማርት ስልክ አያስፈልግም።"
    },
    {
     "n": 2,
     "t": "1 ተጫኚ፣ «አሁን አደጋ ላይ ነኝ»። የምታምኛቸው ሰዎች ኤስኤምኤስ ይደርሳቸዋል።"
    },
    {
     "n": 3,
     "t": "የምታምኛቸውን ሰዎች አንድ ጊዜ በUSSD ማውጫው ወይም በአጋር ማዕከል አስመዝግቢ።"
    }
   ],
   "note": "በተራ ስልክ ኔትወርኩ የሚያውቀው የቅርብ ማማውን አካባቢ እንጂ ትክክለኛ GPS አይደለም። ማንቂያው ይህንኑ በግልጽ ይናገራል።"
  },
  {
   "trigger": "Koodii SaveHewan bilbili, itti aansuun 1 tuqi",
   "steps": [
    {
     "n": 1,
     "t": "Koodii USSD SaveHewan bilbili. Interneetii ykn bilbila ismaartii hin barbaachisu."
    },
    {
     "n": 2,
     "t": "1 tuqi, «Amma balaa keessan jira». Namoonni amanamoo kee SMS argatu."
    },
    {
     "n": 3,
     "t": "Namoota amanamoo kee al tokko baafata USSD ykn giddugala hiriyaa irratti galmeessi."
    }
   ],
   "note": "Bilbila salphaa irratti networkiin naannoo masaraa dhihoo beeka malee GPS sirrii miti. Akeekkachiisni kana ifatti ibsa."
  }
 ]
};

/** Sample centre names, centres[langIndex][i] */
export const CENTRE_NAMES: string[][] = [
 [
  "Lideta One-Stop Centre (sample)",
  "Yeka One-Stop Centre (sample)",
  "Free legal aid clinic, Arada (sample)"
 ],
 [
  "የልደታ የአንድ ማዕከል አገልግሎት (ናሙና)",
  "የየካ የአንድ ማዕከል አገልግሎት (ናሙና)",
  "የአራዳ ነፃ የሕግ ድጋፍ (ናሙና)"
 ],
 [
  "Giddugala Tajaajila Tokkoo Lidetaa (fakkeenya)",
  "Giddugala Tajaajila Tokkoo Yekaa (fakkeenya)",
  "Deeggarsa seeraa bilisaa Araadaa (fakkeenya)"
 ]
];
