"use client";

import { useEffect, useMemo, useState } from "react";

type Word = { word:string; kk:string; zh:string; opposite:string; oppKk:string; oppZh:string; example:string; exampleZh:string; tag:string };

const words: Word[] = [
  {word:"align",kk:"/əˈlaɪn/",zh:"使一致；使對齊",opposite:"misalign",oppKk:"/ˌmɪsəˈlaɪn/",oppZh:"使不一致",example:"Let’s align our hiring plan with the company’s growth goals.",exampleZh:"讓我們使招募計畫與公司的成長目標保持一致。",tag:"HR・策略"},
  {word:"retain",kk:"/rɪˈteɪn/",zh:"留任；保留",opposite:"lose",oppKk:"/luz/",oppZh:"失去",example:"A clear career path helps us retain high-performing employees.",exampleZh:"清楚的職涯路徑有助於留住高績效員工。",tag:"HR・人才"},
  {word:"approve",kk:"/əˈpruv/",zh:"核准；同意",opposite:"reject",oppKk:"/rɪˈdʒɛkt/",oppZh:"拒絕",example:"Please approve the revised headcount request by Friday.",exampleZh:"請在星期五前核准修訂後的人力需求。",tag:"書信・簽核"},
  {word:"clarify",kk:"/ˈklærəˌfaɪ/",zh:"釐清；說明",opposite:"confuse",oppKk:"/kənˈfjuz/",oppZh:"使困惑",example:"Could you clarify which role should be prioritized first?",exampleZh:"可以請你說明應優先處理哪一個職缺嗎？",tag:"書信・溝通"},
  {word:"allocate",kk:"/ˈæləˌkeɪt/",zh:"分配；配置",opposite:"withhold",oppKk:"/wɪðˈhold/",oppZh:"保留不給",example:"We need to allocate more budget to employer branding.",exampleZh:"我們需要分配更多預算給雇主品牌。",tag:"商業・預算"},
  {word:"comply",kk:"/kəmˈplaɪ/",zh:"遵守；符合",opposite:"violate",oppKk:"/ˈvaɪəˌleɪt/",oppZh:"違反",example:"All managers must comply with the updated interview policy.",exampleZh:"所有主管都必須遵守更新後的面試政策。",tag:"HR・制度"},
  {word:"constructive",kk:"/kənˈstrʌktɪv/",zh:"有建設性的",opposite:"destructive",oppKk:"/dɪˈstrʌktɪv/",oppZh:"破壞性的",example:"Please give specific and constructive feedback after the interview.",exampleZh:"請在面試後提供具體且有建設性的回饋。",tag:"管理・回饋"},
  {word:"eligible",kk:"/ˈɛlɪdʒəbəl/",zh:"符合資格的",opposite:"ineligible",oppKk:"/ɪnˈɛlɪdʒəbəl/",oppZh:"不符合資格的",example:"Employees are eligible for the benefit after probation.",exampleZh:"員工通過試用期後即可享有此項福利。",tag:"HR・福利"},
  {word:"proactive",kk:"/proʊˈæktɪv/",zh:"主動積極的",opposite:"reactive",oppKk:"/riˈæktɪv/",oppZh:"被動因應的",example:"We are looking for a proactive HR partner who anticipates issues.",exampleZh:"我們正在尋找能預先察覺問題、主動積極的人資夥伴。",tag:"招募・特質"},
  {word:"tentative",kk:"/ˈtɛntətɪv/",zh:"暫定的",opposite:"definite",oppKk:"/ˈdɛfənɪt/",oppZh:"確定的",example:"The tentative start date is next Monday.",exampleZh:"暫定到職日是下週一。",tag:"書信・時程"},
];

const rootSource = `act|做、行動|proactive|reactive
agri|田地|agriculture|industry
alter|其他、改變|alternative|same
ambi|兩者|ambiguous|clear
ann|年|annual|daily
anthrop|人類|anthropology|zoology
anti|反對|antivirus|virus
aqu|水|aquatic|terrestrial
arch|主要、統治|architect|follower
aud|聽|audible|inaudible
auto|自己|automatic|manual
bene|好|benefit|harm
bi|二|bilingual|monolingual
bio|生命|biography|fiction
brev|短|abbreviate|expand
cap|拿、抓|capture|release
cede|走、讓步|precede|follow
cent|一百|century|moment
chron|時間|chronological|random
circum|環繞|circumstance|center
cit|召喚、移動|excite|calm
civ|公民|civil|uncivil
claim|呼喊、宣稱|proclaim|deny
clud|關閉|include|exclude
cogn|知道|recognize|ignore
com|共同|combine|separate
corp|身體|corporate|personal
cred|相信|credible|unreliable
cur|照顧|secure|endanger
de|向下、離開|decrease|increase
dec|十|decade|instant
dem|人民|democratic|authoritarian
derm|皮膚|dermatology|internal
dict|說|predict|misjudge
duc|引導|introduce|remove
dyna|力量|dynamic|static
eco|家、環境|economy|waste
equ|相等|equitable|unfair
fac|做、製造|facilitate|hinder
fer|攜帶|transfer|retain
fin|結束、界線|finalize|begin
flex|彎曲|flexible|rigid
flu|流動|fluent|halting
form|形狀|transform|preserve
fort|強|fortify|weaken
fract|破裂|fraction|whole
gen|出生、種類|generate|destroy
geo|地球|geography|astronomy
grad|步、程度|gradual|sudden
graph|寫、畫|graphic|textual
grat|感謝、喜悅|gratitude|ingratitude
gress|走|progress|regress
habit|居住、習慣|habitual|unusual
hydr|水|hydrate|dehydrate
hyper|過度|hyperactive|inactive
hypo|不足、下方|hypothermia|overheating
ject|投擲|project|withdraw
jud|判斷|judicial|biased
jur|法律、誓言|jurisdiction|lawlessness
labor|工作|collaborate|compete
leg|法律、選擇|legal|illegal
liber|自由|liberate|confine
loc|地方|allocate|withhold
log|話語、研究|logical|illogical
luc|光|lucid|confusing
man|手|manual|automatic
mand|命令|mandatory|optional
medi|中間|mediate|escalate
mem|記憶|memorize|forget
ment|心智|mental|physical
micro|小|micromanage|delegate
mit|送|submit|withhold
mob|移動|mobile|stationary
mon|警告|monitor|neglect
morph|形狀|transform|preserve
multi|多|multitask|focus
nat|出生|native|foreign
neg|否定|negative|positive
nom|名稱|nominate|dismiss
nov|新|innovative|traditional
numer|數字|numerous|few
oper|工作|cooperate|oppose
opt|選擇|optional|mandatory
ord|順序|coordinate|disorganize
pac|和平|pacify|provoke
path|感受、疾病|empathetic|indifferent
ped|腳、兒童|pedestrian|driver
pel|推動|compel|deter
pend|懸掛、依賴|dependent|independent
phon|聲音|telephone|silence
photo|光|photograph|memory
plac|取悅、放置|complacent|ambitious
plen|滿|plentiful|scarce
plic|折疊|complicate|simplify
port|攜帶|portable|fixed
pos|放置|position|remove
post|之後|postpone|advance
pre|之前|prepare|improvise
press|壓|pressure|relief
prim|第一|primary|secondary
psych|心靈|psychology|physiology
punct|刺、點|punctual|late
quer|尋求、詢問|inquiry|answer
rect|直、正確|correct|incorrect
rupt|破裂|disrupt|stabilize
scrib|寫|describe|omit
sect|切割|section|whole
sens|感覺|sensitive|insensitive
sequ|跟隨|consequence|cause
simil|相似|similar|different
sol|太陽|solar|lunar
solv|鬆開、解決|resolve|complicate
spec|看|inspect|overlook
spir|呼吸|inspire|discourage
sta|站立|stable|unstable
struct|建造|constructive|destructive
sub|在下|subordinate|superior
super|在上、超越|supervise|neglect
syn|共同|synchronize|desynchronize
tele|遠|telework|onsite
temp|時間|temporary|permanent
ten|握、持有|retain|release
terr|土地|territory|ocean
therm|熱|thermal|cold
tract|拉|attract|repel
trans|跨越|transfer|retain
tri|三|trilingual|monolingual
vac|空|vacant|occupied
ven|來|intervene|withdraw
ver|真實|verify|assume
verb|字、話|verbal|nonverbal
vert|轉|convert|preserve
vid|看|evident|hidden
voc|聲音、召喚|advocate|oppose
vol|意願|voluntary|compulsory
uni|一|unify|divide
poly|多|polyglot|monolingual
macro|大|macroeconomics|microeconomics
mal|壞|malfunction|function
mega|巨大|megastore|boutique
meta|超越、改變|metamorphosis|stability
neo|新|neologism|archaism
omni|全部|omnichannel|single-channel
pan|全部|pandemic|local
para|旁邊、超越|parallel|perpendicular
peri|周圍|perimeter|center
proto|最初|prototype|final product
pseudo|假的|pseudonym|real name
retro|向後|retrospective|prospective
semi|一半|semifinal|final
ultra|超越|ultramodern|old-fashioned
infra|下方、基礎|infrastructure|surface
inter|之間|international|domestic
intra|內部|intranet|internet
intro|向內|introvert|extrovert
extra|以外|extraordinary|ordinary
contra|反對|contradict|agree
ex|向外、前任|export|import
en|使成為|enable|disable
dis|分離、否定|disagree|agree
re|再次、向後|review|overlook
pro|向前、贊成|promote|demote`;

const roots = rootSource.split("\n").map((r,i)=>{const [root,meaning,word,opposite]=r.split("|");return {id:i+1,root,meaning,word,opposite}});

const quotes = [
  ["Small progress is still progress.","微小的進步，依然是進步。"],
  ["You do not have to be perfect to make progress.","你不必完美，也能持續前進。"],
  ["Consistency turns effort into ability.","持續投入，會把努力變成能力。"],
  ["Your future is built by what you practice today.","你的未來，來自今天反覆練習的事。"],
  ["Be proud of how far you have come.","別忘了為自己已走過的路感到驕傲。"],
];

function Speaker({text,label="播放美式發音"}:{text:string,label?:string}){
  const [playing,setPlaying]=useState(false);
  const speak=(e:React.MouseEvent)=>{e.stopPropagation();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-US";u.rate=.82;u.onstart=()=>setPlaying(true);u.onend=()=>setPlaying(false);u.onerror=()=>setPlaying(false);speechSynthesis.speak(u)};
  return <button className={`speaker ${playing?"playing":""}`} onClick={speak} aria-label={`${label}：${text}`}><span>◖))</span></button>
}

export default function Home(){
  const [tab,setTab]=useState<"today"|"roots"|"quote">("today");
  const [index,setIndex]=useState(0);
  const [learned,setLearned]=useState<number[]>([]);
  const [query,setQuery]=useState("");
  useEffect(()=>{const saved=localStorage.getItem("english-learned");if(saved)setLearned(JSON.parse(saved))},[]);
  const mark=()=>{const next=learned.includes(index)?learned.filter(x=>x!==index):[...learned,index];setLearned(next);localStorage.setItem("english-learned",JSON.stringify(next))};
  const w=words[index];
  const quote=quotes[new Date().getDate()%quotes.length];
  const filtered=useMemo(()=>roots.filter(r=>`${r.root}${r.meaning}${r.word}${r.opposite}`.toLowerCase().includes(query.toLowerCase())),[query]);
  return <main>
    <header><div className="brand"><span className="logo">A</span><div><h1>每日英文<span>力</span></h1><p>Daily English Power</p></div></div><div className="streak"><span>◆</span><div>連續學習<strong>7</strong>天</div></div></header>
    <nav aria-label="主要學習區">
      <button className={tab==="today"?"active":""} onClick={()=>setTab("today")}><i>◎</i> 今日 10 字</button>
      <button className={tab==="roots"?"active":""} onClick={()=>setTab("roots")}><i>▤</i> 字根庫 <b>{roots.length}+</b></button>
      <button className={tab==="quote"?"active":""} onClick={()=>setTab("quote")}><i>◇</i> 每日一句</button>
    </nav>

    {tab==="today"&&<section className="dashboard">
      <div className="leftcol">
        <article className="progress card"><div><span>今日進度</span><strong>{learned.length}<small>/ 10</small></strong></div><div className="bar"><i style={{width:`${learned.length*10}%`}}/></div><em>完成 {learned.length*10}%</em></article>
        <article className="wordcard card">
          <div className="wordtop"><span className="orb">{w.word[0].toUpperCase()}</span><div className="wordtitle"><small>{w.tag}</small><div><button className="speaktext" onClick={()=>speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(w.word),{lang:"en-US"}))}>{w.word}</button><Speaker text={w.word}/></div><p>{w.kk}</p></div><span className="counter">{index+1} / 10</span></div>
          <div className="info"><label>中文意思</label><p>{w.zh}</p></div>
          <div className="info purple"><label>反義詞</label><p><button className="speaktext small" onClick={()=>{const u=new SpeechSynthesisUtterance(w.opposite);u.lang="en-US";speechSynthesis.speak(u)}}>{w.opposite}</button> <small>{w.oppKk}・{w.oppZh}</small></p><Speaker text={w.opposite}/></div>
          <div className="info example"><label>商業例句</label><div><button className="sentence" onClick={()=>{const u=new SpeechSynthesisUtterance(w.example);u.lang="en-US";u.rate=.82;speechSynthesis.speak(u)}}>{w.example}</button><small>{w.exampleZh}</small></div><Speaker text={w.example}/></div>
          <div className="wordactions"><button onClick={()=>setIndex((index+9)%10)}>← 上一個</button><button className={`learn ${learned.includes(index)?"done":""}`} onClick={mark}>{learned.includes(index)?"✓ 已學會":"標記為已學會"}</button><button onClick={()=>setIndex((index+1)%10)}>下一個 →</button></div>
          <div className="dots">{words.map((_,i)=><button key={i} onClick={()=>setIndex(i)} className={`${i===index?"current":""} ${learned.includes(i)?"done":""}`} aria-label={`第 ${i+1} 個單字`}/>)}</div>
        </article>
      </div>
      <QuoteCard quote={quote}/>
    </section>}

    {tab==="roots"&&<section className="rootswrap"><div className="sectionhead"><div><p>WORD ROOT LAB</p><h2>用字根建立單字網絡</h2><span>從最常用字根出發，連結工作、生活與旅遊情境。</span></div><div className="rootcount"><strong>{roots.length}</strong><small>個常用字根</small></div></div><div className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋字根、意思、單字或反義詞…"/><em>{filtered.length} 組結果</em></div><div className="rootgrid">{filtered.map(r=><article className="rootcard" key={r.id}><div className="rootno">{String(r.id).padStart(3,"0")}</div><h3>{r.root}</h3><p>{r.meaning}</p><div><span>延伸單字</span><button onClick={()=>{const u=new SpeechSynthesisUtterance(r.word);u.lang="en-US";speechSynthesis.speak(u)}}>{r.word} <b>◖))</b></button></div><div className="opp"><span>常見反義詞</span><button onClick={()=>{const u=new SpeechSynthesisUtterance(r.opposite);u.lang="en-US";speechSynthesis.speak(u)}}>{r.opposite} <b>◖))</b></button></div></article>)}</div></section>}
    {tab==="quote"&&<section className="quotePage"><QuoteCard quote={quote}/><div className="quoteNote"><p>DAILY MINDSET</p><h2>每天帶走一句，讓英文成為你的內在語言。</h2><span>點擊英文句子或發音鍵，跟著美式發音朗讀三次。</span><div><b>01</b> 聽一次 <i/> <b>02</b> 跟讀兩次 <i/> <b>03</b> 不看文字說一次</div></div></section>}
  </main>
}

function QuoteCard({quote}:{quote:string[]}){return <article className="quotecard card"><div className="stars"/><p className="eyebrow">“　今日一句</p><button className="bigquote" onClick={()=>{const u=new SpeechSynthesisUtterance(quote[0]);u.lang="en-US";u.rate=.8;speechSynthesis.speak(u)}}>{quote[0]}</button><div className="glowline"/><p className="translation">{quote[1]}</p><Speaker text={quote[0]}/><small>點擊句子即可播放美式發音</small></article>}
