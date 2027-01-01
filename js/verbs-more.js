/* Lingvo · Глаголы французского, португальского и японского. Правила показа и раундов общие: js/verbs.js */
'use strict';
/* Запись форм: «начало:окончание,окончание…» по лицам; через / второй допустимый вариант (je paie / je paye) */
const vfUnpack = s => { const [p, r] = s.split(':'); return r.split(',').map(x => x.split('/').map(y => p + y).join(' / ')); };
const vfRows = raw => raw.trim().split('\n').map(r => r.split('|'));

/* ---------- Французский ----------
   инфинитив | перевод | вспомогательный (a = avoir, ê = être) и причастие | présent | основа imparfait | основа futur | subjonctif */
const FR_WHO = ['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles'];
const FR_VERBS = vfRows(`
être|быть|a été|:suis,es,est,sommes,êtes,sont|ét|ser|so:is,is,it,yons,yez,ient
avoir|иметь|a eu|:ai,as,a,avons,avez,ont|av|aur|a:ie,ies,it,yons,yez,ient
aller|идти, ехать|ê allé|:vais,vas,va,allons,allez,vont|all|ir|a:ille,illes,ille,llions,lliez,illent
faire|делать|a fait|f:ais,ais,ait,aisons,aites,ont|fais|fer|fass:e,es,e,ions,iez,ent
parler|говорить|a parlé|parl:e,es,e,ons,ez,ent|parl|parler|parl:e,es,e,ions,iez,ent
vouloir|хотеть|a voulu|v:eux,eux,eut,oulons,oulez,eulent|voul|voudr|v:euille,euilles,euille,oulions,ouliez,euillent
pouvoir|мочь|a pu|p:eux/uis,eux,eut,ouvons,ouvez,euvent|pouv|pourr|puiss:e,es,e,ions,iez,ent
manger|есть|a mangé|mange:,s,,ons,z,nt|mang|manger|mang:e,es,e,ions,iez,ent
dire|сказать|a dit|di:s,s,t,sons,tes,sent|dis|dir|dis:e,es,e,ions,iez,ent
venir|приходить|ê venu|v:iens,iens,ient,enons,enez,iennent|ven|viendr|v:ienne,iennes,ienne,enions,eniez,iennent
voir|видеть|a vu|vo:is,is,it,yons,yez,ient|voy|verr|vo:ie,ies,ie,yions,yiez,ient
aimer|любить|a aimé|aim:e,es,e,ons,ez,ent|aim|aimer|aim:e,es,e,ions,iez,ent
savoir|знать, уметь|a su|sa:is,is,it,vons,vez,vent|sav|saur|sach:e,es,e,ions,iez,ent
prendre|брать|a pris|pren:ds,ds,d,ons,ez,nent|pren|prendr|pren:ne,nes,ne,ions,iez,nent
habiter|жить (где-то)|a habité|habit:e,es,e,ons,ez,ent|habit|habiter|habit:e,es,e,ions,iez,ent
travailler|работать|a travaillé|travaill:e,es,e,ons,ez,ent|travaill|travailler|travaill:e,es,e,ions,iez,ent
boire|пить|a bu|b:ois,ois,oit,uvons,uvez,oivent|buv|boir|b:oive,oives,oive,uvions,uviez,oivent
partir|уходить, уезжать|ê parti|par:s,s,t,tons,tez,tent|part|partir|part:e,es,e,ions,iez,ent
devoir|быть должным|a dû|d:ois,ois,oit,evons,evez,oivent|dev|devr|d:oive,oives,oive,evions,eviez,oivent
acheter|покупать|a acheté|ach:ète,ètes,ète,etons,etez,ètent|achet|achèter|ach:ète,ètes,ète,etions,etiez,ètent
mettre|класть, надевать|a mis|met:s,s,,tons,tez,tent|mett|mettr|mett:e,es,e,ions,iez,ent
écrire|писать|a écrit|écri:s,s,t,vons,vez,vent|écriv|écrir|écriv:e,es,e,ions,iez,ent
lire|читать|a lu|li:s,s,t,sons,sez,sent|lis|lir|lis:e,es,e,ions,iez,ent
sortir|выходить|ê sorti|sor:s,s,t,tons,tez,tent|sort|sortir|sort:e,es,e,ions,iez,ent
finir|заканчивать|a fini|fini:s,s,t,ssons,ssez,ssent|finiss|finir|finiss:e,es,e,ions,iez,ent
attendre|ждать|a attendu|attend:s,s,,ons,ez,ent|attend|attendr|attend:e,es,e,ions,iez,ent
comprendre|понимать|a compris|compren:ds,ds,d,ons,ez,nent|compren|comprendr|compren:ne,nes,ne,ions,iez,nent
regarder|смотреть|a regardé|regard:e,es,e,ons,ez,ent|regard|regarder|regard:e,es,e,ions,iez,ent
écouter|слушать|a écouté|écout:e,es,e,ons,ez,ent|écout|écouter|écout:e,es,e,ions,iez,ent
penser|думать|a pensé|pens:e,es,e,ons,ez,ent|pens|penser|pens:e,es,e,ions,iez,ent
demander|спрашивать, просить|a demandé|demand:e,es,e,ons,ez,ent|demand|demander|demand:e,es,e,ions,iez,ent
donner|давать|a donné|donn:e,es,e,ons,ez,ent|donn|donner|donn:e,es,e,ions,iez,ent
trouver|находить|a trouvé|trouv:e,es,e,ons,ez,ent|trouv|trouver|trouv:e,es,e,ions,iez,ent
répondre|отвечать|a répondu|répond:s,s,,ons,ez,ent|répond|répondr|répond:e,es,e,ions,iez,ent
dormir|спать|a dormi|dor:s,s,t,mons,mez,ment|dorm|dormir|dorm:e,es,e,ions,iez,ent
appeler|звать, звонить|a appelé|appel:le,les,le,ons,ez,lent|appel|appeller|appel:le,les,le,ions,iez,lent
choisir|выбирать|a choisi|choisi:s,s,t,ssons,ssez,ssent|choisiss|choisir|choisiss:e,es,e,ions,iez,ent
connaître|знать, быть знакомым|a connu|conna:is,is,ît,issons,issez,issent|connaiss|connaîtr|connaiss:e,es,e,ions,iez,ent
croire|верить, считать|a cru|cro:is,is,it,yons,yez,ient|croy|croir|cro:ie,ies,ie,yions,yiez,ient
ouvrir|открывать|a ouvert|ouvr:e,es,e,ons,ez,ent|ouvr|ouvrir|ouvr:e,es,e,ions,iez,ent
payer|платить|a payé|pa:ie/ye,ies/yes,ie/ye,yons,yez,ient/yent|pay|paier/payer|pa:ie/ye,ies/yes,ie/ye,yions,yiez,ient/yent
préférer|предпочитать|a préféré|préf:ère,ères,ère,érons,érez,èrent|préfér|préférer/préfèrer|préf:ère,ères,ère,érions,ériez,èrent
jouer|играть|a joué|jou:e,es,e,ons,ez,ent|jou|jouer|jou:e,es,e,ions,iez,ent
apprendre|учить, узнавать|a appris|appren:ds,ds,d,ons,ez,nent|appren|apprendr|appren:ne,nes,ne,ions,iez,nent
perdre|терять|a perdu|perd:s,s,,ons,ez,ent|perd|perdr|perd:e,es,e,ions,iez,ent
vendre|продавать|a vendu|vend:s,s,,ons,ez,ent|vend|vendr|vend:e,es,e,ions,iez,ent
oublier|забывать|a oublié|oubli:e,es,e,ons,ez,ent|oubli|oublier|oubli:e,es,e,ions,iez,ent
commencer|начинать|a commencé|commen:ce,ces,ce,çons,cez,cent|commenc|commencer|commenc:e,es,e,ions,iez,ent
essayer|пробовать|a essayé|essa:ie/ye,ies/yes,ie/ye,yons,yez,ient/yent|essay|essaier/essayer|essa:ie/ye,ies/yes,ie/ye,yions,yiez,ient/yent
voyager|путешествовать|a voyagé|voyage:,s,,ons,z,nt|voyag|voyager|voyag:e,es,e,ions,iez,ent
rester|оставаться|ê resté|rest:e,es,e,ons,ez,ent|rest|rester|rest:e,es,e,ions,iez,ent
arriver|приезжать|ê arrivé|arriv:e,es,e,ons,ez,ent|arriv|arriver|arriv:e,es,e,ions,iez,ent
entrer|входить|ê entré|entr:e,es,e,ons,ez,ent|entr|entrer|entr:e,es,e,ions,iez,ent
tomber|падать|ê tombé|tomb:e,es,e,ons,ez,ent|tomb|tomber|tomb:e,es,e,ions,iez,ent
recevoir|получать|a reçu|re:çois,çois,çoit,cevons,cevez,çoivent|recev|recevr|re:çoive,çoives,çoive,cevions,ceviez,çoivent
vivre|жить|a vécu|vi:s,s,t,vons,vez,vent|viv|vivr|viv:e,es,e,ions,iez,ent
suivre|следовать|a suivi|sui:s,s,t,vons,vez,vent|suiv|suivr|suiv:e,es,e,ions,iez,ent
rire|смеяться|a ri|ri:s,s,t,ons,ez,ent|ri|rir|ri:e,es,e,ions,iez,ent
conduire|водить машину|a conduit|condui:s,s,t,sons,sez,sent|conduis|conduir|conduis:e,es,e,ions,iez,ent
étudier|учиться, изучать|a étudié|étudi:e,es,e,ons,ez,ent|étudi|étudier|étudi:e,es,e,ions,iez,ent`);
const FR_AUX = {
  a: { pc: 'ai as a avons avez ont', pqp: 'avais avais avait avions aviez avaient' },
  'ê': { pc: 'suis es est sommes êtes sont', pqp: 'étais étais était étions étiez étaient' },
};
const FR_IMPF = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'], FR_FUT = ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
function frConj(v, t) {
  const [, , pc, pres, impf, fut, subj] = v;
  if (t === 'pres') return vfUnpack(pres);
  if (t === 'subj') return vfUnpack(subj);
  if (t === 'impf') return FR_IMPF.map(e => (e[0] === 'a' ? impf.replace(/g$/, 'ge').replace(/c$/, 'ç') : impf) + e); // je mangeais, nous mangions
  if (t === 'fut' || t === 'cond') return (t === 'fut' ? FR_FUT : FR_IMPF).map(e => fut.split('/').map(s => s + e).join(' / '));
  const [aux, pp] = pc.split(' '); // passé composé, plus-que-parfait
  return FR_AUX[aux][t].split(' ').map((h, i) => `${h} ${pp}${aux === 'ê' ? i < 3 ? '(e)' : i === 4 ? '(e)(s)' : '(e)s' : ''}`);
}
/* allé(e): принимаем allé и allée, в «вы» ещё и множественное */
const frAlts = f => { const m = f.match(/^(.*?)(\(e\))(\(s\)|s)?$/); return m ? [f, ...(m[3] === '(s)' ? ['', 's'] : [m[3] || '']).flatMap(s => [m[1] + s, m[1] + 'e' + s])] : f.split(' / '); };
VERB_P.fr = { list: () => FR_VERBS, who: FR_WHO, conj: (v, t) => frConj(v, t), persons: () => [0, 1, 2, 3, 4, 5], alts: f => frAlts(f), show: ['parler', 'finir', 'attendre'], keys: 'éèêçîû' };
VERB_T.fr = [
  { id: 'pres', lv: 0, n: 'Présent', ru: 'настоящее', why: 'Что происходит сейчас или обычно. На слух je parle, tu parles и ils parlent одинаковы, разница только на письме.' },
  { id: 'pc', lv: 2, n: 'Passé composé', ru: 'прошедшее: что случилось', why: 'Главное прошедшее в речи: j\'ai mangé. Полтора десятка глаголов вроде aller, venir, partir, rester, tomber идут с être и согласуются: elle est allée, ils sont partis.' },
  { id: 'impf', lv: 2, n: 'Imparfait', ru: 'прошедшее: фон и привычки', why: 'Как было раньше и что происходило на фоне: quand j\'étais petit, il pleuvait.' },
  { id: 'fut', lv: 3, n: 'Futur simple', ru: 'будущее', why: 'Обещания, прогнозы, далёкие планы: on verra. О ближайших планах чаще говорят je vais + глагол.' },
  { id: 'cond', lv: 3, n: 'Conditionnel présent', ru: 'бы', why: 'Вежливо и «бы»: je voudrais, tu pourrais m\'aider ? Основа как в futur, окончания как в imparfait.' },
  { id: 'subj', lv: 3, n: 'Subjonctif présent', ru: 'сослагательное', why: 'После желаний, эмоций и il faut que: il faut que tu viennes, je suis content que tu sois là.' },
  { id: 'pqp', lv: 4, n: 'Plus-que-parfait', ru: 'предпрошедшее', why: 'Что случилось ещё раньше: quand je suis arrivé, il était déjà parti. И в сожалениях: si j\'avais su !' },
];

/* ---------- Португальский ----------
   инфинитив | перевод | presente | pretérito perfeito | imperfeito | основа futuro | presente do conjuntivo | imperfeito do conjuntivo */
const PT_WHO = ['eu', 'tu', 'ele / você', 'nós', 'eles / vocês'];
const PT_VERBS = vfRows(`
ser|быть (кем, каким)|:sou,és,é,somos,são|f:ui,oste,oi,omos,oram|:era,eras,era,éramos,eram|ser|seja:,s,,mos,m|f:osse,osses,osse,ôssemos,ossem
estar|быть, находиться|est:ou,ás,á,amos,ão|est:ive,iveste,eve,ivemos,iveram|est:ava,avas,ava,ávamos,avam|estar|esteja:,s,,mos,m|estiv:esse,esses,esse,éssemos,essem
ter|иметь|t:enho,ens,em,emos,êm|t:ive,iveste,eve,ivemos,iveram|t:inha,inhas,inha,ínhamos,inham|ter|tenha:,s,,mos,m|tiv:esse,esses,esse,éssemos,essem
falar|говорить|fal:o,as,a,amos,am|fal:ei,aste,ou,ámos/amos,aram|fal:ava,avas,ava,ávamos,avam|falar|fale:,s,,mos,m|fal:asse,asses,asse,ássemos,assem
ir|идти, ехать|:vou,vais,vai,imos,vão|f:ui,oste,oi,omos,oram|:ia,ias,ia,íamos,iam|ir|v:á,ás,á,amos,ão|f:osse,osses,osse,ôssemos,ossem
fazer|делать|fa:ço,zes,z,zemos,zem|f:iz,izeste,ez,izemos,izeram|faz:ia,ias,ia,íamos,iam|far|faça:,s,,mos,m|fiz:esse,esses,esse,éssemos,essem
comer|есть|com:o,es,e,emos,em|com:i,este,eu,emos,eram|com:ia,ias,ia,íamos,iam|comer|coma:,s,,mos,m|com:esse,esses,esse,êssemos,essem
querer|хотеть|quer:o,es,,emos,em|quis:,este,,emos,eram|quer:ia,ias,ia,íamos,iam|querer|queira:,s,,mos,m|quis:esse,esses,esse,éssemos,essem
viver|жить|viv:o,es,e,emos,em|viv:i,este,eu,emos,eram|viv:ia,ias,ia,íamos,iam|viver|viva:,s,,mos,m|viv:esse,esses,esse,êssemos,essem
poder|мочь|po:sso,des,de,demos,dem|p:ude,udeste,ôde,udemos,uderam|pod:ia,ias,ia,íamos,iam|poder|possa:,s,,mos,m|pud:esse,esses,esse,éssemos,essem
trabalhar|работать|trabalh:o,as,a,amos,am|trabalh:ei,aste,ou,ámos/amos,aram|trabalh:ava,avas,ava,ávamos,avam|trabalhar|trabalhe:,s,,mos,m|trabalh:asse,asses,asse,ássemos,assem
dizer|сказать|di:go,zes,z,zemos,zem|disse:,ste,,mos,ram|diz:ia,ias,ia,íamos,iam|dir|diga:,s,,mos,m|diss:esse,esses,esse,éssemos,essem
ver|видеть|v:ejo,ês,ê,emos,eem|vi:,ste,u,mos,ram|v:ia,ias,ia,íamos,iam|ver|veja:,s,,mos,m|v:isse,isses,isse,íssemos,issem
gostar|любить, нравиться (gostar de)|gost:o,as,a,amos,am|gost:ei,aste,ou,ámos/amos,aram|gost:ava,avas,ava,ávamos,avam|gostar|goste:,s,,mos,m|gost:asse,asses,asse,ássemos,assem
saber|знать, уметь|s:ei,abes,abe,abemos,abem|soube:,ste,,mos,ram|sab:ia,ias,ia,íamos,iam|saber|saiba:,s,,mos,m|soub:esse,esses,esse,éssemos,essem
dar|давать|d:ou,ás,á,amos,ão|de:i,ste,u,mos,ram|d:ava,avas,ava,ávamos,avam|dar|d:ê,ês,ê,emos/êmos,eem|d:esse,esses,esse,éssemos,essem
comprar|покупать|compr:o,as,a,amos,am|compr:ei,aste,ou,ámos/amos,aram|compr:ava,avas,ava,ávamos,avam|comprar|compre:,s,,mos,m|compr:asse,asses,asse,ássemos,assem
vir|приходить|v:enho,ens,em,imos,êm|v:im,ieste,eio,iemos,ieram|v:inha,inhas,inha,ínhamos,inham|vir|venha:,s,,mos,m|vi:esse,esses,esse,éssemos,essem
beber|пить|beb:o,es,e,emos,em|beb:i,este,eu,emos,eram|beb:ia,ias,ia,íamos,iam|beber|beba:,s,,mos,m|beb:esse,esses,esse,êssemos,essem
sair|выходить|sa:io,is,i,ímos,em|sa:í,íste,iu,ímos,íram|saía:,s,,mos,m|sair|saia:,s,,mos,m|saísse:,s,,mos,m
pôr|класть, ставить|p:onho,ões,õe,omos,õem|p:us,useste,ôs,usemos,useram|p:unha,unhas,unha,únhamos,unham|por|ponha:,s,,mos,m|pus:esse,esses,esse,éssemos,essem
escrever|писать|escrev:o,es,e,emos,em|escrev:i,este,eu,emos,eram|escrev:ia,ias,ia,íamos,iam|escrever|escreva:,s,,mos,m|escrev:esse,esses,esse,êssemos,essem
chamar|звать|cham:o,as,a,amos,am|cham:ei,aste,ou,ámos/amos,aram|cham:ava,avas,ava,ávamos,avam|chamar|chame:,s,,mos,m|cham:asse,asses,asse,ássemos,assem
pensar|думать|pens:o,as,a,amos,am|pens:ei,aste,ou,ámos/amos,aram|pens:ava,avas,ava,ávamos,avam|pensar|pense:,s,,mos,m|pens:asse,asses,asse,ássemos,assem
ler|читать|l:eio,ês,ê,emos,eem|l:i,este,eu,emos,eram|l:ia,ias,ia,íamos,iam|ler|leia:,s,,mos,m|l:esse,esses,esse,êssemos,essem
dormir|спать|d:urmo,ormes,orme,ormimos,ormem|dormi:,ste,u,mos,ram|dorm:ia,ias,ia,íamos,iam|dormir|durma:,s,,mos,m|dorm:isse,isses,isse,íssemos,issem
precisar|нуждаться (precisar de)|precis:o,as,a,amos,am|precis:ei,aste,ou,ámos/amos,aram|precis:ava,avas,ava,ávamos,avam|precisar|precise:,s,,mos,m|precis:asse,asses,asse,ássemos,assem
voltar|возвращаться|volt:o,as,a,amos,am|volt:ei,aste,ou,ámos/amos,aram|volt:ava,avas,ava,ávamos,avam|voltar|volte:,s,,mos,m|volt:asse,asses,asse,ássemos,assem
começar|начинать|começ:o,as,a,amos,am|come:cei,çaste,çou,çámos/çamos,çaram|começ:ava,avas,ava,ávamos,avam|começar|comece:,s,,mos,m|começ:asse,asses,asse,ássemos,assem
conhecer|знать, быть знакомым|conhe:ço,ces,ce,cemos,cem|conhec:i,este,eu,emos,eram|conhec:ia,ias,ia,íamos,iam|conhecer|conheça:,s,,mos,m|conhec:esse,esses,esse,êssemos,essem
perceber|понимать, замечать|perceb:o,es,e,emos,em|perceb:i,este,eu,emos,eram|perceb:ia,ias,ia,íamos,iam|perceber|perceba:,s,,mos,m|perceb:esse,esses,esse,êssemos,essem
pedir|просить, заказывать|pe:ço,des,de,dimos,dem|pedi:,ste,u,mos,ram|ped:ia,ias,ia,íamos,iam|pedir|peça:,s,,mos,m|ped:isse,isses,isse,íssemos,issem
chegar|прибывать|cheg:o,as,a,amos,am|cheg:uei,aste,ou,ámos/amos,aram|cheg:ava,avas,ava,ávamos,avam|chegar|chegue:,s,,mos,m|cheg:asse,asses,asse,ássemos,assem
encontrar|находить, встречать|encontr:o,as,a,amos,am|encontr:ei,aste,ou,ámos/amos,aram|encontr:ava,avas,ava,ávamos,avam|encontrar|encontre:,s,,mos,m|encontr:asse,asses,asse,ássemos,assem
estudar|учиться|estud:o,as,a,amos,am|estud:ei,aste,ou,ámos/amos,aram|estud:ava,avas,ava,ávamos,avam|estudar|estude:,s,,mos,m|estud:asse,asses,asse,ássemos,assem
seguir|следовать, продолжать|s:igo,egues,egue,eguimos,eguem|segui:,ste,u,mos,ram|segu:ia,ias,ia,íamos,iam|seguir|siga:,s,,mos,m|segu:isse,isses,isse,íssemos,issem
jogar|играть (в игры, спорт)|jog:o,as,a,amos,am|jog:uei,aste,ou,ámos/amos,aram|jog:ava,avas,ava,ávamos,avam|jogar|jogue:,s,,mos,m|jog:asse,asses,asse,ássemos,assem
achar|думать, считать|ach:o,as,a,amos,am|ach:ei,aste,ou,ámos/amos,aram|ach:ava,avas,ava,ávamos,avam|achar|ache:,s,,mos,m|ach:asse,asses,asse,ássemos,assem
procurar|искать|procur:o,as,a,amos,am|procur:ei,aste,ou,ámos/amos,aram|procur:ava,avas,ava,ávamos,avam|procurar|procure:,s,,mos,m|procur:asse,asses,asse,ássemos,assem
pagar|платить|pag:o,as,a,amos,am|pag:uei,aste,ou,ámos/amos,aram|pag:ava,avas,ava,ávamos,avam|pagar|pague:,s,,mos,m|pag:asse,asses,asse,ássemos,assem
abrir|открывать|abr:o,es,e,imos,em|abri:,ste,u,mos,ram|abr:ia,ias,ia,íamos,iam|abrir|abra:,s,,mos,m|abr:isse,isses,isse,íssemos,issem
fechar|закрывать|fech:o,as,a,amos,am|fech:ei,aste,ou,ámos/amos,aram|fech:ava,avas,ava,ávamos,avam|fechar|feche:,s,,mos,m|fech:asse,asses,asse,ássemos,assem
perder|терять|per:co,des,de,demos,dem|perd:i,este,eu,emos,eram|perd:ia,ias,ia,íamos,iam|perder|perca:,s,,mos,m|perd:esse,esses,esse,êssemos,essem
esperar|ждать, надеяться|esper:o,as,a,amos,am|esper:ei,aste,ou,ámos/amos,aram|esper:ava,avas,ava,ávamos,avam|esperar|espere:,s,,mos,m|esper:asse,asses,asse,ássemos,assem
olhar|смотреть|olh:o,as,a,amos,am|olh:ei,aste,ou,ámos/amos,aram|olh:ava,avas,ava,ávamos,avam|olhar|olhe:,s,,mos,m|olh:asse,asses,asse,ássemos,assem
ouvir|слышать, слушать|ou:ço,ves,ve,vimos,vem|ouvi:,ste,u,mos,ram|ouv:ia,ias,ia,íamos,iam|ouvir|ouça:,s,,mos,m|ouv:isse,isses,isse,íssemos,issem
aprender|учить, узнавать|aprend:o,es,e,emos,em|aprend:i,este,eu,emos,eram|aprend:ia,ias,ia,íamos,iam|aprender|aprenda:,s,,mos,m|aprend:esse,esses,esse,êssemos,essem
ajudar|помогать|ajud:o,as,a,amos,am|ajud:ei,aste,ou,ámos/amos,aram|ajud:ava,avas,ava,ávamos,avam|ajudar|ajude:,s,,mos,m|ajud:asse,asses,asse,ássemos,assem
viajar|путешествовать|viaj:o,as,a,amos,am|viaj:ei,aste,ou,ámos/amos,aram|viaj:ava,avas,ava,ávamos,avam|viajar|viaje:,s,,mos,m|viaj:asse,asses,asse,ássemos,assem
cozinhar|готовить|cozinh:o,as,a,amos,am|cozinh:ei,aste,ou,ámos/amos,aram|cozinh:ava,avas,ava,ávamos,avam|cozinhar|cozinhe:,s,,mos,m|cozinh:asse,asses,asse,ássemos,assem
preferir|предпочитать|pref:iro,eres,ere,erimos,erem|preferi:,ste,u,mos,ram|prefer:ia,ias,ia,íamos,iam|preferir|prefira:,s,,mos,m|prefer:isse,isses,isse,íssemos,issem
sentir|чувствовать|s:into,entes,ente,entimos,entem|senti:,ste,u,mos,ram|sent:ia,ias,ia,íamos,iam|sentir|sinta:,s,,mos,m|sent:isse,isses,isse,íssemos,issem
trazer|приносить|tra:go,zes,z,zemos,zem|trouxe:,ste,,mos,ram|traz:ia,ias,ia,íamos,iam|trar|traga:,s,,mos,m|troux:esse,esses,esse,éssemos,essem
conduzir|водить машину|conduz:o,es,,imos,em|conduzi:,ste,u,mos,ram|conduz:ia,ias,ia,íamos,iam|conduzir|conduza:,s,,mos,m|conduz:isse,isses,isse,íssemos,issem
cair|падать|ca:io,is,i,ímos,em|ca:í,íste,iu,ímos,íram|caía:,s,,mos,m|cair|caia:,s,,mos,m|caísse:,s,,mos,m
esquecer|забывать|esque:ço,ces,ce,cemos,cem|esquec:i,este,eu,emos,eram|esquec:ia,ias,ia,íamos,iam|esquecer|esqueça:,s,,mos,m|esquec:esse,esses,esse,êssemos,essem
acabar|заканчивать|acab:o,as,a,amos,am|acab:ei,aste,ou,ámos/amos,aram|acab:ava,avas,ava,ávamos,avam|acabar|acabe:,s,,mos,m|acab:asse,asses,asse,ássemos,assem
mudar|менять, меняться|mud:o,as,a,amos,am|mud:ei,aste,ou,ámos/amos,aram|mud:ava,avas,ava,ávamos,avam|mudar|mude:,s,,mos,m|mud:asse,asses,asse,ássemos,assem
tentar|пытаться|tent:o,as,a,amos,am|tent:ei,aste,ou,ámos/amos,aram|tent:ava,avas,ava,ávamos,avam|tentar|tente:,s,,mos,m|tent:asse,asses,asse,ássemos,assem
ficar|оставаться, становиться|fic:o,as,a,amos,am|fi:quei,caste,cou,cámos/camos,caram|fic:ava,avas,ava,ávamos,avam|ficar|fique:,s,,mos,m|fic:asse,asses,asse,ássemos,assem`);
const ptBr = () => me().ptVariant === 'br';
function ptConj(v, t) {
  const i = { pres: 2, perf: 3, impf: 4, subj: 6, subjimp: 7 }[t];
  // falámos в Португалии, falamos в Бразилии: первым показываем свой вариант, принимаем оба
  if (i) return vfUnpack(v[i]).map(f => t === 'perf' && ptBr() ? f.split(' / ').reverse().join(' / ') : f);
  return (t === 'fut' ? ['ei', 'ás', 'á', 'emos', 'ão'] : ['ia', 'ias', 'ia', 'íamos', 'iam']).map(e => v[5] + e);
}
VERB_P.pt = { list: () => PT_VERBS, who: PT_WHO, conj: (v, t) => ptConj(v, t), persons: () => ptBr() ? [0, 2, 3, 4] : [0, 1, 2, 3, 4], show: ['falar', 'comer', 'abrir'], keys: 'ãõáéíúêôç' };
VERB_T.pt = [
  { id: 'pres', lv: 0, n: 'Presente', ru: 'настоящее', why: 'Что бывает обычно или прямо сейчас с «быть», «знать», «хотеть». «Делаю сейчас» в Португалии: estou a fazer, в Бразилии: estou fazendo.' },
  { id: 'perf', lv: 2, n: 'Pretérito perfeito', ru: 'прошедшее: что случилось', why: 'Случилось и закончилось: ontem comi sardinhas. В Португалии пишут falámos с á, чтобы отличать от настоящего falamos; в Бразилии без значка.' },
  { id: 'impf', lv: 2, n: 'Pretérito imperfeito', ru: 'прошедшее: фон и привычки', why: 'Как было раньше: quando era pequeno, vivia no Porto. В Португалии это ещё и вежливая просьба: queria um café.' },
  { id: 'fut', lv: 3, n: 'Futuro', ru: 'будущее', why: 'Чаще на письме и в догадках: será verdade? В разговоре говорят vou + глагол: vou ligar amanhã.' },
  { id: 'cond', lv: 3, n: 'Condicional', ru: 'бы', why: 'Вежливо и «бы»: gostaria de… В разговоре в Португалии его часто заменяет imperfeito: gostava de ir.' },
  { id: 'subj', lv: 3, n: 'Presente do conjuntivo', ru: 'сослагательное', why: 'После желаний, сомнений и talvez: espero que estejas bem, talvez chova. В Бразилии называется subjuntivo.' },
  { id: 'subjimp', lv: 4, n: 'Imperfeito do conjuntivo', ru: 'сослагательное прошедшее', why: 'Нереальные условия: se tivesse tempo, viajava mais.' },
];

/* ---------- Японский ----------
   Лица нет, зато есть группы: 5 (последний слог меняется по ряду), 1 (отпадает る), s (する), k (来る). слово | чтение | группа | перевод */
const JA_VERBS = vfRows(`
する|する|s|делать
行く|いく|5|идти, ехать
食べる|たべる|1|есть
飲む|のむ|5|пить
見る|みる|1|смотреть, видеть
来る|くる|k|приходить
ある|ある|5|быть, иметься (о предметах)
いる|いる|1|быть, находиться (о людях и животных)
話す|はなす|5|говорить
聞く|きく|5|слушать, спрашивать
読む|よむ|5|читать
書く|かく|5|писать
買う|かう|5|покупать
分かる|わかる|5|понимать
帰る|かえる|5|возвращаться домой
寝る|ねる|1|ложиться спать, спать
起きる|おきる|1|вставать, просыпаться
会う|あう|5|встречаться
待つ|まつ|5|ждать
勉強する|べんきょうする|s|учиться, заниматься
働く|はたらく|5|работать
使う|つかう|5|использовать
作る|つくる|5|делать, готовить
言う|いう|5|сказать
思う|おもう|5|думать, считать
入る|はいる|5|входить
出る|でる|1|выходить
開ける|あける|1|открывать
閉める|しめる|1|закрывать
教える|おしえる|1|учить кого-то, рассказывать
覚える|おぼえる|1|запоминать
忘れる|わすれる|1|забывать
休む|やすむ|5|отдыхать
遊ぶ|あそぶ|5|развлекаться, играть
泳ぐ|およぐ|5|плавать
走る|はしる|5|бегать
歩く|あるく|5|ходить пешком
乗る|のる|5|садиться (в транспорт), ехать на
降りる|おりる|1|выходить (из транспорта)
着る|きる|1|надевать
持つ|もつ|5|держать, иметь при себе
取る|とる|5|брать
貸す|かす|5|давать взаймы
借りる|かりる|1|брать взаймы, снимать (жильё)
知る|しる|5|узнавать, знать
住む|すむ|5|жить (где-то)
呼ぶ|よぶ|5|звать
急ぐ|いそぐ|5|торопиться
洗う|あらう|5|мыть
手伝う|てつだう|5|помогать
電話する|でんわする|s|звонить
料理する|りょうりする|s|готовить еду
考える|かんがえる|1|думать, обдумывать
終わる|おわる|5|заканчиваться
始める|はじめる|1|начинать
答える|こたえる|1|отвечать`);
const JA_ROW = { う: 'わいうえお', く: 'かきくけこ', ぐ: 'がぎぐげご', す: 'さしすせそ', つ: 'たちつてと', ぬ: 'なにぬねの', ぶ: 'ばびぶべぼ', む: 'まみむめも', る: 'らりるれろ' };
const JA_TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
// форма = ряд слога для группы 5 + хвост; для группы 1 хвост сразу к основе
const JA_F = { masu: [1, 'ます'], mashita: [1, 'ました'], nai: [0, 'ない'], tai: [1, 'たい'], pot: [3, 'る', 'られる'], vol: [4, 'う', 'よう'], ba: [3, 'ば', 'れば'], pass: [0, 'れる', 'られる'], caus: [0, 'せる', 'させる'] };
const JA_S = { masu: 'します', mashita: 'しました', nai: 'しない', tai: 'したい', pot: 'できる', vol: 'しよう', ba: 'すれば', pass: 'される', caus: 'させる', te: 'して', ta: 'した' };
const JA_K = { masu: '来ます', mashita: '来ました', nai: '来ない', tai: '来たい', pot: '来られる', vol: '来よう', ba: '来れば', pass: '来られる', caus: '来させる', te: '来て', ta: '来た' };
const JA_KR = { masu: 'き', mashita: 'き', nai: 'こ', tai: 'き', pot: 'こ', vol: 'こ', ba: 'く', pass: 'こ', caus: 'こ', te: 'き', ta: 'き' };
const JA_STATE = ['ある', 'いる', '分かる', '知る', '終わる']; // с ними многие формы звучат странно, не тренируем
const jaOk = (v, t) => !JA_STATE.includes(v[0]) || ['masu', 'mashita', 'nai', 'te', 'ta', 'ba'].includes(t);
/* kana: форма каной, иначе с иероглифами */
function jaConj(v, t, kana) {
  const w = v[kana ? 1 : 0], g = v[2], st = w.slice(0, -1), z = w.slice(-1);
  if (g === 's') return w.slice(0, -2) + JA_S[t];
  if (g === 'k') return kana ? JA_K[t].replace('来', JA_KR[t]) : JA_K[t];
  if (t === 'te' || t === 'ta') { const te = g === '1' ? 'て' : v[0] === '行く' ? 'って' : JA_TE[z]; return st + (t === 'te' ? te : te.replace('て', 'た').replace('で', 'だ')); }
  if (v[0] === 'ある' && t === 'nai') return 'ない';
  const [r, tail, tail1] = JA_F[t]; return g === '1' ? st + (tail1 || tail) : st + JA_ROW[z][r] + tail;
}
/* Похожие ошибки: чужая группа, чужой слог ряда, чужое окончание て */
function jaWrong(v, t, kana) {
  const w = v[kana ? 1 : 0], st = w.slice(0, -1), z = w.slice(-1), out = [];
  if (t === 'te' || t === 'ta') ['って', 'んで', 'いて', 'いで', 'して', 'て'].forEach(x => out.push(st + (t === 'te' ? x : x.replace('て', 'た').replace('で', 'だ'))));
  else { const [r, tail, tail1] = JA_F[t]; (JA_ROW[z] || '').split('').forEach((c, i) => { if (i !== r && !(t === 'nai' && i === 3)) out.push(st + c + tail); }); if (tail1 && v[2] !== '1') out.push(w + tail1); if (v[2] === '1' && t !== 'pot') out.push(st + JA_ROW[z][r] + tail); } // 食べれる в речи живёт, ошибкой не считаем
  return v[2] === 's' || v[2] === 'k' ? out.filter(x => !/する$|くる$|来る$/.test(x)) : out;
}
const JA_KANA = 'あa いi うu えe おo かka きki くku けke こko がga ぎgi ぐgu げge ごgo さsa しshi すsu せse そso ざza じji ずzu ぜze ぞzo たta ちchi つtsu てte とto だda でde どdo なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn ぢji づzu ゔvu ぱpa'.split(' ').reduce((a, x) => (a[x[0]] = x.slice(1), a), {});
/* Ромадзи по словам: частицы は, へ, を читаются wa, e, o; катакана и долгота ー тоже понимаются */
const JA_SAY = { は: 'wa', へ: 'e', を: 'o', こんにちは: 'konnichiwa', こんばんは: 'konbanwa' };
function romaji(s) {
  return s.split(' ').map(w => JA_SAY[w] || w.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/(.)([ゃゅょぁぃぅぇぉ])/g, (m, a, b) => {
      const c = (JA_KANA[a] || '').slice(0, -1), v = { ゃ: 'a', ゅ: 'u', ょ: 'o', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o' }[b];
      return 'ゃゅょ'.includes(b) ? (/^(sh|ch|j)$/.test(c) ? c : c + 'y') + v : c + v; })
    .replace(/[ぁ-ん]/g, c => JA_KANA[c] || c).replace(/っ(.)/g, (m, c) => (c === 'c' ? 't' : c) + c).replace(/([aiueo])ー/g, '$1$1')).join(' ');
}
VERB_T.ja = [
  { id: 'masu', lv: 0, n: 'ます', ru: 'вежливо: настоящее и будущее', why: 'Вежливая форма для всех, кто не близкий друг. 飲む → 飲みます (последний слог переходит в ряд «и»), 食べる → 食べます (る отпадает).' },
  { id: 'mashita', lv: 0, n: 'ました', ru: 'вежливо: прошедшее', why: 'То же самое, только ます меняется на ました: 昨日、すしを食べました (вчера я ел суши).' },
  { id: 'te', lv: 1, n: 'て-форма', ru: 'просьбы и связки', why: 'Самая полезная форма: 待ってください (подождите), 食べています (сейчас ем), 起きて、コーヒーを飲む (встаю и пью кофе).' },
  { id: 'nai', lv: 1, n: 'ない-форма', ru: 'отрицание, по-простому', why: 'С друзьями: 行かない (не пойду). Слог переходит в ряд «а», у глаголов на う получается わ: 買う → 買わない.' },
  { id: 'tai', lv: 1, n: 'たい-форма', ru: 'хочу сделать', why: 'Про свои желания: 日本に行きたい (хочу поехать в Японию). Вежливо добавь です.' },
  { id: 'ta', lv: 2, n: 'た-форма', ru: 'прошедшее, по-простому', why: 'Строится точно как て-форма, только て → た, で → だ: 飲んだ. С ことがある значит «бывало»: 食べたことがある.' },
  { id: 'pot', lv: 2, n: 'Потенциальная форма', ru: 'могу, умею', why: '漢字が読める (умею читать иероглифы). В быстрой речи у второй группы ら часто глотают: 食べれる, но на экзамене пиши 食べられる.' },
  { id: 'vol', lv: 2, n: 'Волевая форма', ru: 'давай сделаем', why: 'Предложение другу: 行こう！ (пошли!). С と思う получается план: 休もうと思う (думаю отдохнуть).' },
  { id: 'ba', lv: 3, n: 'ば-форма', ru: 'если', why: 'Условие: 急げば間に合う (если поторопиться, успеем).' },
  { id: 'pass', lv: 3, n: 'Пассив', ru: 'со мной сделали', why: 'Часто про неприятное: 雨に降られた (попал под дождь). У второй группы совпадает с потенциальной формой.' },
  { id: 'caus', lv: 4, n: 'Каузатив', ru: 'заставить или разрешить', why: '子どもに野菜を食べさせる (заставлять ребёнка есть овощи). 休ませてください: разрешите мне взять выходной.' },
];
const JA_GROUP = { 5: 'последний слог меняется', 1: 'る отпадает', s: 'особый глагол する', k: 'особый глагол 来る' };
