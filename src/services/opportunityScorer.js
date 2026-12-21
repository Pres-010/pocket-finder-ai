const WEIGHTS = { demand:.25, pain:.20, willingnessToPay:.20, competitionOpportunity:.15, trend:.10, feasibility:.10 };

const POSITIVE = {
  demand:['demand','growth','growing','increase','adoption','users','popular','interest','searches'],
  pain:['problem','pain','frustrat','difficult','manual','time-consuming','struggle','complaint','challenge','inefficient','barrier','need'],
  willingnessToPay:['pay','pricing','price','revenue','budget','purchase','purchased','subscription','customer spend','paid'],
  competitionOpportunity:['underserved','unmet','gap','limited options','fragmented','poorly served','alternative','complaint'],
  trend:['trend','emerging','rising','increasing','growing','forecast','outlook','future','2026']
};
const NEGATIVE = {
  demand:['declining demand','low demand','shrinking market','decline'],
  pain:['easy to use','satisfied','no major issues'],
  willingnessToPay:['free alternative','free tool','unwilling to pay','no budget'],
  competitionOpportunity:['crowded market','saturated','dominant players','many competitors','highly competitive','many alternatives'],
  trend:['declining','decline','falling','shrinking']
};

function clamp(n){ return Math.max(0,Math.min(100,Math.round(n))); }
function tokens(text=''){ return new Set(String(text).toLowerCase().replace(/[^a-z0-9\s-]/g,' ').split(/\s+/).filter(t=>t.length>2)); }
function overlap(a,b){ let n=0; for(const x of a) if(b.has(x)) n++; return n; }
function sourceQuality(source){
  const u=String(source.url||'').toLowerCase();
  if (/\.gov\b|\.edu\b/.test(u)) return 1.2;
  if (/g2\.com|capterra\.com/.test(u)) return 1.1;
  if (/reddit\.com|facebook\.com/.test(u)) return .9;
  return 1;
}
function containsAny(text, list){ return list.filter(x=>text.includes(x)); }

function analyzeDimension(sources, dimension, focusTerms=[]) {
  const focus = tokens(focusTerms.join(' '));
  const evidence=[]; let pos=0, neg=0;
  for(const source of sources){
    const text = `${source.title||''} ${source.content||''}`.toLowerCase();
    const terms = tokens(text);
    const relevance = focus.size ? overlap(focus, terms) : 0;
    const posHits = containsAny(text, POSITIVE[dimension]||[]);
    const negHits = containsAny(text, NEGATIVE[dimension]||[]);
    if(!posHits.length && !negHits.length) continue;
    const relevanceMultiplier = focus.size ? Math.min(1.5, 0.75 + relevance * .15) : 1;
    const quality = sourceQuality(source);
    const p = Math.min(5,posHits.length) * relevanceMultiplier * quality;
    const n = Math.min(5,negHits.length) * relevanceMultiplier * quality;
    pos += p; neg += n;
    evidence.push({
      title:source.title,url:source.url,type:source.type,finding:String(source.content||'').slice(0,360),
      supportingTerms:posHits.slice(0,5),counterTerms:negHits.slice(0,5),relevance:clamp(relevance * 20),
      direction:p>=n?'supporting':'counter'
    });
  }
  const total=sources.length||1;
  const evidenceCount=evidence.length;
  const supporting=evidence.filter(x=>x.direction==='supporting').length;
  const counter=evidence.filter(x=>x.direction==='counter').length;
  const coverage=evidenceCount/total;
  const diversity=new Set(evidence.map(x=>x.type)).size;
  const balance=(pos+neg)?(pos-neg)/(pos+neg):0;
  let score=40 + coverage*22 + Math.min(1, (pos+neg)/Math.max(5,evidenceCount*3))*18 + Math.min(1,diversity/4)*8 + balance*12;
  if(dimension==='willingnessToPay' && evidenceCount===0) score=30;
  if(dimension==='competitionOpportunity') score=55 + coverage*16 + Math.min(1,diversity/4)*8 + balance*21;
  const confidence = evidenceCount>=5 && coverage>=.35 ? 'High' : evidenceCount>=2 && coverage>=.15 ? 'Medium' : 'Low';
  return { score:clamp(score), confidence, evidenceCount, supportingEvidence:evidence.filter(x=>x.direction==='supporting').slice(0,8), counterEvidence:evidence.filter(x=>x.direction==='counter').slice(0,8), method:'Context-weighted evidence heuristic using source coverage, relevance, quality, diversity, and contradictory evidence.' };
}

function feasibility(input, productType, opportunityFocus){
  let score=68;
  const type=String(productType||'').toLowerCase();
  if(type.includes('template')||type.includes('digital resource')) score+=18;
  if(type.includes('toolkit')) score+=8;
  if(type.includes('saas')) score-=10;
  if(type.includes('ai')) score-=7;
  if(String(input.budget||'').toLowerCase().includes('low') && (type.includes('saas')||type.includes('ai'))) score-=8;
  if(overlap(tokens(String(input.skills||'')), tokens(opportunityFocus.join(' ')))>0) score+=5;
  return clamp(score);
}

export function scoreOpportunityFromEvidence({sources,input,focusTerms,productType}){
  const evidence={};
  for(const d of Object.keys(POSITIVE)) evidence[d]=analyzeDimension(sources,d,focusTerms);
  evidence.feasibility={score:feasibility(input,productType,focusTerms),confidence:'Low',evidenceCount:0,supportingEvidence:[],counterEvidence:[],method:'Format, budget, skills, and implementation-complexity hypothesis.'};
  const scores=Object.fromEntries(Object.entries(evidence).map(([k,v])=>[k,v.score]));
  const score=clamp(Object.entries(WEIGHTS).reduce((sum,[k,w])=>sum+(scores[k]??0)*w,0));
  const confidences=Object.values(evidence).map(x=>x.confidence);
  const overall=confidences.filter(x=>x==='High').length>=3?'High':confidences.filter(x=>x!=='Low').length>=3?'Medium':'Low';
  return { score, scores, evidence, overallConfidence:overall };
}

export { WEIGHTS };
