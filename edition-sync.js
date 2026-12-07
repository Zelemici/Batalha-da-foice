export function mergeEdition(source,seed){
 if(!source||!Array.isArray(source.data))return source;
 const id='br-2026-semana-peke',b=seed?.brackets?.find(x=>x.id===id);if(!b)return source;
 const clone=x=>JSON.parse(JSON.stringify(x)),out=clone(source);out.cfg||={};out.cfg.v10||={};const cfg=out.cfg.v10;out.brackets||=[];out.champions2026||=[];
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/²/g,'2').replace(/^mc\s+/i,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const aliases={r10:['rd','rd10','r10'],destroak:['destro','destroak','desto','destoak','destoaca'],pekena:['pekena','pequena','pequenaah','pekenah'],guillen:['guillen','guilen'],henri:['henri','henry'],jottav:['jottav','jotav']};
 const candidates=name=>{const k=norm(name),a=aliases[k]||[k];return out.data.filter(m=>[m.name,...(m.aliases||[])].map(norm).some(x=>a.includes(x)));};
 const find=name=>{const rows=candidates(name);return rows.find(m=>!String(m.id).startsWith('m-2026-dec-'))||rows[0];};
 const already=cfg.appliedEditionImports?.includes(id);
 for(const name of [...b.players,...b.playIn.players]){
  const old=seed.data.find(m=>m.name===name);if(!old)continue;
  const tmp=out.data.find(m=>m.id===old.id&&String(m.id).startsWith('m-2026-dec-')),original=find(name);
  if(tmp&&original&&tmp.id!==original.id&&!tmp.photo&&!tmp.insta&&!tmp.city&&!tmp.videos?.length&&!tmp.tags?.length&&!Object.values(tmp.titles||{}).some(Number)&&!Number(tmp.unknownTitles)){
   const prior=tmp.name,next=original.name,from=tmp.id,to=original.id;
   original.aliases=[...new Set([...(original.aliases||[]),prior,...(tmp.aliases||[])])];
   for(const item of out.brackets){item.players=(item.players||[]).map(n=>n===prior?next:n);if(item.playIn){item.playIn.players=item.playIn.players.map(n=>n===prior?next:n);for(const k of ['winner','preWinner'])if(item.playIn[k]===prior)item.playIn[k]=next;}for(const r of Object.values(item.results||{}))if(r.winner===prior)r.winner=next;for(const k of Object.keys(item.triples||{}))if(item.triples[k]===prior)item.triples[k]=next;if(item.titleLink?.mcId===from)item.titleLink.mcId=to;}
   for(const g of cfg.editionHighlights||[])for(const e of g.entries||[])if(e.mcId===from)e.mcId=to;
   for(const e of cfg.weeklyHighlights||[])if(e.mcId===from)e.mcId=to;
   for(const du of cfg.manualDuels||[])for(const k of ['aId','bId','winnerId'])if(du[k]===from)du[k]=to;
   for(const g of out.gallery||[]){if(Array.isArray(g.mcIds))g.mcIds=[...new Set(g.mcIds.map(x=>x===from?to:x))];for(const t of g.tags||[])if(t.mcId===from)t.mcId=to;}
   out.champions2026=[...new Set(out.champions2026.map(x=>x===from?to:x))];if(cfg.featuredMC===from)cfg.featuredMC=to;
   for(const s of Object.values(cfg.seasons||{})){if(Array.isArray(s.participants))s.participants=[...new Set(s.participants.map(x=>x===from?to:x))];if(s.adjustments?.[from]){s.adjustments[to]=[...(s.adjustments[to]||[]),...s.adjustments[from]];delete s.adjustments[from];}}
   out.data=out.data.filter(m=>m.id!==from);
  }
 }
 if(already)return out;
 const map=new Map(),ids=new Map();
 for(const name of [...b.players,...b.playIn.players]){
  const old=seed.data.find(m=>m.name===name);if(!old)throw Error('Perfil de origem ausente');
  let m=find(name)||out.data.find(x=>x.id===old.id);
  if(!m){m=clone(old);if(name==='Peke')m.titles={};out.data.push(m);}
  if(name==='R10')m.aliases=[...new Set([...(m.aliases||[]),'RD','RD10'])];
  if(name==='Pekena')m.aliases=[...new Set([...(m.aliases||[]),'Pequena','Pekena'])];
  map.set(name,m.name);ids.set(old.id,m.id);
 }
 const winner=find('Peke');const existing=out.brackets.find(x=>x.id===id)||out.brackets.find(x=>x.status==='published'&&x.playIn&&norm(x.results?.['3-0']?.winner)==='peke'&&x.players?.length===16&&x.players.every(n=>b.players.some(s=>map.get(s)===n||norm(s)===norm(n)))&&x.playIn.preScore===b.playIn.preScore);
 const eid=existing?.id||id;
 if(!existing){
  const next=clone(b);next.players=next.players.map(n=>map.get(n));next.playIn.players=next.playIn.players.map(n=>map.get(n));next.playIn.winner=map.get(next.playIn.winner);next.playIn.preWinner=map.get(next.playIn.preWinner);for(const r of Object.values(next.results))r.winner=map.get(r.winner);
  winner.titles||={};let count=Number(winner.titles['2026']||0),slot=1;const used=new Set(out.brackets.filter(x=>x.titleLink?.mcId===winner.id&&String(x.titleLink.year)==='2026').map(x=>x.titleLink.ordinal));while(slot<=count&&used.has(slot))slot++;if(slot>count){count++;winner.titles['2026']=count;slot=count;}
  next.titleLink={mcId:winner.id,year:'2026',ordinal:slot};out.brackets.push(next);
 }else if(!existing.titleLink){winner.titles||={};let count=Number(winner.titles['2026']||0),slot=1;const used=new Set(out.brackets.filter(x=>x.titleLink?.mcId===winner.id&&String(x.titleLink.year)==='2026').map(x=>x.titleLink.ordinal));while(slot<=count&&used.has(slot))slot++;if(slot>count){count++;winner.titles['2026']=count;slot=count;}existing.titleLink={mcId:winner.id,year:'2026',ordinal:slot};}
 out.champions2026=[...new Set([...out.champions2026,winner.id])];
 const groups=Array.isArray(cfg.editionHighlights)?cfg.editionHighlights.slice():[];
 if(cfg.weeklyEditionId&&Array.isArray(cfg.weeklyHighlights)&&!groups.some(g=>g.editionId===cfg.weeklyEditionId))groups.push({editionId:cfg.weeklyEditionId,entries:cfg.weeklyHighlights});
 if(!groups.some(g=>g.editionId===eid)){const entries=seed.cfg?.v10?.editionHighlights?.find(g=>g.editionId===id)?.entries||[];groups.push({editionId:eid,entries:entries.map(e=>({...e,mcId:ids.get(e.mcId)||e.mcId}))});}
 cfg.editionHighlights=groups;cfg.appliedEditionImports=[...new Set([...(cfg.appliedEditionImports||[]),id])];return out;
}