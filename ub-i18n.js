/* ---------- Usta Bul: dil seçimi (TR / EN / RU / DE) ---------- */
(function(){
var LANGS=['tr','en','ru','de'];
var NAMES={tr:'Türkçe',en:'English',ru:'Русский',de:'Deutsch'};
function star(cx,cy,R,r){var p=[];for(var i=0;i<10;i++){var a=Math.PI/5*i,rr=i%2?r:R;p.push((cx+rr*Math.cos(a)).toFixed(2)+','+(cy+rr*Math.sin(a)).toFixed(2))}return p.join(' ')}
var FLAG={
 tr:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#E30A17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#E30A17"/><polygon fill="#fff" points="'+star(17.6,10,2.4,0.95)+'"/></svg>',
 en:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#012169"/><path d="M0,0L30,20M30,0L0,20" stroke="#fff" stroke-width="4"/><path d="M0,0L30,20M30,0L0,20" stroke="#C8102E" stroke-width="1.5"/><path d="M15,0V20M0,10H30" stroke="#fff" stroke-width="6"/><path d="M15,0V20M0,10H30" stroke="#C8102E" stroke-width="3.4"/></svg>',
 ru:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#0039A6"/><rect y="13.33" width="30" height="6.67" fill="#D52B1E"/></svg>',
 de:'<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#000"/><rect y="6.67" width="30" height="6.67" fill="#DD0000"/><rect y="13.33" width="30" height="6.67" fill="#FFCE00"/></svg>'
};
var lang='tr';
try{lang=localStorage.getItem('ub_lang')||''}catch(e){}
if(LANGS.indexOf(lang)<0){var nl=(navigator.language||'tr').slice(0,2).toLowerCase();lang=LANGS.indexOf(nl)>=0?nl:'tr'}

/* Tam metin sözlüğü: Türkçe -> [İngilizce, Rusça, Almanca] */
var D={
'Usta mısınız?':['For mechanics','Для мастеров','Für Werkstätten'],
'Aracınız için':['Find a','Найдите','Finden Sie eine'],
'güvenilir usta':['trusted mechanic','надёжного мастера','zuverlässige Werkstatt'],
'bulun':['for your car','для вашего авто','für Ihr Auto'],
'Gerçek müşteri puanları · Haritada yol tarifi · Tek dokunuşla arayın ya da WhatsApp\'tan yazın':['Real customer ratings · Directions on the map · Call or message on WhatsApp in one tap','Реальные оценки клиентов · Маршрут на карте · Позвоните или напишите в WhatsApp одним касанием','Echte Kundenbewertungen · Route auf der Karte · Mit einem Tipp anrufen oder per WhatsApp schreiben'],
'Tüm iller':['All provinces','Все провинции','Alle Provinzen'],
'Tüm işler':['All services','Все услуги','Alle Leistungen'],
'Periyodik bakım':['Periodic maintenance','Плановое ТО','Inspektion / Wartung'],
'Motor':['Engine','Двигатель','Motor'],
'Şanzıman':['Gearbox','Коробка передач','Getriebe'],
'Fren':['Brakes','Тормоза','Bremsen'],
'Triger':['Timing belt','Ремень ГРМ','Zahnriemen'],
'Elektrik':['Electrical','Электрика','Elektrik'],
'Klima':['Air conditioning','Кондиционер','Klimaanlage'],
'Rot-balans':['Wheel alignment','Развал-схождение','Achsvermessung'],
'Lastik':['Tyres','Шины','Reifen'],
'Kaporta-boya':['Body & paint','Кузов и покраска','Karosserie & Lack'],
'Egzoz':['Exhaust','Выхлопная система','Auspuff'],
'Turbo':['Turbo','Турбина','Turbo'],
'Dizel / enjektör':['Diesel / injectors','Дизель / форсунки','Diesel / Einspritzdüsen'],
'LPG':['LPG','Газ (LPG)','Autogas (LPG)'],
'Akü':['Battery','Аккумулятор','Batterie'],
'Yürüyen aksam':['Suspension & steering','Ходовая часть','Fahrwerk'],
'Arıza tespiti':['Diagnostics','Диагностика','Fehlerdiagnose'],
'Oto cam':['Car glass','Автостекло','Autoglas'],
'Diğer':['Other','Другое','Sonstiges'],
'Seçin':['Select','Выберите','Bitte wählen'],
'Yakınımdakiler':['Near me','Рядом со мной','In meiner Nähe'],
'Yakınımdakiler ✓':['Near me ✓','Рядом со мной ✓','In meiner Nähe ✓'],
'Konum alınıyor…':['Getting your location…','Определяем местоположение…','Standort wird ermittelt…'],
'Konum izni verilmedi; il seçerek arayabilirsiniz.':['Location permission was not given; you can search by choosing a province.','Доступ к местоположению не разрешён; выберите провинцию для поиска.','Standortzugriff nicht erlaubt; Sie können über die Provinz suchen.'],
'Ustalar yükleniyor…':['Loading mechanics…','Загружаем мастеров…','Werkstätten werden geladen…'],
'Ustalar yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.':['Could not load mechanics. Check your internet connection and refresh the page.','Не удалось загрузить мастеров. Проверьте интернет и обновите страницу.','Werkstätten konnten nicht geladen werden. Prüfen Sie Ihre Internetverbindung und laden Sie die Seite neu.'],
'En müsait önce':['Most available first','Сначала свободные','Am wenigsten ausgelastet'],
'En yoğun önce':['Busiest first','Сначала загруженные','Am stärksten ausgelastet'],
'En yüksek puan':['Highest rated','Лучшие оценки','Beste Bewertung'],
'Önerilen':['Recommended','Рекомендуемые','Empfohlen'],
'Liste':['List','Список','Liste'],
'Harita':['Map','Карта','Karte'],
'Henüz puan yok':['No ratings yet','Пока нет оценок','Noch keine Bewertungen'],
'✔ Onaylı':['✔ Verified','✔ Проверен','✔ Geprüft'],
'Müsait':['Available','Свободен','Verfügbar'],
'Orta yoğun':['Moderately busy','Средняя загрузка','Mäßig ausgelastet'],
'Yoğun':['Busy','Загружен','Ausgelastet'],
'Ara':['Call','Позвонить','Anrufen'],
'Yol tarifi':['Directions','Маршрут','Route'],
'Yol tarifi al':['Get directions','Построить маршрут','Route planen'],
'Randevu al':['Book','Записаться','Termin buchen'],
'Online randevu al':['Book online','Записаться онлайн','Online Termin buchen'],
'WhatsApp\'tan yazın':['Message on WhatsApp','Написать в WhatsApp','Per WhatsApp schreiben'],
'Google\'da görüntüle':['View on Google','Открыть в Google','Bei Google ansehen'],
'Ustayı gör ›':['View mechanic ›','Открыть мастера ›','Werkstatt ansehen ›'],
'‹ Tüm ustalar':['‹ All mechanics','‹ Все мастера','‹ Alle Werkstätten'],
'Bu usta şu an Usta Bul\'da görünmüyor.':['This mechanic is not listed on Usta Bul right now.','Этот мастер сейчас не отображается в Usta Bul.','Diese Werkstatt ist derzeit nicht bei Usta Bul gelistet.'],
'Bu aramaya uygun usta henüz yok.':['No mechanics match this search yet.','По этому запросу мастеров пока нет.','Für diese Suche gibt es noch keine Werkstatt.'],
'Farklı bir ilçe ya da iş türü deneyin. Usta Bul yeni; ustalar her gün katılıyor.':['Try another district or service. Usta Bul is new; mechanics join every day.','Попробуйте другой район или услугу. Usta Bul — новый сервис, мастера присоединяются каждый день.','Versuchen Sie einen anderen Bezirk oder eine andere Leistung. Usta Bul ist neu; täglich kommen Werkstätten hinzu.'],
'Müşteri yorumları':['Customer reviews','Отзывы клиентов','Kundenbewertungen'],
'Henüz yorum yok. Bu ustaya aracınızı ilk siz götürün, ilk yorumu siz yazın.':['No reviews yet. Be the first to take your car to this mechanic and write the first review.','Отзывов пока нет. Станьте первым клиентом этого мастера и оставьте первый отзыв.','Noch keine Bewertungen. Bringen Sie als Erster Ihr Auto hierher und schreiben Sie die erste Bewertung.'],
'Yorumları sadece aracı bu ustada tamir edilen müşteriler, ustanın gönderdiği araç takip linkinden yazabilir. Bu yüzden her yorum gerçek bir işe dayanır.':['Only customers whose car was repaired by this mechanic can write a review, using the tracking link the mechanic sends them. So every review is based on a real job.','Оставить отзыв могут только клиенты, чей автомобиль ремонтировал этот мастер, — по ссылке отслеживания, которую он присылает. Поэтому каждый отзыв основан на реальной работе.','Nur Kunden, deren Auto hier repariert wurde, können über den Tracking-Link der Werkstatt eine Bewertung schreiben. Jede Bewertung beruht also auf einem echten Auftrag.'],
'Yaptığı işler':['Services','Услуги','Leistungen'],
'Hakkında':['About','О мастере','Über uns'],
'Müşteri':['Customer','Клиент','Kunde'],
'Usta mısınız? Siz de burada olun.':['Are you a mechanic? Get listed here too.','Вы мастер? Разместитесь здесь.','Sind Sie Mechaniker? Seien Sie auch hier dabei.'],
'Usta Defteri\'ni 1 ay ücretsiz deneyin, dükkânınız Usta Bul\'da müşterilere görünsün.':['Try Usta Defteri free for 1 month and let customers find your workshop on Usta Bul.','Попробуйте Usta Defteri бесплатно 1 месяц — и клиенты увидят вашу мастерскую в Usta Bul.','Testen Sie Usta Defteri 1 Monat kostenlos und werden Sie bei Usta Bul gefunden.'],
'Ücretsiz katılın':['Join for free','Присоединиться бесплатно','Kostenlos mitmachen'],
'Randevu iste':['Request an appointment','Запросить запись','Termin anfragen'],
'Adınız':['Your name','Ваше имя','Ihr Name'],
'Telefon':['Phone','Телефон','Telefon'],
'Araç':['Vehicle','Автомобиль','Fahrzeug'],
'Plaka (isteğe bağlı)':['Plate (optional)','Госномер (необязательно)','Kennzeichen (optional)'],
'Hangi iş?':['Which service?','Какая услуга?','Welche Leistung?'],
'Gün':['Day','День','Tag'],
'Saat':['Time','Время','Uhrzeit'],
'Sabah':['Morning','Утро','Vormittag'],
'Öğle':['Midday','День','Mittag'],
'Akşam':['Evening','Вечер','Nachmittag'],
'Geçti':['Passed','Прошло','Vorbei'],
'Kapalı':['Closed','Закрыто','Geschlossen'],
'Not (isteğe bağlı)':['Note (optional)','Комментарий (необязательно)','Notiz (optional)'],
'Randevu talebini gönder':['Send appointment request','Отправить запрос','Terminanfrage senden'],
'Gönderiliyor…':['Sending…','Отправка…','Wird gesendet…'],
'Usta talebinizi onaylayınca size WhatsApp\'tan haber verir. Bilgileriniz sadece bu ustayla paylaşılır.':['The mechanic will let you know on WhatsApp once your request is confirmed. Your details are shared only with this mechanic.','Мастер сообщит вам в WhatsApp, когда подтвердит запись. Ваши данные передаются только этому мастеру.','Die Werkstatt meldet sich per WhatsApp, sobald sie Ihre Anfrage bestätigt. Ihre Daten werden nur mit dieser Werkstatt geteilt.'],
'Adınızı yazın.':['Please enter your name.','Введите ваше имя.','Bitte geben Sie Ihren Namen ein.'],
'Saat aralığını seçin.':['Please choose a time slot.','Выберите время.','Bitte wählen Sie ein Zeitfenster.'],
'Usta önümüzdeki 3 hafta için dolu. Telefonla veya WhatsApp\'tan ulaşabilirsiniz.':['The mechanic is fully booked for the next 3 weeks. You can reach them by phone or WhatsApp.','Мастер занят на ближайшие 3 недели. Свяжитесь по телефону или в WhatsApp.','Die Werkstatt ist für die nächsten 3 Wochen ausgebucht. Erreichbar per Telefon oder WhatsApp.'],
'Seçtiğiniz saat az önce doldu. Uygun bir saat seçip tekrar gönderin.':['The time you chose was just taken. Please pick another slot and send again.','Выбранное время только что заняли. Выберите другое и отправьте снова.','Das gewählte Zeitfenster wurde gerade belegt. Bitte wählen Sie ein anderes und senden Sie erneut.'],
'Gönderilemedi. İnternetinizi kontrol edip tekrar deneyin.':['Could not send. Check your internet and try again.','Не удалось отправить. Проверьте интернет и попробуйте снова.','Senden fehlgeschlagen. Prüfen Sie Ihr Internet und versuchen Sie es erneut.'],
'Talebiniz ustaya iletildi!':['Your request was sent to the mechanic!','Ваш запрос отправлен мастеру!','Ihre Anfrage wurde an die Werkstatt gesendet!'],
'Randevunuzun durumunu bu linkten görebilirsiniz; kaydedin:':['You can follow your appointment with this link; save it:','Статус записи можно смотреть по этой ссылке; сохраните её:','Den Status Ihres Termins sehen Sie über diesen Link; speichern Sie ihn:'],
'Ustaya WhatsApp\'tan da haber verin':['Also let the mechanic know on WhatsApp','Сообщите мастеру и в WhatsApp','Geben Sie der Werkstatt auch per WhatsApp Bescheid'],
'‹ Usta Bul':['‹ Usta Bul','‹ Usta Bul','‹ Usta Bul'],
'Randevu bulunamadı.':['Appointment not found.','Запись не найдена.','Termin nicht gefunden.'],
'Talebiniz ustada':['Your request is with the mechanic','Запрос у мастера','Ihre Anfrage liegt bei der Werkstatt'],
'Usta henüz yanıt vermedi. Onaylayınca burada ve WhatsApp\'ta göreceksiniz.':['The mechanic hasn\'t replied yet. Once confirmed, you\'ll see it here and on WhatsApp.','Мастер ещё не ответил. После подтверждения вы увидите это здесь и в WhatsApp.','Die Werkstatt hat noch nicht geantwortet. Nach der Bestätigung sehen Sie es hier und per WhatsApp.'],
'Randevunuz onaylandı':['Your appointment is confirmed','Ваша запись подтверждена','Ihr Termin ist bestätigt'],
'Belirtilen gün ve saatte aracınızı getirebilirsiniz.':['You can bring your car on the given day and time.','Привозите автомобиль в указанный день и время.','Bringen Sie Ihr Auto zum angegebenen Tag und Zeitfenster.'],
'Usta bu gün için uygun değil':['The mechanic isn\'t available that day','Мастер в этот день недоступен','Die Werkstatt hat an diesem Tag keine Zeit'],
'Başka bir gün için yeniden randevu isteyebilir veya ustayı arayabilirsiniz.':['You can request another day or call the mechanic.','Вы можете запросить другой день или позвонить мастеру.','Sie können einen anderen Tag anfragen oder die Werkstatt anrufen.'],
'Aracınız serviste':['Your car is in the workshop','Ваш автомобиль в сервисе','Ihr Auto ist in der Werkstatt'],
'Ustanız işlem yaptıkça takip linkinizden görebilirsiniz.':['You can follow the work on your tracking link.','Ход работ можно смотреть по ссылке отслеживания.','Den Fortschritt sehen Sie über Ihren Tracking-Link.'],
'Randevuyu iptal ettiniz':['You cancelled the appointment','Вы отменили запись','Sie haben den Termin storniert'],
'Randevuyu iptal et':['Cancel appointment','Отменить запись','Termin stornieren'],
'Emin misiniz? İptal et':['Are you sure? Cancel','Вы уверены? Отменить','Sind Sie sicher? Stornieren'],
'Tekrar deneyin':['Try again','Попробуйте снова','Erneut versuchen'],
'Usta sayfası':['Mechanic page','Страница мастера','Werkstattseite'],
'Bağlantı kurulamadı.':['Could not connect.','Не удалось подключиться.','Verbindung fehlgeschlagen.'],
'Gizlilik ve KVKK':['Privacy','Конфиденциальность','Datenschutz'],
'Kullanıcı Sözleşmesi':['Terms of use','Пользовательское соглашение','Nutzungsbedingungen'],
'Usta Defteri nedir?':['What is Usta Defteri?','Что такое Usta Defteri?','Was ist Usta Defteri?'],
'Usta Bul – Yakınınızdaki güvenilir oto tamir ustaları':['Usta Bul – Trusted car mechanics near you','Usta Bul – надёжные автомастера рядом с вами','Usta Bul – Zuverlässige Autowerkstätten in Ihrer Nähe'],
'Randevu durumu | Usta Bul':['Appointment status | Usta Bul','Статус записи | Usta Bul','Terminstatus | Usta Bul'],
/* öznitelikler */
'Ana sayfa':['Home','Главная','Startseite'],
'İl':['Province','Провинция','Provinz'],
'İlçe (isteğe bağlı)':['District (optional)','Район (необязательно)','Bezirk (optional)'],
'İlçe':['District','Район','Bezirk'],
'İş türü':['Service','Услуга','Leistung'],
'Sıralama':['Sort','Сортировка','Sortierung'],
'Görünüm':['View','Вид','Ansicht'],
'Kapat':['Close','Закрыть','Schließen'],
'Ustası olan iller':['Provinces with mechanics','Провинции с мастерами','Provinzen mit Werkstätten'],
'Diğer iller':['Other provinces','Другие провинции','Weitere Provinzen'],
'Arıza, ses, ikaz lambası…':['Fault, noise, warning light…','Неисправность, шум, лампа…','Defekt, Geräusch, Warnleuchte…'],
'Usta Defteri ekibi dükkânı doğruladı':['Verified by the Usta Defteri team','Проверено командой Usta Defteri','Vom Usta-Defteri-Team geprüft']
};
var IDX={en:0,ru:1,de:2};
var MON=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
var SL={sabah:['morning','утро','Vormittag'],'öğle':['midday','день','Mittag'],'akşam':['evening','вечер','Nachmittag']};
var DAYW={Bugün:['Today','Сегодня','Heute'],Yarın:['Tomorrow','Завтра','Morgen']};
var WHY={'bugün çok yoğun':['is very busy today','сегодня очень загружен','ist heute sehr ausgelastet'],'bugün kapalı':['is closed today','сегодня не работает','hat heute geschlossen'],'bugün dolu':['is fully booked today','сегодня занят','ist heute ausgebucht'],'bugün için saat geçti':['has no more slots today','на сегодня время вышло','hat heute keine freien Zeiten mehr']};
function t1(k){var a=D[k];return a?a[IDX[lang]]:null}
function fmtDate(d,m,wd){var now=new Date(),y=now.getFullYear();if(m<now.getMonth()-1)y++;var dt=new Date(y,m,d,12);var loc={en:'en-GB',ru:'ru-RU',de:'de-DE'}[lang];return dt.toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long'})}
var reDate=new RegExp('(\\d{1,2}) ('+MON.join('|')+') (Pazartesi|Salı|Çarşamba|Perşembe|Cumartesi|Cuma|Pazar)','g');
function tr(s){
 if(lang==='tr'||!s)return s;
 var lead=s.match(/^\s*/)[0],tail=s.match(/\s*$/)[0],core=s.trim();if(!core)return s;
 var x=t1(core);if(x!=null)return lead+x+tail;
 var i=IDX[lang],o=core;
 o=o.replace(reDate,function(_,d,m,w){return fmtDate(+d,MON.indexOf(m),w)});
 o=o.replace(/^(\d+) usta bulundu$/,function(_,n){return [n+' mechanics found','Найдено мастеров: '+n,n+' Werkstätten gefunden'][i]});
 o=o.replace(/\((\d+) yorum\)/,function(_,n){return '('+n+' '+['reviews','отзывов','Bewertungen'][i]+')'});
 o=o.replace(/^Ara · /,['Call · ','Позвонить · ','Anrufen · '][i]);
 o=o.replace(/ · Usta: /,[' · Mechanic: ',' · Мастер: ',' · Mechaniker: '][i]);
 o=o.replace(/📅 En yakın randevu: /,['📅 Next free slot: ','📅 Ближайшая запись: ','📅 Nächster freier Termin: '][i]);
 o=o.replace(/\bEn yakın uygun tarih: /,['Nearest available date: ','Ближайшая свободная дата: ','Nächster freier Termin: '][i]);
 o=o.replace(/ — sizin için seçtik\./,[' — we picked it for you.',' — мы выбрали её для вас.',' — wir haben ihn für Sie ausgewählt.'][i]);
 o=o.replace(/^Usta (bugün çok yoğun|bugün kapalı|bugün dolu|bugün için saat geçti)\.\s*$/,function(_,w){return ['The mechanic ','Мастер ','Die Werkstatt '][i]+WHY[w][i]+'. '});
 o=o.replace(/(^|,\s*|\s)(Bugün|Yarın)(?=,|\s|$)/g,function(_,p,w){return p+DAYW[w][i]});
 o=o.replace(/(^|[\s,])(sabah|öğle|akşam)(?=$|[\s,.])/g,function(_,p,w){return p+SL[w][i]});
 o=o.replace(/^(Sabah|Öğle|Akşam) ?\((\d\d-\d\d)\)$/,function(_,w,h){return t1(w)+' ('+h+')'});
 o=o.replace(/\(dolu\)/,['(full)','(занято)','(belegt)'][i]);
 o=o.replace(/ · bugün (\d+) yer var$/,function(_,n){return ' · '+[n+' free today','сегодня свободно мест: '+n,'heute '+n+' frei'][i]});
 o=o.replace(/ · bugün dolu$/,[' · full today',' · сегодня мест нет',' · heute voll'][i]);
 o=o.replace(/ · (\d+) araç$/,function(_,n){return ' · '+n+' '+['cars','авто','Autos'][i]});
 o=o.replace(/^(Müsait|Orta yoğun|Yoğun)/,function(_,w){return t1(w)});
 o=o.replace(/Usta onaylayınca size haber verecek\./,['The mechanic will let you know once confirmed.','Мастер сообщит вам после подтверждения.','Die Werkstatt meldet sich nach der Bestätigung.'][i]);
 return lead+o+tail;
}
var done=new WeakMap();
function doNode(n){var v=n.nodeValue;if(done.get(n)===v)return;var o=tr(v);done.set(n,o);if(o!==v)n.nodeValue=o}
function doEl(el){['placeholder','aria-label','title','label'].forEach(function(a){if(el.hasAttribute&&el.hasAttribute(a)){var v=el.getAttribute(a),k='_t_'+a;if(el[k]===v)return;var o=tr(v);el[k]=o;if(o!==v)el.setAttribute(a,o)}})}
function walk(root){if(root.nodeType===3){doNode(root);return}if(root.nodeType!==1)return;if(/^(SCRIPT|STYLE|SVG|svg)$/.test(root.tagName)||root.closest&&root.closest('#ub-lang'))return;doEl(root);var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:function(n){if(n.nodeType===1&&(/^(SCRIPT|STYLE)$/.test(n.tagName)||n.id==='ub-lang'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}});var n;while(n=w.nextNode()){if(n.nodeType===3)doNode(n);else doEl(n)}}
function doTitle(){var v=document.title;var o=tr(v);if(o!==v)document.title=o}

/* dil seçici */
function picker(){
 var head=document.querySelector('header.top .wrap');if(!head||document.getElementById('ub-lang'))return;
 var st=document.createElement('style');st.textContent='#ub-lang{position:relative;margin-left:auto;margin-right:8px}#ub-lang>button{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:6px 10px;font:inherit;font-weight:700;font-size:.85rem;cursor:pointer}#ub-lang svg{width:22px;height:15px;border-radius:2px;display:block;box-shadow:0 0 0 1px rgba(0,0,0,.25)}#ub-lang ul{position:absolute;right:0;top:calc(100% + 6px);list-style:none;margin:0;padding:6px;background:#fff;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.25);z-index:2000;min-width:150px}#ub-lang li button{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;padding:9px 10px;border-radius:8px;font:inherit;font-size:.92rem;color:#1b232a;cursor:pointer;text-align:left}#ub-lang li button:hover,#ub-lang li button[aria-current=true]{background:#f3efe8}@media (max-width:420px){#ub-lang>button span{display:none}#ub-lang{margin-right:6px}header.top .brand,header.top .brand div{white-space:nowrap}header.top .wrap>.btn{padding:8px 10px;font-size:.82rem;white-space:nowrap}}';
 document.head.appendChild(st);
 var box=document.createElement('div');box.id='ub-lang';
 box.innerHTML='<button type="button" aria-haspopup="true" aria-expanded="false" aria-label="Dil / Language">'+FLAG[lang]+'<span>'+lang.toUpperCase()+'</span></button><ul hidden>'+LANGS.map(function(l){return '<li><button type="button" data-l="'+l+'"'+(l===lang?' aria-current="true"':'')+'>'+FLAG[l]+NAMES[l]+'</button></li>'}).join('')+'</ul>';
 var last=head.lastElementChild;head.insertBefore(box,last&&last!==head.firstElementChild?last:null);
 var b=box.querySelector('button'),ul=box.querySelector('ul');
 b.onclick=function(e){e.stopPropagation();ul.hidden=!ul.hidden;b.setAttribute('aria-expanded',String(!ul.hidden))};
 document.addEventListener('click',function(){ul.hidden=true;b.setAttribute('aria-expanded','false')});
 ul.onclick=function(e){var x=e.target.closest('[data-l]');if(!x)return;try{localStorage.setItem('ub_lang',x.dataset.l)}catch(_){}location.reload()};
}
function start(){
 picker();
 if(lang==='tr')return;
 document.documentElement.lang=lang;
 walk(document.body);doTitle();
 new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')doNode(m.target);else if(m.type==='attributes')doEl(m.target);else m.addedNodes.forEach(walk)})}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title','label']});
 var tt=document.querySelector('title');if(tt)new MutationObserver(doTitle).observe(tt,{childList:true,characterData:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
