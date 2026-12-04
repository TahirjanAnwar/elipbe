// UI texts in five languages. Order in every row: English, Dutch, Turkish, Arabic, Uyghur.
import { S } from './store.js';

export const LANGS = [
  { id: 'en', name: 'English' },
  { id: 'nl', name: 'Nederlands' },
  { id: 'tr', name: 'Türkçe' },
  { id: 'ar', name: 'العربية' },
  { id: 'ug', name: 'ئۇيغۇرچە' },
];
const IDX = { en: 0, nl: 1, tr: 2, ar: 3, ug: 4 };

export const T = {
  appSub: ['Learn to read Uyghur', 'Leer Oeigoers lezen', 'Uygurca okumayı öğren', 'تعلّم قراءة الأويغورية', 'ئۇيغۇرچە ئوقۇشنى ئۆگىنەيلى'],
  who: ['Who is learning?', 'Wie gaat er leren?', 'Kim öğreniyor?', 'من سيتعلّم؟', 'كىم ئۆگىنىدۇ؟'],
  addChild: ['Add child', 'Kind toevoegen', 'Çocuk ekle', 'إضافة طفل', 'بالا قوشۇش'],
  parents: ['Parents', 'Ouders', 'Ebeveynler', 'الوالدان', 'ئاتا-ئانىلار'],
  holdOpen: ['Hold to open', 'Ingedrukt houden', 'Açmak için basılı tutun', 'اضغط مطوّلاً للفتح', 'ئېچىش ئۈچۈن بېسىپ تۇرۇڭ'],
  thisWeek: ['this week', 'deze week', 'bu hafta', 'هذا الأسبوع', 'بۇ ھەپتە'],
  version: ['Version', 'Versie', 'Sürüm', 'الإصدار', 'نەشر'],
  checkUpdate: ['Check for updates', 'Zoeken naar updates', 'Güncellemeleri denetle', 'البحث عن تحديثات', 'يېڭىلانما بارمۇ؟'],
  checking: ['Checking…', 'Controleren…', 'Denetleniyor…', 'جارٍ التحقق…', 'تەكشۈرۈۋاتىدۇ…'],
  updating: ['Downloading the update…', 'Update downloaden…', 'Güncelleme indiriliyor…', 'جارٍ تنزيل التحديث…', 'يېڭىلانما چۈشۈۋاتىدۇ…'],
  upToDate: ['You have the newest version.', 'Je hebt de nieuwste versie.', 'En yeni sürümü kullanıyorsunuz.', 'لديك أحدث إصدار.', 'ئەڭ يېڭى نەشرنى ئىشلىتىۋاتىسىز.'],
  updateReady: ['A new version is ready.', 'Er is een nieuwe versie.', 'Yeni bir sürüm hazır.', 'يوجد إصدار جديد.', 'يېڭى نەشر تەييار.'],
  updateNow: ['Update now', 'Nu bijwerken', 'Şimdi güncelle', 'حدّث الآن', 'ھازىر يېڭىلاش'],
  noInternet: ['No internet. Try again later.', 'Geen internet. Probeer het later.', 'İnternet yok. Sonra tekrar deneyin.', 'لا يوجد إنترنت. حاول لاحقاً.', 'تور يوق. كېيىن قايتا سىناڭ.'],
  updateFailed: ['The update did not work. Try again.', 'De update is mislukt. Probeer opnieuw.', 'Güncelleme başarısız. Tekrar deneyin.', 'فشل التحديث. حاول مرة أخرى.', 'يېڭىلاش مەغلۇپ بولدى. قايتا سىناڭ.'],
  worksOffline: ['Works offline', 'Werkt offline', 'Çevrimdışı çalışır', 'يعمل بدون إنترنت', 'تورسىزمۇ ئىشلەيدۇ'],
  online: ['Online', 'Online', 'Çevrimiçi', 'متصل', 'توردا'],
  offline: ['Offline', 'Offline', 'Çevrimdışı', 'غير متصل', 'تورسىز'],
  install: ['Install app', 'App installeren', 'Uygulamayı yükle', 'تثبيت التطبيق', 'ئەپنى قاچىلاش'],
  next: ['Next', 'Verder', 'İleri', 'التالي', 'كېيىنكى'],
  prev: ['Back', 'Terug', 'Geri', 'السابق', 'ئالدىنقى'],
  back: ['Back', 'Terug', 'Geri', 'رجوع', 'قايتىش'],
  skip: ['Skip', 'Overslaan', 'Atla', 'تخطٍّ', 'ئاتلاش'],
  done: ['Done', 'Klaar', 'Bitti', 'تم', 'تامام'],
  clear: ['Clear', 'Wissen', 'Temizle', 'امسح', 'ئۆچۈرۈش'],
  save: ['Save', 'Opslaan', 'Kaydet', 'حفظ', 'ساقلاش'],
  cancel: ['Cancel', 'Annuleren', 'İptal', 'إلغاء', 'بىكار قىلىش'],
  del: ['Delete', 'Verwijderen', 'Sil', 'حذف', 'ئۆچۈرۈش'],
  edit: ['Edit', 'Bewerken', 'Düzenle', 'تعديل', 'تەھرىرلەش'],
  yes: ['Yes', 'Ja', 'Evet', 'نعم', 'ھەئە'],
  no: ['No', 'Nee', 'Hayır', 'لا', 'ياق'],

  nextLetter: ['Next letter', 'Volgende letter', 'Sonraki harf', 'الحرف التالي', 'كېيىنكى ھەرىپ'],
  allLearned: ['All 32 letters learned!', 'Alle 32 letters geleerd!', '32 harfin hepsi öğrenildi!', 'تعلّمت الحروف الـ 32 كلها!', '32 ھەرىپنىڭ ھەممىسىنى ئۆگەندىڭ!'],
  letters: ['Letters', 'Letters', 'Harfler', 'الحروف', 'ھەرىپلەر'],
  read: ['Join & read', 'Verbinden & lezen', 'Birleştir ve oku', 'اربط واقرأ', 'قوشۇپ ئوقۇش'],
  games: ['Games', 'Spelletjes', 'Oyunlar', 'ألعاب', 'ئويۇنلار'],
  stickers: ['Stickers', 'Stickers', 'Çıkartmalar', 'ملصقات', 'مۇكاپاتلار'],
  stars: ['Stars', 'Sterren', 'Yıldızlar', 'النجوم', 'يۇلتۇزلار'],
  streak: ['{n} days in a row', '{n} dagen op rij', '{n} gün üst üste', '{n} أيام متتالية', '{n} كۈن ئۇدا'],
  parentTip: ['Parents: record your voice in the settings (hold the gear).', 'Ouders: neem je stem op in de instellingen (houd het tandwiel ingedrukt).', 'Ebeveynler: ayarlarda sesinizi kaydedin (dişliyi basılı tutun).', 'للوالدين: سجّلوا أصواتكم في الإعدادات (اضغطوا مطوّلاً على الترس).', 'ئاتا-ئانىلار: تەڭشەكتە ئاۋازىڭىزنى ئۈنگە ئېلىڭ (چىشلىق چاقنى بېسىپ تۇرۇڭ).'],

  group: ['Group {n}', 'Groep {n}', 'Grup {n}', 'المجموعة {n}', '{n}-گۇرۇپپا'],
  hear: ['Listen', 'Luister', 'Dinle', 'استمع', 'ئاڭلاش'],
  trace: ['Trace', 'Natekenen', 'Çiz', 'ارسم', 'سىزىش'],
  play: ['Play', 'Spelen', 'Oyna', 'العب', 'ئويناش'],
  readStep: ['Read', 'Lezen', 'Oku', 'اقرأ', 'ئوقۇش'],
  forms: ['Shapes in a word', 'Vormen in een woord', 'Kelimedeki biçimleri', 'أشكاله في الكلمة', 'سۆزدىكى شەكىللىرى'],
  fAlone: ['alone', 'los', 'tek', 'منفصل', 'يالغۇز'],
  fStart: ['start', 'begin', 'baş', 'أول', 'بېشى'],
  fMiddle: ['middle', 'midden', 'orta', 'وسط', 'ئوتتۇرىسى'],
  fEnd: ['end', 'eind', 'son', 'آخر', 'ئاخىرى'],
  fJoined: ['joined', 'verbonden', 'bitişik', 'متصل', 'ئۇلانغان'],
  lamAlef: ['Together, these two letters make one special shape', 'Samen maken deze twee letters één speciale vorm', 'Bu iki harf yan yana gelince özel bir şekil olur', 'هذان الحرفان معًا يُكتبان بشكل خاص', 'بۇ ئىككى ھەرىپ قوشۇلسا، ئالاھىدە شەكىلدە يېزىلىدۇ'],
  chair: ['At the start of a word or a syllable, a vowel sits on the chair ئ', 'Aan het begin van een woord of lettergreep zit een klinker op het stoeltje ئ', 'Kelime ya da hece başında ünlü harf ئ sandalyesine oturur', 'في أول الكلمة أو المقطع يجلس حرف العلّة على الكرسي ئ', 'سۆز ياكى بوغۇم بېشىدا سوزۇق تاۋۇش «ئ» ئورۇندۇقىدا ئولتۇرىدۇ'],
  traceHint: ['Trace the dotted letter with your finger', 'Volg de gestippelde letter met je vinger', 'Noktalı harfi parmağınla çiz', 'تتبّع الحرف المنقّط بإصبعك', 'چېكىتلىك ھەرىپنى بارمىقىڭ بىلەن سىز'],
  tryAgain: ['Try again', 'Probeer opnieuw', 'Tekrar dene', 'حاول مرة أخرى', 'يەنە بىر قېتىم'],
  readHint: ['Read it, then tap to check', 'Lees het, tik dan om te kijken', 'Oku, sonra kontrol etmek için dokun', 'اقرأها ثم اضغط للتحقق', 'ئوقۇپ بولۇپ، بېسىپ تەكشۈر'],
  learned: ['Letter learned!', 'Letter geleerd!', 'Harf öğrenildi!', 'تعلّمت الحرف!', 'ھەرىپنى ئۆگەندىڭ!'],
  newSticker: ['New sticker!', 'Nieuwe sticker!', 'Yeni çıkartma!', 'ملصق جديد!', 'يېڭى مۇكاپات!'],
  toMap: ['All letters', 'Alle letters', 'Tüm harfler', 'كل الحروف', 'بارلىق ھەرىپلەر'],
  noVoice: ['No recording yet', 'Nog geen opname', 'Henüz kayıt yok', 'لا يوجد تسجيل بعد', 'تېخى ئۈن يوق'],

  level: ['Level {n}', 'Niveau {n}', 'Seviye {n}', 'المستوى {n}', '{n}-دەرىجە'],
  sentences: ['Sentences', 'Zinnen', 'Cümleler', 'جمل', 'جۈملىلەر'],
  practiceList: ['My practice list', 'Mijn oefenlijst', 'Çalışma listem', 'قائمة تدريبي', 'مەشىق تىزىملىكىم'],
  practiceEmpty: ['Tap the star on a card to add it here.', 'Tik op de ster van een kaart om hem hier te zetten.', 'Buraya eklemek için karttaki yıldıza dokun.', 'اضغط على النجمة في البطاقة لإضافتها هنا.', 'بۇ يەرگە قوشۇش ئۈچۈن كارتىدىكى يۇلتۇزنى باس.'],

  gBalloon: ['Pop the balloon', 'Ballonnen knallen', 'Balonu patlat', 'فرقع البالون', 'شار پارتلات'],
  gPicture: ['Find the picture', 'Zoek het plaatje', 'Resmi bul', 'اعثر على الصورة', 'رەسىم تاپ'],
  gBuild: ['Build the word', 'Bouw het woord', 'Kelimeyi kur', 'كوّن الكلمة', 'سۆز ياسا'],
  gFirst: ['First letter', 'Eerste letter', 'İlk harf', 'الحرف الأول', 'بىرىنچى ھەرىپ'],
  gJoin: ['Join letters', 'Letters verbinden', 'Harfleri birleştir', 'اربط الحروف', 'ھەرىپ قوش'],
  gSpeed: ['Speed round', 'Snelle ronde', 'Hızlı tur', 'جولة سريعة', 'تېز ئويۇن'],
  qLetter: ['Which letter?', 'Welke letter?', 'Hangi harf?', 'أيّ حرف؟', 'قايسى ھەرىپ؟'],
  qSame: ['Find the same letter', 'Zoek dezelfde letter', 'Aynı harfi bul', 'اعثر على الحرف نفسه', 'ئوخشاش ھەرىپنى تاپ'],
  qPicture: ['Which picture?', 'Welk plaatje?', 'Hangi resim?', 'أيّ صورة؟', 'قايسى رەسىم؟'],
  qWord: ['Which word?', 'Welk woord?', 'Hangi kelime?', 'أيّ كلمة؟', 'قايسى سۆز؟'],
  qFirst: ['Which letter does it start with?', 'Met welke letter begint het?', 'Hangi harfle başlıyor?', 'بأيّ حرف تبدأ؟', 'قايسى ھەرىپ بىلەن باشلىنىدۇ؟'],
  qJoin: ['Join them: which one is it?', 'Verbind ze: welke is het?', 'Birleştir: hangisi?', 'اربطهما: أيّها؟', 'قوشساق قايسى بولىدۇ؟'],
  qLatin: ['How do you say it?', 'Hoe zeg je het?', 'Nasıl okunur?', 'كيف تُقرأ؟', 'قانداق ئوقۇلىدۇ؟'],
  qBuild: ['Tap the letters in order', 'Tik de letters op volgorde aan', 'Harflere sırayla dokun', 'اضغط على الحروف بالترتيب', 'ھەرىپلەرنى رەت بويىچە باس'],
  score: ['Score', 'Score', 'Puan', 'النتيجة', 'نومۇر'],
  best: ['Best', 'Record', 'Rekor', 'الأفضل', 'ئەڭ يۇقىرى'],
  timeUp: ['Time is up!', 'De tijd is om!', 'Süre doldu!', 'انتهى الوقت!', 'ۋاقىت توشتى!'],
  again: ['Play again', 'Nog een keer', 'Tekrar oyna', 'العب مرة أخرى', 'يەنە ئويناش'],
  gameDone: ['Well done!', 'Goed gedaan!', 'Aferin!', 'أحسنت!', 'بارىكاللا!'],
  youGot: ['You got {n} stars', 'Je hebt {n} sterren', '{n} yıldız kazandın', 'حصلت على {n} نجوم', '{n} يۇلتۇز ئالدىڭ'],

  myStickers: ['My stickers', 'Mijn stickers', 'Çıkartmalarım', 'ملصقاتي', 'مۇكاپاتلىرىم'],
  stickerHint: ['Learn a letter to get its sticker.', 'Leer een letter en krijg de sticker.', 'Bir harf öğren, çıkartmasını kazan.', 'تعلّم حرفاً لتحصل على ملصقه.', 'ھەرىپ ئۆگەنسەڭ مۇكاپات ئالىسەن.'],

  name: ['Name', 'Naam', 'Ad', 'الاسم', 'ئىسمى'],
  age: ['Age', 'Leeftijd', 'Yaş', 'العمر', 'يېشى'],
  picture: ['Picture', 'Plaatje', 'Resim', 'الصورة', 'رەسىمى'],
  latinHelp: ['Latin letters as a helper', 'Latijnse letters als hulp', 'Yardımcı Latin harfleri', 'حروف لاتينية مساعدة', 'ياردەمچى لاتىن ھەرپلىرى'],
  latinHelpNote: ['Good for children who already read Dutch or English. Turn it off later.', 'Handig voor kinderen die al Nederlands of Engels lezen. Zet het later uit.', 'Hollandaca veya İngilizce okuyabilen çocuklar için iyi. Sonra kapatın.', 'مفيد للأطفال الذين يقرؤون الهولندية أو الإنجليزية. أطفئه لاحقاً.', 'گوللاندچە ياكى ئىنگلىزچە ئوقۇيالايدىغان بالىلارغا پايدىلىق. كېيىن تاقىۋېتىڭ.'],
  confirmDelete: ['Delete {name} and all progress?', '{name} en alle voortgang verwijderen?', '{name} ve tüm ilerlemesi silinsin mi?', 'حذف {name} وكل تقدّمه؟', '{name} ۋە ئۇنىڭ بارلىق ئىلگىرىلىشىنى ئۆچۈرەمسىز؟'],
  confirmReset: ['Start {name} from the beginning?', '{name} opnieuw laten beginnen?', '{name} baştan başlasın mı?', 'هل يبدأ {name} من البداية؟', '{name} بېشىدىن باشلامدۇ؟'],
  reset: ['Start over', 'Opnieuw beginnen', 'Baştan başla', 'ابدأ من جديد', 'بېشىدىن باشلاش'],
  nameNeeded: ['Enter a name first', 'Vul eerst een naam in', 'Önce bir ad girin', 'أدخل اسماً أولاً', 'ئالدى بىلەن ئىسىم يېزىڭ'],

  children: ['Children', 'Kinderen', 'Çocuklar', 'الأطفال', 'بالىلار'],
  language: ['Language', 'Taal', 'Dil', 'اللغة', 'تىل'],
  sfx: ['Sound effects', 'Geluidseffecten', 'Ses efektleri', 'المؤثرات الصوتية', 'ئاۋاز ئۈنۈملىرى'],
  on: ['On', 'Aan', 'Açık', 'تشغيل', 'ئوچۇق'],
  off: ['Off', 'Uit', 'Kapalı', 'إيقاف', 'تاقاق'],
  progress: ['Progress', 'Voortgang', 'İlerleme', 'التقدّم', 'ئىلگىرىلەش'],
  lettersOf: ['{n} of 32 letters', '{n} van 32 letters', '32 harften {n}', '{n} من 32 حرفاً', '32 ھەرىپتىن {n}'],
  practiceMore: ['Practise more:', 'Meer oefenen:', 'Daha çok çalışmalı:', 'يحتاج تمريناً:', 'كۆپرەك مەشىق قىلسۇن:'],
  voice: ['Your voice', 'Jouw stem', 'Sesiniz', 'صوتك', 'ئاۋازىڭىز'],
  voiceIntro: ['Record the letters and words in your own voice. Children learn best from a voice they love. Recordings stay on this device.', 'Neem de letters en woorden op met je eigen stem. Kinderen leren het best van een stem waar ze van houden. Opnames blijven op dit apparaat.', 'Harfleri ve kelimeleri kendi sesinizle kaydedin. Çocuklar sevdikleri bir sesten en iyi öğrenir. Kayıtlar bu cihazda kalır.', 'سجّل الحروف والكلمات بصوتك. يتعلّم الأطفال أفضل من صوت يحبّونه. تبقى التسجيلات على هذا الجهاز.', 'ھەرىپ ۋە سۆزلەرنى ئۆز ئاۋازىڭىز بىلەن ئۈنگە ئېلىڭ. بالىلار ياخشى كۆرىدىغان ئاۋازدىن ئەڭ ياخشى ئۆگىنىدۇ. ئۈنلەر مۇشۇ ئۈسكۈنىدە ساقلىنىدۇ.'],
  recLetters: ['Letter names', 'Letternamen', 'Harf adları', 'أسماء الحروف', 'ھەرىپ ناملىرى'],
  recWords: ['Words', 'Woorden', 'Kelimeler', 'الكلمات', 'سۆزلەر'],
  // The marks U+2068 and U+2069 keep the Uyghur examples in the right order inside left-to-right text.
  recSyl: ['Syllables (\u2068نا، ئان …\u2069)', 'Lettergrepen (\u2068نا، ئان …\u2069)', 'Heceler (\u2068نا، ئان …\u2069)', 'المقاطع (نا، ئان …)', 'بوغۇملار (نا، ئان …)'],
  recSent: ['Sentences', 'Zinnen', 'Cümleler', 'الجمل', 'جۈملىلەر'],
  recPraise: ['Praise', 'Lof', 'Övgü', 'عبارات المدح', 'ماختاش'],
  recMissing: ['Record the missing ones', 'Ontbrekende opnemen', 'Eksik olanları kaydet', 'سجّل الناقص', 'كەم قالغانلىرىنى ئۈنگە ئېلىش'],
  recHint: ['Tap the red button, say it, then tap again.', 'Tik op de rode knop, zeg het en tik nog een keer.', 'Kırmızı düğmeye dokunun, söyleyin, sonra tekrar dokunun.', 'اضغط الزر الأحمر، قلها، ثم اضغط مرة أخرى.', 'قىزىل كۇنۇپكىنى بېسىپ، ئوقۇپ بولۇپ، يەنە بېسىڭ.'],
  say: ['Say:', 'Zeg:', 'Söyleyin:', 'قل:', 'دەڭ:'],
  recCount: ['{n} of {m} recorded', '{n} van {m} opgenomen', '{m} öğeden {n} kayıtlı', '{n} من {m} مسجّلة', '{n} / {m} ئۈنگە ئېلىندى'],
  recording: ['Recording… tap to stop', 'Opnemen… tik om te stoppen', 'Kaydediliyor… durdurmak için dokunun', 'جارٍ التسجيل… اضغط للإيقاف', 'ئۈنگە ئېلىنىۋاتىدۇ… توختىتىش ئۈچۈن بېسىڭ'],
  allRecorded: ['Everything here is recorded.', 'Alles hier is opgenomen.', 'Buradaki her şey kaydedildi.', 'تم تسجيل كل شيء هنا.', 'بۇ يەردىكىلەرنىڭ ھەممىسى ئۈنگە ئېلىندى.'],
  redo: ['Again', 'Opnieuw', 'Tekrar', 'مرة أخرى', 'قايتا'],
  micError: ['The microphone is not available. Allow microphone access and try again.', 'De microfoon werkt niet. Geef toegang tot de microfoon en probeer opnieuw.', 'Mikrofon kullanılamıyor. Mikrofon izni verip tekrar deneyin.', 'الميكروفون غير متاح. اسمح بالوصول إليه وحاول مرة أخرى.', 'مىكروفون ئىشلىمىدى. مىكروفونغا ئىجازەت بېرىپ قايتا سىناڭ.'],
  tooQuiet: ['Too quiet or too short. Try again.', 'Te zacht of te kort. Probeer opnieuw.', 'Çok sessiz veya çok kısa. Tekrar deneyin.', 'الصوت منخفض أو قصير جداً. حاول مرة أخرى.', 'ئاۋاز بەك پەس ياكى بەك قىسقا. قايتا سىناڭ.'],
  voiceFile: ['Voice file', 'Stembestand', 'Ses dosyası', 'ملف الصوت', 'ئاۋاز ھۆججىتى'],
  voiceBuiltIn: ['The app already has {n} recordings built in. What you record yourself is played instead, on this device.', 'De app heeft al {n} opnames ingebouwd. Wat je zelf opneemt, wordt op dit apparaat in de plaats daarvan afgespeeld.', 'Uygulamada {n} hazır kayıt var. Kendi kaydettikleriniz bu cihazda onların yerine çalınır.', 'في التطبيق {n} تسجيلًا جاهزًا. ما تسجّله بنفسك يُشغَّل بدلًا منها على هذا الجهاز.', 'ئەپتە {n} ئاۋاز ئالدىنئالا بار. ئۆزىڭىز ئۈنگە ئالغانلىرىڭىز بۇ ئۈسكۈنىدە ئۇلارنىڭ ئورنىدا قويۇلىدۇ.'],
  voiceFileNote: ['Copy your recordings to another phone or tablet: save the file here, then load it there.', 'Zet je opnames op een andere telefoon of tablet: sla het bestand hier op en laad het daar.', 'Kayıtları başka bir telefona veya tablete taşıyın: dosyayı burada kaydedin, orada yükleyin.', 'انقل تسجيلاتك إلى هاتف أو جهاز لوحي آخر: احفظ الملف هنا ثم حمّله هناك.', 'ئۈنلەرنى باشقا تېلېفون ياكى تاختا كومپيۇتېرغا يۆتكەڭ: ھۆججەتنى بۇ يەردە ساقلاپ، ئۇ يەردە ئېچىڭ.'],
  exportVoice: ['Save voice file', 'Stembestand opslaan', 'Ses dosyasını kaydet', 'حفظ ملف الصوت', 'ئاۋاز ھۆججىتىنى ساقلاش'],
  importVoice: ['Load voice file', 'Stembestand laden', 'Ses dosyasını yükle', 'تحميل ملف الصوت', 'ئاۋاز ھۆججىتىنى ئېچىش'],
  imported: ['{n} recordings loaded', '{n} opnames geladen', '{n} kayıt yüklendi', 'تم تحميل {n} تسجيل', '{n} ئۈن ئېچىلدى'],
  badFile: ['This is not an Elipbe voice file.', 'Dit is geen Elipbe-stembestand.', 'Bu bir Elipbe ses dosyası değil.', 'هذا ليس ملف صوت لتطبيق Elipbe.', 'بۇ Elipbe ئاۋاز ھۆججىتى ئەمەس.'],
  noRecordings: ['There are no recordings yet.', 'Er zijn nog geen opnames.', 'Henüz kayıt yok.', 'لا توجد تسجيلات بعد.', 'تېخى ئۈن يوق.'],
  app: ['App', 'App', 'Uygulama', 'التطبيق', 'ئەپ'],
  canRead: ['Now you can read:', 'Nu kun je lezen:', 'Artık okuyabilirsin:', 'الآن تستطيع أن تقرأ:', 'ئەمدى ئوقۇيالايسەن:'],
  learnMore: ['Learn more letters first', 'Leer eerst meer letters', 'Önce daha fazla harf öğren', 'تعلّم حروفاً أكثر أولاً', 'ئالدى بىلەن يەنە ھەرىپ ئۆگەن'],
  lvl1: ['Vowel + letter', 'Klinker + letter', 'Ünlü + ünsüz', 'حرف علّة + حرف', 'سوزۇق + ئۈزۈك'],
  lvl2: ['Letter + vowel', 'Letter + klinker', 'Ünsüz + ünlü', 'حرف + حرف علّة', 'ئۈزۈك + سوزۇق'],
  lvl3: ['Short words', 'Korte woorden', 'Kısa kelimeler', 'كلمات قصيرة', 'قىسقا سۆزلەر'],
  lvl4: ['Words with two parts', 'Woorden met twee delen', 'İki heceli kelimeler', 'كلمات من مقطعين', 'ئىككى بوغۇملۇق سۆزلەر'],
  lvl5: ['Two parts, a bit harder', 'Twee delen, iets moeilijker', 'İki hece, biraz daha zor', 'مقطعان، أصعب قليلاً', 'ئىككى بوغۇم، سەل قىيىنراق'],
  lvl6: ['Long words', 'Lange woorden', 'Uzun kelimeler', 'كلمات طويلة', 'ئۇزۇن سۆزلەر'],
  record: ['Record', 'Opnemen', 'Kaydet', 'سجّل', 'ئۈنگە ئېلىش'],
  notOfflineYet: ['Open it once with internet, then it works offline too.', 'Open de app één keer met internet, dan werkt hij ook offline.', 'Bir kez internetle açın, sonra çevrimdışı da çalışır.', 'افتحه مرة مع الإنترنت، ثم يعمل بدونه أيضاً.', 'بىر قېتىم تور بىلەن ئېچىڭ، ئاندىن تورسىزمۇ ئىشلەيدۇ.'],
  saved: ['Saved', 'Opgeslagen', 'Kaydedildi', 'تم الحفظ', 'ساقلاندى'],
};

export const lang = () => S().settings.lang;
export const isRTL = () => lang() === 'ar' || lang() === 'ug';

// Sets the page language and writing direction (Arabic and Uyghur run right to left).
export function applyLang() {
  const el = document.documentElement;
  el.lang = lang();
  el.dir = isRTL() ? 'rtl' : 'ltr';
}

export function t(key, vars) {
  const row = T[key];
  let s = row ? (row[IDX[lang()] ?? 0] ?? row[0]) : key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}

// A word's meaning in the chosen language (nothing when the app itself is in Uyghur).
export function meaning(item) {
  const l = lang();
  if (l === 'ug' || !item || !item.m) return '';
  return item.m[l] || item.m.en;
}
