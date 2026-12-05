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
  suCode: ['Secret code (4 to 8 numbers)', 'ሚስጥራዊ ኮድ (ከ4 እስከ 8 ቁጥሮች)', 'Koodii iccitii (lakkoofsa 4 hanga 8)'],
  suRepeat: ['Type it again', 'እንደገና ጻፊው', 'Irra deebi\'ii barreessi'],
  suPinWarn: ['Use a different code from your phone PIN.', 'ከስልክሽ መክፈቻ ኮድ (PIN) የተለየ ኮድ ተጠቀሚ።', 'Koodii PIN bilbila keetii irraa adda ta\'e fayyadami.'],
  suDecoy: ['Decoy code (optional)', 'የማታለያ ኮድ (አማራጭ)', 'Koodii gowwoomsaa (filannoo)'],
  suDecoyHelp: [
    'If someone forces you to open the app, type this code. It opens an empty page and quietly alerts your trusted people.',
    'አንድ ሰው መተግበሪያውን እንድትከፍቺ ቢያስገድድሽ ይህን ኮድ ጻፊ። ባዶ ገጽ ይከፍታል፤ የምታምኛቸውን ሰዎች በዝምታ ያሳውቃል።',
    'Namni tokko akka appii bantu yoo si dirqisiise, koodii kana barreessi. Fuula duwwaa bana, namoota amanamoo kees callisaan beeksisa.',
  ],
  suMismatch: ['The two codes are not the same.', 'ሁለቱ ኮዶች አንድ አይደሉም።', 'Koodiiwwan lamaan tokko miti.'],
  suBadLen: ['Use 4 to 8 numbers.', 'ከ4 እስከ 8 ቁጥሮች ተጠቀሚ።', 'Lakkoofsa 4 hanga 8 fayyadami.'],
  suSame: ['The decoy code must be different from your secret code.', 'የማታለያ ኮዱ ከሚስጥራዊ ኮድሽ የተለየ መሆን አለበት።', 'Koodiin gowwoomsaa koodii iccitii kee irraa adda ta\'uu qaba.'],
  suStart: ['Save and start', 'አስቀምጪና ጀምሪ', 'Kuusii jalqabi'],
  showCode: ['Show code', 'ኮዱን አሳዪ', 'Koodii agarsiisi'],
  hideCode: ['Hide code', 'ኮዱን ደብቂ', 'Koodii dhoksi'],
  suSaving: ['Locking…', 'እየተቆለፈ ነው…', 'Cufamaa jira…'],
  audioSoon: ['Audio for this screen is coming soon.', 'የዚህ ገጽ ድምፅ በቅርቡ ይመጣል።', 'Sagaleen fuula kanaa dhiheenyatti ni dhufa.'],
  netError: ['Could not connect. Try again, or call 991 or 7711.', 'መገናኘት አልተቻለም። እንደገና ሞክሪ፣ ወይም 991 ወይም 7711 ደውዪ።', 'Walqunnamuun hin danda\'amne. Irra deebi\'ii yaali, ykn 991 ykn 7711 bilbili.'],
  preciseLoc: ['Send my exact location with alerts', 'ከማንቂያዎች ጋር ትክክለኛ ቦታዬን ላክ', 'Akeekkachiisa wajjin bakka koo sirrii ergi'],
  preciseLocSub: ['Off: only your sub-city is sent.', 'ጠፍቷል፦ የሚላከው ክፍለ ከተማሽ ብቻ ነው።', 'Cufaa: kan ergamu kutaa magaalaa kee qofa.'],
  waitingCentre: ['Waiting for the centre to type the code…', 'ማዕከሉ ኮዱን እስኪጽፍ በመጠበቅ ላይ…', 'Hanga giddugalli koodii barreessutti eegaa jira…'],
  play: ['Play', 'አጫውቺ', 'Taphachiisi'],
  centreSignIn: ['Sign in', 'ግቢ', 'Seeni'],
  centrePick: ['Choose your centre', 'ማዕከልሽን ምረጪ', 'Giddugala kee filadhu'],
} as const satisfies Record<string, readonly [string, string, string]>;
