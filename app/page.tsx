"use client";
/* eslint-disable react-hooks/set-state-in-effect, react-hooks/purity */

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

const extraWordSets: Word[][] = [
  [
    {word:"coordinate",kk:"/koʊˈɔrdəˌneɪt/",zh:"協調；統籌",opposite:"disorganize",oppKk:"/dɪsˈɔrɡəˌnaɪz/",oppZh:"使混亂",example:"I will coordinate the interview schedule with all hiring managers.",exampleZh:"我會與所有用人主管協調面試時程。",tag:"工作・協作"},
    {word:"prioritize",kk:"/praɪˈɔrəˌtaɪz/",zh:"排定優先順序",opposite:"neglect",oppKk:"/nɪˈɡlɛkt/",oppZh:"忽視",example:"We should prioritize the roles that affect daily operations.",exampleZh:"我們應優先處理會影響日常營運的職缺。",tag:"管理・執行"},
    {word:"implement",kk:"/ˈɪmpləˌmɛnt/",zh:"實施；執行",opposite:"abandon",oppKk:"/əˈbændən/",oppZh:"放棄",example:"The team will implement the new onboarding process next month.",exampleZh:"團隊將於下個月實施新的入職流程。",tag:"工作・專案"},
    {word:"resolve",kk:"/rɪˈzɑlv/",zh:"解決；處理",opposite:"complicate",oppKk:"/ˈkɑmpləˌkeɪt/",oppZh:"使複雜化",example:"Let’s resolve the attendance issue before the payroll deadline.",exampleZh:"讓我們在薪資截止日前解決出勤問題。",tag:"管理・問題"},
    {word:"negotiate",kk:"/nɪˈɡoʊʃiˌeɪt/",zh:"協商；談判",opposite:"dictate",oppKk:"/ˈdɪkˌteɪt/",oppZh:"強行決定",example:"HR negotiated a start date that worked for both sides.",exampleZh:"人資協商出一個雙方都適合的到職日。",tag:"HR・溝通"},
    {word:"confidential",kk:"/ˌkɑnfəˈdɛnʃəl/",zh:"機密的；保密的",opposite:"public",oppKk:"/ˈpʌblɪk/",oppZh:"公開的",example:"Employee salary information must remain confidential.",exampleZh:"員工薪資資料必須保密。",tag:"HR・制度"},
    {word:"sustainable",kk:"/səˈsteɪnəbəl/",zh:"可持續的",opposite:"unsustainable",oppKk:"/ˌʌnsəˈsteɪnəbəl/",oppZh:"不可持續的",example:"We need a sustainable workload for the administrative team.",exampleZh:"我們需要為行政團隊安排可持續的工作量。",tag:"管理・資源"},
    {word:"accurate",kk:"/ˈækjərət/",zh:"準確的",opposite:"inaccurate",oppKk:"/ɪnˈækjərət/",oppZh:"不準確的",example:"Please make sure the employee records are accurate.",exampleZh:"請確認員工資料正確無誤。",tag:"工作・品質"},
    {word:"efficient",kk:"/ɪˈfɪʃənt/",zh:"有效率的",opposite:"inefficient",oppKk:"/ˌɪnɪˈfɪʃənt/",oppZh:"沒有效率的",example:"The new form makes the approval process more efficient.",exampleZh:"新表單讓簽核流程更有效率。",tag:"工作・流程"},
    {word:"accountable",kk:"/əˈkaʊntəbəl/",zh:"負有責任的",opposite:"irresponsible",oppKk:"/ˌɪrɪˈspɑnsəbəl/",oppZh:"不負責任的",example:"Each manager is accountable for completing the evaluation.",exampleZh:"每位主管都有責任完成評估。",tag:"管理・責任"},
  ],
  [
    {word:"assess",kk:"/əˈsɛs/",zh:"評估",opposite:"ignore",oppKk:"/ɪɡˈnɔr/",oppZh:"忽略",example:"We assess candidates against the same core criteria.",exampleZh:"我們依照相同的核心標準評估候選人。",tag:"HR・評估"},
    {word:"delegate",kk:"/ˈdɛləˌɡeɪt/",zh:"授權；分派",opposite:"micromanage",oppKk:"/ˈmaɪkroʊˌmænɪdʒ/",oppZh:"微觀管理",example:"Good leaders delegate tasks with clear expectations.",exampleZh:"好的主管會在期待清楚的情況下分派任務。",tag:"管理・領導"},
    {word:"facilitate",kk:"/fəˈsɪləˌteɪt/",zh:"促進；協助進行",opposite:"hinder",oppKk:"/ˈhɪndər/",oppZh:"阻礙",example:"Toni will facilitate the handover meeting on Thursday.",exampleZh:"Toni 將協助主持週四的交接會議。",tag:"工作・會議"},
    {word:"anticipate",kk:"/ænˈtɪsəˌpeɪt/",zh:"預期；預先察覺",opposite:"overlook",oppKk:"/ˌoʊvərˈlʊk/",oppZh:"忽略",example:"We should anticipate staffing risks before the busy season.",exampleZh:"我們應在旺季前預先察覺人力風險。",tag:"HR・規劃"},
    {word:"streamline",kk:"/ˈstrimˌlaɪn/",zh:"精簡；使有效率",opposite:"complicate",oppKk:"/ˈkɑmpləˌkeɪt/",oppZh:"使複雜化",example:"The updated workflow will streamline leave applications.",exampleZh:"更新後的流程將精簡請假申請。",tag:"工作・流程"},
    {word:"transparent",kk:"/trænsˈpɛrənt/",zh:"透明的；公開清楚的",opposite:"opaque",oppKk:"/oʊˈpeɪk/",oppZh:"不透明的",example:"A transparent promotion process builds employee trust.",exampleZh:"透明的升遷流程能建立員工信任。",tag:"HR・制度"},
    {word:"consistent",kk:"/kənˈsɪstənt/",zh:"一致的；持續穩定的",opposite:"inconsistent",oppKk:"/ˌɪnkənˈsɪstənt/",oppZh:"不一致的",example:"Managers should apply the policy in a consistent way.",exampleZh:"主管應以一致的方式適用政策。",tag:"管理・標準"},
    {word:"feasible",kk:"/ˈfizəbəl/",zh:"可行的",opposite:"impractical",oppKk:"/ɪmˈpræktɪkəl/",oppZh:"不切實際的",example:"We need to confirm whether the proposed timeline is feasible.",exampleZh:"我們需要確認提議的時程是否可行。",tag:"工作・規劃"},
    {word:"adapt",kk:"/əˈdæpt/",zh:"適應；調整",opposite:"resist",oppKk:"/rɪˈzɪst/",oppZh:"抗拒",example:"The team adapted quickly to the new hybrid schedule.",exampleZh:"團隊很快適應了新的混合辦公安排。",tag:"工作・變動"},
    {word:"reinforce",kk:"/ˌriɪnˈfɔrs/",zh:"強化；加強",opposite:"weaken",oppKk:"/ˈwikən/",oppZh:"削弱",example:"Regular feedback reinforces the behaviors we expect.",exampleZh:"定期回饋能強化我們所期待的行為。",tag:"管理・回饋"},
  ],
];

const wordSets = [words, ...extraWordSets];
const localDateKey = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const dailySetIndex = () => Math.floor(new Date(`${localDateKey()}T00:00:00`).getTime()/86400000) % wordSets.length;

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

const dailyRoots = [
  {root:"spect / spec",meaning:"看（look）",items:[
    ["inspect","檢查；視察","overlook","忽略；漏看","We inspect every application before sending it to the hiring manager.","我們會先檢查每份履歷，再交給用人主管。"],
    ["respect","尊重","disrespect","不尊重","Good managers respect different working styles.","好的主管會尊重不同的工作方式。"],
    ["prospect","前景；潛在對象","dead end","沒有前景的局面","The candidate has strong prospects for long-term growth.","這位候選人具有良好的長期發展前景。"],
    ["perspective","觀點；視角","bias","偏見；偏頗","Let’s consider the issue from the employee’s perspective.","讓我們從員工的角度思考這個問題。"],
    ["suspect","懷疑","trust","信任","We suspect the delay was caused by incomplete information.","我們懷疑延誤是由資料不完整造成的。"],
  ]},
  {root:"tract",meaning:"拉；牽引（pull）",items:[
    ["attract","吸引","repel","排斥","A clear job description helps attract qualified candidates.","清楚的職務說明有助於吸引合格候選人。"],
    ["distract","使分心","focus","專注","Turn off notifications if they distract you from deep work.","如果通知會讓你分心，進行深度工作時就把它關掉。"],
    ["contract","合約","termination","終止；解約","Please review the employment contract before signing it.","簽署前請先審閱聘僱合約。"],
    ["extract","提取；摘錄","insert","插入","We extracted the key skills from the interview notes.","我們從面試紀錄中提取了關鍵技能。"],
    ["retract","撤回","confirm","確認","The company retracted the earlier announcement.","公司撤回了先前的公告。"],
  ]},
  {root:"port",meaning:"帶；運送（carry）",items:[
    ["support","支持；支援","oppose","反對","HR will support managers during the transition.","人資會在轉換期間支援各主管。"],
    ["transport","運送；交通","retain","保留","Public transport is convenient in this city.","這座城市的大眾運輸很方便。"],
    ["portable","便於攜帶的","fixed","固定的","This portable charger is useful when traveling.","這款行動電源在旅行時很實用。"],
    ["import","進口；匯入","export","出口；匯出","You can import the candidate list into the system.","你可以把候選人名單匯入系統。"],
    ["report","報告；回報","conceal","隱瞞","Please report any attendance issue to HR.","如有任何出勤問題，請向人資回報。"],
  ]},
  {root:"form",meaning:"形狀；形成（shape）",items:[
    ["transform","轉型；改變","preserve","維持；保存","AI can transform how we screen résumés.","AI 可以改變我們篩選履歷的方式。"],
    ["inform","通知；告知","withhold","隱瞞；保留不說","Please inform the candidate of the interview result.","請通知候選人面試結果。"],
    ["reform","改革；改進","maintain","維持原狀","The company plans to reform its performance system.","公司計畫改革績效制度。"],
    ["conform","遵守；符合","deviate","偏離","All documents must conform to the new format.","所有文件都必須符合新格式。"],
    ["uniform","一致的；制服","varied","多樣的","We need a uniform process across all departments.","我們需要一套適用所有部門的一致流程。"],
  ]},
  {root:"mit / miss",meaning:"送；放出（send）",items:[
    ["submit","提交","withhold","扣留；不提交","Please submit the evaluation form by Friday.","請在星期五前提交評估表。"],
    ["commit","承諾；投入","withdraw","退出；撤回","We are committed to improving the candidate experience.","我們致力於改善候選人體驗。"],
    ["permit","允許；許可","prohibit","禁止","The policy permits employees to work remotely once a week.","此政策允許員工每週遠端工作一次。"],
    ["transmit","傳送；傳播","block","阻擋","The system securely transmits employee data.","系統會安全地傳送員工資料。"],
    ["omit","省略；遺漏","include","包含","Do not omit specific examples from your feedback.","回饋中不要省略具體事例。"],
  ]},
];

function Speaker({text,label="播放美式發音"}:{text:string,label?:string}){
  const [playing,setPlaying]=useState(false);
  const speak=(e:React.MouseEvent)=>{e.preventDefault();e.stopPropagation();speakNow(text,()=>setPlaying(true),()=>setPlaying(false))};
  return <button className={`speaker ${playing?"playing":""}`} onClick={speak} aria-label={`${label}：${text}`}><span>◖))</span></button>
}

export default function Home(){
  const [tab,setTab]=useState<"today"|"roots"|"quiz">("today");
  const [index,setIndex]=useState(0);
  const [learned,setLearned]=useState<number[]>([]);
  const [query,setQuery]=useState("");
  const todayWords=wordSets[dailySetIndex()];
  const learnedKey=`english-learned-${localDateKey()}`;
  useEffect(()=>{const saved=localStorage.getItem(learnedKey);setLearned(saved?JSON.parse(saved):[]);setIndex(0)},[learnedKey]);
  const mark=()=>{const next=learned.includes(index)?learned.filter(x=>x!==index):[...learned,index];setLearned(next);localStorage.setItem(learnedKey,JSON.stringify(next))};
  const w=todayWords[index];
  const quote=quotes[new Date().getDate()%quotes.length];
  const dailyRoot=dailyRoots[new Date().getDate()%dailyRoots.length];
  const filtered=useMemo(()=>roots.filter(r=>`${r.root}${r.meaning}${r.word}${r.opposite}`.toLowerCase().includes(query.toLowerCase())),[query]);
  return <main>
    <header><div className="brand"><span className="logo">A</span><div><h1>每日英文<span>力</span></h1><p>Daily English Power</p></div></div><div className="streak"><span>◆</span><div>連續學習<strong>7</strong>天</div></div></header>
    <nav aria-label="主要學習區">
      <button className={tab==="today"?"active":""} onClick={()=>setTab("today")}><i>◎</i> 今日 10 字</button>
      <button className={tab==="roots"?"active":""} onClick={()=>setTab("roots")}><i>▤</i> 字根庫 <b>{roots.length}+</b></button>
      <button className={tab==="quiz"?"active":""} onClick={()=>setTab("quiz")}><i>◇</i> 單字測驗</button>
    </nav>

    {tab==="today"&&<section className="dashboard">
      <div className="leftcol">
        <article className="progress card"><div><span>今日進度</span><strong>{learned.length}<small>/ 10</small></strong></div><div className="bar"><i style={{width:`${learned.length*10}%`}}/></div><em>完成 {learned.length*10}%</em></article>
        <article className="wordcard card">
          <div className="wordtop"><span className="orb">{w.word[0].toUpperCase()}</span><div className="wordtitle"><small>{w.tag}</small><div><button className="speaktext" onClick={()=>speakNow(w.word)}>{w.word}</button><Speaker text={w.word}/></div><p>{w.kk}</p></div><span className="counter">{index+1} / 10</span></div>
          <div className="info"><label>中文意思</label><p>{w.zh}</p></div>
          <div className="info purple"><label>反義詞</label><p><button className="speaktext small" onClick={()=>speakNow(w.opposite)}>{w.opposite}</button> <small>{w.oppKk}・{w.oppZh}</small></p><Speaker text={w.opposite}/></div>
          <div className="info example"><label>商業例句</label><div><button className="sentence" onClick={()=>speakNow(w.example)}>{w.example}</button><small>{w.exampleZh}</small></div><Speaker text={w.example}/></div>
          <div className="wordactions"><button onClick={()=>setIndex((index+9)%10)}>← 上一個</button><button className={`learn ${learned.includes(index)?"done":""}`} onClick={mark}>{learned.includes(index)?"✓ 已學會":"標記為已學會"}</button><button onClick={()=>setIndex((index+1)%10)}>下一個 →</button></div>
          <div className="dots">{todayWords.map((_,i)=><button key={i} onClick={()=>setIndex(i)} className={`${i===index?"current":""} ${learned.includes(i)?"done":""}`} aria-label={`第 ${i+1} 個單字`}/>)}</div>
        </article>
      </div>
      <QuoteCard quote={quote}/>
    </section>}

    {tab==="roots"&&<section className="rootswrap"><div className="sectionhead"><div><p>WORD ROOT LAB</p><h2>用字根建立單字網絡</h2><span>每天深入 1 個常用字根，再探索完整字根庫。</span></div><div className="rootcount"><strong>{roots.length}</strong><small>個常用字根</small></div></div>
      <article className="dailyroot"><div className="dailyrootHead"><div><small>DAILY ROOT・今日字根</small><h2>{dailyRoot.root}</h2><p>{dailyRoot.meaning}</p></div><span>5 WORDS</span></div><div className="dailywords">{dailyRoot.items.map((item,i)=><div className="dailyword" key={item[0]}><div className="rank">0{i+1}</div><div className="term"><button onClick={()=>speakNow(item[0])}>{item[0]} <b>◖))</b></button><span>{item[1]}</span></div><div className="versus"><small>常見反義詞</small><button onClick={()=>speakNow(item[2])}>{item[2]} <b>◖))</b></button><span>{item[3]}</span></div><div className="rootexample"><button onClick={()=>speakNow(item[4])}>{item[4]} <b>◖))</b></button><span>{item[5]}</span></div></div>)}</div></article>
      <div className="libraryTitle"><div><small>COMPLETE LIBRARY</small><h3>完整字根庫</h3></div><p>延伸字、中文、反義詞與例句</p></div><div className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋字根、意思、單字或反義詞…"/><em>{filtered.length} 組結果</em></div><div className="rootgrid">{filtered.map(r=><article className="rootcard" key={r.id}><div className="rootno">{String(r.id).padStart(3,"0")}</div><h3>{r.root}</h3><p>{r.meaning}</p><div><span>延伸單字</span><button onClick={()=>speakNow(r.word)}>{r.word} <b>◖))</b></button></div><p className="wordZh"><b>中文：</b>{r.meaning}的相關用語</p><div className="opp"><span>常見反義詞</span><button onClick={()=>speakNow(r.opposite)}>{r.opposite} <b>◖))</b></button></div><p className="wordZh"><b>中文：</b>與「{r.meaning}」相反或對比的概念</p><div className="libraryExample"><span>例句</span><button onClick={()=>speakNow(`The key contrast is between ${r.word} and ${r.opposite}.`)}>The key contrast is between {r.word} and {r.opposite}. <b>◖))</b></button><small>關鍵差異在於 {r.word} 與 {r.opposite} 之間的對比。</small></div></article>)}</div></section>}
    {tab==="quiz"&&<Quiz words={todayWords}/>}
  </main>
}

let activeUtterance: SpeechSynthesisUtterance | null = null;
function speakNow(text:string,onStart?:()=>void,onFinish?:()=>void){
  if(typeof window==="undefined"||!("speechSynthesis" in window))return;
  const synth=window.speechSynthesis;
  synth.cancel();
  synth.resume();
  const u=new SpeechSynthesisUtterance(text);
  activeUtterance=u;
  u.lang="en-US";
  u.rate=.82;
  const voices=synth.getVoices();
  u.voice=voices.find(v=>v.lang==="en-US"&&/Samantha|Google|Microsoft|English/i.test(v.name))||voices.find(v=>v.lang.startsWith("en-US"))||voices.find(v=>v.lang.startsWith("en"))||null;
  u.onstart=()=>onStart?.();
  const finish=()=>{onFinish?.();if(activeUtterance===u)activeUtterance=null};
  u.onend=finish;
  u.onerror=finish;
  synth.speak(u);
}

function playResultSound(correct:boolean){
  const AudioCtx=window.AudioContext||(window as typeof window & {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
  const ctx=new AudioCtx();
  const tone=(frequency:number,start:number,duration:number,type:OscillatorType="sine",volume=.16)=>{const osc=ctx.createOscillator();const gain=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(frequency,ctx.currentTime+start);gain.gain.setValueAtTime(volume,ctx.currentTime+start);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+start+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start(ctx.currentTime+start);osc.stop(ctx.currentTime+start+duration)};
  if(correct){tone(880,0,.16,"sine",.18);tone(1320,.12,.34,"sine",.15)}
  else{tone(190,0,.18,"square",.1);tone(135,.18,.28,"square",.09)}
  setTimeout(()=>ctx.close(),800);
}

function Quiz({words}:{words:Word[]}){
  const [mode,setMode]=useState<"read"|"listen">("read");
  const [queue,setQueue]=useState<Word[]>([]);
  const [ready,setReady]=useState(false);
  const [picked,setPicked]=useState<string|null>(null);
  const [score,setScore]=useState(0);
  const [completed,setCompleted]=useState(0);
  const intervals=[3,7,14,30,60,90,180];
  useEffect(()=>{const raw=localStorage.getItem("english-srs");const records:Record<string,{level:number;nextReview:number}> = raw?JSON.parse(raw):{};const now=Date.now();setQueue(words.filter(w=>!records[w.word]||records[w.word].nextReview<=now));setReady(true)},[]);
  const target=queue[0];
  if(!ready)return <section className="quizPage"><article className="quizCard card"><p>正在準備今日測驗…</p></article></section>;
  if(!target)return <section className="quizPage"><div className="quizIntro"><p>SPACED REPETITION</p><h2>今天的複習完成了</h2><span>答對的單字已排入間隔複習，不會在今天重複出現。</span></div><article className="quizCard card completeCard"><div className="completeIcon">✓</div><h3>本輪單字全部完成</h3><p>系統將依學習階段，在 3、7、14、30、60 天後安排複習。</p><strong>今天答對 {score} 題</strong></article></section>;
  const targetIndex=words.findIndex(w=>w.word===target.word);
  const options=[target,...[1,3,6].map(n=>words[(targetIndex+n)%words.length])].sort((a,b)=>a.zh.localeCompare(b.zh));
  const choose=(zh:string)=>{if(picked)return;setPicked(zh);const correct=zh===target.zh;playResultSound(correct);if(correct){setScore(s=>s+1);const raw=localStorage.getItem("english-srs");const records:Record<string,{level:number;nextReview:number}> = raw?JSON.parse(raw):{};const level=Math.min((records[target.word]?.level??0)+1,intervals.length);const days=intervals[level-1];records[target.word]={level,nextReview:Date.now()+days*86400000};localStorage.setItem("english-srs",JSON.stringify(records))}};
  const next=()=>{const correct=picked===target.zh;setQueue(current=>correct?current.slice(1):[...current.slice(1),current[0]]);if(correct)setCompleted(c=>c+1);setPicked(null);setTimeout(()=>{const nextWord=correct?queue[1]:queue[1]??queue[0];if(mode==="listen"&&nextWord)speakNow(nextWord.word)},120)};
  const switchMode=(m:"read"|"listen")=>{setMode(m);setPicked(null);if(m==="listen")setTimeout(()=>speakNow(target.word),100)};
  return <section className="quizPage"><div className="quizIntro"><p>SPACED REPETITION</p><h2>今日單字測驗</h2><span>答對後依序在 3、7、14、30、60 天後複習；答錯的單字會留在本輪再次出現。</span><div className="modeSwitch"><button className={mode==="read"?"active":""} onClick={()=>switchMode("read")}>英文選中文</button><button className={mode==="listen"?"active":""} onClick={()=>switchMode("listen")}>聽英文選中文</button></div><div className="srsHint"><b>{queue.length}</b><span>今日待完成</span><i/><b>{completed}</b><span>本輪已完成</span></div></div><article className="quizCard card"><div className="quizTop"><span>REMAINING {queue.length}</span><strong>答對 {score} 題</strong></div>{mode==="read"?<button className="quizWord" onClick={()=>speakNow(target.word)}>{target.word}<small>{target.kk}　◖))</small></button>:<div className="listenPrompt"><button onClick={()=>speakNow(target.word)}>◖))</button><h3>點擊播放英文單字</h3><p>仔細聽，再選出正確中文意思</p></div>}<div className="quizOptions">{options.map((o,i)=>{const correct=o.zh===target.zh;const cls=picked?(correct?"correct":picked===o.zh?"wrong":""):"";return <button key={o.word} className={cls} onClick={()=>choose(o.zh)}><b>{String.fromCharCode(65+i)}</b><span>{o.zh}</span>{picked&&correct&&<em>✓</em>}</button>})}</div>{picked&&<div className={`feedback ${picked===target.zh?"ok":"no"}`}><div><strong>{picked===target.zh?"叮！答對了":"咕咕！答錯了"}</strong><span>{picked===target.zh?"已排入下一階段複習":"這個單字稍後會再出現"}・{target.word} = {target.zh}</span></div><button onClick={next}>下一題 →</button></div>}</article></section>
}

function QuoteCard({quote}:{quote:string[]}){return <article className="quotecard card"><div className="stars"/><p className="eyebrow">“　今日一句</p><button className="bigquote" onClick={()=>speakNow(quote[0])}>{quote[0]}</button><div className="glowline"/><p className="translation">{quote[1]}</p><Speaker text={quote[0]}/><small>點擊句子即可播放美式發音</small></article>}
