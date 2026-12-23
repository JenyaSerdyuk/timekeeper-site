/*POLL-START*/
/* The poll after "Ways to use it". THE ANSWERS ARE CHANGED HERE AND ONLY HERE:
   text:null shows a temporary "Вариант N". When the words are ready: text:{en:'…',ru:'…',es:'…',pt:'…',fr:'…',de:'…',it:'…',zh:'…',ja:'…',ko:'…',hi:'…',ar:'…'}
   Six answers: delete the last line here and write 6 in functions/api/poll.js. An id never changes and is never used again for another answer. */
(function(){
  var CFG=window.__TK_POLL_CFG||{poll:'likes_1',options:[
    {id:'option_01',text:{en:"Passing it on to future generations",ru:"Передать будущим поколениям",es:"Pasarlo a las futuras generaciones",pt:"Passar para as futuras gerações",fr:"Le transmettre aux générations futures",de:"Es an künftige Generationen weitergeben",it:"Tramandarlo alle generazioni future",zh:"传给未来的后代",ja:"未来の世代に受け継ぐこと",ko:"미래 세대에 물려주기",hi:"आने वाली पीढ़ियों को सौंपना",ar:"توريثه للأجيال القادمة"}},
    {id:'option_02',text:{en:"Motivating myself",ru:"Мотивировать себя",es:"Motivarme",pt:"Me motivar",fr:"Me motiver",de:"Mich selbst motivieren",it:"Motivarmi",zh:"激励自己",ja:"自分のやる気を高めること",ko:"나에게 동기 부여하기",hi:"खुद को प्रेरित करना",ar:"تحفيز نفسي"}},
    {id:'option_03',text:{en:"Giving it as a gift",ru:"Использовать как подарок",es:"Usarlo como regalo",pt:"Dar de presente",fr:"L’offrir en cadeau",de:"Es verschenken",it:"Usarlo come regalo",zh:"当作礼物送人",ja:"贈り物にすること",ko:"선물로 주기",hi:"तोहफ़े में देना",ar:"تقديمه هدية"}},
    {id:'option_04',text:{en:"A constant reminder not to waste time on silly things",ru:"Постоянно напоминать себе, что нельзя терять время на глупости",es:"Recordarme siempre que no hay que perder el tiempo en tonterías",pt:"Me lembrar sempre de não perder tempo com bobagens",fr:"Me rappeler sans cesse de ne pas perdre mon temps en bêtises",de:"Mich immer daran erinnern, keine Zeit mit Unsinn zu verlieren",it:"Ricordarmi sempre di non perdere tempo in sciocchezze",zh:"时刻提醒自己，别把时间浪费在无聊的事上",ja:"くだらないことに時間を使わないよう、いつも思い出すこと",ko:"쓸데없는 일에 시간을 낭비하지 말자고 늘 되새기기",hi:"खुद को हमेशा याद दिलाना कि फ़ालतू बातों में समय नहीं गँवाना है",ar:"تذكير نفسي دائمًا بألا أضيّع الوقت في التفاهات"}},
    {id:'option_05',text:{en:"Having my own art relic",ru:"Иметь собственную арт-реликвию",es:"Tener mi propia reliquia de arte",pt:"Ter minha própria relíquia de arte",fr:"Avoir ma propre relique d’art",de:"Meine eigene Kunstreliquie besitzen",it:"Avere la mia reliquia d’arte",zh:"拥有属于自己的艺术珍品",ja:"自分だけのアートの家宝を持つこと",ko:"나만의 예술 유물 갖기",hi:"अपनी खुद की कला धरोहर रखना",ar:"امتلاك تحفة فنية خاصة بي"}},
    {id:'option_06',text:{en:"Marking the most important moment of my life",ru:"Отметить самый важный момент своей жизни",es:"Marcar el momento más importante de mi vida",pt:"Marcar o momento mais importante da minha vida",fr:"Marquer le moment le plus important de ma vie",de:"Den wichtigsten Moment meines Lebens festhalten",it:"Segnare il momento più importante della mia vita",zh:"铭记我人生中最重要的时刻",ja:"人生でいちばん大切な瞬間を刻むこと",ko:"내 인생에서 가장 중요한 순간 새기기",hi:"अपनी ज़िंदगी का सबसे अहम पल दर्ज करना",ar:"توثيق أهم لحظة في حياتي"}},
    {id:'option_07',text:{en:"Feeling that I am alive right now",ru:"Почувствовать, что я живу прямо сейчас",es:"Sentir que vivo ahora mismo",pt:"Sentir que estou vivendo agora mesmo",fr:"Sentir que je vis, là, maintenant",de:"Spüren, dass ich genau jetzt lebe",it:"Sentire che sto vivendo proprio adesso",zh:"感受到此刻我正活着",ja:"今まさに生きていると感じること",ko:"지금 이 순간 살아 있음을 느끼기",hi:"इसी पल ज़िंदा होने का एहसास",ar:"الشعور بالحياة في هذه اللحظة"}}
  ]};
  var T={
   en:{q:'What do you like most about Time Keeper?',hint:'Choose one or more options',go:'Vote & see results',wait:'Saving…',edit:'Change my vote',save:'Save changes',no:'Cancel',err:'Could not save your vote. Try again',sum:'You can choose several answers, so the sum can be more than 100%',off:'The results are not available now',again:'Try again',mine:'your choice',n:{one:'# person voted',other:'# people voted'}},
   ru:{q:'Что тебе больше всего нравится в Time Keeper?',hint:'Выбери один или несколько вариантов',go:'Проголосовать и увидеть результаты',wait:'Сохраняю…',edit:'Изменить выбор',save:'Сохранить изменения',no:'Отмена',err:'Не удалось сохранить голос. Попробовать ещё раз',sum:'Можно выбрать несколько ответов, поэтому сумма может быть больше 100%',off:'Результаты сейчас недоступны',again:'Попробовать ещё раз',mine:'твой выбор',n:{one:'# участник',few:'# участника',many:'# участников',other:'# участника'}},
   es:{q:'¿Qué es lo que más te gusta de Time Keeper?',hint:'Elige una o varias opciones',go:'Votar y ver resultados',wait:'Guardando…',edit:'Cambiar mi voto',save:'Guardar cambios',no:'Cancelar',err:'No se pudo guardar tu voto. Inténtalo de nuevo',sum:'Se pueden elegir varias respuestas, por eso la suma puede superar el 100 %',off:'Los resultados no están disponibles ahora',again:'Intentar de nuevo',mine:'tu elección',n:{one:'# participante',other:'# participantes'}},
   pt:{q:'Do que você mais gosta no Time Keeper?',hint:'Escolha uma ou mais opções',go:'Votar e ver resultados',wait:'Salvando…',edit:'Mudar meu voto',save:'Salvar mudanças',no:'Cancelar',err:'Não foi possível salvar seu voto. Tente de novo',sum:'Dá para escolher várias respostas, por isso a soma pode passar de 100%',off:'Os resultados não estão disponíveis agora',again:'Tentar de novo',mine:'sua escolha',n:{one:'# participante',other:'# participantes'}},
   fr:{q:'Qu’est-ce que tu aimes le plus dans Time Keeper ?',hint:'Choisis une ou plusieurs réponses',go:'Voter et voir les résultats',wait:'Enregistrement…',edit:'Modifier mon vote',save:'Enregistrer',no:'Annuler',err:'Ton vote n’a pas pu être enregistré. Essaie encore',sum:'Plusieurs réponses sont possibles, la somme peut dépasser 100 %',off:'Les résultats ne sont pas disponibles pour le moment',again:'Réessayer',mine:'ton choix',n:{one:'# participant',other:'# participants'}},
   de:{q:'Was gefällt dir an Time Keeper am meisten?',hint:'Wähle eine oder mehrere Antworten',go:'Abstimmen und Ergebnis sehen',wait:'Wird gespeichert…',edit:'Meine Wahl ändern',save:'Änderungen speichern',no:'Abbrechen',err:'Deine Stimme konnte nicht gespeichert werden. Versuch es noch einmal',sum:'Mehrere Antworten sind möglich, deshalb kann die Summe über 100 % liegen',off:'Das Ergebnis ist gerade nicht verfügbar',again:'Noch einmal versuchen',mine:'deine Wahl',n:{one:'# Person hat abgestimmt',other:'# Personen haben abgestimmt'}},
   it:{q:'Cosa ti piace di più di Time Keeper?',hint:'Scegli una o più risposte',go:'Vota e guarda i risultati',wait:'Salvataggio…',edit:'Cambia il mio voto',save:'Salva le modifiche',no:'Annulla',err:'Non è stato possibile salvare il tuo voto. Riprova',sum:'Si possono scegliere più risposte, quindi la somma può superare il 100%',off:'I risultati non sono disponibili ora',again:'Riprova',mine:'la tua scelta',n:{one:'# partecipante',other:'# partecipanti'}},
   zh:{q:'你最喜欢 Time Keeper 的哪一点？',hint:'可选择一项或多项',go:'投票并查看结果',wait:'正在保存…',edit:'修改我的选择',save:'保存修改',no:'取消',err:'投票未能保存，请再试一次',sum:'每人可选多项，因此总和可能超过 100%',off:'暂时无法显示结果',again:'再试一次',mine:'你的选择',n:{other:'# 人参与'}},
   ja:{q:'Time Keeperのいちばん好きなところは？',hint:'1つ以上選んでください',go:'投票して結果を見る',wait:'保存中…',edit:'選択を変更する',save:'変更を保存',no:'キャンセル',err:'投票を保存できませんでした。もう一度お試しください',sum:'複数選べるため、合計が100%を超えることがあります',off:'現在、結果を表示できません',again:'もう一度試す',mine:'あなたの選択',n:{other:'#人が投票'}},
   ko:{q:'Time Keeper의 어떤 점이 가장 마음에 드나요?',hint:'하나 이상 골라 주세요',go:'투표하고 결과 보기',wait:'저장 중…',edit:'선택 바꾸기',save:'변경 내용 저장',no:'취소',err:'투표를 저장하지 못했어요. 다시 시도해 주세요',sum:'여러 개를 고를 수 있어서 합계가 100%를 넘을 수 있어요',off:'지금은 결과를 볼 수 없어요',again:'다시 시도',mine:'내 선택',n:{other:'#명 참여'}},
   hi:{q:'Time Keeper में आपको सबसे ज़्यादा क्या पसंद है?',hint:'एक या ज़्यादा विकल्प चुनें',go:'वोट दें और नतीजे देखें',wait:'सेव हो रहा है…',edit:'मेरा वोट बदलें',save:'बदलाव सेव करें',no:'रद्द करें',err:'आपका वोट सेव नहीं हो सका। फिर कोशिश करें',sum:'कई जवाब चुने जा सकते हैं, इसलिए कुल जोड़ 100% से ज़्यादा हो सकता है',off:'नतीजे अभी उपलब्ध नहीं हैं',again:'फिर कोशिश करें',mine:'आपकी पसंद',n:{one:'# व्यक्ति ने वोट दिया',other:'# लोगों ने वोट दिया'}},
   ar:{q:'ما أكثر ما يعجبك في Time Keeper؟',hint:'اختر إجابة واحدة أو أكثر',go:'صوّت وشاهد النتائج',wait:'جارٍ الحفظ…',edit:'تغيير اختياري',save:'حفظ التغييرات',no:'إلغاء',err:'تعذّر حفظ صوتك. حاول مرة أخرى',sum:'يمكن اختيار أكثر من إجابة، لذلك قد يتجاوز المجموع 100%',off:'النتائج غير متاحة الآن',again:'حاول مرة أخرى',mine:'اختيارك',n:{zero:'لا مشاركين',one:'مشارك واحد',two:'مشاركان',few:'# مشاركين',many:'# مشاركًا',other:'# مشارك'}}
  };
  var d=document, box=d.getElementById('poll'); if(!box) return;
  var lang=(d.documentElement.lang||'en').slice(0,2), t=T[lang]||T.en, KEY='tk_voter', UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/, IDS=CFG.options.map(function(o){ return o.id });
  var LN=lang+'-u-nu-latn' /* the same digits as everywhere on the site: Safari has its own for Arabic */, NF=new Intl.NumberFormat(LN), PF=new Intl.NumberFormat(LN,{style:'percent',maximumFractionDigits:0}), PR=new Intl.PluralRules(lang);
  var people=function(n){ return (t.n[PR.select(n)]||t.n.other).replace('#',NF.format(n)) }, label=function(o,i){ return o.text?(o.text[lang]||o.text.en):'Вариант '+(i+1) };
  var voter=null; try{ voter=localStorage.getItem(KEY) }catch(e){} if(!UUID.test(voter||'')) voter=null;
  function newVoter(){ var b=crypto.getRandomValues(new Uint8Array(16)), h; b[6]=b[6]&15|64; b[8]=b[8]&63|128; h=[].map.call(b,function(x){ return (x+256).toString(16).slice(1) }).join('');
    voter=[h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-'); try{ localStorage.setItem(KEY,voter) }catch(e){} }

  // where the votes live: the server on the site; in the prototype its own test storage, apart from the site
  async function ask(want){
    if(window.TK_POLL){
      var c=new AbortController(), tm=setTimeout(function(){ c.abort() },12000);
      try{ var r=await fetch(window.TK_POLL,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',signal:c.signal,body:JSON.stringify(want?{poll:CFG.poll,voter:voter,options:want}:{poll:CFG.poll,voter:voter})}); if(!r.ok) throw 0; return check(await r.json(),want) } finally{ clearTimeout(tm) }
    }
    var db=await window.claude.use('db'), all={}, ref=db.collection('polltest_'+CFG.poll);
    if(want) await ref.doc(voter).set({options:want,at:Date.now()});
    (await ref.get()).docs.forEach(function(x){ all[x.id]=((x.data?x.data():x)||{}).options||[] });
    if(!all[voter]) return check({voted:false},want);
    var n={}; IDS.forEach(function(k){ n[k]=0 }); for(var v in all) all[v].forEach(function(k){ if(k in n) n[k]++ });
    return check({voted:true,mine:all[voter],people:Object.keys(all).length,counts:n},want);
  }
  // an answer that is not complete is an error, never a zero
  function check(r,want){ if(!r||typeof r.voted!=='boolean') throw 0; if(!r.voted){ if(want) throw 0; return r }
    if(!(r.people>0)||!Array.isArray(r.mine)||!r.counts||!IDS.every(function(k){ return r.counts[k]>=0&&r.counts[k]<=r.people })) throw 0;
    if(want&&want.slice().sort().join()!==r.mine.slice().sort().join()) throw 0; return r }

  var el=function(tag,cls,text){ var e=d.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e };
  var h=box.querySelector('h2'), sub=el('p','pl-sub'), list=el('ul','pl-list'), acts=el('li','pl-acts'), live=el('p','pl-live'), pick=new Set(), res=null, busy=false;
  h.id='pollQ'; h.textContent=t.q; sub.id='pollSub'; live.setAttribute('role','status'); list.setAttribute('role','group'); list.setAttribute('aria-labelledby','pollQ'); list.setAttribute('aria-describedby','pollSub');
  [sub,list,live].forEach(function(e){ box.appendChild(e) });
  var btn=function(text,fn,ghost){ var b=el('button','btn'+(ghost?' btn-ghost':''),text); b.type='button'; b.onclick=fn; acts.appendChild(b); return b };
  function row(o,i,kind){ var li=el('li'), l=el(kind==='form'?'label':'div','pl-row'), c, pc=el('span','pl-pc'), bar=el('span','pl-bar');
    var ck=el('span','pl-ck'); ck.setAttribute('aria-hidden','true'); if(kind==='form'){ c=el('input'); c.type='checkbox'; c.value=o.id; c.checked=pick.has(o.id) }
    bar.appendChild(el('i')); l.appendChild(bar); if(c) l.appendChild(c); l.appendChild(el('span','pl-t',label(o,i))); l.appendChild(ck); l.appendChild(pc); li.appendChild(l); list.appendChild(li); return {li:li,c:c,pc:pc,fill:bar.firstChild,l:l} }
  function clear(){ list.textContent=''; acts.textContent=''; line(t.hint) }
  function line(text,bad){ sub.textContent=text; sub.className='pl-sub'+(bad?' err':''); if(bad) sub.setAttribute('role','alert'); else sub.removeAttribute('role') }
  function say(text){ live.textContent=''; setTimeout(function(){ live.textContent=text },60) }

  function form(change){ clear(); box.dataset.state='form'; 
    var go=btn(change?t.save:t.go,send), no=change&&btn(t.no,function(){ if(!busy){ results(false); focus() } },true);
    var ready=function(){ go.disabled=busy||!pick.size };
    CFG.options.forEach(function(o,i){ var r=row(o,i,'form'); r.c.onchange=function(){ if(busy){ r.c.checked=pick.has(o.id); return } r.c.checked?pick.add(o.id):pick.delete(o.id); ready() } }); list.appendChild(acts); ready();
    async function send(){ if(busy||!pick.size) return; busy=true; ready(); if(no) no.disabled=true; go.textContent=t.wait; list.classList.add('wait'); line(t.hint); say(t.wait);
      if(!voter) newVoter();
      try{ var want=IDS.filter(function(k){ return pick.has(k) }); res=await ask(want); busy=false; list.classList.remove('wait'); results(true); focus(); say(people(res.people)) }
      catch(e){ busy=false; list.classList.remove('wait'); go.textContent=change?t.save:t.go; if(no) no.disabled=false; ready(); live.textContent=''; line(t.err,true) } }
  }
  function focus(){ var b=acts.querySelector('button'); if(b) b.focus({preventScroll:true}) }
  function results(move){ clear(); box.dataset.state='results'; line(people(res.people)+(/zh|ja/.test(lang)?'。':'. ')+t.sum); pick=new Set(res.mine);
    var still=!move||matchMedia('(prefers-reduced-motion:reduce)').matches;
    CFG.options.forEach(function(o,i){ var r=row(o,i), v=res.counts[o.id]/res.people, my=pick.has(o.id); r.pc.textContent=PF.format(v); if(my){ r.l.classList.add('my'); r.l.appendChild(el('span','pl-live',t.mine)) }
      if(still){ r.fill.style.transition='none'; r.fill.style.transform='scaleX('+v+')' } else { r.fill.getBoundingClientRect(); requestAnimationFrame(function(){ requestAnimationFrame(function(){ r.fill.style.transform='scaleX('+v+')' }) }) } });
    list.appendChild(acts); btn(t.edit,function(){ pick=new Set(res.mine); form(true); var f=list.querySelector('input'); if(f) f.focus({preventScroll:true}) },true) }
  function off(){ clear(); box.dataset.state='off'; line(t.off); CFG.options.forEach(function(o,i){ row(o,i) }); list.appendChild(acts); btn(t.again,load,true) }
  async function load(){ if(busy) return; busy=true; var b=acts.querySelector('button'); if(b) b.disabled=true;
    try{ var r=await ask(); busy=false; if(r.voted){ res=r; results(true) } else form(false) }catch(e){ busy=false; off() } }

  function show(){ box.hidden=false; if(!voter){ form(false); return }
    // voted before: the numbers are asked for only when the block comes near the screen
    off(); sub.textContent='\u00a0'; acts.firstChild.style.visibility='hidden'; box.dataset.state='load';
    var io=new IntersectionObserver(function(e){ if(e.some(function(x){ return x.isIntersecting })){ io.disconnect(); load() } },{rootMargin:'900px 0px'}); io.observe(box) }
  if(window.TK_POLL) show(); else if(window.claude&&claude.use) claude.use('db').then(function(db){ if(db) show() }).catch(function(){});
})();
/*POLL-END*/
