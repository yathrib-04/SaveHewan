// "Dig deeper" card decks: one idea per card, at most 2 short sentences, [en, am, om].
// Friend, plan and online keep the team's prototype copy; changed or new cards are marked.
// Rights cards use ONLY the legal facts listed in the organisers' training deck (UN Women).
// Every card marked "REVIEW: native speaker" was written on build day; rights cards also need the legal lead.
import type { Tri, TopicKey } from './content.ts';

export type DeckIcon =
  | 'hand' | 'message' | 'alert' | 'phone' | 'ear' | 'heart' | 'door' | 'share' | 'bag' | 'key' | 'battery'
  | 'camera' | 'lock' | 'search' | 'flag' | 'landmark' | 'users' | 'gavel' | 'briefcase' | 'globe' | 'info' | 'scale';
export interface DeckCard { id: string; icon: DeckIcon; title: Tri; body: Tri }

export const DECK_ORDER: TopicKey[] = ['signs', 'friend', 'plan', 'online', 'rights'];

export const DECKS: Record<TopicKey, DeckCard[]> = {
  // The 8 forms from the deck, grouped into 4 cards. REVIEW: native speaker (all 4)
  signs: [
    {
      id: 'signs-1', icon: 'hand',
      title: ['Physical and sexual violence', 'አካላዊና ጾታዊ ጥቃት', 'Miidhaa qaamaa fi saalaa'],
      body: [
        'Hitting, pushing, burning or choking is physical violence. Any sexual act without your free yes is sexual violence.',
        'መምታት፣ መግፋት፣ ማቃጠል ወይም ማነቅ አካላዊ ጥቃት ነው። ያለ ነፃ ፈቃድሽ የሚፈጸም ማንኛውም ጾታዊ ድርጊት ጾታዊ ጥቃት ነው።',
        "Rukutuu, dhiibuu, gubuu ykn hudhuu miidhaa qaamaa ti. Gochi saalaa eeyyama kee bilisaa malee raawwatamu kamiyyuu miidhaa saalaa ti.",
      ],
    },
    {
      id: 'signs-2', icon: 'message',
      title: ['Emotional and economic abuse', 'ስሜታዊና ኢኮኖሚያዊ ጥቃት', 'Miidhaa miiraa fi diinagdee'],
      body: [
        'Threats, insults and control are emotional abuse. Taking or controlling your money and resources is economic abuse.',
        'ማስፈራራት፣ ስድብና ቁጥጥር ስሜታዊ ጥቃት ነው። ገንዘብሽንና ንብረትሽን መውሰድ ወይም መቆጣጠር ኢኮኖሚያዊ ጥቃት ነው።',
        "Doorsisni, arrabsoo fi to'annoon miidhaa miiraa ti. Maallaqaa fi qabeenya kee fudhachuu ykn to'achuun miidhaa diinagdee ti.",
      ],
    },
    {
      id: 'signs-3', icon: 'alert',
      title: ['Harmful practices and trafficking', 'ጎጂ ልማዶችና ሕገወጥ ዝውውር', 'Aadaa miidhaa geessisu fi daldala namaa'],
      body: [
        'FGM and child marriage are harmful practices. Being tricked, sold or forced to work or sell sex is trafficking or exploitation.',
        'የሴት ልጅ ግርዛትና ያለ ዕድሜ ጋብቻ ጎጂ ልማዳዊ ድርጊቶች ናቸው። ተታሎ፣ ተሽጦ ወይም ተገዶ መሥራት ወይም ወሲብ መሸጥ ሕገወጥ ዝውውር ወይም ብዝበዛ ነው።',
        "Dhaqna qabaa fi heerumni ijoollummaa aadaa miidhaa geessisanii dha. Gowwoomfamanii, gurguramanii ykn dirqamanii hojjechuu ykn saala gurguruun daldala namaa ykn saamicha dha.",
      ],
    },
    {
      id: 'signs-4', icon: 'phone',
      title: ['Digital abuse, and when you are not sure', 'የዲጂታል ጥቃት፣ እና እርግጠኛ ሳትሆኚ', 'Miidhaa dijitaalaa, fi yeroo hin mirkaneeffanne'],
      body: [
        'Harassment, stalking or sharing your images online is digital abuse. If something feels wrong but has no name, it still counts.',
        'በኢንተርኔት ትንኮሳ፣ መከታተል ወይም ምስሎችሽን ማሰራጨት የዲጂታል ጥቃት ነው። አንድ ነገር ስህተት መስሎ ከተሰማሽ ስም ባይኖረውም ይቆጠራል።',
        "Interneetii irratti dararaan, hordoffiin ykn suuraa kee facaasuun miidhaa dijitaalaa ti. Wanti tokko sirrii akka hin taane yoo sitti dhagahame, maqaa yoo hin qabaatellee ni lakkaa'ama.",
      ],
    },
  ],
  friend: [
    { id: 'friend-1', icon: 'ear', title: ['Listen and believe her', 'አዳምጪና እመኛት', 'Dhaggeeffadhuu amani'], body: ['Let her speak. Do not doubt her story.', 'እንድትናገር ፍቀጂላት። ታሪኳን አትጠራጠሪ።', 'Akka dubbattu heyyami. Seenaa ishee hin shakkin.'] },
    { id: 'friend-2', icon: 'heart', title: ['Do not blame her', 'አትውቀሻት', 'Ishee hin komatin'], body: ['Abuse is never her fault, whatever she did or wore.', 'ምንም ብታደርግ ወይም ብትለብስ ጥቃቱ ጥፋቷ አይደለም።', 'Maal iyyuu haa goottu ykn haa uffattu, miidhaan dogoggora ishee miti.'] },
    { id: 'friend-3', icon: 'door', title: ['Respect her choices', 'ውሳኔዋን አክብሪ', 'Filannoo ishee kabaji'], body: ['Do not push her to leave before she is ready. Leaving can be the most dangerous time.', 'ዝግጁ ሳትሆን እንድትለቅ አታስገድጃት። መልቀቅ በጣም አደገኛው ጊዜ ሊሆን ይችላል።', "Osoo hin qophaa'in akka gadhiiftu hin dirqisiisin. Gadhiisuun yeroo balaa guddaa ta'uu danda'a."] },
    // Changed: adds the 7711 helpline. REVIEW: native speaker
    {
      id: 'friend-4', icon: 'share',
      title: ['Share help quietly', 'እርዳታን በጸጥታ አካፍዪ', 'Gargaarsa callisaan qoodi'],
      body: [
        'Tell her about SaveHewan, the USSD code or the 7711 helpline. If she is in danger now, call 991.',
        'ስለ SaveHewan፣ ስለ USSD ኮዱ ወይም ስለ 7711 የእርዳታ መስመር ንገሪያት። አሁን አደጋ ላይ ከሆነች 991 ደውዪ።',
        'Waa\'ee SaveHewan, koodii USSD ykn sarara gargaarsaa 7711 itti himi. Amma balaa keessa yoo jiraatte, 991 bilbili.',
      ],
    },
  ],
  plan: [
    { id: 'plan-1', icon: 'bag', title: ['Ready bag', 'የተዘጋጀ ቦርሳ', "Boorsaa qophaa'e"], body: ['Keep your ID, some money and important papers together, or with someone you trust.', 'መታወቂያሽን፣ ጥቂት ገንዘብና አስፈላጊ ሰነዶችን በአንድ ቦታ ወይም ከምታምኛት ሰው ጋር አስቀምጪ።', "Eenyummeessaa, maallaqa muraasaa fi waraqaalee barbaachisoo bakka tokkotti ykn nama amanattu bira kaa'i."] },
    { id: 'plan-2', icon: 'key', title: ['Code word', 'ሚስጥራዊ ቃል', 'Jecha iccitii'], body: ['Agree on a word with someone you trust that means "call for help".', '«እርዳታ ጥሪ» ማለት የሆነ ቃል ከምታምኛት ሰው ጋር ተስማሙ።', 'Nama amanattu wajjin jecha «gargaarsa waami» jedhu irratti waliigalaa.'] },
    { id: 'plan-3', icon: 'door', title: ['Know your way out', 'መውጫሽን እወቂ', "Karaa ba'umsaa beeki"], body: ['Think about the safest way out of your home and where you could go.', 'ከቤትሽ በጣም አስተማማኝ መውጫና መሄድ የምትችዪበትን ቦታ አስቢ።', 'Karaa mana keetii irraa nagaan ittiin baatuu fi bakka deemuu dandeessu yaadi.'] },
    { id: 'plan-4', icon: 'battery', title: ['Phone ready', 'ስልክሽ ዝግጁ ይሁን', "Bilbila qophaa'e"], body: ['Keep it charged and switch on Instant SOS from the home screen.', 'ቻርጅ አድርጊውና ከዋናው ገጽ ፈጣን የአደጋ ጥሪን አብሪ።', 'Chaarjii godhiitii fuula jalqabaa irraa SOS ariifachiisaa bani.'] },
  ],
  online: [
    { id: 'online-1', icon: 'camera', title: ['Save proof first', 'መጀመሪያ ማስረጃ አስቀምጪ', 'Dursa ragaa kuusi'], body: ['Take screenshots with the date before you block or report.', 'ከማገድሽ ወይም ሪፖርት ከማድረግሽ በፊት ቀን ያለበት ስክሪንሾት አንሺ።', 'Osoo hin cufin ykn hin gabaasin dura iskiriinshootii guyyaa qabu kaasi.'] },
    { id: 'online-2', icon: 'lock', title: ['Lock your accounts', 'አካውንቶችሽን ቆልፊ', 'Herrega kee cufi'], body: ['Change passwords and turn on two-step login.', 'የይለፍ ቃሎችን ቀይሪና ባለሁለት ደረጃ መግቢያን አብሪ።', 'Jecha darbii jijjiiriitii seensa tarkaanfii lamaa bani.'] },
    { id: 'online-3', icon: 'search', title: ['Check your phone', 'ስልክሽን ፈትሺ', "Bilbila kee sakatta'i"], body: ['Look for apps you did not install and location sharing you did not switch on.', 'ያልጫንሻቸውን መተግበሪያዎችና ያላበራሽውን የቦታ ማጋራት ፈልጊ።', 'Appii ati hin feene fi qooddii bakkaa ati hin banne barbaadi.'] },
    // Changed: adds "never pay a blackmailer". REVIEW: native speaker
    {
      id: 'online-4', icon: 'flag',
      title: ['Report it, never pay', 'ሪፖርት አድርጊ፣ በፍጹም አትክፈዪ', 'Gabaasi, gonkumaa hin kaffalin'],
      body: [
        'Use the report button on the platform and tell someone you trust. Never pay a blackmailer.',
        'በመድረኩ ላይ ያለውን የሪፖርት ቁልፍ ተጠቀሚና ለምታምኛት ሰው ንገሪ። ለሚያስፈራራሽ ሰው በፍጹም ገንዘብ አትክፈዪ።',
        'Furtuu gabaasaa marsariitii irratti fayyadamiitii nama amanattu itti himi. Nama si doorsisuuf gonkumaa hin kaffalin.',
      ],
    },
  ],
  // Task 3: legal facts exactly as listed in the organisers' deck. REVIEW: native speaker + legal lead (all 7)
  rights: [
    {
      id: 'rights-1', icon: 'landmark',
      title: ['FDRE Constitution (1995)', 'የኢፌዴሪ ሕገ መንግሥት (1995)', 'Heera Mootummaa RFDI (1995)'],
      body: [
        'Article 35 gives women equality and protects them from discrimination. Article 34 gives equal rights in marriage, divorce and family decisions.',
        'አንቀጽ 35 ለሴቶች እኩልነትን ይሰጣል፤ ከአድልዎም ይጠብቃቸዋል። አንቀጽ 34 በጋብቻ፣ በፍቺና በቤተሰብ ውሳኔዎች እኩል መብት ይሰጣል።',
        'Keewwatni 35 dubartootaaf walqixxummaa kenna, loogii irraas isaan eega. Keewwatni 34 gaa\'ela, hiikkaa fi murtee maatii keessatti mirga walqixa kenna.',
      ],
    },
    {
      id: 'rights-2', icon: 'users',
      title: ['Revised Family Code (2000)', 'የተሻሻለው የቤተሰብ ሕግ (2000)', "Seera Maatii Fooyya'e (2000)"],
      body: [
        'Wife and husband are equal inside marriage. Rules that treated women unfairly were removed.',
        'ሚስትና ባል በጋብቻ ውስጥ እኩል ናቸው። ሴቶችን የሚያዳሉ ሕጎች ተወግደዋል።',
        "Haati manaa fi abbaan manaa gaa'ela keessatti walqixa. Seeronni dubartoota loogan haqamaniiru.",
      ],
    },
    {
      id: 'rights-3', icon: 'gavel',
      title: ['Criminal Code (2004)', 'የወንጀል ሕግ (2004)', 'Seera Yakkaa (2004)'],
      body: [
        'Rape, abduction, early marriage, trafficking, forced prostitution and domestic violence are crimes. So are child pornography and harmful traditional practices.',
        'አስገድዶ መድፈር፣ ጠለፋ፣ ያለ ዕድሜ ጋብቻ፣ ሕገወጥ የሰዎች ዝውውር፣ የግዳጅ ዝሙት አዳሪነትና የቤት ውስጥ ጥቃት ወንጀሎች ናቸው። የሕፃናት የወሲብ ምስሎችና ጎጂ ልማዳዊ ድርጊቶችም ወንጀሎች ናቸው።',
        'Gudeeddiin, butiinsi, heerumni ijoollummaa, daldalli namaa, sagaagalummaan dirqamaa fi miidhaan manaa yakka dha. Fakkiiwwan saalaa daa\'immanii fi aadaan miidhaa geessisu illee yakka dha.',
      ],
    },
    {
      id: 'rights-4', icon: 'briefcase',
      title: ['At work and in public offices', 'በሥራ ቦታና በመንግሥት መሥሪያ ቤቶች', 'Hojii fi waajjiraalee mootummaa keessatti'],
      body: [
        'Labour Proclamation No. 1156/2019 bans sexual harassment and discrimination at work. Federal Civil Servants Proclamation No. 1064/2017 addresses sexual harassment in public offices.',
        'የሠራተኛ አዋጅ ቁጥር 1156/2019 በሥራ ቦታ ጾታዊ ትንኮሳንና አድልዎን ይከለክላል። የፌዴራል የመንግሥት ሠራተኞች አዋጅ ቁጥር 1064/2017 በመንግሥት መሥሪያ ቤቶች ያለ ጾታዊ ትንኮሳን ይመለከታል።',
        "Labsiin Hojjettootaa Lak. 1156/2019 hojii irratti dararaa saalaa fi loogii dhorka. Labsiin Hojjettoota Siivilii Federaalaa Lak. 1064/2017 waajjiraalee mootummaa keessatti dararaa saalaa ilaala.",
      ],
    },
    {
      id: 'rights-5', icon: 'globe',
      title: ['International promises', 'ዓለም አቀፍ ቃል ኪዳኖች', 'Waadaa idil-addunyaa'],
      body: [
        'Ethiopia has ratified CEDAW and the Maputo Protocol. They protect women from violence and harmful practices.',
        'ኢትዮጵያ CEDAWን እና የማፑቶ ፕሮቶኮልን አጽድቃለች። እነዚህ ሴቶችን ከጥቃትና ከጎጂ ልማዶች ይጠብቃሉ።',
        'Itoophiyaan CEDAW fi Pirootokoolii Maaputoo raggaasifteetti. Isaan dubartoota miidhaa fi aadaa miidhaa geessisu irraa eegu.',
      ],
    },
    {
      id: 'rights-6', icon: 'info',
      title: ['The honest picture', 'እውነታው', 'Dhugaa jiru'],
      body: [
        'Ethiopia does not yet have one complete law on GBV, and protection for survivors is still limited. Free legal aid can explain your options.',
        'ኢትዮጵያ እስካሁን በጾታ ላይ የተመሠረተ ጥቃትን የሚመለከት አንድ የተሟላ ሕግ የላትም፤ ለተጎጂዎች ያለው ጥበቃም አሁንም ውስን ነው። ነፃ የሕግ ድጋፍ አማራጮችሽን ሊያስረዳሽ ይችላል።',
        "Itoophiyaan ammayyuu seera miidhaa saala irratti hundaa'e guutuu tokko hin qabdu, eegumsi miidhamtootaaf jirus ammallee xiqqaa dha. Deeggarsi seeraa bilisaa filannoowwan kee siif ibsuu danda'a.",
      ],
    },
    {
      id: 'rights-7', icon: 'scale',
      title: ['Free legal aid', 'ነፃ የሕግ ድጋፍ', 'Deeggarsa seeraa bilisaa'],
      body: [
        'Ethiopian Women Lawyers Association (EWLA) [verify contact]. More free legal aid (sample) is listed below.',
        'የኢትዮጵያ ሴቶች ሕግ ባለሙያዎች ማኅበር (EWLA) [አድራሻው ይረጋገጥ]። ተጨማሪ ነፃ የሕግ ድጋፍ (ናሙና) ከታች ተዘርዝሯል።',
        'Waldaa Ogeeyyii Seeraa Dubartoota Itoophiyaa (EWLA) [teessoo mirkaneessi]. Deeggarsi seeraa bilisaa dabalataa (fakkeenya) armaan gaditti tarreeffameera.',
      ],
    },
  ],
};

/** The rights card that lists the sample legal-aid services from the directory. */
export const LEGAL_AID_CARD = 'rights-7';
