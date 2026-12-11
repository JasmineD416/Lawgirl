'use client';
import {useMemo,useState} from 'react';

type Scenario='car'|'snowice'|'municipal'|'premises'|'property'|'death';
type From='incident'|'denial'|'crown';
type Clock={id:string,title:string,detail:string,kind:'legal'|'practical'|'info',days?:number,months?:number,years?:number,from?:From,label?:string,risk?:string};

export const scenarios:{key:Scenario,title:string,hint:string}[]=[
  {key:'car',title:'Car accident',hint:'Driver, passenger, cyclist or pedestrian hit by a vehicle'},
  {key:'snowice',title:'Slip or fall on snow or ice',hint:'On private property: a plaza, parking lot, store or building'},
  {key:'municipal',title:'Injury on a city road or sidewalk',hint:'A pothole, broken sidewalk or other municipal disrepair'},
  {key:'premises',title:'Injury on someone’s property',hint:'A fall or injury not caused by snow or ice'},
  {key:'property',title:'Damage to my home or property',hint:'Water, sewer backup, fire, a fallen tree, storm damage'},
  {key:'death',title:'Someone died from their injuries',hint:'A claim for the injuries of the person who died'}
];

const LIMIT:Clock={id:'limit',kind:'legal',years:2,from:'incident',title:'Start a lawsuit (issue a statement of claim)',detail:'The basic limitation period is generally two years from the day you knew, or ought to have known, about the claim. The date shown assumes that was the day it happened.',risk:'Usually ends the claim if missed'};
const EVIDENCE:Clock={id:'evidence',kind:'practical',days:30,from:'incident',title:'Ask for camera footage and preserve the evidence',detail:'This is not a legal deadline but a practical one. Security and dashcam systems often record over footage on a roughly thirty-day cycle. Send a written preservation request and take photographs on day one.'};

function clocksFor(s:Scenario,o:{crown:boolean,municipal:boolean,denial:boolean}):Clock[]{
  const c:Clock[]=[];
  if(s==='car'){
    c.push({id:'insurer',kind:'legal',days:7,from:'incident',title:'Notify your own insurer of the accident',detail:'Tell your own insurance company, even where the other driver was clearly at fault and their insurer is already involved. It is the first clock in the whole claim.',risk:'Can delay or complicate your benefits'});
    c.push({id:'application',kind:'legal',label:'30 days after you receive the forms',title:'Return the completed accident benefits application',detail:'This clock runs from the day the application forms reach you. A late or incomplete application delays everything downstream, including funding for treatment.',risk:'Delays benefits'});
    c.push({id:'tortnotice',kind:'legal',days:120,from:'incident',title:'Give written notice of your intention to sue the at-fault driver',detail:'Missing this notice usually affects legal costs rather than ending the claim. Serve it anyway.',risk:'Usually a costs consequence'});
    c.push(EVIDENCE);
    c.push(LIMIT);
    c.push(o.denial?{id:'lat',kind:'legal',years:2,from:'denial',title:'Dispute the denied benefit at the Licence Appeal Tribunal',detail:'Each denied benefit carries its own two-year clock, running from the refusal. Diarise each one separately.',risk:'Ends the dispute if missed'}:{id:'lat',kind:'legal',label:'2 years from any refusal',title:'If a benefit is denied, dispute it at the Licence Appeal Tribunal',detail:'Each denied benefit carries its own two-year clock, running from the refusal. Add a denial date above to see the deadline.'});
    c.push({id:'optional',kind:'info',label:'Before the accident',title:'Optional benefits cannot be added afterwards',detail:'As of 1 July 2026 most accident benefits are optional. Whatever was not purchased before the collision is not available, so check exactly what your policy included.'});
  }
  if(s==='snowice'){
    c.push({id:'occupier',kind:'legal',days:60,from:'incident',title:'Give written notice to the occupier and any snow or ice removal contractor',detail:'Serve at least one occupier and any snow removal contractor by registered mail or personal service. State the date, time and location of the fall.',risk:'Can bar the claim, absent a reasonable excuse'});
    c.push(EVIDENCE);
    c.push({...LIMIT,detail:LIMIT.detail+' Identifying every occupier is part of this clock, not a task for after it.'});
  }
  if(s==='municipal'){
    c.push({id:'clerk',kind:'legal',days:10,from:'incident',title:'Give written notice to the municipal clerk',detail:'This notice applies to an injury caused by a municipal road or sidewalk in disrepair. It is the shortest clock an injured person faces. Describe the date, time and exact location.',risk:'Can bar the claim, absent a reasonable excuse'});
    c.push(EVIDENCE);
    c.push(LIMIT);
  }
  if(s==='premises'){
    c.push(EVIDENCE);
    c.push({...LIMIT,detail:LIMIT.detail+' If snow or ice caused the fall, choose that option instead: a 60-day notice applies.'});
  }
  if(s==='property'){
    c.push({id:'photos',kind:'practical',days:0,from:'incident',title:'Photograph and video the damage before anything is touched',detail:'The damaged property is the evidence, and the people who arrive first are paid to remove it. Take wide shots, then close-ups, then the cause if you can see it.'});
    c.push({id:'report',kind:'legal',days:0,from:'incident',title:'Report the loss to your insurer in writing',detail:'Reporting is not the same as claiming. Report even where somebody else is plainly at fault.',risk:'A condition of most policies'});
    if(o.municipal)c.push({id:'municipal',kind:'legal',days:10,from:'incident',title:'Give written notice to the municipality',detail:'This notice applies where a water main, sewer, road, city tree or city crew may be responsible. Notice commits you to nothing and is missed more often in property claims than in injury claims.',risk:'Can bar the claim against the municipality'});
    c.push({id:'inventory',kind:'practical',label:'Within days',title:'Make an inventory before anything goes in the bin',detail:'The inventory is your contents claim. Keep the part that failed: it may support a separate claim against a manufacturer or installer.'});
    c.push({id:'proof',kind:'legal',label:'Promptly',title:'Deliver your sworn proof of loss',detail:'This is generally a condition you must meet before suing your insurer. Delivering it early shortens the dead time at the front of the limitation period. Do not guess in a sworn document.'});
    c.push({id:'warn18',kind:'practical',months:18,from:'incident',title:'First warning date: decide whether to sue',detail:'Set this date on the day the file opens, far enough ahead to issue a claim calmly rather than in a panic.'});
    c.push({id:'warn21',kind:'practical',months:21,from:'incident',title:'Final warning date: issue if it is not resolved',detail:'Negotiations, interim payments and appraisal do not stop the limitation period. If this date arrives, issue the claim.'});
    c.push({id:'sueinsurer',kind:'legal',years:2,from:'incident',title:'Sue your insurer',detail:'The period is generally two years from the loss, not from a denial. Some business or landlord policies may shorten this to one year, and a policy waiting period can shrink the usable window.',risk:'Usually ends the claim if missed'});
  }
  if(s==='death'){
    c.push({id:'trustee',kind:'legal',years:2,from:'incident',title:'Start a claim for the injuries of the person who died',detail:'Under the Trustee Act this clock runs from the date of death, with no discoverability rule to extend it.',risk:'Ends the claim if missed'});
    c.push(EVIDENCE);
  }
  if(o.crown){
    c.push({id:'crownproperty',kind:'legal',days:10,from:'incident',title:'If it involves Ontario government property, give notice within 10 days',detail:'Where the claim comes from the condition of property the province owns, occupies or controls (a provincial government building or park, for example), notice of the claim must be served on the Crown no later than 10 days after the event. Crown Liability and Proceedings Act, 2019, s. 18(4).',risk:'Lawsuit is a nullity without it'});
    c.push({id:'crown',kind:'legal',from:'crown',title:'Serve notice of claim on the Ontario government before suing',detail:'No lawsuit for damages can be started against the provincial Crown until at least 60 days after notice is served, and a lawsuit started without notice is a nullity. The date shown is the latest day to serve it: the end of the two-year limitation period. If the 60 days then run past that date, the limitation period is extended to seven days after they end. Serving early is far safer. Crown Liability and Proceedings Act, 2019, s. 18(1), (3) and (6).',risk:'Lawsuit is a nullity without it'});
  }
  return c;
}

function parse(d:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return null;const [y,m,dd]=d.split('-').map(Number);const x=new Date(y,m-1,dd);return isNaN(+x)?null:x}
function addDays(d:Date,n:number){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function addMonths(d:Date,n:number){const x=new Date(d.getFullYear(),d.getMonth()+n,1);const last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();x.setDate(Math.min(d.getDate(),last));return x}
function fmt(d:Date){return d.toLocaleDateString('en-CA',{weekday:'short',day:'numeric',month:'long',year:'numeric'})}
function today(){const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate())}
function diff(d:Date){return Math.round((+d-+today())/86400000)}
function ymd(d:Date){return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')}

export default function ClockCheck(){
  const [s,setS]=useState<Scenario|null>(null);
  const [date,setDate]=useState('');
  const [denial,setDenial]=useState('');
  const [crown,setCrown]=useState(false);
  const [municipal,setMunicipal]=useState(false);
  const [minor,setMinor]=useState(false);
  const inc=parse(date),den=parse(denial);
  const results=useMemo(()=>{
    if(!s)return [];
    const list=clocksFor(s,{crown,municipal,denial:!!den});
    const limitBase=inc?addMonths(inc,24):null;
    return list.map(c=>{
      let due:Date|null=null;
      if(c.from==='incident'&&inc)due=c.years?addMonths(inc,12*c.years):c.months?addMonths(inc,c.months):addDays(inc,c.days||0);
      if(c.from==='denial'&&den)due=addMonths(den,12*(c.years||2));
      if(c.from==='crown'&&limitBase)due=limitBase;
      return {...c,due};
    }).sort((a,b)=>(a.due?+a.due:Infinity)-(b.due?+b.due:Infinity)||(a.kind==='info'?1:0)-(b.kind==='info'?1:0));
  },[s,inc&&+inc,den&&+den,crown,municipal]);
  const dated=results.filter(r=>r.due);
  const next=dated.find(r=>diff(r.due!)>=0);
  const passed=dated.filter(r=>r.kind==='legal'&&diff(r.due!)<0);
  const dateLabel=s==='death'?'Date of death':s==='property'?'Date the damage happened or was found':'Date it happened';
  function ics(){
    const ev=dated.filter(r=>diff(r.due!)>=0).map(r=>['BEGIN:VEVENT','UID:'+r.id+'-'+ymd(r.due!)+'@lawgirl.ca','DTSTAMP:'+ymd(new Date())+'T000000Z','DTSTART;VALUE=DATE:'+ymd(r.due!),'DTEND;VALUE=DATE:'+ymd(addDays(r.due!,1)),'SUMMARY:'+r.title.replace(/[,;]/g,' '),'DESCRIPTION:'+(r.detail+' This is education only, not legal advice. Verify with a lawyer.').replace(/[,;]/g,' '),'BEGIN:VALARM','TRIGGER:-P7D','ACTION:DISPLAY','DESCRIPTION:Deadline in 7 days','END:VALARM','END:VEVENT'].join('\r\n'));
    const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Law Girl//Clock Check//EN',...ev,'END:VCALENDAR'].join('\r\n');
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='law-girl-clock-check.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  }
  return <div className="cc">
    <ol className="cc-steps">
      <li className="cc-step"><h2 className="cc-q"><span>1</span>What happened?</h2>
        <div className="cc-options" role="radiogroup" aria-label="What happened">{scenarios.map(o=><button type="button" role="radio" aria-checked={s===o.key} key={o.key} className={'cc-opt'+(s===o.key?' on':'')} onClick={()=>setS(o.key)}><b>{o.title}</b><span>{o.hint}</span></button>)}</div>
      </li>
      {s&&<li className="cc-step"><h2 className="cc-q"><span>2</span>When?</h2>
        <div className="cc-fields">
          <label className="cc-field"><span>{dateLabel}</span><input type="date" value={date} max={new Date().toISOString().slice(0,10)} onChange={e=>setDate(e.target.value)}/></label>
          {s==='car'&&<label className="cc-field"><span>Date a benefit was denied <em>(optional)</em></span><input type="date" value={denial} onChange={e=>setDenial(e.target.value)}/></label>}
        </div>
        <div className="cc-checks">
          {s==='property'&&<label><input type="checkbox" checked={municipal} onChange={e=>setMunicipal(e.target.checked)}/> A municipality may be responsible (water main, sewer, road, city tree or city crew)</label>}
          <label><input type="checkbox" checked={crown} onChange={e=>setCrown(e.target.checked)}/> The Ontario government may be responsible (for example, a provincial government building)</label>
          {s!=='property'&&<label><input type="checkbox" checked={minor} onChange={e=>setMinor(e.target.checked)}/> The injured person is under 18 or unable to manage their own affairs</label>}
        </div>
      </li>}
    </ol>
    {s&&<section className="cc-results" aria-live="polite">
      <div className="cc-res-head">
        <div><p className="kicker">Step 3 · Your clocks</p><h2>{inc?<>{next?<>Next deadline: <em>{diff(next.due!)===0?'today':diff(next.due!)===1?'tomorrow':'in '+diff(next.due!)+' days'}</em></>:<>Every dated clock <em>has passed.</em></>}</>:<>Add the date to see <em>your exact deadlines.</em></>}</h2></div>
        {inc&&dated.some(r=>diff(r.due!)>=0)&&<div className="cc-actions"><button type="button" className="btn ghost" onClick={ics}>Add to my calendar</button><button type="button" className="btn ghost" onClick={()=>window.print()}>Print</button></div>}
      </div>
      {passed.length>0&&<div className="cc-alert" role="alert"><b>{passed.length===1?'One legal deadline appears to have passed.':passed.length+' legal deadlines appear to have passed.'}</b> A passed deadline is not always the end: some can be excused, and the limitation period may have started later than the date you entered. Speak to a lawyer now rather than later.</div>}
      {minor&&<div className="cc-note">When the injured person is under 18 or incapable, limitation periods can work differently, and a settlement usually needs a judge’s approval. Get advice on your own facts.</div>}
      <ol className="cc-list">{results.map(r=>{const d=r.due?diff(r.due):null;const state=d===null?'':d<0?' past':d<=14?' soon':'';return <li key={r.id} className={'cc-item '+r.kind+state}>
        <div className="cc-when">{r.due?<><b>{fmt(r.due)}</b><span className="cc-count">{d!<0?(-d!)+' day'+(d===-1?'':'s')+' ago':d===0?'Today':d===1?'Tomorrow':'In '+d+' days'}</span></>:<b>{r.label||(r.days===7?'7 days':r.days===60?'60 days':r.days===10?'10 days':r.days===120?'120 days':r.days===30?'About 30 days':r.days===0?'Day one':r.months?r.months+' months':r.years?r.years+' years':r.from==='crown'?'Before the limitation period ends':'')}</b>}</div>
        <div className="cc-what"><span className="cc-tag">{r.kind==='legal'?'Legal deadline':r.kind==='practical'?'Practical deadline':'Good to know'}{r.risk?' · '+r.risk:''}</span><h3>{r.title}</h3><p>{r.detail}</p></div>
      </li>})}</ol>
      <div className="cc-next">
        <div><h3>Go deeper</h3><p>Every clock above comes from the Law Girl’s Law School course references, each one printable on a single page.</p><div className="cc-links">{s==='property'?<a className="tlink" href="/reference-sheets/pd201-clocks-of-a-property-claim.pdf" download>The clocks of a property claim (PDF) ↓</a>:<a className="tlink" href="/reference-sheets/pi201-clocks-of-an-injury-claim.pdf" download>The clocks of an injury claim (PDF) ↓</a>}<a className="tlink" href="/law-school">Explore the courses →</a></div></div>
        <div><h3>Need advice on your own facts?</h3><p>Jasmine Daya &amp; Co. acts for injured people and property owners across Ontario.</p><a className="btn" href="https://jasminedayalaw.com/contact/" target="_blank" rel="noopener">Contact Jasmine Daya &amp; Co.</a></div>
      </div>
    </section>}
    <p className="fine cc-fine">This is legal education, not legal advice, and using this tool creates no lawyer-client relationship. It covers common Ontario deadlines as at 19 September 2026 (the Ontario government notice rules were checked against the Crown Liability and Proceedings Act, 2019 as consolidated to 27 November 2026) and is not a complete list: your situation may involve other notices, shorter policy periods or a later start date. Every period must be verified against the current legislation, and your policy, before you rely on it. Nothing you enter is sent or stored; the dates are worked out in your browser.</p>
  </div>;
}
