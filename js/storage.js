import {questions, people, exhibits, facts, events, chapters} from '../data/history.js';
export const SAVE_KEY = 'monkh-khokh-tenger-v1';
export const SAVE_VERSION = 2;
const integer = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
const ids = (value, allowed) => [...new Set(Array.isArray(value) ? value.filter(id => allowed.includes(id)) : [])];
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const lessonDefault = () => ({stage:0,question:0,answers:0,attempts:[],solved:false,activity:null,order:null,reasoning:{evidence:[],conclusions:[],reflection:'',revealed:false}});
export const emptyLessons = () => Array.from({length:6}, lessonDefault);
function validActivity(snapshot,type){
  if(!object(snapshot)||snapshot.version!==1||snapshot.type!==type||!object(snapshot.state)||!object(snapshot.questions)||!Array.isArray(snapshot.attempts))return false;
  for(const q of Object.values(snapshot.questions))if(!object(q)||!Array.isArray(q.order)||!q.order.length||q.order.some(i=>!integer(i,3))||!Array.isArray(q.attempts)||q.attempts.some(i=>!q.order.includes(i)))return false;
  const s=snapshot.state,permutation=(list,allowed)=>Array.isArray(list)&&list.length===allowed.length&&ids(list,allowed).length===allowed.length;
  if(type==='people')return Array.isArray(s.targets)&&s.targets.length===3&&s.targets.every(id=>people.some(p=>p.id===id))&&permutation(s.choices,s.targets)&&object(s.selections)&&object(s.invalid)&&object(s.opened);
  if(type==='assembly')return Array.isArray(s.heard)&&s.heard.every(i=>integer(i,2))&&permutation(s.order,[0,1,2]);
  if(type==='decimal')return integer(s.stage,3)&&Array.isArray(s.placed)&&s.placed.every(i=>integer(i,9))&&(s.selected===null||integer(s.selected,9));
  if(type==='trade')return integer(s.current,2)&&Number.isFinite(s.distance)&&['silk','porcelain'].includes(s.cargo);
  if(type==='timeline')return Array.isArray(s.order)&&s.order.length===8&&new Set(s.order).size===8&&s.order.every(t=>events.some(e=>e.title===t));
  return type==='map'&&Number.isInteger(s.year)&&s.year>=1180&&s.year<=1206;
}
export function normalizeSave(raw, defaults) {
  if (!object(raw) || !Array.isArray(raw.completed) || (raw.version != null && raw.version !== 1 && raw.version !== SAVE_VERSION)) throw new Error('Unsupported save');
  const result = defaults();
  result.version = SAVE_VERSION;
  result.chapter = integer(raw.chapter,5) ? raw.chapter : 0;
  for (const key of ['completed','activities']) result[key] = ids(raw[key], [0,1,2,3,4,5]);
  result.discovered = ids(raw.discovered,[0,1,2,3,4,5,6]);
  result.facts = ids(raw.facts,facts.map(x=>x.id));
  result.collected = ids(raw.collected,exhibits.map(x=>x.id));
  result.studied = ids(raw.studied,people.map(x=>x.id));
  result.sourceReads = ids(raw.sourceReads,raw.sourceReads?.filter?.(x=>typeof x==='string')??[]);
  result.mistakes = ids(raw.mistakes,questions.map((_,i)=>i));
  result.revised = ids(raw.revised,questions.map((_,i)=>i));
  if (object(raw.position) && Number.isFinite(raw.position.x) && Number.isFinite(raw.position.z)) {
    result.position={x:raw.position.x,z:raw.position.z,discovered:result.discovered};
    if(integer(raw.position.objective,6)) result.position.objective=raw.position.objective;
    if(object(raw.position.camera)) result.position.camera=Object.fromEntries(Object.entries(raw.position.camera).filter(([key,v])=>['yaw','pitch','distance','heading'].includes(key)&&Number.isFinite(v)||key==='mounted'&&typeof v==='boolean'));
    if(object(raw.position.gallery)) result.position.gallery=raw.position.gallery;
  }
  const settings=object(raw.settings)?raw.settings:{};
  for(const [key,value] of Object.entries(result.settings)) {
    if(typeof value==='boolean'&&typeof settings[key]==='boolean')result.settings[key]=settings[key];
  }
  for(const [key,options] of Object.entries({quality:['auto','low','medium','high'],guidance:['full','simple','free'],mode:['guided','free']}))if(options.includes(settings[key]))result.settings[key]=settings[key];
  for(const [key,[min,max]] of Object.entries({text:[1,1.4],sensitivity:[.3,2],music:[0,1],effects:[0,1]}))if(Number.isFinite(settings[key]))result.settings[key]=Math.max(min,Math.min(max,settings[key]));
  result.lessons=emptyLessons().map((base,i)=>{
    const old=raw.lessons?.[i];if(!object(old))return base;
    if(old.activity!=null&&!validActivity(old.activity,chapters[i].activity))throw new Error('Unsupported save');
    const count=questions.filter(q=>q.chapter===i).length;
    const reasoning=object(old.reasoning)?old.reasoning:{};
    base.reasoning={evidence:Array.isArray(reasoning.evidence)?reasoning.evidence.filter(a=>integer(a,2)):[],conclusions:Array.isArray(reasoning.conclusions)?reasoning.conclusions.filter(a=>integer(a,2)):[],reflection:typeof reasoning.reflection==='string'?reasoning.reflection.slice(0,2000):'',revealed:reasoning.revealed===true};
    base.order=Array.isArray(old.order)&&old.order.length===4&&ids(old.order,[0,1,2,3]).length===4?old.order:null;
    return {...base,stage:integer(old.stage,5)?old.stage:0,question:integer(old.question,count+2)?old.question:0,answers:integer(old.answers,2)?old.answers:0,attempts:Array.isArray(old.attempts)?old.attempts.filter(a=>integer(a,3)):[],solved:old.solved===true,activity:object(old.activity)&&old.activity.version===1?old.activity:null};
  });
  if (object(raw.exam) && ['final','review'].includes(raw.exam.mode) && Array.isArray(raw.exam.items) && raw.exam.items.length<=30 && raw.exam.items.length>0) {
    const valid=raw.exam.items.every(item=>object(item)&&integer(item.question,questions.length-1)&&Array.isArray(item.order)&&item.order.length===4&&ids(item.order,[0,1,2,3]).length===4&&Array.isArray(item.attempts)&&item.attempts.every(a=>integer(a,3)));
    const unique=new Set(raw.exam.items.map(item=>item.question)).size===raw.exam.items.length;
    if(valid&&unique&&integer(raw.exam.index,raw.exam.items.length-1))result.exam={mode:raw.exam.mode,index:raw.exam.index,items:raw.exam.items.map(item=>({question:item.question,order:item.order,attempts:item.attempts,solved:item.attempts.at(-1)===questions[item.question].answer}))};
  }
  if(object(raw.assessment)&&integer(raw.assessment.correct,30)&&integer(raw.assessment.total,30)&&raw.assessment.total>0&&raw.assessment.correct<=raw.assessment.total)result.assessment={correct:raw.assessment.correct,total:raw.assessment.total,score:Math.round(raw.assessment.correct/raw.assessment.total*100),title:typeof raw.assessment.title==='string'?raw.assessment.title:'Суралцагч',date:typeof raw.assessment.date==='string'?raw.assessment.date:''};
  if(result.assessment&&Array.isArray(raw.assessment.topics))result.assessment.topics=raw.assessment.topics.filter(t=>object(t)&&integer(t.chapter,5)&&integer(t.total,5)&&integer(t.correct,t.total)).map(t=>({chapter:t.chapter,total:t.total,correct:t.correct}));
  result.resumeView=['chapter','exam'].includes(raw.resumeView)?raw.resumeView:null;
  if(object(raw.tutorial))result.tutorial={completed:raw.tutorial.completed===true,skipped:raw.tutorial.skipped===true,step:integer(raw.tutorial.step,6)?raw.tutorial.step:0};
  return result;
}
export function loadSave(defaults) {
  let unavailable=false,corrupt=false;
  for(const key of [SAVE_KEY,`${SAVE_KEY}-backup`]) {
    try {
      const value=localStorage.getItem(key);if(!value)continue;
      return {state:normalizeSave(JSON.parse(value),defaults),hasSave:true,unavailable:false,recovered:key!==SAVE_KEY};
    } catch(error) {if(error instanceof SyntaxError||error.message==='Unsupported save')corrupt=true;else unavailable=true;}
  }
  return {state:defaults(),hasSave:false,unavailable,recovered:corrupt};
}
export function writeSave(state, defaults) {
  const serialized=JSON.stringify({...state,version:SAVE_VERSION});
  const previous=localStorage.getItem(SAVE_KEY);
  if(previous){try{normalizeSave(JSON.parse(previous),defaults);localStorage.setItem(`${SAVE_KEY}-backup`,previous);}catch(error){if(error.name==='QuotaExceededError'||error.name==='SecurityError')throw error;}}
  localStorage.setItem(SAVE_KEY,serialized);
}
