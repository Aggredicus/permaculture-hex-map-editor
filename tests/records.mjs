import vm from 'node:vm';
import {readFileSync as read} from 'node:fs';
import assert from 'node:assert/strict';
const plant=vm.runInNewContext(read('data/planting.js','utf8')+';PermaPlants');
const profiles=JSON.parse(read('data/plants.json'));
assert.equal(Object.keys(profiles).length,134);
for(const [i,p] of Object.entries(profiles))plant.check({...p,id:'a'},+i);
const slots=[4,7,8,50,36,15,30,19].map((value,i)=>({type:'plant',value,specimen:{id:'p'+i,...profiles[value]}}));
const map={grid:{radius:1},planting:{version:'planting-v1',cellRadiusM:1},tiles:[{q:0,r:0,type:'multi',slots}]};
plant.validate(map);
for(const bad of [{id:'p2'},{plantId:1},{layer:8},{sunH:-1},{lat:2},{xM:0},{diameterM:'-1'}]){
  const m=structuredClone(map);Object.assign(m.tiles[0].slots[0].specimen,bad);assert.throws(()=>plant.validate(m));
}
console.log('Catalog, specimen validation, 8 entries and identity safeguards passed');
