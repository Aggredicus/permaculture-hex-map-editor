// Ledger counts one specimen/patch per occupied plant entry, not canopy area.
function plantingLedger(){
  const rows=[],seen=new Set();
  for(const [key,t] of tiles){
    for(const entry of t.slots||[t]){
      if(entry?.type!=='plant'||!entry.value||entry.designFeature)continue;
      const p=entry.specimen||{},[q,r]=key.split(',').map(Number);
      if(p.id)PermaPlants.check(p,entry.value,seen);
      rows.push({q,r,id:p.id,plantId:entry.value,commonName:p.commonName||plantDict.get(entry.value)?.name,...p});
    }
  }
  return rows;
}
const ledger=document.createElement('details');
ledger.className='card';
ledger.innerHTML='<summary style="cursor:pointer">Planting schedule &amp; costs</summary><p class="footnote">Use Plant records in Selection to enter prices, currency, quantities and timing. Totals exclude unpriced entries.</p><button class="btn" id="ledgerUpdate">Recalculate</button> <button class="btn" id="ledgerCsv">Download CSV</button><pre style="white-space:pre-wrap;overflow-wrap:anywhere"></pre>';
document.getElementById('records').closest('.card').after(ledger);
function refreshLedger(){
  const rows=plantingLedger(),total=new Map(),schedule=new Map(),months=new Set();let unpriced=0;
  for(const p of rows){
    const units=p.quantity??1,currency=p.currency||'unspecified currency';
    if(p.unitCost!=null)total.set(currency,(total.get(currency)||0)+units*p.unitCost);else unpriced++;
    if(p.bloomMonth)months.add(p.bloomMonth);
    const label='Year '+(p.plantYear??'?')+' · '+(p.commonName||'ID '+p.plantId)+' '+(p.cultivar||'');
    schedule.set(label,(schedule.get(label)||0)+units);
  }
  ledger.querySelector('pre').textContent=[
    rows.length+' entries • '+unpriced+' unpriced',
    'Bloom months represented: '+[...months].sort((a,b)=>a-b).join(', '),
    ...[...total].map(([k,v])=>k+' '+v.toFixed(2)),
    ...[...schedule].sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})).map(([k,v])=>k+' × '+v)
  ].join('\n');
  return rows;
}
ledger.ontoggle=()=>{if(ledger.open)refreshLedger()};
document.getElementById('ledgerUpdate').onclick=refreshLedger;
document.getElementById('ledgerCsv').onclick=()=>{
  const rows=refreshLedger(),heads=['q','r','id','plantId',...PermaPlants.textFields,...Object.keys(PermaPlants.numeric)];
  const quoted=v=>'"'+(typeof v==='string'&&/^\s*[=+@-]/.test(v)?"'":'')+String(v??'').replaceAll('"','""')+'"';
  download('planting-ledger.csv',[heads,...rows.map(p=>heads.map(k=>p[k]))].map(row=>row.map(quoted).join(',')).join('\r\n'),'text/csv');
};
