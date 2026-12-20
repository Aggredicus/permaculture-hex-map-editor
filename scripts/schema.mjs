import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
const {numeric,textFields}=vm.runInNewContext(readFileSync('data/planting.js','utf8')+';PermaPlants');
const properties={
  id:{type:'string',pattern:'^[a-zA-Z0-9_.:-]{1,100}$'},
  plantId:{type:'integer',minimum:1}
};
for(const [k,[minimum,maximum]] of Object.entries(numeric)){
  const type=['layer','quantity','bloomMonth','moisture','plantYear'].includes(k)?'integer':'number';
  properties[k]={type:[type,'null'],minimum,maximum};
}
for(const k of textFields)properties[k]={type:['string','null'],maxLength:512};
writeFileSync('data/specimen.schema.json',JSON.stringify({
  $schema:'https://json-schema.org/draft/2020-12/schema',title:'PermaGrid planting-v1 specimen',
  type:'object',required:['id','plantId'],properties,dependentRequired:{lat:['lon'],lon:['lat'],xM:['yM'],yM:['xM']}
},null,2)+'\n');
