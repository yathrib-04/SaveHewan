// Ported verbatim from the prototype (prototype/Main.dc.html, prototype/Ussd.dc.html).
// Triples are [en, am, om]. Do not edit copy here without the domain lead.
// Arrays are [am, om, en] as in the USSD prototype (L = 0 am, 1 om, 2 en).
export const USSD_LANG_MENU = "SaveHewan\n1. አማርኛ\n2. Afaan Oromoo\n3. English";
export const USSD_TEXT: Record<string, [string, string, string]> = {
 "main": [
  "SaveHewan\n1. አሁን አደጋ ላይ ነኝ\n2. በአቅራቢያዬ እርዳታ\n3. ታሪኬን በሚስጥር ላስቀምጥ\n4. ይህ ጥቃት ነው?\n0. ውጣ",
  "SaveHewan\n1. Amma balaa keessan jira\n2. Gargaarsa naannoo koo\n3. Seenaa koo iccitiin kaa'i\n4. Kun miidhaa dha?\n0. Ba'i",
  "SaveHewan\n1. I am in danger now\n2. Help near me\n3. Save my story privately\n4. Is this abuse?\n0. Exit"
 ],
 "danger": [
  "ዝምተኛ ማንቂያ ለምታምኛቸው ሰዎች ተልኳል።\nፖሊስ፦ 991\nየእርዳታ መስመር፦ 7711",
  "Akeekkachiisni callisaa namoota amanamoo keetiif ergameera.\nPoolisii: 991\nSarara gargaarsaa: 7711",
  "Silent alert sent to your trusted people.\nPolice: 991\nHelpline: 7711"
 ],
 // REVIEW: native speaker (5 = Work and money support, added for Prompt 2)
 "need": [
  "ምን ያስፈልግሻል?\n1. ሕክምና\n2. የሕግ ድጋፍ\n3. የሚያዳምጥ ሰው\n4. መጠለያ\n5. የሥራና የገንዘብ ድጋፍ\n0. ተመለስ",
  "Maal si barbaachisa?\n1. Yaala fayyaa\n2. Deeggarsa seeraa\n3. Nama dhaggeeffatu\n4. Iddoo baqannaa\n5. Deeggarsa hojii fi maallaqaa\n0. Deebi'i",
  "What do you need?\n1. Medical care\n2. Legal help\n3. Someone to talk to\n4. Safe shelter\n5. Work and money support\n0. Back"
 ],
 "area": [
  "ክፍለ ከተማ፦\n1 አራዳ 2 ቦሌ 3 ጉለሌ\n4 ቂርቆስ 5 ልደታ 6 የካ\n7 ሌላ\n0. ተመለስ",
  "Kutaa magaalaa:\n1 Arada 2 Bole 3 Gulele\n4 Kirkos 5 Lideta 6 Yeka\n7 Kan biraa\n0. Deebi'i",
  "Sub-city:\n1 Arada 2 Bole 3 Gulele\n4 Kirkos 5 Lideta 6 Yeka\n7 Other\n0. Back"
 ],
 "found": [
  "የቅርብ አገልግሎት (ናሙና) ተገኝቷል።\nዝርዝሩ ገለልተኛ በሆነ ኤስኤምኤስ ተልኳል።",
  "Tajaajilli dhihoo (fakkeenya) argameera.\nOdeeffannoon SMS giddu-galeessaan ergameera.",
  "Nearest service (sample) found.\nDetails sent in a neutral SMS."
 ],
 // REVIEW: native speaker. The 8 forms from the organisers' deck, same order as taxonomy.ts ABUSE_TYPES.
 "cat": [
  "ምን ተፈጠረ?\n1 አካላዊ\n2 ጾታዊ\n3 ስሜታዊ\n4 ኢኮኖሚያዊ\n5 ግርዛት/ያለ ዕድሜ ጋብቻ\n6 ዲጂታል\n7 ሕገወጥ ዝውውር\n8 ሌላ/እርግጠኛ አይደለሁም\n0 ተመለስ",
  "Maaltu ta'e?\n1 Qaamaa\n2 Saalaa\n3 Miiraa\n4 Diinagdee\n5 Dhaqna qabaa/heeruma ijoollummaa\n6 Dijitaalaa\n7 Daldala namaa\n8 Kan biraa/hin beeku\n0 Deebi'i",
  "What happened?\n1 Physical\n2 Sexual\n3 Emotional\n4 Economic\n5 FGM/child marriage\n6 Digital\n7 Trafficking\n8 Other/not sure\n0 Back"
 ],
 "when": [
  "መቼ?\n1. ዛሬ\n2. በዚህ ሳምንት\n3. በዚህ ወር\n4. ከዚያ በፊት\n0. ተመለስ",
  "Yoom?\n1. Har'a\n2. Torban kana\n3. Ji'a kana\n4. Kanaan dura\n0. Deebi'i",
  "When?\n1. Today\n2. This week\n3. This month\n4. Earlier\n0. Back"
 ],
 "saved": [
  "ታሪክሽ ተቀምጧል።\nየአንድ ጊዜ ኮድ፦ {code}\nበማዕከሉ አሳዪ። ስልክ ቁጥርሽ ከታሪኩ ጋር አይቀመጥም።",
  "Seenaan kee kuufameera.\nKoodii al tokkoo: {code}\nGiddugalatti agarsiisi. Lakkoofsi bilbila kee seenaa wajjin hin kuufamu.",
  "Your story is saved.\nOne-time code: {code}\nShow it at the centre. Your number is not stored with it."
 ],
 "abuse": [
  "አንድ ሰው ይመታሻል፣ ይሰድብሻል፣ ገንዘብሽን ይወስዳል ወይስ ያስገድድሻል?\n1. አዎ\n2. አይ",
  "Namni tokko si rukutaa, si arrabsaa, maallaqa kee fudhataa ykn si dirqisiisaa?\n1. Eeyyee\n2. Lakki",
  "Does someone hit you, insult you, take your money or force you?\n1. Yes\n2. No"
 ],
 "abuseYes": [
  "ይህ ጥቃት ነው። ጥፋቱ ያንቺ አይደለም።\nለእርዳታ 7711 ደውዪ ወይም ይህን ኮድ ደግመሽ 2 ተጫኚ።",
  "Kun miidhaa dha. Dogoggorri kee miti.\nGargaarsaaf 7711 bilbili ykn koodii kana irra deebi'ii 2 tuqi.",
  "This is abuse. It is not your fault.\nCall 7711 or dial this code again and press 2."
 ],
 "abuseNo": [
  "አሁንም የሆነ ነገር ትክክል ካልመሰለሽ 7711 ደውዪ።",
  "Ammas wanti tokko sirrii miti yoo sitti fakkaate 7711 bilbili.",
  "If something still feels wrong, call 7711."
 ],
 "sms": [
  "የቀጠሮ ኮድዎ {n} ነው። [ይረጋገጥ] ይደውሉና ኮዱን ይንገሩ።",
  "Koodiin beellama keessanii {n}. [mirkaneessi] bilbilaatii koodii himaa.",
  "Your appointment code is {n}. Call [verify] and give the code."
 ],
 "ended": [
  "ክፍለ ጊዜው አብቅቷል።\nበዚህ ስልክ ላይ ምንም አልተቀመጠም።",
  "Yeroon xumurameera.\nBilbila kana irratti homtuu hin kuufamne.",
  "Session ended.\nNothing is saved on this phone."
 ]
};
