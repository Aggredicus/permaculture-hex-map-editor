// Shared, dependency-free subset of permahex-map-v2. No site coordinates required.
const PermaPlants = (() => {
  const layers=['Canopy','Understory','Shrub','Herbaceous','Groundcover','Rhizosphere','Climber'];
  const numeric={layer:[1,7],heightM:[0,150],diameterM:[0,150],minSunH:[0,24],sunH:[0,24],
    moisture:[1,5],yearsToSize:[1,400],bloomMonth:[0,12],rootRadiusM:[0,150],unitCost:[0,1e6],
    xM:[-1e5,1e5],yM:[-1e5,1e5],lat:[-90,90],lon:[-180,180],plantYear:[0,500],quantity:[1,1e6]};
  const textFields='commonName scientificName cultivar rootstock guild plantingWindow harvestWindow pollination support maintenance succession source soilNote currency'.split(' ');
  function check(p,id,seen=new Set()){
    if(!p || typeof p.id!=='string' || !/^[\w.:-]{1,100}$/.test(p.id) || seen.has(p.id))
      throw Error('Missing, invalid or duplicate specimen ID');
    seen.add(p.id);
    if(!Number.isSafeInteger(id)||id<1||p.plantId!==id) throw Error('Plant ID and tile ID differ');
    for(const [key,[a,b]] of Object.entries(numeric)){
      const v=p[key]; if(v==null)continue;
      if(!Number.isFinite(v)||v<a||v>b||(['layer','quantity','bloomMonth','moisture','plantYear'].includes(key)&&!Number.isInteger(v)))throw Error('Invalid '+key);
    }
    for(const k of textFields)if(p[k]!=null&&(typeof p[k]!=='string'||p[k].length>512))throw Error('Invalid '+k);
    for(const [x,y] of [['xM','yM'],['lat','lon']])if((p[x]==null)!==(p[y]==null))throw Error('Incomplete coordinates');
    return p;
  }
  function validate(map){
    const seen=new Set(), cells=new Set();
    if(map.planting && (!Number.isInteger(map.grid?.radius)||map.grid.radius<1||map.grid.radius>200))throw Error('Invalid planning grid');
    if(!Array.isArray(map.tiles)||map.tiles.length>120601)throw Error('Invalid tiles');
    if(map.planting && (map.planting.version!=='planting-v1'||!(Number.isFinite(map.planting.cellRadiusM)&&map.planting.cellRadiusM>0)))throw Error('Unknown planting version or scale');
    for(const t of map.tiles){
      if(t.slots!=null && (!Array.isArray(t.slots)||t.slots.length>64))throw Error('At most 64 entries per cell');
      const key=t.q+','+t.r;
      if(map.planting && (cells.has(key)||!Number.isInteger(t.q)||!Number.isInteger(t.r)||!Number.isInteger(map.grid?.radius)||map.grid.radius>200||Math.max(Math.abs(t.q),Math.abs(t.r),Math.abs(t.q+t.r))>map.grid.radius))throw Error('Invalid or duplicate planting cell');
      cells.add(key);
      for(const s of [t,...(t.slots||[])])if(s?.specimen!=null){
        if(s.type!=='plant'||(s===t&&t.slots?.some(Boolean)))throw Error('Put each specimen on its plant entry');
        check(s.specimen,s.value,seen);
      }
    }
    return map;
  }
  return {layers,check,validate,numeric,textFields};
})();
