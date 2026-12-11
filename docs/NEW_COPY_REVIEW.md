# New copy to review before launch

The prototype (`prototype/Main.dc.html`, `prototype/Ussd.dc.html`) is the source of truth, and its text was copied verbatim.
The strings below were **not** in the prototype. The build needed them for screens the prototype did not draw: first setup, the decoy code, error states, the audio fallback and the centre sign-in.

**Amharic and Afaan Oromoo were drafted without a native speaker. Do not launch until a native speaker on the team has ticked each row.**

Source: `src/lib/i18n/extra.ts`. Triples are `[en, am, om]`. Fix the text there and nowhere else.

| Key | English | Amharic | Afaan Oromoo | am OK | om OK |
|---|---|---|---|---|---|
| `suWelcome` | Welcome to SaveHewan | እንኳን ወደ SaveHewan በደህና መጣሽ | Baga gara SaveHewan dhufte | ☐ | ☐ |
| `suIntro` | Choose a secret code. After this, the app looks like a weather site. To open SaveHewan, type your code in the city search. | ሚስጥራዊ ኮድ ምረጪ። ከዚህ በኋላ መተግበሪያው የአየር ሁኔታ ገጽ ይመስላል። SaveHewanን ለመክፈት ኮድሽን በከተማ መፈለጊያው ውስጥ ጻፊ። | Koodii iccitii filadhu. Kana booda appiin marsariitii haala qilleensaa fakkaata. SaveHewan banuuf, koodii kee barbaacha magaalaa keessatti barreessi. | ☐ | ☐ |
| `suCode` | Secret code (4–8 digits) | ሚስጥራዊ ኮድ (ከ4 እስከ 8 ቁጥሮች) | Koodii iccitii (lakkoofsa 4 hanga 8) | ☐ | ☐ |
| `suRepeat` | Confirm | እንደገና ጻፊው | Irra deebi'ii barreessi | ☐ | ☐ |
| `suPinWarn` | Don't use your phone's PIN. | ከስልክሽ መክፈቻ ኮድ (PIN) የተለየ ኮድ ተጠቀሚ። | Koodii PIN bilbila keetii irraa adda ta'e fayyadami. | ☐ | ☐ |
| `suDecoy` | Decoy code (optional) | የማታለያ ኮድ (አማራጭ) | Koodii gowwoomsaa (filannoo) | ☐ | ☐ |
| `suDecoyHelp` | If someone forces you to open the app, type this code. It opens an empty page and quietly alerts your trusted people. | አንድ ሰው መተግበሪያውን እንድትከፍቺ ቢያስገድድሽ ይህን ኮድ ጻፊ። ባዶ ገጽ ይከፍታል፤ የምታምኛቸውን ሰዎች በዝምታ ያሳውቃል። | Namni tokko akka appii bantu yoo si dirqisiise, koodii kana barreessi. Fuula duwwaa bana, namoota amanamoo kees callisaan beeksisa. | ☐ | ☐ |
| `suMismatch` | Codes don't match. | ሁለቱ ኮዶች አንድ አይደሉም። | Koodiiwwan lamaan tokko miti. | ☐ | ☐ |
| `suBadLen` | Use 4–8 digits. | ከ4 እስከ 8 ቁጥሮች ተጠቀሚ። | Lakkoofsa 4 hanga 8 fayyadami. | ☐ | ☐ |
| `suSame` | The decoy code must be different from your secret code. | የማታለያ ኮዱ ከሚስጥራዊ ኮድሽ የተለየ መሆን አለበት። | Koodiin gowwoomsaa koodii iccitii kee irraa adda ta'uu qaba. | ☐ | ☐ |
| `suStart` | Save and start | አስቀምጪና ጀምሪ | Kuusii jalqabi | ☐ | ☐ |
| `suSaving` | Saving… | እየተቆለፈ ነው… | Cufamaa jira… | ☐ | ☐ |
| `showCode` | Show code | ኮዱን አሳዪ | Koodii agarsiisi | ☐ | ☐ |
| `hideCode` | Hide code | ኮዱን ደብቂ | Koodii dhoksi | ☐ | ☐ |
| `hewanNoteAi` | Hewan is an AI and can make mistakes. It never makes legal or medical decisions. Danger checks run on your phone first. This chat is deleted when you leave. | ሄዋን AI ናት፤ ልትሳሳት ትችላለች። የሕግ ወይም የሕክምና ውሳኔ አትሰጥም። የአደጋ ፍተሻ መጀመሪያ በስልክሽ ላይ ይካሄዳል። ስትወጪ ውይይቱ ይጠፋል። | Hewan AI dha, dogoggora hojjechuu dandeessi. Murtee seeraa ykn fayyaa hin kennitu. Sakatta'iinsi balaa dura bilbila kee irratti hojjeta. Yeroo baatu haasaan ni haqama. | ☐ | ☐ |
| `bIntroAi` | Hello, I am Hewan, an AI helper. Choose a question below, or write to me in your own words. For big decisions, talk to a person. | ሰላም፣ እኔ ሄዋን ነኝ፤ የAI ረዳት ነኝ። ከታች ጥያቄ ምረጪ፣ ወይም በራስሽ ቃላት ጻፊልኝ። ለትልቅ ውሳኔ ከሰው ጋር ተነጋገሪ። | Akkam, ani Hewan, gargaartuu AI dha. Gaaffii armaan gadii filadhu, ykn jecha keetiin naaf barreessi. Murtee guddaaf nama waliin dubbadhu. | ☐ | ☐ |
| `bOffline` | Hewan's AI is offline right now. Here is what I can still help with: | የሄዋን AI አሁን አይሰራም። አሁንም በእነዚህ ልረዳሽ እችላለሁ፦ | AI Hewan amma hin hojjetu. Kanneen armaan gadiitiin amma iyyuu si gargaaruu nan danda'a: | ☐ | ☐ |
| `bRate` | You have sent many messages in a short time. Please wait a few minutes, or choose one of these: | በአጭር ጊዜ ብዙ መልዕክት ልከሻል። እባክሽ ጥቂት ደቂቃዎች ጠብቂ፣ ወይም ከእነዚህ አንዱን ምረጪ፦ | Yeroo gabaabaa keessatti ergaa baay'ee ergiteetta. Maaloo daqiiqaa muraasa eegi, ykn kanneen keessaa tokko filadhu: | ☐ | ☐ |
| `bSupport` | You matter. You don't have to go through this alone. Please talk to someone now: a trained person can listen. **Domain lead must approve.** | አንቺ ዋጋ አለሽ። ይህን ብቻሽን ማለፍ የለብሽም። እባክሽ አሁን ከአንድ ሰው ጋር ተነጋገሪ፤ የሰለጠነ ሰው ሊያዳምጥሽ ይችላል። | Ati barbaachisaa dha. Kana kophaa kee keessa darbuu hin qabdu. Maaloo amma nama waliin dubbadhu: namni leenji'e si dhaggeeffachuu danda'a. | ☐ | ☐ |
| `chOnline` | Someone is threatening me online | አንድ ሰው በኢንተርኔት እያስፈራራኝ ነው | Namni tokko interneeta irratti na sodaachisaa jira | ☐ | ☐ |
| `bOnline` | Do not pay, and do not send more photos or messages. Save screenshots that show the date, and keep them in Keep it safe: each one gets a time stamp. Report the account on the app or site where it happened. This also covers fake photos or videos of you, your private details being posted, and someone pretending to be you. You do not have to face this alone: talk to a person. | ገንዘብ አትክፈዪ፤ ተጨማሪ ፎቶ ወይም መልዕክት አትላኪ። ቀኑ የሚታይበትን ስክሪንሾት አስቀምጪና በ"በሚስጥር አስቀምጪ" ውስጥ አኑሪው፤ እያንዳንዱ የጊዜ ማህተም ያገኛል። አካውንቱን በተፈጠረበት መተግበሪያ ወይም ድረ-ገጽ ላይ ሪፖርት አድርጊ። ይህ ስለ አንቺ የተሰሩ ሐሰተኛ ፎቶዎችን ወይም ቪዲዮዎችን፣ የግል መረጃሽ መለጠፉን እና አንድ ሰው አንቺን መስሎ መቅረቡንም ይመለከታል። ይህን ብቻሽን መጋፈጥ የለብሽም፤ ከሰው ጋር ተነጋገሪ። | Hin kaffalin, suuraa ykn ergaa dabalataa hin ergin. Suuraa iskiriinii guyyaa agarsiisu kuusii, "Iccitiin kaa'i" keessa kaa'i: tokkoon tokkoon isaanii mallattoo yeroo argata. Akkaawuntii sana appii ykn marsariitii itti raawwatame irratti gabaasi. Kun suuraa ykn viidiyoo sobaa kee, odeeffannoo dhuunfaa kee maxxanfamuu fi nama si fakkeessee dhiyaatus ni ilaallata. Kana kophaa kee hin dandamattu: nama waliin dubbadhu. | ☐ | ☐ |
| `chAssault` | After sexual assault | ከወሲባዊ ጥቃት በኋላ | Miidhaa saalaa booda | ☐ | ☐ |
| `bAssault` | I am sorry this happened to you. It is not your fault. If you can, go to a One-Stop Centre as soon as possible: some treatments, and collecting evidence, work best soon after. You decide what happens next. Getting care does not mean you have to report. (Our medical lead checks this answer.) **Medical lead must approve.** | ይህ ስለደረሰብሽ አዝናለሁ። ያንቺ ጥፋት አይደለም። ከቻልሽ በተቻለ ፍጥነት ወደ አንድ ማዕከል (One-Stop Centre) ሂጂ፤ አንዳንድ ህክምናዎችና የማስረጃ አሰባሰብ ቶሎ ሲደረጉ የተሻለ ይሰራሉ። ቀጥሎ የሚሆነውን አንቺ ትወስኛለሽ። ህክምና ማግኘት ሪፖርት ማድረግ አለብሽ ማለት አይደለም። (የህክምና ባለሙያችን ይህን መልስ ያረጋግጣል።) | Kun waan si qunnameef nan gadda. Dogoggora kee miti. Yoo dandeesse, battalumatti Giddugala Tajaajila Tokkoo (One-Stop Centre) dhaqi: yaaliiwwan tokko tokkoo fi walitti qabiinsi ragaa yeroo dhiyootti yoo ta'e caalaatti hojjetu. Itti aansee maal akka ta'u ati murteessita. Yaalii argachuun gabaasuu qabda jechuu miti. (Hogganaan fayyaa keenya deebii kana ni mirkaneessa.) | ☐ | ☐ |
| `audioSoon` | Audio for this screen is coming soon. | የዚህ ገጽ ድምፅ በቅርቡ ይመጣል። | Sagaleen fuula kanaa dhiheenyatti ni dhufa. | ☐ | ☐ |
| `netError` | Could not connect. Try again, or call 991 or 7711. | መገናኘት አልተቻለም። እንደገና ሞክሪ፣ ወይም 991 ወይም 7711 ደውዪ። | Walqunnamuun hin danda'amne. Irra deebi'ii yaali, ykn 991 ykn 7711 bilbili. | ☐ | ☐ |
| `preciseLoc` | Send my exact location with alerts | ከማንቂያዎች ጋር ትክክለኛ ቦታዬን ላክ | Akeekkachiisa wajjin bakka koo sirrii ergi | ☐ | ☐ |
| `preciseLocSub` | Off: only your sub-city is sent. | ጠፍቷል፦ የሚላከው ክፍለ ከተማሽ ብቻ ነው። | Cufaa: kan ergamu kutaa magaalaa kee qofa. | ☐ | ☐ |
| `waitingCentre` | Waiting for the centre to enter the code… | ማዕከሉ ኮዱን እስኪጽፍ በመጠበቅ ላይ… | Hanga giddugalli koodii barreessutti eegaa jira… | ☐ | ☐ |
| `play` | Play | አጫውቺ | Taphachiisi | ☐ | ☐ |
| `centreSignIn` | Sign in | ግቢ | Seeni | ☐ | ☐ |
| `centrePick` | Choose your centre | ማዕከልሽን ምረጪ | Giddugala kee filadhu | ☐ | ☐ |

Also check:
- **Gender of address.** The Amharic uses feminine forms (ጻፊ, ምረጪ), as the prototype does.
- **"SaveHewan"** appears in `suWelcome` and `suIntro`. These show only during first setup, before the disguise is turned on.

## Danger-rule phrases added (domain lead to review)

File: `supabase/functions/_shared/dangerRules.ts`. These English phrases were added to the prototype's danger lists:

- `going to hurt me`
- `hurt me tonight`
- `he will hurt`
- `threatened to kill`
- `want to die`
- `end my life`
- `suicide`
- `he is coming`
- `outside my door`
- `broke the door`
- `can't breathe`
- `cannot breathe`
- `help me now`

- The Amharic and Afaan Oromoo lists are unchanged from the prototype. `npm run eval:hewan` lists the sentences they miss, so please add reviewed phrases for those.
- Matching is lower-case substring matching. A short stem such as `ደም` ("blood") also matches harmless sentences; for example, "blood donation" is a known false alarm in the eval.

## English-only screens (intentional)

These are for the team, centres or judges, not for her, so they are English only:
- the dashed "Demo only" notes (`VITE_DEMO_HINTS=1`);
- `/how-it-protects`;
- `/ussd-demo`;
- the `/centre` labels, except `centreSignIn` and `centrePick` above.

Translate them if centres need it.

## Self-harm keywords (prompt 1)

`src/lib/safety/keywords.ts` → `SELF_HARM` was written on build day in all three languages, without a native speaker or the domain lead.
The domain lead must review the English list. Native speakers must review the Amharic and Afaan Oromoo phrases, and add the common ways people really say this.

## Prompt 2 (features, content, offline)

Every new string is marked `// REVIEW: native speaker` in the code. Where:
- `src/lib/i18n/extra.ts`: the 8 abuse types and hints (`tHarmful`, `tTrafficking`, `tOther`, `h*`), Hewan's 7-question check (`bAbuseStart2`, `aq5`, `aq6`), "Where did it happen?" (`placeQ`, `p*`, `kPlace`), Listen (`listen`, `stopListen`, `audioSoon`), decks (`digDeeper`, `cardOf`, `rightsFooter`, `findLegalAid`), Rebuild (`work`, `workSub`, `chRebuild`, `bRebuild`, `actFinderWork`), anonymous counts and `/insights` (`countMe*`, `ins*`), offline (`offline`, `sms*`, `needsNet`).
- `src/lib/decks.ts`: Recognise abuse (4 new cards), Help a friend card 4 (adds 7711), Stay safe online card 4 (adds "never pay a blackmailer"), **all 7 Your rights cards (legal lead too)**.
- `src/lib/content.ts`: 2 new Learn questions (level 1 child marriage / FGM, level 3 trafficking).
- `src/lib/sampleData.ts`: 3 sample "Work and money support" names.
- `supabase/functions/_shared/ussdText.ts`: the 8-item category menu and need 5. Check that the Amharic menus fit on one USSD screen.
- `src/lib/safety/keywords.ts` v3: `rebuild` topic words (used only to pick a chip, never for safety).

Legal lead: the Amharic and Afaan Oromoo proclamation numbers are written in the Gregorian form from the deck (1156/2019, 1064/2017). Change them to the form people know if that is clearer.

## Silent alert by SMS (December 2026)

The silent alert now opens her own SMS app with a ready message (no server). New or changed strings in `src/lib/i18n/extra.ts`, marked `// REVIEW: native speaker`. The am/om message uses the plural "you", because it may go to several people.

| Key | English | Amharic | Afaan Oromoo | AM ok | OM ok |
|---|---|---|---|---|---|
| `smsAlertMsg` | I need help. I am near {area}. Please call me or come. | እርዳታ እፈልጋለሁ። {area} አካባቢ ነኝ። እባካችሁ ደውሉልኝ ወይም ኑ። | Gargaarsa nan barbaada. Naannoo {area} nan jira. Maaloo naaf bilbilaa ykn kottaa. | ☐ | ☐ |
| `silentAlertSub` (overrides prototype) | A ready SMS to your trusted people with your area and location. No call, no sound. | ለምታምኛቸው ሰዎች አካባቢሽንና ቦታሽን የያዘ የተዘጋጀ ኤስኤምኤስ። ጥሪ የለም፣ ድምፅ የለም። | SMS qophaa'e kan naannoo fi bakka kee qabu, namoota amanamoo keetiif. Bilbila hin qabu, sagalee hin qabu. | ☐ | ☐ |
| `smsTitle` (changed) | Send an SMS to your trusted people | ለምታምኛቸው ሰዎች ኤስኤምኤስ ላኪ | Namoota amanamoo keetiif SMS ergi | ☐ | ☐ |
| `smsSub` (changed) | Your SMS app opens with the message ready. Press Send there. It uses the normal phone network, not data. | የኤስኤምኤስ መተግበሪያሽ መልእክቱ ተዘጋጅቶ ይከፈታል። እዚያ «ላክ»ን ተጫኚ። የሚጠቀመው መደበኛውን የስልክ መስመር ነው እንጂ ዳታ አይደለም። | Appiin SMS kee ergaa qophaa'een bana. Achitti 'Ergi' tuqi. Kun sarara bilbilaa idilee fayyadama, daataa miti. | ☐ | ☐ |
| `smsLoc` | Add my exact location | ትክክለኛ ቦታዬን ጨምሪ | Bakka koo sirrii dabali | ☐ | ☐ |
| `smsLocWait` | Finding your location… | ቦታሽ እየተፈለገ ነው… | Bakki kee barbaadamaa jira… | ☐ | ☐ |
| `smsLocOk` | Your exact location is added as a map link. It goes only into this SMS. | ትክክለኛ ቦታሽ እንደ ካርታ ሊንክ ተጨምሯል። የሚገባው በዚህ ኤስኤምኤስ ውስጥ ብቻ ነው። | Bakki kee sirriin akka liinkii kaartaatti dabalameera. Kan galu SMS kana qofa keessa. | ☐ | ☐ |
| `smsLocNo` | Your location is not available. Allow location for this site, or send with your area only. | ቦታሽ አልተገኘም። ለዚህ ገጽ ቦታ መጠቀምን ፍቀጂ፣ ወይም በአካባቢሽ ብቻ ላኪ። | Bakki kee hin argamne. Marsariitii kanaaf bakka hayyami, ykn naannoo kee qofaan ergi. | ☐ | ☐ |
| `smsLocRetry` | Try again | እንደገና ሞክሪ | Irra deebi'ii yaali | ☐ | ☐ |
| `smsPreview` | Your message | መልእክትሽ | Ergaa kee | ☐ | ☐ |
| `smsToAll` | Message all {n} | ኤስኤምኤሱን ለሁሉም ({n}) ክፈቺ | SMS hunda isaaniif ({n}) bani | ☐ | ☐ |
| `smsEach` | If it does not reach everyone, send to one person at a time: | ለሁሉም ካልደረሰ፣ ለእያንዳንዱ ሰው ለየብቻ ላኪ፦ | Yoo hunda isaanii hin geenye, nama tokko tokkoof ergi: | ☐ | ☐ |
| `smsOpened` | Opened | ተከፍቷል | Banameera | ☐ | ☐ |

## English wording pass (December 2026)

Shorter, standard app wording for buttons, labels and short messages. Only the English changed: the Amharic and Afaan Oromoo text is copied unchanged from the prototype, so a native speaker only needs to check that it still matches the new English. Overrides live in `src/lib/i18n/extra.ts`. Keys already in `extra.ts` (`suCode`, `suPinWarn`, `suMismatch`, `suBadLen`, `suSaving`, `waitingCentre`, `findLegalAid`, `smsToAll`, `smsOpen`, `needsNet`) were changed in place; the first seven are updated in their tables above, the last three are in this table.

| Key | Before | After |
|---|---|---|
| `helpNowSub` | Silent alert, call, places near you | Silent alert, emergency calls, safe places |
| `findPlace` | Find a safe place near me | Find safe places nearby |
| `typeHere` | Write to Hewan… | Message Hewan… |
| `s1` | What happened? Choose all that fit. | What happened? Select all that apply. |
| `lockStory` | Lock my story | Save and lock |
| `edit` | Change my story | Edit story |
| `stamp` | Stamp | Add |
| `summary` | Make evidence summary | Create evidence summary |
| `needStory` | First save your story. Then you can share it. | Save your story first, then you can share it. |
| `codeSub` | It works once, for 24 hours. Nobody can read your story until you say yes on your phone. | Valid once, for 24 hours. No one can read your story until you allow it on your phone. |
| `consentTitle` | {c} wants to read your story. Allow? | {c} wants to read your story |
| `allow` | Yes, allow | Allow |
| `deny` | No | Don't allow |
| `accessLog` | Who opened it | Access history |
| `stopShare` | Stop sharing now | Stop sharing |
| `denied` | You said no. Nothing was shared. | You declined. Nothing was shared. |
| `newCode` | Make a new code | Create a new code |
| `enterCode` | Enter her code | Enter share code |
| `requestAccess` | Ask her permission | Request access |
| `codeHint` | Type the code shown on her phone. She must say yes before anything opens. | Enter the code shown on her phone. Nothing opens until she allows it. |
| `badCode` | This code does not work. | This code is invalid or has expired. |
| `centreReads` | Her story (read only) | Shared story (read-only) |
| `centreStopped` | She stopped sharing or said no. Access is closed. | Access closed. She stopped sharing or declined. |
| `ciSafe` | Good. The timer stopped and nobody was alerted. | Timer stopped. No one was alerted. |
| `lgSub` | 5 levels. Learn the truth and win your certificate. | 5 levels. Learn the facts and earn your certificate. |
| `seeCert` | See your certificate | View certificate |
| `digTitle` | Want to know more? Dig deeper: | Keep learning |
| `findLegalAid` | Find free legal aid near me | Find free legal aid nearby |
| `smsOpen` | Open the SMS | Open SMS app |
| `needsNet` | Needs internet. Connect and try again. Nothing is saved to send later. | No internet connection. Connect and try again. Nothing is saved to send later. |

## Prompt 4 (custom safety timer)

New strings in `src/lib/i18n/extra.ts`, marked `// REVIEW: native speaker`:

| Key | English | Amharic | Afaan Oromoo | AM ok | OM ok |
|---|---|---|---|---|---|
| `ciCustom` | Custom time | የራስሽ ጊዜ | Yeroo mataa kee | ☐ | ☐ |
| `ciHours` | Hours | ሰዓት | Sa'aatii | ☐ | ☐ |
| `ciMinutes` | Minutes | ደቂቃ | Daqiiqaa | ☐ | ☐ |
| `ciRange` | Choose from 1 minute to 4 hours. | ከ1 ደቂቃ እስከ 4 ሰዓት ምረጪ። | Daqiiqaa 1 hanga sa'aatii 4 filadhu. | ☐ | ☐ |
