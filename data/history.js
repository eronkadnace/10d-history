// Standalone ES module. All source fields refer to sources[].id.
// Coordinates are schematic percentages, NOT historical borders or GPS.
// Exhibit kinds describe educational procedural models, never museum scans.
// Status describes the limited claims below, not every statement citing a source.
// Legacy evidence IDs resolve in tests/source-audit.json; V3 review is in tests/v3-content-audit.json.
// Profile locators use the named edition/source, as reported by the independent audit.
// Audit-reported passages are not claimed as newly fetched or independently corroborated here.
const sourceMetadata = {
  'unesco-steppe': ['UNESCO', null, 'pending', [], 'redirected; requested chapter not retrieved'],
  'sun-secret-history': ['Anonymous; translated and edited by Wei Kwei Sun', 1937, 'partial', ['sun-boorchi', 'sun-zelme', 'sun-kinship', 'sun-four', 'sun-judge', 'sun-adoption', 'sun-sorkhon', 'sun-guards'], 'OCR passages inspected; narrative matching is not independent corroboration'],
  'uw-rubruck': ['William of Rubruck; translated by William Woodville Rockhill', 1900, 'partial', ['rubruck-life', 'rubruck-clothing', 'rubruck-music', 'rubruck-place'], '1900 translation; digital edition 2002; observer and period limitations'],
  'bm-coin': ['British Museum', null, 'pending', [], 'HTTP 403; prior search snippets not independently retrieved'],
  'bm-porcelain': ['British Museum', null, 'pending', [], 'HTTP 403; prior search snippets not independently retrieved'],
  'uw-rubruck-map': ['University of Washington, Silk Road Seattle', null, 'partial', ['route-title'], 'Title and image link only; route image not inspected'],
  'openstax14-1': ['OpenStax', null, 'partial', ['os-clans', 'os-allies', 'os-merit', 'os-naiman', 'os-geography'], 'Selected historical sections inspected; not endorsement of every textbook assertion'],
  'openstax14-2': ['OpenStax', null, 'partial', ['os-writing', 'os-borte', 'os-generals', 'os-yelu', 'os-relay', 'os-war', 'os-exchange', 'os-succession', 'os-paiza'], 'Selected passages; Yassa clauses and city construction date not verified'],
  'columbia-unity': ['Columbia University, Asia for Educators', null, 'partial', ['cu-unity'], 'Assembly, year and name supported; no title etymology adopted'],
  'columbia-identity': ['Columbia University, Asia for Educators', null, 'partial', ['cu-identity'], 'Reorganization and intended loyalty only'],
  'columbia-army': ['Columbia University, Asia for Educators', null, 'partial', ['cu-army'], 'Nominal hierarchy and tactics; not actual unit headcounts'],
  'columbia-ogedei': ['Columbia University, Asia for Educators', null, 'partial', ['cu-ogedei'], 'Reign, capital and taxes; no explicit city construction year 1235'],
  'columbia-pax': ['Columbia University, Asia for Educators', null, 'partial', ['cu-pax'], 'Relative trade safety; conflicts explicitly acknowledged'],
  'columbia-balance': ['Columbia University, Asia for Educators', null, 'partial', ['cu-balance'], 'Interpretive balance; not a casualty estimate'],
  'unesco-orkhon': ['UNESCO World Heritage Centre', null, 'pending', [], 'HTTP 403; no direct current verification'],
  'britannica-karakorum': ['Encyclopaedia Britannica', null, 'pending', [], 'HTTP 403; no direct current verification'],
  'altaica-stone': ['Monumenta Altaica; cited translation by Igor de Rachewiltz and Volker Rybatzki', null, 'partial', ['stone-reading'], 'Page year unknown; cited translation 2010 p.162; carving date remains uncertain'],
  'anu-stone': ['Igor de Rachewiltz', 2018, 'partial', ['anu-stone', 'anu-administration'], 'Distinguishes event from erection date; see footnotes 4, 7 and 10'],
  'sh-annotated': ['Anonymous; translated and annotated by Igor de Rachewiltz', null, 'partial', [], 'Section references reported by the independent HISTORICAL_AUDIT.md; not newly fetched in V3; chronicle attribution is not independent corroboration'],
  'dictionary-boorchi': ['Монголын түүхийн тайлбар толь', null, 'partial', [], 'Independent continuation audit reports corroboration of parentage, horse episode and right-wing command; not newly fetched in V3'],
  'dictionary-zelme': ['Монголын түүхийн тайлбар толь', null, 'partial', [], 'Independent continuation audit reports wound-care episode and 1206 appointment; not newly fetched in V3'],
  'iranica-mongols': ['Encyclopaedia Iranica', null, 'partial', [], 'Independent continuation audit reports joint western expedition, relay and regional limits of stability; not newly fetched in V3'],
  'bonn-karakorum': ['University of Bonn', null, 'partial', [], 'Independent audit identifies 1220 as a residence-site founding tradition, not completed urban construction; not newly fetched in V3'],
  'antiquity-karakorum': ['Antiquity', null, 'partial', [], 'Independent audit cites Mapping Karakorum for location and the 1235 construction phase; not newly fetched in V3']
};
const sourceClaimStatements = {
  "os-clans": "Fluid membership; protection of herds and households; resource management.",
  "os-allies": "Jamukha friendship then rivalry; Ong Khan/Kereit alliance and Borte rescue; eventual opposition.",
  "os-merit": "Selection of highest commanders on merit/loyalty.",
  "os-naiman": "1204 defeat and absorption of survivors; Naiman sheltered Jamukha and refugees.",
  "os-geography": "Temujin family setting; named tribal regions as approximate educational context.",
  "os-writing": "Page discusses kurultai, Uyghur-derived writing and records.",
  "os-borte": "Borte’s civilian role; primary wife and mother of the four sons including Ogedei in succession narrative.",
  "os-generals": "Trusted generals together crossing Georgia and Rus lands.",
  "os-yelu": "Khitan official; Chinggis connection and taxation/recordkeeping under Ogedei.",
  "os-relay": "Relay for communications, rest, horses and supplies; Ogedei expansion.",
  "os-war": "Approximate caravan/emissary crisis; destruction of Herat, Merv and Nishapur.",
  "os-exchange": "Discussion of exchange of goods, people and ideas alongside taxation and brutality.",
  "os-succession": "Ogedei death 1241 and subsequent infighting; Mongke majority support 1251; Ariq Boke surrender 1264 and separate khanate administration.",
  "os-paiza": "Rest and supply access for merchants carrying medallions.",
  "cu-unity": "1206 assembly of nobility, title; same page explicitly identifies personal/birth name Temujin.",
  "cu-identity": "Reorganization directed loyalty toward Chinggis rather than tribal leaders; opening mentions father’s death and mother maintaining family.",
  "cu-army": "Decimal hierarchy, close loyalty of high commanders, horses and feigned withdrawal.",
  "cu-ogedei": "Chinggis’s son/successor; Jin defeat 1234; Khara Khorum capital building; regular taxation and Muslim financial administrators; merchant support.",
  "cu-pax": "Relative inter-state contact and trader safety with continued conflict.",
  "cu-balance": "Balanced historical evaluation of exchange and violence.",
  "rubruck-life": "Felt dwellings, seasonal grazing, carts and camp organization.",
  "rubruck-clothing": "Saddles and felt saddle-cloths; silk/cotton and furs; wealth differences; east/south textile imports and Soldaia silk trade.",
  "rubruck-music": "Music and unfamiliar instruments at celebrations.",
  "rubruck-place": "Journey 1253–55 and Karakorum on the Orhon in editorial introduction.",
  "route-title": "Title and journey date range only.",
  "stone-reading": "Yisungge, Sartaul campaign gathering and 335 aldas; alternative readings listed.",
  "anu-stone": "Yesunge as Qasar’s second son and Chinggis’s nephew; 335 aldas; event summer 1224; erection 1224–25 favored but c.1270 alternative discussed; Hermitage location.",
  "anu-administration": "Uyghur-derived script; adjudicator Shigi Qutuqu adopted by Hoelun; records; later Chinqai and Yelu roles.",
  "sun-boorchi": "Boorchi parentage, horse recovery and right-wing ten-thousand command as chronicle narrative; advice with Mukhali on p.144.",
  "sun-zelme": "Jarchiutai’s son; early follower; cared for neck wound and fetched drink in narrative.",
  "sun-kinship": "Jelme/Subutai sibling relationship in this edition.",
  "sun-four": "Four heroes grouping; Mukhali/Boorchi advice and rewards in 1206 narrative.",
  "sun-judge": "Adjudication and written judgments in reward narrative.",
  "sun-adoption": "Adoption narrative and saving wounded Ogedei during Wang Khan battle.",
  "sun-sorkhon": "Taichiut captivity, family hiding Temujin, Chilaun and Shenbai as sons.",
  "sun-guards": "Personal guards, attendant corps and rotating duties; keshikten in edition."
};
export const sources = [
  { id: 'unesco-steppe', title: 'UNESCO — History of Civilizations of Central Asia, IV, Chinggis Khan and the Mongol State', url: 'https://en.unesco.org/silkroad/sites/default/files/knowledge-bank-article/vol_IVa%20silk%20road_the%20mongols%20and%20their%20state%20in%20the%20twelfth%20to%20the%20thirteenth%20century.pdf#page=5', note: 'Тэмүжиний төрсөн оны тухай сурвалжууд зөрдөг. Бага насны үйл явдлыг Монголын нууц товчооны өгүүлэмж гэж тэмдэглэв.' },
  { id: 'sun-secret-history', title: 'Wei Kwei Sun — The Secret History of the Mongol Dynasty (1937), Aligarh University', url: 'https://archive.org/stream/in.ernet.dli.2015.69880/2015.69880.Secret-History-Of-The-Mongol-Dynasty_djvu.txt', note: 'Их сургуулийн хэвлэлийн орчуулгын OCR дахь II–III, VII, IX–X бүлгийн холбогдох өгүүлэмжийг шалгав. Хуучин орчуулга, OCR алдаатай тул шууд эшлэл, нарийн овог, зүйлийн дугаар ашиглаагүй. Нууц товчооны өгүүлэмжийг бие даан нотлогдсон үйл явдалтай адилтгахгүй; хэрэглэгчийн сурах бичиг биш.' },
  { id: 'uw-rubruck', title: 'University of Washington, Silk Road Seattle — William of Rubruck (1253–1255)', url: 'https://depts.washington.edu/silkroad/texts/rubruck.html', note: 'Rockhill (1900) орчуулга, Jackson–Morgan (1990)-той тулгасан тайлбар. Yurts, Customs, Clothing хэсгийг ашиглав. Аялагчийн ажиглалт, шашин-соёлын өрөөсгөл байр суурийг ялгана; бүх өрх, бүх зууны нийтлэг дүрэм биш.' },
  { id: 'bm-coin', title: 'British Museum — шалгах каталогийн холбоос C_1967-0112-4', url: 'https://www.britishmuseum.org/collection/object/C_1967-0112-4', note: 'Энэ удаагийн шууд хүсэлт HTTP 403 буцаасан; каталогийн агуулгыг уншаагүй. Эдийн он, материал, гарал, захирагчтай холбоог баталгаажуулаагүй. Холбоос нь цааш шалгах лавлагаа болохоос тоглоомын зоосон загварыг уг бүртгэлийн эдтэй адилтгах нотолгоо биш.' },
  { id: 'bm-porcelain', title: 'British Museum — шалгах каталогийн холбоос A_Franks-1670', url: 'https://www.britishmuseum.org/collection/object/A_Franks-1670', note: 'Энэ удаагийн шууд хүсэлт HTTP 403 буцаасан; каталогийн агуулгыг уншаагүй. Эдийн он, материал, үйлдвэрлэсэн газар, тархалтыг баталгаажуулаагүй. Холбоос нь цааш шалгах лавлагаа; тоглоомын савны загварыг уг бүртгэлийн эдийн хуулбар гэж үзэхгүй.' },
  { id: 'uw-rubruck-map', title: 'University of Washington — Rubruck’s Route (1253–1255)', url: 'https://depts.washington.edu/silkroad/maps/rubruck.html', note: 'Хуудасны гарчиг, замын зурагт холбосон холбоосыг шалгав. Зургийн нарийн цэг, масштабыг баталгаажуулаагүй; үзмэр нь аяллын бичвэртэй хамтатгасан сургалтын бүдүүвч, дундад зууны эх газрын зураг биш.' },
  { id: 'openstax14-1', title: 'OpenStax — Song China and the Steppe Peoples, 14.1', url: 'https://openstax.org/books/world-history-volume-1/pages/14-1-song-china-and-the-steppe-peoples', note: 'Овог, аймгийн холбоо, Тэмүжиний холбоотнууд, чадвар ба үнэнч байдлыг үнэлсэн зохион байгуулалт. Хожуу үеийн өгүүлэмжийг орчин үеийн баримттай адилтгахгүй.' },
  { id: 'openstax14-2', title: 'OpenStax — Chinggis Khan and the Early Mongol Empire, 14.2', url: 'https://openstax.org/books/world-history-volume-1/pages/14-2-chinggis-khan-and-the-early-mongol-empire', note: '1206 оны хуралдай, Өгэдэйн засаглал, өртөө, татвар, худалдаа, байлдан дагуулалтын хор уршиг. Зарим тайлбар нь хэт ерөнхий тул болгоомжтой нэгтгэв; Их засгийн бүрэн эх хэмээн эшлээгүй.' },
  { id: 'columbia-unity', title: 'Columbia, Asia for Educators — Mongol Unity', url: 'https://afe.easia.columbia.edu/mongols/figures/figu_geng_unity.htm', note: '1206 оны нэгдэл ба Чингис хаан цол. Цолын үгийн гарал, утгыг эцэслэн тогтоосон мэт тайлбарлаагүй.' },
  { id: 'columbia-identity', title: 'Columbia — Tribal Group vs. Mongol Identity', url: 'https://afe.easia.columbia.edu/mongols/conquests/conquests_2a.htm', note: 'Аймгийн харьяаллаас давсан холбоо, хүмүүсийг шинэ нэгжүүдэд хуваарилсан тухай.' },
  { id: 'columbia-army', title: 'Columbia — Organization and Military Tactics', url: 'https://afe.easia.columbia.edu/mongols/conquests/conquests_2b.htm', note: 'Аравт, зуут, мянгат, түмтийн шатлал; морьт цэргийн хөдөлгөөн, хуурмаг ухралт.' },
  { id: 'columbia-ogedei', title: 'Columbia — Ögödei', url: 'https://afe.easia.columbia.edu/mongols/figures/figu_ogo.htm', note: '1229–1241 оны засаглал, Хархорумын бүтээн байгуулалт, татварын тогтолцоо.' },
  { id: 'columbia-pax', title: 'Columbia — Pax Mongolica', url: 'https://afe.easia.columbia.edu/mongols/history/history5.htm', note: 'Худалдаа, аяллын харьцангуй аюулгүй байдал; ханлигуудын зөрчил бүрэн арилсан гэсэн үг биш.' },
  { id: 'columbia-balance', title: 'Columbia — The Mongols’ Mark on Global History', url: 'https://afe.easia.columbia.edu/mongols/history/history.htm', note: 'Соёлын солилцоог үнэлэхдээ дайны харгислал, сүйрлийг орхигдуулахгүй байх зарчим. Өгсөн үндсэн хаяг зөвхөн шилжүүлэг буцаасан тул энэ дэд хуудсыг уншив.' },
  { id: 'unesco-orkhon', title: 'UNESCO — Orkhon Valley Cultural Landscape', url: 'https://whc.unesco.org/en/list/1081/', note: 'Орхоны хөндийн соёлын дурсгалт газрын албан бүртгэл. Шууд таталт 403 буцаасан; хайлтын бүртгэлийн тайлбараар байршлыг тулгав. Бүрэн нэр дэвшүүлсэн материалыг уншсан гэж үзэхгүй.' },
  { id: 'britannica-karakorum', title: 'Encyclopaedia Britannica — Karakorum', url: 'https://www.britannica.com/place/Karakorum', note: 'Өмнөх хүсэлтэд бүтэн хуудас HTTP 403 буцаасан; хайлтын хэсгийг бүрэн эхийн нотолгоо гэж үзэхгүй. 1220 оны өргөөний газрын уламжлалыг Bonn, 1235 оноос эхэлсэн хот байгуулалтыг Mapping Karakorum гэсэн нэмэлт лавлагаатай ялгав. Эдгээрийг бие даасан аудит шалгасан; энэ удаа дахин татаж уншаагүй.' },
  { id: 'altaica-stone', title: 'Monumenta Altaica — Stone of Genghis Khan', url: 'https://altaica.ru/monuments/e_chinggisin_chuluu.html', note: 'Бичээсийн галиг, уншлагын маргаан, Есүнгэний 335 алд харвалтын түгээмэл уншлага. Өмнөх аудит тус хуудсан дахь 2010 оны орчуулгыг ашигласан. Харвааны үйл явдлыг ойролцоогоор 1224 онд хамааруулах тайлбар, бичээс сийлж чулуу босгосон маргаантай огноог ялгана; 1224–1225 бол санал болгосон огноо болохоос баттай тогтоосон он биш. Олдсон он, алд нэгжийн яг метрийн хөрвүүлэлтийг тогтоогоогүй.' },
  { id: 'anu-stone', title: 'Igor de Rachewiltz — Sino-Mongolica Remota, East Asian History 42 (2018)', url: 'https://eah.anu.edu.au/42/rachewiltz-sino-mongolica-remota/index.html', note: 'Есүнгэний 335 алд харвалт, Хасарын хүүгийн холбоо; үйл явдлын он ба чулуу босгож бичсэн оныг ялгана. Судлаач харвааг 1224 онд хамааруулж, чулуу босгосон огноонд 1224–1225 оныг илүүд үзсэн ч хожуу огнооны хувилбарыг хэлэлцдэг. Эцэслэн тогтсон он гэж үзэхгүй.' },
  { id: 'sh-annotated', title: 'Igor de Rachewiltz — The Secret History of the Mongols, shorter annotated edition', url: 'https://origin.web.fordham.edu/halsall/basis/The%20Secret%20History%20of%20the%20Mongols_%20A%20Mongolian%20Epic%20Chronicle%20of.pdf', note: 'Бие даасан HISTORICAL_AUDIT.md-д заасан зүйлийн дугааруудыг хүний танилцуулгад ашиглав. Энэ удаа PDF-ийг дахин татаж шалгаагүй. Зүйлийн дугаар нь энэ хэвлэлд хамаарна; Sun-ы OCR-ийн хуудастай адилтгахгүй. Сурвалжид өгүүлсэн нь үйл явдлын бүх дэлгэрэнгүй бие даан нотлогдсон гэсэн үг биш.' },
  { id: 'dictionary-boorchi', title: 'Монголын түүхийн тайлбар толь — Боорчи', url: 'https://mongoltoli.mn/history/h/480', note: 'Бие даасан үргэлжлүүлсэн аудит Наху баян, адуу эргүүлсэн явдал, баруун гарын захиргааны тухай мэдээллийг тулгасан. Энд зөвхөн тэдгээр мэдээг ишлэв; овгийн бусад мэдээллийг шалгасан гэж үзэхгүй.' },
  { id: 'dictionary-zelme', title: 'Монголын түүхийн тайлбар толь — Зэлмэ', url: 'https://www.mongoltoli.mn/history/h/434', note: 'Бие даасан үргэлжлүүлсэн аудит шархадсан Тэмүжинд тусалсан өгүүлэмж, 1206 оны томилгоог тулгасан. Энэ удаа дахин нээж шалгаагүй; овог, албан цолын бүх нарийвчлалыг батлахгүй.' },
  { id: 'iranica-mongols', title: 'Encyclopaedia Iranica — Mongols i. The People', url: 'https://www.iranicaonline.org/articles/mongols-index/mongols-i-the-people/', note: 'Бие даасан аудит Зэв, Сүбэдэйн хамтарсан баруун аян, өртөөний хангамж, бүс нутгаар ялгаатай тогтвортой байдлын тухай хэсгүүдийг ашигласан. Энд аудитын дүгнэлтэд түшиглэв; бүтэн өгүүллийг шинээр уншсан гэж үзэхгүй.' },
  { id: 'bonn-karakorum', title: 'University of Bonn — Karakorum expedition', url: 'https://www.iak.uni-bonn.de/de/institut/abteilungen/vor-und-fruehgeschichtliche-archaeologie/projekte-1/karakorum', note: 'Бие даасан аудитын дагуу 1220 оныг Чингис хааны өргөөний газартай холбосон үүслийн уламжлал гэж тайлбарлана. Бүхэл хот тэр онд баригдсан гэх нотолгоо биш; энэ удаа дахин татаж шалгаагүй.' },
  { id: 'antiquity-karakorum', title: 'Antiquity — Mapping Karakorum, the capital of the Mongol Empire', url: 'https://www.cambridge.org/core/journals/antiquity/article/mapping-karakorum-the-capital-of-the-mongol-empire/6E86EC9807E3354074D101D1AA15056F', note: 'Бие даасан аудит Хархорумын Орхоны хөндийн байршил, Өгэдэйн үеийн 1235 оноос эхэлсэн бүтээн байгуулалтад энэ судалгааг ишилсэн. Тоглоомын хотын геометр нь уг малтлага, зураглалын хуулбар биш; энэ удаа өгүүллийг дахин татаж шалгаагүй.' }
].map(source => {
  const [author, year, status, evidenceIds, caveat] = sourceMetadata[source.id];
  const reportedByAudit = ['sh-annotated', 'dictionary-boorchi', 'dictionary-zelme', 'iranica-mongols', 'bonn-karakorum', 'antiquity-karakorum'].includes(source.id);
  const retriedCatalog = ['bm-coin', 'bm-porcelain'].includes(source.id);
  return { ...source, author, year, claims: evidenceIds.map(evidenceId => ({ evidenceId, statement: sourceClaimStatements[evidenceId], status: 'partial' })), verification: { status, accessedOn: reportedByAudit ? null : '2026-12-08', caveat, audit: reportedByAudit || retriedCatalog ? 'tests/v3-content-audit.json' : 'tests/source-audit.json', ...(reportedByAudit ? { basis: 'independent-audit-report; not fetched in V3' } : {}) } };
});

sources.push({id:'lesson', title:'Чингис хааны түүхэнд гүйцэтгэсэн үүрэг · Хичээлийн эх', url:'lesson.html', note:'10-р ангийн сурах бичгийн өгөгдсөн хэсэг, түүхэн хүмүүсийн лавлагаа.', author:'Хичээлийн эх сурвалж',year:null,claims:[],verification:{status:'partial'}});
export const chapters = [
  {
    id: 0, title: "Тэмүжин аймгуудыг нэгтгэсэн нь", period: 'XII зууны сүүл — 1204 он', location: 'Монголын өндөрлөг; Онон, Хэрлэн, Орхон орчмын нутаг', person: 'Тэмүжин, Жамуха, Тоорил', activity: 'map',
    intro: "Тэмүжин яаж олон аймгийг нэгэн төрд нэгтгэв?",
    sections: [
      { title: "Холбоотон ба өрсөлдөгч", text: "Тэмүжин анх Тоорил, Жамуха нартай хүч хавсарч, дагалдагчдынхаа өрх, мал сүргийг хамгаалж байв. Хожим тэд өрсөлдөгчид болжээ. 1204 онд Тэмүжин Найманыг ялснаар нэгдэлд хүрэх замд томоохон ахиц гарав." },
      { title: 'Ямар нийгэм байсан бэ?', text: 'XII зууны сүүлчийн Монголын өндөрлөгт олон овог, аймгийн холбоо зэрэгцэн оршиж байв. Мал сүрэг, бэлчээр, өрх гэрээ хамгаалах хэрэгцээ нь хүмүүс нэгдэх нэг шалтгаан байв; нөхцөл өөрчлөгдөхөд холбоогоо сольж болох байлаа. Иймээс аймгийг өнөөгийн улсынх шиг тогтсон хилтэй, нэгэн төрлийн хүн амтай гэж ойлгож болохгүй.' },
      { title: 'Нэгдэлд хүргэсэн шалтгаан', text: 'Тэмүжин өрсөлдөгчдөө зөвхөн дайнаар бус, холбоотон татах, дагалдагчдаа хамгаалах замаар давжээ. Тоорил, Жамуха нартай байгуулсан холбоо хожим өрсөлдөөн болж хувирсан. Байнгын довтолгоо, эд хөрөнгийн булаалдаан нь тогтвортой хамгаалалт хүссэн хүмүүсийг шинэ холбоонд нэгтгэх нөхцөл болсон ч нэгдэл тайван, хохиролгүй үйл явц байгаагүй.' },
      { title: 'Газрын зургийг хэрхэн унших вэ?', text: 'Энэ газрын зургийн тэмдэглэгээ нь аймгуудын харьцангуй байрлалыг ойлгуулах бүдүүвч юм. Нүүдлийн зам, холбоотны харилцаа, эзэмшил цаг хугацааны явцад өөрчлөгдөнө. Тэмдэглэгээний хооронд шугам татлаа ч түүнийг баталгаатай хил гэж үзэхгүй. Харин газарзүй, холбоо, өрсөлдөөн хэрхэн уялдсаныг харьцуулж, нэгдэлд хүрсэн олон шалтгааныг тайлбарлаарай.' }
    ],
    causes: "Овог, аймгууд бэлчээр, мал сүргээ хамгаалахын тулд холбоотон эрж байв.",
    consequences: "Тэмүжин холбоотон татаж, өрсөлдөгчдөө ялснаар олон аймаг түүний захиргаанд нэгдэв.",
    significance: "Холбоо тогтоох, хүмүүсийн итгэлийг олох, өрсөлдөгчдөө давах үйл явц олон жил үргэлжилжээ."
  },
  {
    id: 1, title: "Чингис хаан төрөө байгуулсан нь", period: '1206 он', location: 'Онон мөрний эх орчим; яг талбайг энэ загварт тогтоогоогүй', person: 'Тэмүжин — Чингис хаан', activity: 'assembly',
    intro: "1206 оны хуралдайн дараа Чингис хаан төрийн хэргийг хэрхэн зохион байгуулав?",
    sections: [
      { title: "Их Монгол Улс ба төрийн алба", text: "1206 онд Онон мөрний эхэнд хуралдсан ноёд Тэмүжинийг Чингис хаанд өргөмжлөв. Чингис хаан Шихихутугт хэргийг шүүн тасалж, шийдвэрийг бичиж тэмдэглэх үүрэг өгсөн тухай «Монголын нууц товчоо»-нд гардаг." },
      { title: 'Хуралдай ба хаан өргөмжлөл', text: '1206 онд Монголын ноёдын хуралдай Тэмүжиний манлайллыг бататгаж, түүнийг Чингис хаан хэмээн өргөмжилсөн. Энэ үйл явдлыг Их Монгол Улс байгуулагдсаны гол зааг гэж үздэг. Онон мөрний эх орчимтой холбон тайлбарладаг боловч тоглоомын талбай нь археологийн яг тогтоосон байршлын хуулбар биш юм.' },
      { title: 'Яагаад нийтлэг захиргаа хэрэгтэй болов?', text: 'Олон холбоог нэгтгэсний дараа зөвхөн ялалт хангалтгүй байв. Хэнд захирагдах, алба хэрхэн гүйцэтгэх, маргааныг яаж шийдэх тухай нийтлэг дэг хэрэгтэй болсон. Хуралдай нь эрх мэдлийг хүлээн зөвшөөрөх улс төрийн хэлбэр байлаа. Үүнийг өнөөгийн бүх нийтийн санал хураалттай адилтгавал тухайн үеийн нийгмийн ялгааг бүдгэрүүлнэ.' },
      { title: 'Шинэ улсын ач холбогдол', text: 'Нэгдсэн захиргаа нь аймгийн ноёдод чиглэж байсан үнэнч байдлыг хаан болон нийтлэг улс руу татахыг зорьсон. Энэ нь дотоод зохион байгуулалт, цэрэг хөдөлгөх чадварыг нэмэгдүүлжээ. Гэвч бүх зөрчил үгүй болсонгүй. Монгол дахь төрийн нэгдэл, хожмын Евразийн эзэнт гүрний тэлэлтийг хооронд нь ялгаж ойлгох шаардлагатай.' }
    ],
    causes: "Олон аймаг нэгдсэнээр маргааныг шийдэж, шийдвэрээ бүртгэх хэрэгцээ нэмэгдэв.",
    consequences: "Чингис хаан төрийн албан үүргийг хуваарилж, шийдвэрийг бичгээр үлдээхэд анхаарчээ.",
    significance: "«Алд бие минь алжааваас алжаатугай, Аху төр минь бүү алдартугай» хэмээн сурах бичигт эшилсэн нь улсын хэргийг хувийн тав тухаас дээгүүр тавих санаа юм."
  },
  {
    id: 2, title: "Чингис хаан хэнд итгэсэн бэ?", period: 'XII зууны сүүл — XIII зууны эх', location: 'Тал нутгийн холбоодоос эзэнт гүрний ордон хүртэл', person: 'Чингис хаан, Бөртэ, Зэв, Елюй Чуцай', activity: 'people',
    intro: "Хуучин өрсөлдөгчөө яагаад шадар хүнээ болгосон бэ?",
    sections: [
      { title: "Зургаадай хэрхэн Зэв болсон бэ?", text: "Бэсүдийн Зургаадай урьд нь Тэмүжиний эсрэг тулалдаж явснаа нуулгүй хэлжээ. Чингис хаан түүний үнэнч шударга занг үнэлэн өршөөж, Зэв хэмээн нэрлэж албандаа авав. Зэв хожим түүний жанждын нэг болжээ." },
      { title: 'Чадвар ба итгэлцэл', text: 'Тэмүжин дагалдагчдынхаа чадвар, үйлчилсэн гавьяа, үнэнч байдлыг үнэлэн дэвшүүлэхийг чухалчилжээ. Өөр өөр холбооноос ирсэн хүмүүс нэг захиргаанд ажиллах боломж нэмэгдсэн. Гэвч энэ нь угсаа гарал, ураг төрлийн давуу эрх бүрэн арилсан гэсэн үг биш. Хааны гэр бүл, язгууртнууд улс төрийн онцгой байр сууриа хадгалсан.' },
      { title: 'Төрийг олон хүн бүтээдэг', text: 'Нэгдэл, засаглалын түүхийг зөвхөн хаан, жанждын үйлсээр хязгаарлахгүй. Бөртэг ордон, өрхийн удирдлагын оролцогч гэж тайлбарлаж болох ч түүний улс төрийн шийдвэр бүрийг энэ багц нотлоогүй. Бичээч, орчуулагч, түшмэдийн ажил өргөн нутгийн захиргаанд хэрэгтэй байв. Елюй Чуцайн Өгэдэйн үеийн татвар, бүртгэлд оролцсон ажлыг захиргааны мэдлэгийн жишээ болгон авч үзнэ; бүх шинэчлэлийг ганц хүнд хамааруулахгүй.' },
      { title: 'Эх сурвалж ба хүний дүр', text: 'Нэг хүнийг зөвхөн баатар эсвэл дайсан гэж дүрслэх нь түүхийг хэт хялбарчилна. Тоорил, Жамуха нарын харилцаа холбоотон байдлаас өрсөлдөөнд шилжсэн. Бичгийн сурвалжид хадгалагдсан дүр нь зохиогчийн байр суурийг агуулдаг. Иймээс хүний гарал, алба, хийсэн ажил, үр нөлөөг тус тусад нь асууж, баталгаагүй яриаг баримтаас ялгаарай.' }
    ],
    causes: "Нэгдсэн улсыг удирдахад итгэл даах, чадварлаг хүмүүс хэрэгтэй байв.",
    consequences: "Чингис хаан Боорчийн олон жилийн зүтгэл, Зэвийн шударга занг үнэлж, хариуцлагатай алба хашуулжээ.",
    significance: "Тэрээр чадвар, гавьяа, үнэнч байдлыг үнэлдэг байв. Гэхдээ хаан ширээ залгамжлахад угсаа чухал хэвээр үлджээ."
  },
  {
    id: 3, title: "Чингис хаан цэргийн жанжин болох нь", period: '1204 он ба нэгдлийн үе', location: 'Их Монгол Улсын цэрэг, хүн амын зохион байгуулалт', person: 'Чингис хаан ба нэгжийн захирагчид', activity: 'decimal',
    intro: "1204 оны Наху гүний тулалдаан Чингис хааны ямар чадварыг харуулдаг вэ?",
    sections: [
      { title: "Наймантай тулалдсан нь", text: "Сурах бичигт өгүүлснээр Чингис хаан Найманы талд туранхай агт зориуд олзлуулж, дараа нь цэргүүдээрээ олон гал түлүүлжээ. Найманы тал монголчуудын хүчийг эхлээд дутуу, дараа нь хэтрүүлэн үнэлэхэд хүрсэн байна." },
      { title: 'Аравтын зарчим', text: 'Чингис хааны зохион байгуулалтад аравт, зуут, мянгат, түмт гэсэн шатлал чухал байр эзэлжээ. Арван аравт нэг зуут, арван зуут нэг мянгат, арван мянгат нэг түмт болно. Эдгээр нь зохион байгуулалтын нэрлэсэн хэмжээ юм. Бодит нэгж бүр байнга яг ийм тооны хүнтэй байсан гэж дүгнэж болохгүй.' },
      { title: 'Яагаад ингэж зохион байгуулсан бэ?', text: 'Шинэ нэгжүүдэд өөр өөр аймгийн хүмүүсийг хуваарилах нь хуучин ноёндоо тус тусдаа захирагдах байдлыг сулруулах зорилготой байв. Нэгжийн ахлагч, дээд захирагчийн холбоо тодорхой болсноор тушаал дамжуулах, хөдөлгөөнөө уялдуулах боломж нэмэгдсэн. Ийм өөрчлөлт нь зүгээр тоо бодох арга биш, эрх мэдэл ба үнэнч байдлыг дахин зохион байгуулсан хэрэг юм.' },
      { title: 'Зохион байгуулалтын хоёр тал', text: 'Морьт цэргийн хөдөлгөөн, хамтын сургуулилалт, захирах шатлал нийлж байлдах чадварыг нэмэгдүүлжээ. Гэвч үр ашигтай цэрэг бий болсныг дан сайн үр дагавар гэж үнэлж болохгүй. Тэр хүч гадаад аян дайнд ашиглагдаж, хот суурин, энгийн иргэдэд их хохирол учруулсан. Зохион байгуулалтын үр нөлөөг хүний амьдралын үр дагавартай хамтатган шинжилнэ.' }
    ],
    causes: "Наймантай тулгарахад Чингис хаан өрсөлдөгчийнхөө байдлыг харгалзан төлөвлөгөөгөө боловсруулжээ.",
    consequences: "1204 оны ялалт Тэмүжиний байр суурийг бэхжүүлэв. Тэрээр мөн цэргээ аравт, зуут, мянгат, түмтээр зохион байгуулжээ.",
    significance: "«Олноос олон, цөөнөөс цөөн гарз» хэмээх үгийг сурах бичигт цэргийн тооноос гадна ухаан, зориг чухал гэдгийг онцолсон хэмээн тайлбарлажээ."
  },
  {
    id: 4, title: "Монголд үлдээсэн өв", period: '1206–1227 он · Хожмын өв', location: 'Орхоны хөндий, өнөөгийн Хархорин орчим', person: 'Чингис хаан, Өгэдэй хаан', activity: 'trade',
    intro: "Чингис хааны ямар шийдвэрүүд Монголын төрийг бэхжүүлсэн бэ?",
    sections: [
      { title: "Мянгатын зохион байгуулалт", text: "Чингис хаан өөр өөр аймгийн хүмүүсийг нэг мянгатад багтааж, захирагчдыг томилжээ. Ингэснээр хуучин овог, аймгийн хүрээнээс давсан захиргаа бэхэжсэн. Нэгэн төрд харьяалагдах болсон нь монголчуудын нэгдмэл ухамсар төлөвшихөд нөлөөлөв." },
      { title: 'Хоёр он, хоёр өөр үе шат', text: 'Түүхэн уламжлалд Хархорумын эхлэлийг Чингис хаан 1220 онд Орхоны хөндийд өргөөний газар сонгосонтой холбодог. Харин Өгэдэй хааны үеийн, 1235 оноос эхэлсэн хотын бүтээн байгуулалтыг тусад нь ойлгоно. Иймээс 1220 онд бүх хэрэм, ордон, гудамж бүрэн баригдсан мэт дүрслэх нь буруу. Тоглоомын хот бол эдгээр үеийг тайлбарлах бүдүүвч загвар юм.' },
      { title: 'Хотыг тэтгэх сүлжээ', text: 'Эзэнт гүрний захиргаанд мэдээ хүргэх, хүнс ба бараа нийлүүлэх, татвар хураах тогтолцоо шаардлагатай болжээ. Өгэдэй өртөөний сүлжээг өргөжүүлж, худалдаачид болон захиргааны мэргэжилтнүүдийг дэмжсэн. Хархорумыг дан ганц ордон гэж бус, төр, худалдаа, гар урлалын харилцааг холбосон төв гэж үзвэл нүүдлийн ба суурин амьдралын уялдаа тодорно.' },
      { title: 'Орхоны хөндийн өв', text: 'Хархорумын туурь нь Орхоны хөндийн олон үеийн соёлын өвийн нэг хэсэг юм. Өнөөгийн харагдах бүх барилгыг XIII зуунд хамааруулж болохгүй. Түүхэн хотыг сэргээн дүрслэхдээ малтлагын баримт, бичгийн мэдээ, уран сайхны төсөөллийг ялгах ёстой. Тоглоомын өнгө, хэмжээ, үзмэрийн байрлал нь сургалтын зорилготой болохоос баталгаатай сэргээн босголт биш.' }
    ],
    causes: "Нэгдсэн төрд нийтлэг захиргаа, төрийн хэрэг хөтлөх төв хэрэгтэй байв.",
    consequences: "Чингис хааны өргөөний газрыг сонгосон гэх уламжлалыг 1220 онтой холбодог. Өгэдэй 1235 оноос Хархорум хотыг өргөжүүлжээ.",
    significance: "Чингис хаан төрийн нэгдлийн суурийг тавьсан. Түүнийг 1227 онд нас барсны дараа залгамжлагчид нь энэ ажлыг үргэлжлүүлжээ."
  },
  {
    id: 5, title: "Дэлхийн түүхэнд үлдээсэн мөр", period: '1219–1227 он · Хожмын өв', location: 'Төв Ази, Хятад, Баруун Ази, Европыг холбосон замууд', person: 'Чингис хаан, түүний залгамжлагчид, энгийн иргэд', activity: 'timeline',
    intro: "Чингис хааны аян дайн Евразийг хэрхэн өөрчилсөн бэ?",
    sections: [
      { title: "Хорезмын аян ба түүний үр дагавар", text: "Чингис хаан 1219 онд Хорезмын эсрэг аян дайныг удирдав. Монголын эрхшээл Төв Азид тэлж, олон хот сүйдэн, энгийн иргэд амь нас, амьжиргаагаа алджээ. Хожим түүний залгамжлагчдын үед Евразийн зарим замаар худалдаа, мэдлэгийн солилцоо өргөжив." },
      { title: 'Зам дагуух харилцаа', text: 'Монголын ноёрхлын үед Евразийн зарим замаар худалдаачин, элч, аялагч зорчих нөхцөл сайжирч, бараа болон мэдлэгийн солилцоо өргөжжээ. Энэ харьцангуй тогтвортой байдлыг Pax Mongolica гэж нэрлэдэг. Гэвч бүх нутагт, бүх хүнд, үргэлж энх тайван байсан гэсэн үг биш. Замын аюулгүй байдал цаг үе, захирагч, бүс нутгаас хамаарч байв.' },
      { title: 'Байлдан дагуулалтын хор уршиг', text: 'Тэлэлт нь хот сүйдэх, хүн ам олноор амь үрэгдэх, олзлогдох, амьжиргаа тасалдах зэрэг хүнд хор уршиг дагуулсан. Хорезмын хотуудын сүйрэл үүний тод жишээ юм. Худалдаа, соёлын солилцооны ололт эдгээр хохирлыг зөвтгөхгүй. Эртний сурвалжийн хохирлын тоо харилцан зөрдөг тул энэ тоглоом баталгаагүй нийт тоо санал болгохгүй.' },
      { title: 'Монгол ба дэлхийн ач холбогдлыг ялгах нь', text: 'Монголын түүхэнд 1206 оны нэгдэл төрийн байгуулал, хамтын харьяаллын чухал зааг болсон. Дэлхийн түүхэнд хожмын тэлэлт Евразийн олон нийгмийг илүү нягт холбож, мөн үлэмж сүйрэл авчирсан. Эдгээр нь холбоотой боловч ижил ойлголт биш. Түүхийг үнэлэхдээ хэн ашиг хүртсэн, хэн хохирсон, ямар хугацаанд өөрчлөлт гарсныг хамт асуугаарай.' }
    ],
    causes: "Чингис хааны үед эзэнт гүрэн тэлж, алслагдсан олон нутаг нэг захиргаанд оров.",
    consequences: "Хожим зарим замаар худалдаачид, урчууд илүү чөлөөтэй зорчих болжээ. Дайн, хохирол бүс нутаг бүрд адилгүй байв.",
    significance: "Чингис хааны байлдан дагуулал, залгамжлагчдын үеийн худалдааны өсөлтийг цаг хугацаагаар нь ялгаж үнэлнэ."
  }
];

const factRows = [
  [0, 'Аймаг бол тогтсон хил биш', 'Аймгийн холбоонд хүмүүс нэгдэж, салж болдог байв. Орчин үеийн улсын хилтэй адилтгахгүй.', 'openstax14-1'],
  [0, 'Тэмүжиний бага нас', 'Тэмүжиний төрсөн оныг сурвалжууд өөр өөрөөр тэмдэглэдэг. Монголд 1162 оныг түгээмэл хэрэглэдэг. Монголын нууц товчоонд эцэг Есүхэйг нас барсны дараа эх Өэлүн хүүхдүүдээ хүнд нөхцөлд өсгөсөн тухай өгүүлдэг.', 'unesco-steppe'],
  [0, 'Хөршүүдийн оролцоо', 'Алтан улс зэрэг хөрш хүчнүүд тал нутгийн холбоодын өрсөлдөөнд оролцдог байв.', 'openstax14-1'],
  [0, 'Тоорилын холбоо', 'Хэрэйдийн Тоорил буюу Ван хан Тэмүжиний холбоотон байсан ч хожим өрсөлдөгч болсон.', 'openstax14-1'],
  [0, 'Жамухын өөрчлөгдсөн харилцаа', 'Жамуха Тэмүжиний анд, холбоотон байснаа эрх мэдлийн өрсөлдөгч болжээ.', 'openstax14-1'],
  [0, '1204 оны Найман', '1204 онд Найманы хүч ялагдсан нь Тэмүжиний нэгдлийн томоохон зааг байв.', 'openstax14-1'],
  [0, 'Бүдүүвчийн хязгаар', 'Энэ тоглоомын аймгийн тэмдэглэгээ чиг баримжаа өгөхөөс бус баталгаатай хил, нарийн эзэмшлийг заахгүй.', 'openstax14-1'],
  [1, '1206 оны хуралдай', '1206 оны хуралдай Тэмүжиний манлайллыг бататгаж, Чингис хаан цолыг хүлээн зөвшөөрсөн.', 'columbia-unity'],
  [1, 'Тэмүжин ба Чингис', 'Тэмүжин нь хувь хүний нэр; Чингис хаан нь түүхэнд алдаршсан цол юм.', 'columbia-unity'],
  [1, 'Нэгдэл удаан үргэлжилсэн', '1206 оны үйл явдлын өмнө олон жилийн холбоо, тэмцэл, дахин зохион байгуулалт өрнөсөн.', 'openstax14-1'],
  [1, 'Хуралдайн үүрэг', 'Хуралдай нь манлайлал, томоохон шийдвэрийг хүлээн зөвшөөрөх улс төрийн чуулган байв.', 'openstax14-2'],
  [1, 'Өнөөгийн сонгууль биш', 'Хуралдайг орчин үеийн нийт иргэний тэгш саналтай сонгууль гэж тайлбарлах нь зохимжгүй.', 'columbia-unity'],
  [1, 'Нийтлэг харьяалал', 'Чингис хаан аймгийн тусгаар үнэнч байдлыг өөртөө болон нийтлэг Монголын харьяалалд чиглүүлэхийг зорьсон.', 'columbia-identity'],
  [1, 'Бичиг ба захиргаа', 'Уйгур бичгийн уламжлалд түшиглэсэн монгол бичиг нь төрийн тэмдэглэл хөтлөхөд чухал болсон.', 'openstax14-2'],
  [2, 'Чадварыг үнэлэх', 'Цэргийн дээд захирагчдыг сонгохдоо чадвар болон хаанд үнэнч байдлыг чухалчилдаг байв.', 'openstax14-1'],
  [2, 'Угсааны эрх үлдсэн', 'Гавьяаг үнэлсэн ч хааны гэр бүлийн онцгой байр суурь, өв залгамжлал хадгалагдсан.', 'openstax14-2'],
  [2, 'Бөртэ хатан', 'Бөртэ бол Чингис хааны гол хатан. Ордон, өрхийн удирдлагын оролцоог нь сургалтын тайлбар болгон авч үзнэ; түүний улс төрийн нөлөөний хэмжээ, шийдвэр бүрийг энэ багц бие даан нотлоогүй.', 'openstax14-2'],
  [2, 'Зэв ба Сүбээдэй', 'Зэв, Сүбэдэй нар Чингис хааны жанжид бөгөөд хамтран баруун зүгийн аянд оролцсон. Энэ холбоог бие даасан аудит Iranica-гийн мэдээтэй тулгасан.', 'openstax14-2'],
  [2, 'Елюй Чуцайн мэдлэг', 'Кидан гаралтай Елюй Чуцай Өгэдэйн үед татвар, бүртгэлийн ажлыг хөгжүүлэхэд оролцсон. Бүх шинэчлэлийг ганцаараа хийсэн гэж үзэхгүй.', 'openstax14-2'],
  [2, 'Өгэдэйн залгамжлал', 'Өгэдэй бол Чингис хааны хүү, түүний дараах их хаан; 1229–1241 онд төр барьсан.', 'columbia-ogedei'],
  [2, 'Чулуунд үлдсэн Есүнгэ', 'Чингисийн чулууны түгээмэл уншлага Есүнгэний холын харвалтыг тэмдэглэдэг.', 'altaica-stone'],
  [3, 'Аравт', 'Аравт нь аравтын шатлалын суурь нэгж; нэрлэсэн хэмжээ нь арван хүн.', 'columbia-army'],
  [3, 'Зуут', 'Арван аравт нэг зуут болох зарчимтай.', 'columbia-army'],
  [3, 'Мянгат', 'Арван зуут нэг мянгат болох зарчимтай.', 'columbia-army'],
  [3, 'Түмт', 'Арван мянгат нэг түмт; нэрлэсэн хэмжээ нь арван мянга.', 'columbia-army'],
  [3, 'Шинэ нэгж, шинэ холбоо', 'Өөр өөр аймгийн хүмүүсийг нэгжүүдэд хуваарилах нь хуучин аймгийн удирдлагын нөлөөг сулруулах зорилготой байв.', 'columbia-identity'],
  [3, 'Морины үүрэг', 'Морьт цэргийн хөдөлгөөн нь Монголын дайтах арга, алсын аянд чухал байв.', 'columbia-army'],
  [3, 'Наху гүн, 1204 он', 'Найманыг ялсан нь нэгдлийн замд чухал алхам болов. Сурах бичигт энэ ялалтыг Чингис хааны удирдах чадварын жишээ болгон авчээ.', 'lesson'],
  [4, '1220 оны үүслийн уламжлал', 'Хархорумын эхлэлийг Чингис хаан 1220 онд өргөөний газар сонгосонтой холбодог уламжлал бий. Энэ нь бүхэл хот тэр онд баригдсан нотолгоо биш. Бие даасан аудит энэ ялгааг Bonn-ы тайлбарт тулгуурлан тэмдэглэсэн.', 'britannica-karakorum'],
  [4, 'Өгэдэйн хот', 'Хархорумыг нийслэл хот болгон хөгжүүлсэн бүтээн байгуулалт Өгэдэйтэй холбоотой; 1235 оноос эхэлсэн үе шатыг 1220 оны үүслийн уламжлалаас ялгана.', 'columbia-ogedei'],
  [4, '1235 оны үе шат', '1235 оноос эхэлсэн хотын бүтээн байгуулалтыг Өгэдэйн засаглалтай холбоно. Бие даасан аудит Mapping Karakorum судалгааг ишилсэн; энэ он нь хотын бүх барилга дууссан огноо биш.', 'openstax14-2'],
  [4, 'Орхоны хөндий', 'Орхоны хөндийн соёлын дурсгалт газар нь Монголын төв хэсэгт оршдог.', 'unesco-orkhon'],
  [4, 'Өртөөний сүлжээ', 'Өртөө нь элч, мэдээг дамжуулах сүлжээ байсан; Өгэдэйн үед өргөжсөн.', 'openstax14-2'],
  [4, 'Татвар ба захиргаа', 'Өгэдэйн үед эзэлсэн нутгийн тогтмол татвар, бүртгэлийг хөгжүүлэх ажил явагдсан.', 'columbia-ogedei'],
  [4, 'Худалдаачдын оролцоо', 'Өгэдэй худалдаачдыг дэмжиж, олон нутгийн санхүүгийн мэргэжилтнүүдийг захиргаандаа ашигласан.', 'columbia-ogedei'],
  [5, 'Pax Mongolica', 'Энэ нэр томьёо Монголын үеийн Евразийн харьцангуй аюулгүй харилцаа, худалдааг тайлбарладаг.', 'columbia-pax'],
  [5, 'Бүх газар энх биш', 'Монголын ханлигуудын хооронд зөрчил гардаг байсан тул Pax Mongolica-г тасралтгүй нийтлэг энх тайван гэж ойлгохгүй.', 'columbia-pax'],
  [5, 'Хорезмын сүйрэл', 'Хорезмын аян дайны үеэр Мерв, Нишапур зэрэг хотууд ихээхэн сүйрэл амссан.', 'openstax14-2'],
  [5, 'Харилцааны хүрээ', 'Холын замаар бараа төдийгүй хүмүүс, мэдлэг, үзэл санаа солилцох боломж нэмэгдсэн.', 'openstax14-2'],
  [5, 'Хоёр талыг хамтад нь', 'Соёлын нөлөөг үнэлэх нь байлдан дагуулалтын харгислалыг үл тоох шалтгаан биш.', 'columbia-balance'],
  [5, 'Нэгдэл ба тэлэлт', 'Монголын төрийн нэгдэл, олон орныг хамарсан байлдан дагуулалт нь хоорондоо холбоотой боловч ялгаатай үйл явц.', 'columbia-unity'],
  [5, 'Хожмын хуваагдал', 'Мөнх хааны дараах эрх мэдлийн тэмцэл нь эзэнт гүрний улс төрийн нэгдлийг сулруулсан.', 'openstax14-2']
];
export const facts = factRows.map(([chapter, title, text, source], i) => ({ id: `fact-${i + 1}`, chapter, title, text, source }));

export const people = [
  {
    id: 'boorchi', name: 'Боорчи', tribe: "Арулад",
    origin: 'Нууц товчоонд Наху баяны хүү, Тэмүжиний залуу үеийн нөхөр гэж өгүүлдэг.', office: 'Шадар нөхөр, баруун гарын цэргийн захирагч',
    achievement: 'Нууц товчооны §§90–93-т алдсан адууг эргүүлэн авахад тусалсан, §205-д баруун гарыг захирах үүрэг авсан тухай гардаг.',
    connection: 'Тэмүжинд эртнээс тусалж, хожим түүний захиргаанд өндөр үүрэг хүлээсэн гэж сурвалжид өгүүлнэ.',
    significance: 'Сургалтын тайлбар: хувийн туслалцаа, удаан хугацааны итгэлцлийг төрийн албанд дэвшихтэй холбон эргэцүүлж болно. Энэ нь бүх томилгооны нийтлэг шалтгааны баталгаа биш.', source: 'sun-secret-history',
    evidence: [
      { claim: 'Наху баяны хүү; Тэмүжиний адууг эргүүлэн авахад тусалсан.', source: 'sh-annotated', locator: 'Нууц товчоо §§90–93', status: 'Сурвалжийн өгүүлэмж — бие даасан аудитын заалт; бүх дэлгэрэнгүйг тусад нь нотлоогүй' },
      { claim: 'Баруун гарыг захирах томилгоо.', source: 'sh-annotated', locator: 'Нууц товчоо §205', status: 'Сурвалжийн өгүүлэмж — аудитад шалгасан' },
      { claim: 'Эцгийн нэр, адууны явдал, баруун гарын захиргааг тольд мөн дурдсан.', source: 'dictionary-boorchi', locator: 'Боорчи, h/480', status: 'Аудитаар өөр лавлагаатай тулгасан — энэ удаа дахин татаж шалгаагүй' },
      { claim: 'Итгэлцэл ба дэвшил хоорондын холбооны сургалтын дүгнэлт.', source: 'sh-annotated', locator: 'Нууц товчоо §§90–93, 205-д тулгуурласан тайлбар.', status: 'Тайлбар — бие даан нотолсон шалтгаант холбоо биш; овгийг тусад нь шалгаагүй' }
    ]
  },
  {
    id: 'zelme', name: 'Зэлмэ', tribe: "Урианхай",
    origin: 'Нууц товчоонд Жарчиудайн хүү, Тэмүжиний эртний дагалдагч хэмээн гардаг.', office: 'Шадар нөхөр, цэргийн удирдагч; албан цолын нарийвчлалыг энд тогтоогоогүй',
    achievement: 'Нууц товчооны §145-д шархадсан Тэмүжинийг асарч, уух зүйл авчирсан хэмээн өгүүлдэг; энэ нь эмчилгээний зөвлөгөө биш.',
    connection: 'Тэмүжинд эртнээс үйлчилсэн холбоог §211-ийн гавьяа үнэлсэн өгүүлэмжид дурддаг.',
    significance: 'Сургалтын тайлбар: дайны өгүүлэмжээс нөхдөө хамгаалж, хүнд үед тусалсан үйлсийг мөн авч үзнэ.', source: 'sun-secret-history',
    evidence: [
      { claim: 'Жарчиудайн хүү, эртний дагалдагч гэсэн сурвалжийн холбоо.', source: 'sh-annotated', locator: 'Нууц товчоо §211', status: 'Сурвалжийн өгүүлэмж — аудитад хэсэгчлэн шалгасан' },
      { claim: 'Шархадсан Тэмүжинд тусалсан.', source: 'sh-annotated', locator: 'Нууц товчоо §145', status: 'Сурвалжийн өгүүлэмж — бүх дэлгэрэнгүйг бие даан нотлоогүй' },
      { claim: 'Асарсан явдал болон 1206 оны томилгооны тухай лавлагаа.', source: 'dictionary-zelme', locator: 'Зэлмэ, h/434', status: 'Аудитаар өөр лавлагаатай тулгасан — овог, албан цолыг бүхэлд нь батлаагүй' },
      { claim: 'Харилцан туслалцааны тухай сургалтын ач холбогдол.', source: 'sh-annotated', locator: 'Нууц товчоо §145-д тулгуурласан тайлбар.', status: 'Тайлбар — жанждын нийтлэг үүргийг бие даан нотолсон дүгнэлт биш' }
    ]
  },
  {
    id: 'mukhulai', name: 'Мухулай', tribe: "Жалайр",
    origin: 'Тэмүжиний шадар хүрээллийн цэргийн удирдагч гэж Нууц товчоонд гардаг.', office: 'Зүүн гарыг захирах эрх авсан жанжин',
    achievement: 'Нууц товчооны §206-д нэгдлийн дараах өндөр томилгоо, зүүн гарыг захирах эрхийг нь өгүүлдэг.',
    connection: 'Чингис хааны захиргаанд өндөр үүрэг хүлээсэн цэргийн удирдагч.',
    significance: 'Сургалтын тайлбар: нэгдсэн захиргаанд хаанаас гадна үүрэг хүлээсэн захирагчдын оролцоог авч үзнэ.', source: 'sun-secret-history',
    evidence: [
      { claim: 'Чингис хааны захиргаанд зүүн гарыг захирах эрх авсан.', source: 'sh-annotated', locator: 'Нууц товчоо §206', status: 'Сурвалжийн өгүүлэмж — аудитад нэг шууд эхээр шалгасан' },
      { claim: 'Хаан, захирагчдын хамтын оролцооны тухай дүгнэлт.', source: 'sh-annotated', locator: 'Нууц товчоо §206-ийн томилгоонд тулгуурласан тайлбар.', status: 'Тайлбар — хамтын ажиллагааны бүх хэлбэрийг бие даан нотлоогүй' },
      { claim: 'Овог, албан цолын бусад дэлгэрэнгүйг энэ танилцуулга тогтоохгүй.', source: 'sh-annotated', locator: 'Нууц товчоо §206', status: 'Нээлттэй — тусгайлан шалгаагүй мэдээллийг нэмж дүгнээгүй' }
    ]
  },
  {
    id: 'shikhikhutug', name: 'Шихихутуг', tribe: "Татар",
    origin: 'Нууц товчоонд олдсон хүүхдийг Өэлүн өсгөсөн гэж өгүүлдэг.', office: 'Шүүн таслах, шийдвэр бүртгэх үүрэгтэй түшмэл',
    achievement: 'Нууц товчооны §203-д маргаан, гэмт хэргийг шийдэх, шийдвэрээ тэмдэглэх үүрэг хүлээсэн тухай өгүүлнэ.',
    connection: 'Нууц товчооны өгүүлэмжээр Чингис хааны гэр бүлийн орчинд өсөж, түүний захиргаанд ажилласан.',
    significance: 'Сургалтын тайлбар: төрийн зохион байгуулалтад шүүн таслах ажиллагаа, бичгийн бүртгэл чухал. Үүнээс Их засгийг ганцаараа зохиосон гэж дүгнэхгүй.', source: 'sun-secret-history',
    evidence: [
      { claim: 'Өэлүний өсгөсөн хүүхэд гэсэн өгүүлэмж.', source: 'sh-annotated', locator: 'Нууц товчоо §§135, 214', status: 'Сурвалжийн өгүүлэмж — бүх дэлгэрэнгүйг бие даан нотлоогүй' },
      { claim: 'Шүүн таслах, шийдвэр тэмдэглэх үүрэг.', source: 'sh-annotated', locator: 'Нууц товчоо §203', status: 'Сурвалжийн өгүүлэмж — аудитад шалгасан' },
      { claim: 'Шүүн таслалт, бичгийн бүртгэлийн ач холбогдол; Их засгийн дан зохиогч гэсэн дүгнэлт хийхгүй.', source: 'sh-annotated', locator: 'Нууц товчоо §203-ийн үүргийг тайлбарласан сургалтын дүгнэлт.', status: 'Тайлбар — Их засгийн зохиогчийг бие даан тогтоосон баримт биш' }
    ]
  },
  {
    id: 'borokhul', name: 'Борохул', tribe: "Хүшин (Үшин)",
    origin: 'Нууц товчоонд Өэлүний өсгөсөн хүүхдүүдийн нэг хэмээн өгүүлдэг.', office: 'Шадар цэргийн зүтгэлтэн; албан тушаалын нарийн цолыг энд тогтоогоогүй',
    achievement: 'Нууц товчооны §214-д Хэрэйдтэй тулалдсаны дараа шархадсан Өгэдэйд тусалсан тухай өгүүлдэг.',
    connection: 'Сурвалжийн өгүүлэмжид Чингис хааны гэр бүлийн орчин, Өгэдэйг аварсан үйлстэй холбоотой.',
    significance: 'Сургалтын тайлбар: дайны түүхийг зөвхөн ялалтаар бус, шархадсан хүнд тусалсан үйл хэрэг, хүний хохирлоор нь авч үзнэ.', source: 'sun-secret-history',
    evidence: [
      { claim: 'Өэлүн өсгөсөн гэсэн өгүүлэмж.', source: 'sh-annotated', locator: 'Нууц товчоо §214', status: 'Сурвалжийн өгүүлэмж — аудитад шалгасан' },
      { claim: 'Хэрэйдийн тулалдааны дараа шархадсан Өгэдэйд тусалсан.', source: 'sh-annotated', locator: 'Нууц товчоо §214', status: 'Сурвалжийн өгүүлэмж — бие даасан үйл явдлын баталгаа гэж үзэхгүй' },
      { claim: 'Харилцан туслалцаа, дайны хохирлыг хамтатган авч үзэх.', source: 'sh-annotated', locator: 'Нууц товчоо §214-д тулгуурласан сургалтын тайлбар.', status: 'Тайлбар — албан цол, овгийг тусад нь шалгаагүй' }
    ]
  },
  {
    id: 'subedei', name: 'Сүбэдэй', tribe: "Урианхай",
    origin: 'Монголын цэргийн удирдлагад дэвшсэн жанжин; нэрийг Сүбээдэй гэж мөн бичдэг.', office: 'Цэргийн жанжин',
    achievement: 'Зэвтэй хамт баруун зүгийн алсын аянд оролцсон.', connection: 'Чингис хааны цэргийн удирдагчдын нэг; Зэвтэй хамтран ажилласан.',
    significance: 'Сургалтын тайлбар: холын аян дахь хамтын удирдлага, хөдөлгөөний зохицуулалтыг судална; ялалтыг хүн амын хохирлоос салгахгүй.', source: 'openstax14-2',
    evidence: [
      { claim: 'Чингис хааны захиргаанд цэргийн үүрэг гүйцэтгэсэн.', source: 'sh-annotated', locator: 'Нууц товчоо §§199, 207', status: 'Сурвалжийн өгүүлэмж — аудитад шалгасан' },
      { claim: 'Зэвтэй хамтарсан баруун зүгийн аян.', source: 'iranica-mongols', locator: 'Mongols i. The People, Зэв ба Сүбэдэйн баруун аяны тухай хэсэг', status: 'Аудитаар тулгасан — энэ удаа дахин татаж шалгаагүй; аудит догол мөрийн дугаар өгөөгүй' },
      { claim: 'Аяны зохицуулалт, хүн амын хохирлыг хамт авч үзэх.', source: 'openstax14-2', locator: '§14.2, аян дайн ба хор уршгийн тайлбар', status: 'Тайлбар — жанжны хувийн шийдвэр бүрийг бие даан тогтоогоогүй; овгийн харьяаллыг тусад нь үзнэ' }
    ]
  },
  {
    id: 'sorkhon-shar', name: 'Сорхон шар', tribe: "Сүлдүс",
    origin: 'Тайчуудын орчинд Тэмүжинтэй учирсан хүн гэж Нууц товчоонд өгүүлдэг.', office: 'Тэмүжинд тусалсан дэмжигч',
    achievement: 'Нууц товчооны §§81–88-д олзноос зугтсан Тэмүжинийг гэр бүлийнхээ хамт нууж хамгаалсан тухай гардаг.',
    connection: 'Тэмүжиний залуу үеийн аврал, хожмын дэмжигчдийн холбоонд сурвалжид нэрлэгддэг.',
    significance: 'Сургалтын тайлбар: нэгдлийн түүхэнд хаан, жанждаас гадна хувь хүн, гэр бүлийн туслалцааг анхаарна.', source: 'sun-secret-history',
    evidence: [
      { claim: 'Тайчуудын олзноос зугтсан Тэмүжинд гэр бүлээрээ тусалсан.', source: 'sh-annotated', locator: 'Нууц товчоо §§81–88', status: 'Сурвалжийн өгүүлэмж — бүх дэлгэрэнгүйг бие даан нотлоогүй' },
      { claim: 'Тэмүжиний дэмжигчдийн холбоонд гардаг.', source: 'sh-annotated', locator: 'Нууц товчоо §147', status: 'Сурвалжийн өгүүлэмж — үргэлжлүүлсэн аудитад шалгасан' },
      { claim: 'Хувь хүн, гэр бүлийн туслалцааны сургалтын ач холбогдол.', source: 'sh-annotated', locator: 'Нууц товчоо §§81–88-д тулгуурласан тайлбар.', status: 'Тайлбар — овгийн харьяаллыг тусад нь батлаагүй' }
    ]
  },
  {
    id: 'chinggis', name: 'Тэмүжин — Чингис хаан', tribe: 'Монголын овог, аймгийн орчин',
    origin: 'Онон, Хэрлэнгийн савтай холбогдох тал нутгийн гэр бүл; төрсөн оныг эх сурвалжууд өөрөөр тогтоодог.', office: 'Их Монгол Улсын хаан',
    achievement: 'Олон аймгийг нэгтгэж, 1206 оны хуралдайгаар дээд манлайллаа бататгасан.',
    connection: 'Тоорил, Жамуха нартай холбоотон байсан; Бөртэ түүний гол хатан байв.',
    significance: 'Сургалтын тайлбар: Монголын нэгдлийн гол удирдагчийн үүргийг үнэлэхдээ хожмын байлдан дагуулалтын хүний хохирлыг мөн авч үзнэ.', source: 'openstax14-1',
    evidence: [
      { claim: 'Тал нутгийн бага нас, өөрчлөгдсөн холбоотны харилцаа.', source: 'openstax14-1', locator: '§14.1, Тэмүжин, Тоорил, Жамухын тухай өгүүлэмж', status: 'Хэсэгчлэн дэмжигдсэн — төрсөн он болон бага насны бүх дэлгэрэнгүйг бие даан тогтоогоогүй' },
      { claim: '1206 оны хуралдай, Чингис хаан цол, нэгдсэн манлайлал.', source: 'sh-annotated', locator: 'Нууц товчоо §202', status: 'Сурвалжийн өгүүлэмж — аудит OpenStax §14.2-той мөн тулгасан' },
      { claim: 'Бөртэтэй гэрлэсэн холбоо.', source: 'sh-annotated', locator: 'Нууц товчоо §§61–66, 94–96', status: 'Сурвалжийн өгүүлэмж — аудитад шалгасан' },
      { claim: 'Нэгдэл ба байлдан дагуулалтын үр нөлөөг хамт үнэлэх.', source: 'openstax14-2', locator: '§14.2, байлдан дагуулалт ба солилцооны хэсгүүд', status: 'Тайлбар — нэг хүний бүх шийдвэр, үр дагаврыг бие даан нотолсон дүгнэлт биш' }
    ]
  },
  {
    id: 'borte', name: 'Бөртэ хатан', tribe: 'Хонгирад — сурвалжийн гэр бүлийн холбооны тодорхойлолт; тогтсон хил биш',
    origin: 'Нууц товчооны гэрлэлтийн өгүүлэмжид гардаг; энэ багцад төрсөн газар, оныг нарийвчлаагүй.', office: 'Чингис хааны гол хатан',
    achievement: 'Сургалтын тайлбар: ордон, өрхийн удирдлага дахь оролцоогоор нь авч үзнэ; улс төрийн нөлөөний цар хүрээ, шийдвэр бүрийг тусад нь нотлоогүй.',
    connection: 'Чингис хааны хатан, Өгэдэйн эх.',
    significance: 'Сургалтын тайлбар: улс төрийн түүхэнд эмэгтэйчүүдийн хөдөлмөр, нөлөөг судлах асуулт тавина; тодорхой үүргийг нь баримтаар тусад нь шалгана.', source: 'openstax14-2',
    evidence: [
      { claim: 'Хонгирадын гэр бүлийн холбоо, Тэмүжинтэй гэрлэсэн тухай өгүүлэмж.', source: 'sh-annotated', locator: 'Нууц товчоо §§61–66, 94–96', status: 'Сурвалжийн өгүүлэмж — аудитад хэсэгчлэн шалгасан' },
      { claim: 'Гол хатан, Өгэдэйн эх гэсэн холбоо.', source: 'openstax14-2', locator: '§14.2, Бөртэ ба дөрвөн хүүгийн залгамжлалын тухай хэсэг', status: 'Өмнөх аудитын хэсэгчилсэн баримт — энэ удаа шинээр батлаагүй' },
      { claim: 'Ордон, өрхийн удирдлага болон өргөн улс төрийн нөлөөг тайлбарлах.', source: 'openstax14-2', locator: '§14.2, Бөртэгийн иргэний үүргийн тайлбар', status: 'Тайлбар — нөлөөний цар хүрээ, шийдвэр бүр бие даан нотлогдоогүй' }
    ]
  },
  {
    id: 'toghrul', name: 'Тоорил — Ван хан', tribe: 'Хэрэйд', origin: 'Хэрэйдийн улс төрийн холбооны удирдагч.', office: 'Хэрэйдийн хан',
    achievement: 'Тэмүжиний эхэн үеийн хүчирхэг холбоотон байсан.',
    connection: 'Нууц товчоонд Бөртэг чөлөөлөхөд тусалсан тухай гардаг; хожим Тэмүжинтэй зөрчилдсөн.',
    significance: 'Сургалтын тайлбар: холбоотны харилцаа нөхцөлөөс хамааран өөрчлөгдөж болохыг харьцуулна.', source: 'openstax14-1',
    evidence: [
      { claim: 'Хэрэйдийн удирдагч, Тэмүжиний эхний холбоотон; Бөртэд тусалсан холбоо.', source: 'sh-annotated', locator: 'Нууц товчоо §§96, 104', status: 'Сурвалжийн өгүүлэмж — аудитад шалгасан' },
      { claim: 'Холбоотон байснаа өрсөлдөгч болсон.', source: 'openstax14-1', locator: '§14.1, Тоорилтой холбоо ба хожмын зөрчлийн хэсэг', status: 'Аудитаар тулгасан — хожмын зөрчлийн Нууц товчооны зүйлийн дугаарыг аудит өгөөгүй' },
      { claim: 'Холбоотны харилцааны өөрчлөлтийн сургалтын жишээ.', source: 'openstax14-1', locator: '§14.1-ийн холбоо, зөрчлийн өгүүлэмжид тулгуурласан тайлбар.', status: 'Тайлбар — бүх холбооны нийтлэг хууль биш' }
    ]
  },
  {
    id: 'jamukha', name: 'Жамуха', tribe: 'Жадаран хэмээх уламжлалт тодорхойлолт; тогтсон хил, өөрчлөгдөшгүй харьяалал гэж үзэхгүй',
    origin: 'Тэмүжинтэй нэг үеийн тал нутгийн удирдагч.', office: 'Өрсөлдөгч холбооны манлайлагч',
    achievement: 'Дагалдагч, холбоотнуудыг өөрийн талд нэгтгэж байв.', connection: 'Тэмүжиний анд, холбоотон байснаа улс төрийн өрсөлдөгч болсон.',
    significance: 'Сургалтын тайлбар: нэгдлийг урьдчилан шийдэгдсэн үр дүн бус, өөр өөр манлайллын өрсөлдөөн дунд судална.', source: 'openstax14-1',
    evidence: [
      { claim: 'Тэмүжинтэй андлал, холбоо, салалт ба өрсөлдөөн.', source: 'openstax14-1', locator: '§14.1, Жамуха ба Тэмүжиний харилцааны өгүүлэмж', status: 'Аудитаар хэсэгчлэн тулгасан — Нууц товчооны зүйлийн дугаар аудитад байхгүй' },
      { claim: 'Жадаран гэсэн уламжлалт нэршлээс хил, тогтсон үнэнч байдлыг дүгнэхгүй.', source: 'openstax14-1', locator: '§14.1-ийн холбоодын нөхцөл', status: 'Хязгаарласан тодорхойлолт — нарийн угсаа, газарзүйн баталгаа биш' },
      { claim: 'Нэгдлийг өрсөлдсөн манлайллын хүрээнд авч үзэх.', source: 'openstax14-1', locator: '§14.1-ийн холбоо, тэмцлийн өгүүлэмжид тулгуурласан тайлбар.', status: 'Тайлбар — өөрөөр өрнөх боломжийг бие даан нотолсон баримт биш' }
    ]
  },
  {
    id: 'jebe', name: 'Зэв', tribe: "Бэсүд",
    origin: 'Зургаадай бол Зэвийн анхны нэр. Чингис хаан түүний шударга занг үнэлж, албандаа авсан тухай «Монголын нууц товчоо»-ны §147-д өгүүлдэг.', office: 'Цэргийн жанжин',
    achievement: 'Сүбэдэйтэй хамт баруун зүгийн алсын аянд оролцсон.', connection: 'Чингис хааны цэргийн удирдагчдын нэг.',
    significance: 'Сургалтын тайлбар: аян дайны удирдлага, зохион байгуулалтыг судлахдаа амжилт ба хүн амын хохирлыг салгаж үнэлэхгүй.', source: 'openstax14-2',
    evidence: [
      { claim: 'Тэмүжиний дагалдагч болсон өгүүлэмж.', source: 'sh-annotated', locator: 'Нууц товчоо §147', status: 'Сурвалжийн өгүүлэмж — аудитад шалгасан' },
      { claim: 'Сүбэдэйтэй хамтарсан баруун зүгийн аян.', source: 'iranica-mongols', locator: 'Mongols i. The People, Зэв ба Сүбэдэйн баруун аяны тухай хэсэг', status: 'Аудитаар тулгасан — энэ удаа дахин татаж шалгаагүй; аудит догол мөрийн дугаар өгөөгүй' },
      { claim: 'Аяны амжилт, хүн амын хохирлыг хамт үнэлэх.', source: 'openstax14-2', locator: '§14.2, байлдан дагуулалт ба хор уршгийн тайлбар', status: 'Тайлбар — жанжны хувийн хариуцлагын бүх дэлгэрэнгүйг тогтоогоогүй; овгийн харьяаллыг тусад нь үзнэ' }
    ]
  },
  {
    id: 'yelu', name: 'Елюй Чуцай', tribe: 'Кидан', origin: 'Суурин захиргааны мэдлэгтэй кидан түшмэл.', office: 'Зөвлөх, захиргааны түшмэл; албан эрхийн бүх хүрээг энд тогтоогоогүй',
    achievement: 'Өгэдэйн үед татвар, бүртгэлийн тогтолцоог хөгжүүлэхэд оролцсон.', connection: 'Чингис хааны хүрээлэлд орж, хожим Өгэдэйн захиргаанд ажилласан.',
    significance: 'Сургалтын тайлбар: эзэлсэн нутгийг удирдахад бүртгэл, татварын мэдлэг хэрэгтэйг авч үзнэ; захиргааны бүх шинэчлэлийг ганц хүнд хамааруулахгүй.', source: 'openstax14-2',
    evidence: [
      { claim: 'Кидан түшмэл, Чингис хаантай холбоо, Өгэдэйн үеийн татвар ба бүртгэл.', source: 'openstax14-2', locator: '§14.2, Елюй Чуцай ба Өгэдэйн татварын тухай хэсэг', status: 'Аудитаар хэсэгчлэн тулгасан — албан эрх, бодлогын бүх хүрээг батлаагүй' },
      { claim: 'Захиргаанд бүртгэл, татварын мэдлэгийн ач холбогдол.', source: 'openstax14-2', locator: '§14.2-ийн Өгэдэйн засаглалын тайлбарт тулгуурласан дүгнэлт.', status: 'Тайлбар — шинэчлэл бүрийн дан зохиогчийг бие даан тогтоогоогүй' },
      { claim: 'Албан тушаалын нарийн хүрээ, бодлогын хувь нэмрийн хэмжээ.', source: 'openstax14-2', locator: '§14.2 дангаараа хангалтгүй.', status: 'Нээлттэй — тусгай судалгааны тодорхой эшлэлээр нэмж шалгах шаардлагатай' }
    ]
  },
  {
    id: 'ogedei', name: 'Өгэдэй хаан', tribe: 'Чингис хааны гэр бүл', origin: 'Чингис хаан, Бөртэ хатны хүү.', office: 'Их хаан, 1229–1241',
    achievement: 'Хархорумын 1235 оноос эхэлсэн хот байгуулалттай холбоотой; өртөө, тогтмол татварын захиргааг өргөжүүлсэн.',
    connection: 'Чингис хааны залгамжлагч; Елюй Чуцай зэрэг түшмэдтэй ажилласан.',
    significance: 'Сургалтын тайлбар: төрийн байгуулалтыг нэг хааны амьдралаар хязгаарлахгүй. Түүний үед ч дайн үргэлжилснийг хамтатган авч үзнэ.', source: 'columbia-ogedei',
    evidence: [
      { claim: 'Чингис хааны залгамжлагч, 1229–1241 оны засаглал.', source: 'columbia-ogedei', locator: 'Ögödei, хаанчлал ба залгамжлалын тайлбар', status: 'Өмнөх аудит болон үргэлжлүүлсэн тоймоор дэмжигдсэн — энэ удаа шинээр татаж шалгаагүй' },
      { claim: 'Хархорумын 1235 оноос эхэлсэн хот байгуулалт.', source: 'antiquity-karakorum', locator: 'Mapping Karakorum, хот байгуулалтын он цагийн хэсэг; ogedei.', status: 'Аудитаар тулгасан — 1220 оны үүслийн уламжлалаас тусад нь авч үзсэн' },
      { claim: 'Өртөө, татвар, Елюй Чуцайн ажил; Бөртэтэй ураг төрлийн холбоо.', source: 'openstax14-2', locator: '§14.2, Өгэдэйн засаглал, өртөө, татвар, залгамжлалын хэсгүүд', status: 'Өмнөх аудитын хэсэгчилсэн баримт — бүх бодлогыг нэг хүнд хамааруулаагүй' },
      { claim: 'Төрийн байгуулалт үе дамжсан ч дайн үргэлжилсэн.', source: 'columbia-ogedei', locator: 'Ögödei, нийслэл, татвар ба 1234 оны Алтан улсын ялагдлын тайлбар', status: 'Тайлбар — үе дамжсан засаглалын сургалтын дүгнэлт' }
    ]
  },
  {
    id: 'yesunge', name: 'Есүнгэ мэргэн', tribe: 'Чингис хааны төрлийн хүрээ',
    origin: 'Бичээсийн судалгаанд Хасарын хүү, Чингис хааны ач дүү гэж тодорхойлдог.', office: 'Бичээст нэрлэгдсэн ноён, харваач',
    achievement: 'Чингисийн чулууны түгээмэл уншлагаар 335 алд хол харвасан; алд нэгжийг энд яг метрт хөрвүүлээгүй.',
    connection: 'Сартуулын аяны дараах цугларалттай холбогдон нэрлэгдсэн. И. де Рахевильц харвааг 1224 онд хамааруулдаг; чулуу босгож бичсэн он тусдаа, маргаантай.',
    significance: 'Сургалтын тайлбар: бичээсийн уншлага, өгүүлсэн үйл явдлын он, дурсгал бүтээсэн огноог тус тусад нь шалгана.', source: 'altaica-stone',
    evidence: [
      { claim: 'Хасарын хүү, Чингис хааны ач дүү гэсэн холбоо.', source: 'anu-stone', locator: 'Sino-Mongolica Remota, Есүнгэ ба Хасарын холбооны тайлбар', status: 'Аудитаар тулгасан — бичээсийн судалгааны тайлбар' },
      { claim: '335 алд харвасан гэсэн түгээмэл уншлага.', source: 'anu-stone', locator: 'Sino-Mongolica Remota, бичээсийн орчуулга ба уншлагын тайлбар', status: 'Уншлагаар дэмжигдсэн — орчин үеийн яг метрийн хэмжилт биш' },
      { claim: 'Харвааг 1224 онд хамааруулах тайлбар; чулуу босгосон он маргаантай.', source: 'anu-stone', locator: 'Sino-Mongolica Remota, үйл явдал ба босгосон огнооны хэлэлцүүлэг, зүүлт 4, 7, 10', status: 'Судлаачийн тайлбар — үйл явдлын огноо ба дурсгалын огноог адилтгахгүй' },
      { claim: 'Уншлага, үйл явдал, дурсгалын огноог салгаж судлах.', source: 'anu-stone', locator: 'Sino-Mongolica Remota-ийн огнооны хэлэлцүүлэгт тулгуурласан сургалтын дүгнэлт.', status: 'Тайлбар — дурсгалын оныг бие даан эцэслээгүй' }
    ]
  }
];

const exhibitRows = [
  ['clothing', 'Хувцас — улирал ба нийгмийн ялгаа', '1253–1255 оны ажиглалтад тулгуурласан загвар', 'Рубрукийн аялсан Монголын эзэнт гүрний нутаг', 'Рубрук зуны торгон, даавуун хувцас, өвлийн үслэг дээл, хөрөнгийн ялгаатай хэрэглээг тэмдэглэсэн. Энэ нь бүх хүний ижил дүрэм биш; загварын эсгүүр, өнгө нь яг хуулбар биш.', 'Хувцас нь уур амьсгал, хөдөлмөр, хөрөнгө болон холын бараа солилцоотой холбоотой.', 'uw-rubruck', 'clothing'],
  ['saddle', 'Эмээл ба эсгий тохмын загвар', 'XIII зууны дунд үеийн сэдэв', 'Евразийн нүүдэлчдийн ахуй', 'Рубрук эмээл, дөрөө, амгай хийх ажил болон эсгий тохмыг дурдсан. Загварын модон хийц, хэмжээ, чимэглэлийг тодорхой олдвороос сэргээгээгүй.', 'Морь унахад мал төдийгүй тоног хэрэгсэл, урчуудын хөдөлмөр хэрэгтэйг тайлбарлана.', 'uw-rubruck', 'saddle'],
  ['coins', 'Зоосны сургалтын сэргээн дүрслэл', 'Орчин үеийн сургалтын загвар; түүхэн эдийн огноо тогтоогоогүй', 'Тоглоомд бүтээсэн; тодорхой олдвор, музейн эдтэй адилтгаагүй', 'Зоосыг хэрхэн судлах тухай асуулт тавих зориулалттай зохиомол загвар. Лавлах каталог энэ удаа HTTP 403 буцаасан тул эдийн он, металл, үйлдвэрлэсэн газар, захирагчтай холбоог баталгаажуулаагүй. Өнгө, дүрс, тэмдэг нь түүхэн эдийн нотолгоо биш.', 'Зоосны он, материал, бичээс, олдсон газрыг тус тусад нь эх сурвалжаар шалгах хэрэгтэй. Энэ загвар тэдгээрийн хариуг өөрөө өгөхгүй.', 'bm-coin', 'coins'],
  ['instrument', 'Чавхдаст хөгжмийн зэмсгийн загвар', '1253–1255 оны аяллын мэдээний сэдэв', 'Монголын орд, найрын орчин', 'Рубрук найрын үеийн хөгжимчин, олон төрлийн зэмсгийг дурдсан. Орчуулгад гитар хэмээн зүйрлэсэн нэрийг өнөөгийн гитар эсвэл яг морин хуур байсан гэсэн баталгаа болгохгүй. Хэлбэр, дуугаралтыг сэргээгээгүй.', 'Нүүдлийн амьдралын түүхэнд хөгжим, найр, хамтын зан үйлийг оруулан судална.', 'uw-rubruck', 'instrument'],
  ['silk', 'Худалдааны торгоны багц', 'XIII зууны дунд үеийн сэдэв', 'Хятад, Перс ба тал нутгийг холбосон солилцоо', 'Рубрукийн хувцасны тайлбарт зүүн ба өмнөд нутгаас ирэх торго, алтлаг нэхмэл гардаг; аяллын эхэнд Солдайя дахь торгоны худалдааг дурдсан. Багц нь нэг бодит жингийн ачаа биш.', 'Торго нь хувцас, зэрэг зиндаа, холын худалдааны холбоог харуулна; бараа бүр зөвхөн худалдаагаар ирсэн гэж үзэхгүй.', 'uw-rubruck', 'silk'],
  ['porcelain', 'Чимэглэлт савны сургалтын сэргээн дүрслэл', 'Орчин үеийн сургалтын загвар; түүхэн эдийн огноо тогтоогоогүй', 'Тоглоомд бүтээсэн; тодорхой үйлдвэрлэлийн төв, музейн эдтэй адилтгаагүй', 'Гар урлал, худалдааны сэдэвт зориулсан зохиомол савны загвар. Лавлах каталог энэ удаа HTTP 403 буцаасан тул бодит эдийн материал, он, үйлдвэрлэсэн газар, тархалтыг баталгаажуулаагүй. Загварын чимэглэл нь тодорхой олдворын хуулбар, худалдааны замын нотолгоо биш.', 'Гадаад төрхөөр нь эдийн материал, насыг баттай тогтоохгүй. Үйлдвэрлэсэн газар, огноо, бодит тархалтын баримтыг тус тусад нь шаардана.', 'bm-porcelain', 'porcelain'],
  ['settlement', 'Нүүдлийн хүрээ буудлын загвар', 'XIII зууны дунд үеийн сэдэв', 'Рубрукийн аяллын тал нутгийн буудлууд', 'Гэр, ачаатай тэрэг, мал сүрэг бүхий улирлын буудлыг дүрслэнэ. Рубрук өргөө, тэрэгний эгнээ, бэлчээрийн улирлын шилжилтийг тайлбарласан. Байнгын хот, бүх өрхийн ижил төлөвлөгөө, малтлагын зураглал биш.', 'Нүүдэл нь зохион байгуулалтгүй тэнүүчлэл бус, ус, бэлчээр, өрхийн ажлын зохицуулалттайг ойлгуулна.', 'uw-rubruck', 'settlement'],
  ['map', 'Түүхэн аяллын газрын зураг — Рубрук', '1253–1255 оны аяллыг тайлбарлах орчин үеийн бүдүүвч', 'Хар тэнгисээс Хархорум хүрэх Евразийн орон зай', 'Вашингтоны их сургуулийн аяллын зураг, бичвэрт тулгуурлах сургалтын үзмэр. Дундад зууны жинхэнэ газрын зураг биш; эх зургийг импортлоогүй, замын нарийн цэг, масштаб, улсын хил баталгаажуулаагүй.', 'Хэзээ, хаана аялсныг харьцуулж, аяллын замыг улс төрийн хилээс ялган уншихад тустай.', 'uw-rubruck-map', 'map'],
  ['stone', 'Чингисийн чулуу — Есүнгэний бичээс', 'Харваа: де Рахевильцийн тайлбараар 1224 он; чулуу босгож бичсэн он маргаантай', 'Өвөр Байгал; эх дурсгал Эрмитажид', 'Түгээмэл уншлагаар Есүнгэ 335 алд хол харвасан тухай өгүүлдэг. И. де Рахевильц үйл явдлыг 1224 онд хамааруулдаг ч бичээс сийлж чулуу босгосон огноо тусдаа хэлэлцүүлэгтэй. Зарим үгийн уншлага ч маргаантай. Эндэх чулуу нь эх дурсгалын хуулбар бус, сургалтын бүдүүвч загвар.', 'Бичээсийн уншлага, өгүүлсэн үйл явдлын он, дурсгал бүтээсэн огноог ялгаж судлах жишээ.', 'altaica-stone', 'stone'],
  ['ger', 'Нүүдлийн гэрийн загвар', 'XII–XIII зууны сэдэвчилсэн загвар', 'Монголын өндөрлөг', 'Эсгий бүрээст зөөврийн сууцыг хялбаршуулан дүрслэв. Тодорхой малтлагын олдворын хуулбар биш.', 'Нүүдэл, өрхийн амьдрал, улс төрийн цугларалтын холбоог ойлгуулна.', 'openstax14-1', 'ger'],
  ['horse', 'Морьт хөдөлгөөний загвар', 'XIII зууны сэдэвчилсэн загвар', 'Евразийн тал нутаг', 'Морийг зорчих, мэдээ хүргэх, цэргийн хөдөлгөөний үндэс болгон тайлбарлана. Үүлдэр, тоноглолыг яг сэргээгээгүй.', 'Хурд дангаараа бус, зохион байгуулалттай нийлж үр дүн өгдгийг харуулна.', 'columbia-army', 'horse'],
  ['bow', 'Нумын сургалтын загвар', 'XIII зууны сэдэвчилсэн загвар', 'Монголын харвааны уламжлал', 'Есүнгэний бичээс дэх холын харвалтыг тайлбарлах нум. Жин, таталтын хүч, хэмжээ нь судалгааны сэргээн босголт биш.', 'Чулуун бичээс ба эдийн соёлын холбоог тайлбарлана.', 'altaica-stone', 'bow'],
  ['arrow', 'Сумын сургалтын загвар', 'XIII зууны сэдэвчилсэн загвар', 'Евразийн тал нутаг', 'Холын харвалтын ойлголтыг харуулах сум; тодорхой олдворын зэв, өд, модыг хуулбарлаагүй.', '335 алд гэдэг сурвалжийн хэмжээг орчин үеийн яг метртэй андуурахгүй байхыг сануулна.', 'altaica-stone', 'arrow'],
  ['standard', 'Хуралдайн бэлгэдэлт туг', '1206 оны сэдэвчилсэн загвар', 'Их Монгол Улс', 'Нэгдсэн манлайллыг дүрслэх туг. Өнгө, хэмжээ, үсний тоо нь 1206 оны бодит тугийн баталгаатай хуулбар биш.', 'Тэмүжиний манлайллыг хүлээн зөвшөөрсөн улс төрийн үйл явдлыг сануулна.', 'columbia-unity', 'banner'],
  ['decimal', 'Аравтын шатлалын самбар', 'Орчин үеийн сургалтын хэрэглэгдэхүүн', 'Тоглоомд зориулан бүтээсэн', '10, 100, 1000, 10000 гэсэн нэрлэсэн нэгжийг харагдуулна. Энэ самбар өөрөө эртний олдвор биш.', 'Тоон шатлал ба захирах харилцааг ялган ойлгуулна.', 'columbia-army', 'tablets'],
  ['script', 'Бичгийн уламжлалын самбар', 'XIII зууны сэдэвчилсэн загвар', 'Монголын төрийн бичгийн уламжлал', 'Уйгур бичгийн суурьтай монгол бичгийн захиргааны үүргийг тайлбарлана. Чимэг тэмдэг нь уншигдах түүхэн баримтын хуулбар биш.', 'Төрийн бүртгэл, тушаал дамжуулалтад бичиг хэрэгтэйг харуулна.', 'openstax14-2', 'scroll'],
  ['law', 'Засаг ба дэгийн тайлбар', 'XIII зууны сэдэвчилсэн загвар', 'Монголын эзэнт гүрэн', 'Захиргааны дэгийг тайлбарлах бэлгэдэлт хуйлмал. Их засгийн бүрэн эх хадгалагдсан ном мэт үзүүлэхгүй, зохиомол заалт эшлэхгүй.', 'Эх сурвалжийн хязгаарыг хүндэтгэн төрийн дэгийг судлахад тустай.', 'openstax14-2', 'scroll'],
  ['paiza', 'Гэрэгэний бэлгэдэлт загвар', 'XIII зууны сэдэвчилсэн загвар', 'Монголын эзэнт гүрэн', 'Зорчих эрх, өртөөний үйлчилгээг тайлбарлах пайз. Эндэх хэлбэр, тэмдэг нь тодорхой музейн гэрэгэний хуулбар биш.', 'Холын харилцаанд зөвшөөрөл, эрх мэдлийн баталгаа хэрэгтэй байсныг харуулна.', 'openstax14-2', 'paiza'],
  ['relay', 'Өртөөний буудлын загвар', 'Өгэдэйн үеийг тайлбарлах загвар', 'Эзэнт гүрний замын сүлжээ', 'Морь сэлгэх, элч амрах, хангамж авах сүлжээний нэг зангилааг дүрслэв. Яг байршил, хоорондын зайг сэргээгээгүй.', 'Мэдээлэл ба захиргааг холбосон дэд бүтцийн үүргийг харуулна.', 'openstax14-2', 'station'],
  ['city', 'Хархорумын хотын загвар', '1235 оноос эхэлсэн бүтээн байгуулалтыг тайлбарлах загвар', 'Орхоны хөндий', 'Хотын төв, зам, худалдааны талбайг хялбаршуулсан. 1220 онд өргөөний газар сонгосон гэх уламжлалыг Өгэдэйн 1235 оноос эхэлсэн хот байгуулалттай адилтгахгүй. Загвар нь археологийн нарийн төлөвлөгөө биш.', 'Чингис хаантай холбодог үүслийн уламжлал, Өгэдэйн хот байгуулалтыг ялгана.', 'columbia-ogedei', 'city'],
  ['goods', 'Худалдааны ачааны загвар', 'XIII–XIV зууны сэдэвчилсэн загвар', 'Евразийн худалдааны зам', 'Багцалсан бараагаар холын худалдааг төлөөлүүлэв. Нэг бодит жингийн ачааны жагсаалт, гарал үүслийг сэргээгээгүй.', 'Худалдаа нь тээвэр, хамгаалалт, татварын сүлжээнд түшиглэдгийг харуулна.', 'columbia-pax', 'cargo'],
  ['ledger', 'Татварын бүртгэлийн загвар', 'Өгэдэйн үеийг тайлбарлах загвар', 'Эзэнт гүрний захиргаа', 'Орлого, нөөцийг бүртгэх ажлыг бэлгэдсэн самбар. Тэмдэглэгээ нь хадгалагдсан татварын дансны хуулбар биш.', 'Байлдан эзэлсэн нутгийг удаан удирдахад тогтмол захиргаа хэрэгтэйг тайлбарлана.', 'openstax14-2', 'tablet'],
  ['ruins', 'Сүйрсэн хотын дурсамж', 'XIII зууны дайны сэдэвчилсэн загвар', 'Хорезмын хотуудын тухай тайлбар', 'Эвдэрсэн ханын загвар нь Мерв, Нишапур зэрэг хотын сүйрлийг сануулна. Аль нэг хотын яг малтлагын зураглал биш.', 'Худалдааны ололт дайны хохирол, хүний зовлонг үгүйсгэхгүйг сануулна.', 'openstax14-2', 'ruins']
];
export const exhibits = exhibitRows.map(([id, name, date, origin, description, significance, source, kind]) => ({ id, name, date, origin, description, significance, source, kind }));

// Each row supplies four unique choices; answer is a zero-based index.
const questionRows = [
  [0, 'XII зууны аймгийн холбоог хэрхэн ойлгох вэ?', ['Тогтсон хилээр харьяаллаа шийддэг улс', 'Хүмүүс нэгдэж, салж болдог холбоо', 'Нэг угсаанаас л бүрддэг хаалттай бүлэг', 'Нэг ноёныг үе дамжин дагадаг нэгдэл'], 1, 'Аймгийн холбооны бүрэлдэхүүн, дагах удирдагч өөрчлөгдөж байв. Ураг төрөл чухал ч харьяаллыг дан угсаа эсвэл тогтсон хилээр тайлбарлахгүй.', 'openstax14-1', [
    'Тогтсон улсын хилээр гишүүнчлэлийг тайлбарлах нь нүүдэл, өөрчлөгдсөн холбоог орхигдуулна.',
    'Зөв. Хүмүүс нөхцөлөөс хамааран нэгдэж, салж, дагах удирдагчаа өөрчилж болдог байв.',
    'Ураг төрөл нөлөөтэй ч холбоонд орох цорын ганц үндэс биш; өөр гаралтай хүмүүс ч нэгдэж байв.',
    'Нэг ноёныг үе дамжин заавал дагах дүрэм гэж үзвэл холбоо солигдох боломжийг үгүйсгэнэ.'
  ]],
  [0, 'Овгууд хамтрах нэг шалтгаан юу вэ?', ['Нүүдлийн замаа бүрмөсөн тогтоох', 'Ураг төрлийн ялгаагаа арилгах', 'Өрх ба сүргээ хамгаалах', 'Аймаг хоорондын албыг цуцлах'], 2, 'Хамтын хамгаалалт нь нэгдэх боломжит нэг шалтгаан байв. Өрсөлдөөн, нөөц, эрх мэдэл зэрэг өөр хүчин зүйл ч нөлөөлсөн; бүх холбоог нэг шалтгаанаар тайлбарлахгүй.', 'openstax14-1', [
    'Хамтрах нь нүүдлийн замыг үүрд тогтооно гэсэн үг биш; улирал, бэлчээрийн нөхцөл өөрчлөгдөнө.',
    'Хамтын холбоо ураг төрлийн ялгааг арилгах шаардлагагүй; өөр бүлгүүд ашиг сонирхлоороо нэгдэж болно.',
    'Зөв. Өрх, сүргээ довтолгооноос хамгаалах хэрэгцээ хамтрах нэг шалтгаан байж болно.',
    'Албыг цуцлах нь энд өгсөн нэгдлийн тайлбар биш; холбоо нь харин шинэ үүрэг, захирах харилцаа бий болгож болно.'
  ]],
  [0, 'Тэмүжиний анд байснаа өрсөлдөгч болсон хүн хэн бэ?', ['Жамуха', 'Боорчи', 'Зэлмэ', 'Тоорил'], 0, 'Жамуха нь Тэмүжиний анд, холбоотон байснаа өрсөлдөгч болсон хүн. Тоорилтой холбоо мөн задарсан ч Тэмүжиний анд гэсэн энэ тодорхойлолт Жамухад хамаарна.', 'openstax14-1', [
    'Зөв. Андлал, хамтын холбоо, хожмын өрсөлдөөний өгүүлэмж Жамухатай холбоотой.',
    'Боорчи эртний нөхөр, дэмжигчээр гардаг; энд асуусан өрсөлдөгч болсон андын дүр биш.',
    'Зэлмэ эртний дагалдагч, туслагч байсан; Жамухын андлал ба өрсөлдөөнийг түүнтэй андуурч болохгүй.',
    'Тоорил холбоотон байснаа өрсөлдсөн нь үнэн. Харин Тэмүжиний анд гэсэн энэ асуултын холбоо Жамухад хамаарна.'
  ]],
  [0, '1204 онд ялагдсан, өндөрлөгийн баруун талын томоохон холбоо аль вэ?', ['Хэрэйд', 'Мэргид', 'Татар', 'Найман'], 3, 'Найманы 1204 оны ялагдал Тэмүжиний нэгдлийн чухал зааг болсон. Баруун талын холбоо гэсэн нөхцөл нь бусад бүлэгтэй өрнөсөн тэмцлээс ялгаж байна.', 'openstax14-1', [
    'Хэрэйд бол Тоорилын холбоо; энд заасан баруун талын Найманы 1204 оны ялагдалтай адил үйл явдал биш.',
    'Мэргид мөн Тэмүжиний талтай тэмцэлдсэн. Гэвч асуултын баруун талын томоохон холбоо нь Найман юм.',
    'Татарын бүлгүүдийг зүүн талын орчинтой холбодог; баруун талын Найманыг орлуулах хариулт биш.',
    'Зөв. Өндөрлөгийн баруун талын Найманы хүчний 1204 оны ялагдал нэгдлийн гол заагт тооцогдоно.'
  ]],
  [0, "Тэмүжин нэгдэлд хэрхэн хүрсэн бэ?", ["Бүх аймгийг гэрлэлтийн холбоогоор нэгтгэсэн", "Холбоотон татаж, өрсөлдөгчдөө давсан", "Хуралдайгаар анх удаа холбоотон олсон", "Аймаг бүрийг хуучин ханаар нь бие даан захируулсан"], 1, "Тоорил, Жамуха нартай байгуулсан холбоо, 1204 оны ялалт нь нэгдэл олон үе шаттай байсныг харуулдаг.", "lesson", ["Дахин бодоорой. Тоорил, Жамуха нартай байгуулсан холбоо, 1204 оны ялалт нь нэгдэл олон үе шаттай байсныг харуулдаг.", "Зөв. Тоорил, Жамуха нартай байгуулсан холбоо, 1204 оны ялалт нь нэгдэл олон үе шаттай байсныг харуулдаг.", "Дахин бодоорой. Тоорил, Жамуха нартай байгуулсан холбоо, 1204 оны ялалт нь нэгдэл олон үе шаттай байсныг харуулдаг.", "Дахин бодоорой. Тоорил, Жамуха нартай байгуулсан холбоо, 1204 оны ялалт нь нэгдэл олон үе шаттай байсныг харуулдаг."]],
  [1, 'Их Монгол Улс байгуулагдсаны гол зааг аль он бэ?', ['1204', '1229', '1206', '1235'], 2, '1206 оны хуралдай Тэмүжиний нэгдсэн манлайллыг бататгасан. Нэгдэл өмнөх олон жилийн явцтай холбоотой ч энэ оныг улс байгуулагдсаны гол зааг гэж үздэг.', 'columbia-unity', [
    '1204 он Найманы ялагдалтай холбоотой; асуусан хуралдайн он биш.',
    '1229 он Өгэдэйн засаглал эхэлсэн он; Чингис хааны 1206 оны хуралдайгаас хожуу.',
    'Зөв. 1206 оны хуралдай нэгдсэн манлайллыг хүлээн зөвшөөрсөн гол зааг юм.',
    '1235 оныг Өгэдэйн үеийн Хархорумын хот байгуулалттай холбодог; улс байгуулагдсан заагтай адилтгахгүй.'
  ]],
  [1, 'Чингис хааны хувь хүний нэр аль нь вэ?', ['Тэмүжин', 'Тоорил', 'Жамуха', 'Өгэдэй'], 0, 'Тэмүжин бол хувь хүний нэр, Чингис хаан бол алдаршсан цол. Нэг хүний нэр, цолыг бусад удирдагчдын нэрээс ялгана.', 'columbia-unity', [
    'Зөв. Тэмүжин нэртэй удирдагч Чингис хаан цолоор алдаршсан.',
    'Тоорил бол Хэрэйдийн Ван хан; Чингис хааны өөр нэр биш.',
    'Жамуха бол Тэмүжиний анд, хожмын өрсөлдөгч; хоёр өөр хүн.',
    'Өгэдэй бол Чингис хааны хүү, залгамжлагч; эцгийнх нь хувь хүний нэр биш.'
  ]],
  [1, '1206 оны хуралдайн улс төрийн үүргийг аль нь зөв тайлбарлах вэ?', ['Нийт иргэний тэгш саналаар төрийг сонгох хурал', 'Аймаг бүрийн тусгаар захиргааг хэвээр батлах хурал', 'Хамгийн ахмад хүүд хаан ширээг шууд шилжүүлэх ёслол', 'Манлайлал, шийдвэрийг хүлээн зөвшөөрөх чуулган'], 3, 'Хуралдай манлайлал, томоохон шийдвэрийг хүлээн зөвшөөрөх улс төрийн чуулган байв. Тоглоомын төлөөлөгчдийн үг, дараалал нь сургалтын зохиомж; 1206 оны хурлын тэмдэглэл биш.', 'openstax14-2', [
    'Орчин үеийн бүх иргэний тэгш саналтай сонгуулийг тухайн үеийн ноёдын чуулганд шууд хамааруулж болохгүй.',
    '1206 оны үйл явдал тус тусын бие даасан байдлыг батлах бус, нийтлэг манлайллыг бататгахтай холбоотой.',
    'Ураг төрөл чухал байсан ч 1206 оны хуралдайг ахмад хүүд автоматаар шилжүүлэх ёслол гэж тайлбарлахгүй.',
    'Зөв. Манлайлал, шийдвэрийг хүлээн зөвшөөрөх үүргийг хэлж байна; тоглоомын яриа нь бодит эшлэл биш.'
  ]],
  [1, "«Алд бие минь алжааваас алжаатугай» хэмээх сургаалын гол санаа юу вэ?", ["Улсын хэргийг хувийн тав тухаас дээгүүр тавих", "Төрийн хэргийг төрөл садандаа даатгах", "Хааны хувийн эрх ашгийг түрүүнд тавих", "Төрийн хэрэгт зөвхөн ахмад ноёдыг оролцуулах"], 0, "Сурах бичигт эшилсэн сургаалд бие алжаасан ч төрийн хэрэг бүү алдагдаг гэсэн санааг илэрхийлжээ.", "lesson", ["Зөв. Сурах бичигт эшилсэн сургаалд бие алжаасан ч төрийн хэрэг бүү алдагдаг гэсэн санааг илэрхийлжээ.", "Дахин бодоорой. Сурах бичигт эшилсэн сургаалд бие алжаасан ч төрийн хэрэг бүү алдагдаг гэсэн санааг илэрхийлжээ.", "Дахин бодоорой. Сурах бичигт эшилсэн сургаалд бие алжаасан ч төрийн хэрэг бүү алдагдаг гэсэн санааг илэрхийлжээ.", "Дахин бодоорой. Сурах бичигт эшилсэн сургаалд бие алжаасан ч төрийн хэрэг бүү алдагдаг гэсэн санааг илэрхийлжээ."]],
  [1, 'Нэгдсэн захиргаанд бичиг ямар хэрэгтэй байсан бэ?', ['Аман тушаалыг бүрмөсөн халж солих', 'Тэмдэглэл, захиргааны хэрэг хөтлөх', 'Хааны угсааг тэмдэглэхэд л хэрэглэх', 'Хууль, шийдвэрийг өөрчлөгдөшгүй болгох'], 1, 'Бичиг нь шийдвэр, захиргааны тэмдэглэлийг хадгалж дамжуулахад хэрэгтэй. Нууц товчооны §203 дахь шийдвэр бүртгэх үүрэг үүний жишээ; бичиг өөрөө бүх маргааныг шийдэхгүй.', 'openstax14-2', [
    'Бичгийн хэрэглээ нэмэгдсэн нь аман тушаал, харилцааг бүрмөсөн халсан гэсэн үг биш.',
    'Зөв. Шийдвэр, бүртгэл хадгалах нь нийтлэг захиргааны хэрэгцээг дэмжинэ.',
    'Угсааны тэмдэглэл байж болох ч бичгийн захиргааны хэрэглээ үүгээр хязгаарлагдахгүй.',
    'Бичиж хадгалах нь шийдвэрийг өөрчлөх боломжгүй болгохгүй; бүртгэл ба өөрчлөгдөшгүй байдал өөр ойлголт.'
  ]],
  [2, 'Угсаа, ураг төрлөөс гадна дэвшүүлэхэд юуг чухалчилсан бэ?', ['Нас ба ахмадын дарааллыг', 'Мал ба хөрөнгийн хэмжээг', 'Чадвар ба үнэнч байдлыг', 'Хуучин аймгийн зэрэг дэвийг'], 2, 'Чадвар, үйлчилсэн гавьяа, үнэнч байдлыг үнэлсэн нь шинэ холбоог бэхжүүлсэн. Үүнийг хааны гэр бүл, язгууртны давуу эрх арилсан гэж ойлгож болохгүй.', 'openstax14-1', [
    'Нас, ахмадын дараалал нь энд онцолсон гавьяа, чадварт тулгуурласан дэвшлийг тайлбарлахгүй.',
    'Хөрөнгө нь нийгмийн байр сууринд нөлөөлж болох ч асуусан томилгооны зарчим нь хөрөнгийн хэмжүүр биш.',
    'Зөв. Чадвар, үнэнч байдлыг үнэлж байсан ч ураг төрлийн давуу эрх зэрэгцэн үлдсэн.',
    'Шинэ захиргаа хуучин аймгийн зэрэг дэвийг зүгээр хуулбарлахгүй; үйлчилсэн гавьяагаар дэвших боломж байв.'
  ]],
  [2, 'Гавьяаг үнэлэх нь юуг илэрхийлэхгүй вэ?', ['Албанд хүний чадвар хэрэгтэйг', 'Захирагчидтай итгэлцэл чухлыг', 'Шинэ дагалдагч дэвшиж болохыг', 'Угсааны бүх давуу эрх арилсныг'], 3, 'Асуулт нь хийж болохгүй дүгнэлтийг асууж байна. Гавьяа үнэлэх болон хааны гэр бүлийн онцгой эрх зэрэгцэн оршиж болох тул бүрэн тэгш эрх тогтсон гэж дүгнэхгүй.', 'openstax14-2', [
    'Чадвар хэрэгтэй гэсэн ойлголт гавьяаг үнэлэхтэй нийцнэ; үгүйсгэх ёстой дүгнэлт энэ биш.',
    'Итгэлцлийг чухалчлах нь үнэнч үйлчилгээг үнэлэхтэй нийцнэ; асуусан буруу дүгнэлт биш.',
    'Шинэ дагалдагч дэвшиж болох нь угсааны давуу эрхтэй зэрэгцэн байж болно; үүнийг үгүйсгэх шаардлагагүй.',
    'Зөв. Энэ бол хийж болохгүй дүгнэлт: хааны гэр бүл, язгууртны давуу эрх бүрэн арилаагүй.'
  ]],
  [2, "Чингис хаан Зургаадайг өршөөж, Зэв хэмээн нэрлэсэн нь ямар чанарыг үнэлсний жишээ вэ?", ["Өмнөх үйлдлээ нуулгүй хэлсэн шударга занг", "Нэг овгийн хүмүүсээ дагасан үнэнч байдлыг", "Хааны өрхөд олон жил зүтгэсэн гавьяаг", "Удам дамжсан албан тушаалын эрхийг"], 0, "Зургаадай өмнө нь эсрэг талд байснаа нуусангүй. Чингис хаан түүний шударга занг үнэлж албандаа авчээ.", "lesson", ["Зөв. Зургаадай өмнө нь эсрэг талд байснаа нуусангүй. Чингис хаан түүний шударга занг үнэлж албандаа авчээ.", "Дахин бодоорой. Зургаадай өмнө нь эсрэг талд байснаа нуусангүй. Чингис хаан түүний шударга занг үнэлж албандаа авчээ.", "Дахин бодоорой. Зургаадай өмнө нь эсрэг талд байснаа нуусангүй. Чингис хаан түүний шударга занг үнэлж албандаа авчээ.", "Дахин бодоорой. Зургаадай өмнө нь эсрэг талд байснаа нуусангүй. Чингис хаан түүний шударга занг үнэлж албандаа авчээ."]],
  [2, 'Бөртэ хатны үүргийг хэрхэн үнэлэх вэ?', ['Улсын татварын албыг дангаар удирдсан түшмэл', 'Ордон, өрхийн удирдлагын чухал оролцогч', 'Хааны аравтын цэргийг захирсан ерөнхий жанжин', 'Хуралдайг орлон залгамжлагчийг ганцаар сонгогч'], 1, 'Бөртэг ордон, өрхийн удирдлагын оролцогч гэж авч үзэх нь түүхийг зөвхөн жанждын үйлсээр хязгаарлахгүй. Түүний өргөн улс төрийн нөлөөний хэмжээ нь тайлбар шаардсан асуудал; тодорхой шийдвэр бүрийг энд батлаагүй.', 'openstax14-2', [
    'Татварын бүх албыг Бөртэ дангаар удирдсан гэх баримтыг энэ хичээл өгөөгүй; өрхийн удирдлагатай андуурч байна.',
    'Зөв. Энэ нь ордон, өрхийн оролцоог үнэлсэн хязгаарлагдмал тайлбар; бүх бодлогыг түүнд хамааруулахгүй.',
    'Ордон, өрх дэх чухал оролцоо нь аравтын цэргийн ерөнхий жанжны алба хашсан гэсэн баталгаа биш.',
    'Залгамжлалд гэр бүл чухал ч Бөртэ хуралдайг орлон ганцаараа шийдсэн гэсэн дүгнэлт нотлогдоогүй.'
  ]],
  [2, "Чингис хаан Шихихутугт ямар үүрэг өгсөн бэ?", ["Баруун гарын түмнийг захирах", "Хархорумын ордныг бариулах", "Хэргийг шүүн тасалж, шийдвэрийг бүртгэх", "Худалдааны жинг ахлан явах"], 2, "«Монголын нууц товчоо»-ны §203-т шүүх, бүртгэх үүргийг өгүүлдэг.", "lesson", ["Дахин бодоорой. «Монголын нууц товчоо»-ны §203-т шүүх, бүртгэх үүргийг өгүүлдэг.", "Дахин бодоорой. «Монголын нууц товчоо»-ны §203-т шүүх, бүртгэх үүргийг өгүүлдэг.", "Зөв. «Монголын нууц товчоо»-ны §203-т шүүх, бүртгэх үүргийг өгүүлдэг.", "Дахин бодоорой. «Монголын нууц товчоо»-ны §203-т шүүх, бүртгэх үүргийг өгүүлдэг."]],
  [3, 'Арван аравт ямар нэгж болох вэ?', ['Түмт', 'Мянгат', 'Аравт', 'Зуут'], 3, 'Арван аравт: 10 × 10 = 100, буюу нэг зуут. Энэ нь шатлалын нэрлэсэн хэмжээ болохоос тухайн мөчийн бодит хүн тооллого биш.', 'columbia-army', [
    'Түмт нь 10,000 гэсэн нэрлэсэн хэмжээтэй; арван аравт биш, арван мянгат нийлнэ.',
    'Мянгатад арван зуут нийлнэ; энд арван аравт гэж асуусан тул нэг шат ахиулжээ.',
    'Аравт нь нэг суурь нэгж; ийм арван нэгжийг нийлүүлэхэд зуут болно.',
    'Зөв. 10 аравт × 10 хүн = 100 гэсэн нэрлэсэн хэмжээтэй зуут.'
  ]],
  [3, "Сурах бичигт Наху гүний жишээгээр Чингис хааны ямар чадварыг онцолсон бэ?", ["Өрсөлдөгчийнхөө байдлыг үнэлж, төлөвлөгөө гаргах", "Олон цэрэг цуглуулахыг ялах цорын ганц арга гэж үзэх", "Удирдах үүргийг зөвхөн төрөл садандаа өгөх", "Шийдвэр бүрийг хуралдайгаар гаргуулах"], 0, "1204 оны жишээ нь өрсөлдөгчийн онцлогт тохируулан төлөвлөснийг харуулдаг.", "lesson", ["Зөв. 1204 оны жишээ нь өрсөлдөгчийн онцлогт тохируулан төлөвлөснийг харуулдаг.", "Дахин бодоорой. 1204 оны жишээ нь өрсөлдөгчийн онцлогт тохируулан төлөвлөснийг харуулдаг.", "Дахин бодоорой. 1204 оны жишээ нь өрсөлдөгчийн онцлогт тохируулан төлөвлөснийг харуулдаг.", "Дахин бодоорой. 1204 оны жишээ нь өрсөлдөгчийн онцлогт тохируулан төлөвлөснийг харуулдаг."]],
  [3, 'Түмтийн нэрлэсэн хэмжээ хэд вэ?', ['100', '10000', '1000', '10'], 1, 'Арван мянгат: 10 × 1,000 = 10,000 буюу түмт. Бодит нэгж бүр яг ийм бүрэлдэхүүнтэй байсан гэж энэ нэрлэсэн тооноос дүгнэхгүй.', 'columbia-army', [
    '100 бол зуутын нэрлэсэн хэмжээ; түмтээс хоёр шат доогуур.',
    'Зөв. Түмтийн нэрлэсэн хэмжээ 10,000; бодит бүрэлдэхүүн үүнээс ялгаатай байж болно.',
    '1,000 бол мянгатын нэрлэсэн хэмжээ; арван мянгат нийлж түмт болно.',
    '10 бол аравтын нэрлэсэн хэмжээ; түмт нь шатлалын илүү том нэгж.'
  ]],
  [3, 'Өөр аймгийн хүмүүсийг нэгжид хуваарилах нэг зорилго юу вэ?', ['Хуучин ноёдын тусгаар захиргааг хадгалах', 'Ураг төрлийн харьяаллаар нэгжийг тусгаарлах', 'Нийтлэг захирах холбоог бэхжүүлэх', 'Нэгжийн үүргийг хувь хүний сонголт болгох'], 2, 'Холимог нэгж, тодорхой захирах шатлал нь нийтлэг удирдлагыг бэхжүүлэхэд чиглэсэн гэж тайлбарладаг. Энэ нь цорын ганц зорилго, эсвэл хуучин холбоо бүрмөсөн арилсан гэсэн баталгаа биш.', 'columbia-identity', [
    'Өөр өөр харьяалалтай хүмүүсийг шинэ нэгжид оруулах нь хуучин ноёдын тусгаар захиргааг хэвээр хадгалахтай эсрэг чиглэлтэй.',
    'Ураг төрлөөр нь тусгаарлах бус, өөр аймгийн хүмүүсийг нэгтгэх тухай асууж байна.',
    'Зөв. Хаан болон нийтлэг захирах шатлалд чиглэсэн холбоог бэхжүүлэх нь нэг тайлбарлагдсан зорилго.',
    'Шаталсан захиргаа нь нэгжийн албыг дурын сонголт болгох бус, үүрэг ба хариуцлагыг тодорхойлохтой холбоотой.'
  ]],
  [3, "«Олноос олон, цөөнөөс цөөн гарз» хэмээх үгийг сурах бичигт хэрхэн тайлбарласан бэ?", ["Ялалт зөвхөн цэргийн тооноос хамаарна", "Цөөн хүнтэй тал үргэлж ялна", "Нэгж бүр ижил тооны хүнтэй байх ёстой", "Цэргийн тооноос гадна ухаан, зориг чухал"], 3, "Чингис хаан давуу хүчтэй өрсөлдөгчийн өмнө цэргүүдээ зоригжуулсан гэж сурах бичигт тайлбарлажээ.", "lesson", ["Дахин бодоорой. Чингис хаан давуу хүчтэй өрсөлдөгчийн өмнө цэргүүдээ зоригжуулсан гэж сурах бичигт тайлбарлажээ.", "Дахин бодоорой. Чингис хаан давуу хүчтэй өрсөлдөгчийн өмнө цэргүүдээ зоригжуулсан гэж сурах бичигт тайлбарлажээ.", "Дахин бодоорой. Чингис хаан давуу хүчтэй өрсөлдөгчийн өмнө цэргүүдээ зоригжуулсан гэж сурах бичигт тайлбарлажээ.", "Зөв. Чингис хаан давуу хүчтэй өрсөлдөгчийн өмнө цэргүүдээ зоригжуулсан гэж сурах бичигт тайлбарлажээ."]],
  [4, 'Хархорумын 1220 оныг юутай холбодог вэ?', ['Чингис хааны өргөөний газрыг сонгосон гэх уламжлал', 'Өгэдэйн нийслэлийн хэрэм, ордон барьж эхэлсэн үе', 'Хархорумын хотын бүх хэсэг баригдаж дууссан он', 'Рубрук Хархорумд хүрч хотыг дүрсэлсэн аяллын үе'], 0, '1220 бол өргөөний газрын эхлэлтэй холбодог уламжлалт огноо. Бие даасан аудит Bonn-ы тайлбарыг үүнд, археологийн судалгааг Өгэдэйн 1235 оноос эхэлсэн хот байгуулалтад ялган ишилсэн.', 'britannica-karakorum', [
    'Зөв. Энэ нь үүслийн уламжлал болохоос бүхэл хотыг 1220 онд барьсан археологийн баталгаа биш.',
    'Өгэдэйн хот байгуулалтын үеийг 1235 оноос ялган авч үзнэ; 1220 оны өргөөний газрын уламжлалтай адил биш.',
    '1220 гэсэн уламжлалт огноо хэрэм, ордон, гудамж бүхэлдээ дууссан гэдгийг нотлохгүй.',
    'Рубрукийн аялал 1253–1255 онд болсон; 1220 оны үүслийн уламжлалаас хожуу.'
  ]],
  [4, '1235 оноос Хархорумын хот байгуулалтыг аль хаантай холбох вэ?', ['Чингис', 'Өгэдэй', 'Мөнх', 'Хубилай'], 1, '1235 оноос эхэлсэн хотын бүтээн байгуулалтыг Өгэдэйн засаглалтай холбоно. Чингис хааны өргөөний газартай холбодог 1220 оны уламжлал нь өөр үе шат юм.', 'columbia-ogedei', [
    'Чингис хаантай 1220 оны үүслийн уламжлалыг холбодог; 1235 оны бүтээн байгуулалтын үед тэр нас барсан байсан.',
    'Зөв. Өгэдэйн үеийн хот байгуулалтыг 1235 оноос эхэлсэн үе шат гэж ялгана.',
    'Мөнхийн засаглал 1251 онд эхэлсэн; хотын хожмын амьдралтай холбоотой ч 1235 оны хаан биш.',
    'Хубилай бол хожмын үеийн хаан; Өгэдэйн 1235 оны бүтээн байгуулалтыг түүнд хамааруулахгүй.'
  ]],
  [4, 'Хархорум аль хөндийд орших вэ?', ['Ононы хөндий', 'Хэрлэнгийн хөндий', 'Орхоны хөндий', 'Туулын хөндий'], 2, 'Хархорум нь Монголын төв хэсгийн Орхоны хөндийд, өнөөгийн Хархорин орчимд оршино. Хуралдайн орчин, Тэмүжиний бага насны нутаг, нийслэлийн байршлыг хооронд нь андуурахгүй.', 'britannica-karakorum', [
    'Ононы эх орчмыг 1206 оны хуралдайтай холбодог; энэ нь Хархорумын хотын байршил биш.',
    'Хэрлэнгийн сав Тэмүжиний тал нутгийн орчинтой холбоотой ч Хархорумыг тэнд байрлуулахгүй.',
    'Зөв. Хархорумын туурь Орхоны хөндийд, өнөөгийн Хархорин орчимд бий.',
    'Туул нь мөн Монголын төв нутгийн гол боловч Хархорумын туурь байрлах голын хөндий нь Орхон юм.'
  ]],
  [4, 'Өртөөний гол үүрэг юу байв?', ['Жингийн барааг худалдах байнгын зах ажиллуулах', 'Аймгийн хилийг сахих цэргийн цайз байгуулах', 'Улирлын бэлчээрийг өрх бүрд хуваарилан олгох', 'Элч, мэдээ, хангамжийг дамжуулах'], 3, 'Өртөө нь морь сэлгэх, амрах, хангамж авах боломжтой харилцааны сүлжээ байв. Худалдаанд дэмжлэг үзүүлж болох ч өртөөг зах, цайз, бэлчээр хуваарилах газар гэж адилтгахгүй.', 'openstax14-2', [
    'Өртөө худалдаанд тусалж болох ч үндсэн үүрэг нь бараа арилжих байнгын зах ажиллуулах биш.',
    'Замын хамгаалалттай холбоотой байж болох ч өртөө бол аймаг бүрийн тогтсон хилийн цайз гэсэн үг биш.',
    'Бэлчээр ашиглалт хангамжид хамаатай боловч өрх бүрд бэлчээр олгох нь энд асуусан өртөөний гол үүрэг биш.',
    'Зөв. Элч, мэдээ болон зорчилтын хангамжийг шатлан дамжуулах нь өртөөний гол үүрэг.'
  ]],
  [4, "Чингис хааны өөрийнх нь үйл хэрэг аль вэ?", ["Мянгатын захирагчдыг томилж, нэгдсэн төрөө бэхжүүлсэн", "1235 онд Хархорумын бүтээн байгуулалтыг удирдсан", "1229 онд Өгэдэйг их хаанд өргөмжилсөн", "1250-иад онд Рубрукийг ордондоо хүлээн авсан"], 0, "Чингис хаан 1227 онд нас барсан. Бусад үйл явдал түүний залгамжлагчдын үед хамаарна.", "lesson", ["Зөв. Чингис хаан 1227 онд нас барсан. Бусад үйл явдал түүний залгамжлагчдын үед хамаарна.", "Дахин бодоорой. Чингис хаан 1227 онд нас барсан. Бусад үйл явдал түүний залгамжлагчдын үед хамаарна.", "Дахин бодоорой. Чингис хаан 1227 онд нас барсан. Бусад үйл явдал түүний залгамжлагчдын үед хамаарна.", "Дахин бодоорой. Чингис хаан 1227 онд нас барсан. Бусад үйл явдал түүний залгамжлагчдын үед хамаарна."]],
  [5, 'Pax Mongolica-г аль нь зөв тайлбарлах вэ?', ['Эзэнт гүрний дотоодод жигд тогтсон энх тайван', 'Зарим замын харьцангуй аюулгүй харилцаа', '1206 оны хуралдайгаар байгуулсан худалдааны гэрээ', 'Ханлигуудын хуваагдлаар эхэлсэн нэгэн төрлийн дэг'], 1, 'Pax Mongolica нь зарим замын харьцангуй аюулгүй харилцааг тайлбарладаг. Ханлигууд хоорондоо тэмцэлдэж байсан нь нэг бүсийн аяллын боломжийг бүх нутаг, бүх үед хамааруулж болохгүйг харуулна.', 'columbia-pax', [
    'Эзэнт гүрний дотор ч зөрчил, дайн үргэлжилсэн тул жигд энх тайван гэж тайлбарлахгүй.',
    'Зөв. Аюулгүй байдал нь харьцангуй бөгөөд зам, бүс нутаг, цаг үеэс хамаарсан.',
    'Энэ нь 1206 онд байгуулсан нэг гэрээний нэр биш; харилцааны тодорхой нөхцөлийг тайлбарлах нэр томьёо.',
    'Ханлигууд тус тусын бодлоготой, зөрчилтэй байсан; хуваагдал бүх газарт нэгэн төрлийн дэг тогтоогоогүй.'
  ]],
  [5, 'Монголын эзэнт гүрний тэлэлт хүн бүрд ашигтай байсан гэх дүгнэлтийг ямар баримт няцаах вэ?', ['Жингийн ашиг нэмэгдсэн хэмжээг', 'Төрийн татварын орлого өссөнийг', 'Дайн ба энгийн иргэдийн хохирлыг', 'Өртөөгөөр аялах хугацаа багассаныг'], 2, 'Худалдааны өсөлт нь хот сүйдэх, амь нас, эрх чөлөө, амьжиргаагаа алдах хохирлыг арилгахгүй. Ашиг хүртсэн худалдаачин, захиргаанаас гадна дайнд өртсөн иргэдийн туршлагыг харьцуулна.', 'columbia-balance', [
    'Жингийн ашиг өссөн нь тодорхой бүлгийн олз; бусдын амь нас, амьжиргааны хохирлыг хэмжихгүй.',
    'Төрийн орлого өссөн нь иргэн бүр хожсоны баталгаа биш; татвар, дайны дарамтад өртөгсдийг тусад нь авч үзнэ.',
    'Зөв. Дайн, энгийн иргэдийн хохирол нь худалдааны ололтоор бүх хүний туршлагыг төлөөлүүлж болохгүйг харуулна.',
    'Аяллын хугацаа багасах нь зорчигчдод ашигтай байж болох ч дайнд өртсөн хүмүүсийн хохирлыг харуулах хэмжүүр биш.'
  ]],
  [5, 'Холын замын барааны бус солилцоог хамгийн өргөн хүрээнд аль нь тайлбарлах вэ?', ['Зөвхөн элчийн захидал, цэргийн мэдээ', 'Зөвхөн шашны номлол, мөргөлийн зан үйл', 'Зөвхөн татварын данс, захиргааны арга', 'Мэдлэг, үзэл санаа, хүмүүсийн туршлага'], 3, 'Бараатай хамт аялагчдын газар орны мэдээ, шашны үзэл, урчуудын мэдлэг зэрэг дамжиж байв. Элч, шашин, захиргаа бол энэ солилцооны хэсгүүд; аль нэгээр нь бүх хүрээг хязгаарлахгүй.', 'openstax14-2', [
    'Элчийн захидал, цэргийн мэдээ нь солилцооны хэсэг боловч шашин, урлал, аялагчдын мэдлэгийг багтаахгүй.',
    'Шашны үзэл дамжсан ч барааны бус солилцоо зөвхөн шашнаар хязгаарлагдаагүй.',
    'Бүртгэл, захиргааны мэдлэг солилцож болох ч хүмүүсийн бусад туршлага, үзэл санааг үүгээр хязгаарлахгүй.',
    'Зөв. Энэ өргөн хүрээ нь шашин, гар урлал, аяллын мэдлэг зэрэг олон төрлийн солилцоог багтаана.'
  ]],
  [5, 'Монголын нэгдэл ба эзэнт гүрний тэлэлтийг яаж ойлгох вэ?', ['Холбоотой боловч ялгаатай үйл явц', '1206 онд зэрэг дууссан нэг үйл явц', 'Нэгдлээс үл хамаарах тусдаа үйл явц', 'Нийслэл барьснаар эхэлсэн нэг үйл явц'], 0, '1206 оны төрийн нэгдэл хожмын тэлэлтийн зохион байгуулалтын нөхцөлд нөлөөлсөн. Гэхдээ Евразийн олон орныг хамарсан аян дайн өөр хугацаа, хүрээ, хүний үр дагавартай.', 'columbia-unity', [
    'Зөв. Дотоод нэгдэл ба гадаад тэлэлт холбоотой ч хамрах нутаг, он цаг, үр дагавар нь ялгаатай.',
    '1206 оны хуралдайгаар Евразийн бүх аян дуусаагүй; тэлэлт хожим олон үеэр үргэлжилсэн.',
    'Төр, цэргийн зохион байгуулалт тэлэлтэд нөлөөлсөн тул хоорондоо үл хамаарах гэж үзэхгүй.',
    'Нэгдэл хот байгуулалтаас өмнө өрнөсөн; Хархорумын бүтээн байгуулалт хоёр үйл явцын ганц эхлэл биш.'
  ]],
  [5, "Чингис хааны өөрийн удирдсан аян аль нь вэ?", ["1230-аад оны сүүлчийн Бат хааны баруун зүгийн аян", "1219 онд эхэлсэн Хорезмын аян", "1258 оны Багдадын аян", "1274 оны Япон руу хийсэн аян"], 1, "Хорезмын аян Чингис хааны үед эхэлсэн. Бусад аян түүнийг нас барсны дараа болсон.", "openstax14-2", ["Дахин бодоорой. Хорезмын аян Чингис хааны үед эхэлсэн. Бусад аян түүнийг нас барсны дараа болсон.", "Зөв. Хорезмын аян Чингис хааны үед эхэлсэн. Бусад аян түүнийг нас барсны дараа болсон.", "Дахин бодоорой. Хорезмын аян Чингис хааны үед эхэлсэн. Бусад аян түүнийг нас барсны дараа болсон.", "Дахин бодоорой. Хорезмын аян Чингис хааны үед эхэлсэн. Бусад аян түүнийг нас барсны дараа болсон."]]
];
// Explicit prompt-to-ID registry: reordering rows does not change identity.
// If wording changes, update the key but retain its ID. Never recycle IDs.
const questionIds = {
  'XII зууны аймгийн холбоог хэрхэн ойлгох вэ?': 'q-01',
  'Овгууд хамтрах нэг шалтгаан юу вэ?': 'q-02',
  'Тэмүжиний анд байснаа өрсөлдөгч болсон хүн хэн бэ?': 'q-03',
  '1204 онд ялагдсан, өндөрлөгийн баруун талын томоохон холбоо аль вэ?': 'q-04',
  'Тэмүжин нэгдэлд хэрхэн хүрсэн бэ?': 'q-05',
  'Их Монгол Улс байгуулагдсаны гол зааг аль он бэ?': 'q-06',
  'Чингис хааны хувь хүний нэр аль нь вэ?': 'q-07',
  '1206 оны хуралдайн улс төрийн үүргийг аль нь зөв тайлбарлах вэ?': 'q-08',
  '«Алд бие минь алжааваас алжаатугай» хэмээх сургаалын гол санаа юу вэ?': 'q-09',
  'Нэгдсэн захиргаанд бичиг ямар хэрэгтэй байсан бэ?': 'q-10',
  'Угсаа, ураг төрлөөс гадна дэвшүүлэхэд юуг чухалчилсан бэ?': 'q-11',
  'Гавьяаг үнэлэх нь юуг илэрхийлэхгүй вэ?': 'q-12',
  'Чингис хаан Зургаадайг өршөөж, Зэв хэмээн нэрлэсэн нь ямар чанарыг үнэлсний жишээ вэ?': 'q-13',
  'Бөртэ хатны үүргийг хэрхэн үнэлэх вэ?': 'q-14',
  'Чингис хаан Шихихутугт ямар үүрэг өгсөн бэ?': 'q-15',
  'Арван аравт ямар нэгж болох вэ?': 'q-16',
  'Сурах бичигт Наху гүний жишээгээр Чингис хааны ямар чадварыг онцолсон бэ?': 'q-17',
  'Түмтийн нэрлэсэн хэмжээ хэд вэ?': 'q-18',
  'Өөр аймгийн хүмүүсийг нэгжид хуваарилах нэг зорилго юу вэ?': 'q-19',
  '«Олноос олон, цөөнөөс цөөн гарз» хэмээх үгийг сурах бичигт хэрхэн тайлбарласан бэ?': 'q-20',
  'Хархорумын 1220 оныг юутай холбодог вэ?': 'q-21',
  '1235 оноос Хархорумын хот байгуулалтыг аль хаантай холбох вэ?': 'q-22',
  'Хархорум аль хөндийд орших вэ?': 'q-23',
  'Өртөөний гол үүрэг юу байв?': 'q-24',
  'Чингис хааны өөрийнх нь үйл хэрэг аль вэ?': 'q-25',
  'Pax Mongolica-г аль нь зөв тайлбарлах вэ?': 'q-26',
  'Монголын эзэнт гүрний тэлэлт хүн бүрд ашигтай байсан гэх дүгнэлтийг ямар баримт няцаах вэ?': 'q-27',
  'Холын замын барааны бус солилцоог хамгийн өргөн хүрээнд аль нь тайлбарлах вэ?': 'q-28',
  'Монголын нэгдэл ба эзэнт гүрний тэлэлтийг яаж ойлгох вэ?': 'q-29',
  'Чингис хааны өөрийн удирдсан аян аль нь вэ?': 'q-30'
};
export const questions = questionRows.map(([chapter, prompt, options, answer, explanation, source, optionFeedback]) => {
  const id = questionIds[prompt];
  if (!id) throw new Error(`Missing stable question ID: ${prompt}`);
  if (optionFeedback.length !== options.length) throw new Error(`Missing option feedback: ${id}`);
  return { id, chapter, prompt, options, answer, explanation, source, optionFeedback };
});

export const events = [
  { year: 1180, displayYear: '1180-аад оны эх', title: 'Тэмүжин бие даасан холбоогоо бүрдүүлэв', text: 'OpenStax-ийн тайлбарт Тэмүжин 1180-аад оны эхээр Жамухаас салж, өөрийн удирдах холбоог бүрдүүлсэн гэж өгүүлдэг. Яг оныг тогтоогоогүй; эрэмбэлэхэд 1180 гэсэн төлөөлөх утгыг ашиглав. Залуу үеийн тухай мэдээг хожим бичигдсэн сурвалжаар дамжуулан судалдаг.', source: 'openstax14-1' },
  { year: 1204, title: 'Найманы хүч ялагдав', text: 'Нэгдлийн нэг томоохон өрсөлдөгч холбоо задарч, Тэмүжиний байр суурь бэхжив.', source: 'openstax14-1' },
  { year: 1206, title: 'Их Монгол Улсын зааг', text: 'Хуралдай Тэмүжиний манлайллыг бататгаж, Чингис хаан хэмээн өргөмжлөв.', source: 'columbia-unity' },
  { year: 1218, title: 'Хорезмтой харилцаа хямрав', text: 'Ойролцоогоор энэ үед худалдааны жин, элч нарт халдсан хэрэг аян дайнд хүргэх хямралын нэг шалтгаан болов.', source: 'openstax14-2' },
  { year: 1220, displayYear: '1220 он — уламжлалт огноо', title: 'Хархорумын төв буудлын эхлэл', text: 'Чингис хаан өргөөний газар сонгосонтой холбон уламжлан огноолдог. Бүхэл хот энэ онд баригдсан гэх нотолгоо биш; Өгэдэйн 1235 оноос эхэлсэн хот байгуулалтаас ялгана.', source: 'britannica-karakorum' },
  { year: 1224, displayYear: '1224 он орчим — харвааны тайлбар', title: 'Есүнгэний харваа', text: 'И. де Рахевильц харвааг 1224 онд болсон гэж үзсэн. Эрэмбэлэх он нь энэ үйл явдалд хамаарна. Чулуу босгож бичээс сийлсэн огноо тусдаа асуудал бөгөөд маргаантай.', source: 'anu-stone' },
  { year: 1227, title: 'Чингис хаан нас барав', text: 'Түүний дараа залгамжлал, эзэнт гүрний захиргааг үргэлжлүүлэх асуудал тулгарсан. Нас барсан шалтгааныг энд эцэслээгүй.', source: 'openstax14-2' },
  { year: 1229, title: 'Өгэдэйн засаглал эхлэв', text: 'Өгэдэй их хаан болж, 1241 он хүртэл төр барив.', source: 'columbia-ogedei' },
  { year: 1234, title: 'Алтан улс мөхөв', text: 'Өгэдэйн үеийн аян дайнаар Умард Хятадын Алтан улс ялагдав; дайн хүн амд хохирол учруулсан.', source: 'columbia-ogedei' },
  { year: 1235, title: 'Хархорумын хот байгуулалтын үе', text: 'Хотын бүтээн байгуулалт 1235 оноос эхэлсэн үе шатыг Өгэдэйн засаглалтай холбоно. Энэ нь 1220 оны өргөөний газрын үүслийн уламжлал болон бүх хот дууссан огноо хоёрын аль нь ч биш.', source: 'openstax14-2' },
  { year: 1241, title: 'Өгэдэй нас барав', text: 'Залгамжлалын өрсөлдөөн дахин хурцдав. Тогтвортой засаглал автоматаар үргэлжлээгүй.', source: 'openstax14-2' },
  { year: 1251, title: 'Мөнх их хаан болов', text: 'Залгамжлалын тэмцлийн дараа Мөнхийн засаглал эхлэв.', source: 'openstax14-2' },
  { year: 1264, title: 'Хубилай, Аригбөхийн тэмцлийн төгсгөл', text: 'Аригбөх бууж өгсөн ч эзэнт гүрний хэсгүүдийн бие даасан бодлого үргэлжилсэн.', source: 'openstax14-2' }
];

export const tribes = [
  { name: 'Монголын холбоод', leader: 'Тэмүжин; Жамуха зэрэг өрсөлдөгч манлайлагчид', location: 'Онон–Хэрлэнгийн сав ба залгаа тал нутаг; бүдүүвч', relationships: 'Андлал, гэр бүлийн холбоо, өрсөлдөөн зэрэгцэж байсан.', significance: 'Нийтлэг Монголын харьяалал хуучин олон холбооноос аажмаар бүрэлдсэн.', x: 65, y: 35, source: 'openstax14-1' },
  { name: 'Хэрэйд', leader: 'Тоорил буюу Ван хан', location: 'Төв Монголын тал нутаг; зураг дахь байрлал ойролцоо', relationships: 'Тэмүжиний холбоотон байснаа өрсөлдөгч болсон.', significance: 'Хүчирхэг холбооны дэмжлэг ба задрал нэгдлийн явцад нөлөөлсөн.', x: 49, y: 57, source: 'openstax14-1' },
  { name: 'Найман', leader: 'Найманы хан, ноёд; энэ багцад нэрийг тусгайлан баталгаажуулаагүй', location: 'Монголын өндөрлөгийн баруун хэсэг; яг хил биш', relationships: 'Тэмүжиний өрсөлдөгчид, дүрвэн очсон зарим бүлгийг түшиглүүлсэн.', significance: '1204 оны ялагдал нь нэгдлийн гол зааг болсон.', x: 22, y: 46, source: 'openstax14-1' },
  { name: 'Мэргид', leader: 'Тогтоа зэрэг ноёд', location: 'Хойд талын голын савууд; харьцангуй байрлал', relationships: 'Тэмүжиний талтай зөрчилдөж, Бөртэг булаан авсан хэрэг холбоотны тусламж эрэхэд хүргэсэн.', significance: 'Өрх, ураг төрлийн зөрчил томоохон улс төрийн холбоонд нөлөөлж болохыг харуулна.', x: 47, y: 23, source: 'openstax14-1' },
  { name: 'Татар', leader: 'Олон бүлгийн ноёд; нэг нэрээр хялбаршуулаагүй', location: 'Зүүн талын нутаг; нүүдэл, эзэмшил өөрчлөгдөж байв', relationships: 'Алтан улсын оролцоотой өрсөлдөөн, Тэмүжин ба Хэрэйдийн эсрэг тэмцэлтэй холбоотой.', significance: 'Хөрш улсын бодлого тал нутгийн холбоодод нөлөөлдгийг харуулна.', x: 83, y: 57, source: 'openstax14-1' }
];

export const conclusions = {
 mongolia: ['Чингис хаан олон аймгийг нэгтгэж, 1206 онд Их Монгол Улсыг байгуулсан.', 'Тэрээр төрийн албанд чадвар, үнэнч байдлыг үнэлж, мянгатын зохион байгуулалтаар нэгдсэн захиргааг бэхжүүлжээ.', 'Наху гүний жишээнээс түүний нөхцөл байдлыг үнэлж, цэргээ удирдах чадварыг харж болно.'],
 world: ['Чингис хааны аян дайнаар Монголын эрхшээл Төв Азид тэлж, олон хот, иргэн хүнд хохирол амсав.', 'Түүний байгуулсан эзэнт гүрэнд хожим худалдаа, мэдлэгийн солилцоо өргөжсөн ч дайн бүрэн зогсоогүй.'],
 distinction: 'Чингис хаан 1227 онд нас баржээ. Өгэдэйн үеийн хот байгуулалт, хожмын худалдааны өсөлт нь түүний байгуулсан төрийн өвийг залгамжлагчид нь хэрхэн хөгжүүлснийг харуулна.'
};
