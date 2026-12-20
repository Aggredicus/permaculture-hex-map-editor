"""Rebuild the offline dictionary without renumbering legacy IDs."""
import csv,json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
# Example size and light targets for layout exercises, not cultivar guarantees.
# ID, taxon, layer, height m, diameter m, minimum sun h, moisture class, years, bloom month
profiles="""3|Acer saccharum|1 22 14 4 2 35 4
4|Quercus alba|1 22 19 6 2 40 5
6|Asimina triloba|2 5 4 4 3 12 5
7|Amelanchier spp.|2 5 4 4 2 10 4
8|Corylus spp.|3 4 4 6 2 8 3
10|Sambucus canadensis|3 3 3 6 3 5 6
12|Helianthus tuberosus|6 2.5 1 6 2 1 9
14|Agastache foeniculum|4 1 .6 6 2 2 7
15|Allium sativum|6 .6 .2 6 2 1 0
17|Vaccinium spp.|3 1.6 1.5 6 3 7 5
18|Rubus spp.|3 1.6 1 6 2 3 6
19|Malus domestica|2 4 4.5 8 2 10 5
20|Castanea spp.|1 16 13 6 2 25 6
21|Diospyros virginiana|1 13 8 6 2 20 6
22|Pyrus spp.|2 5 4 8 2 10 5
24|Prunus cerasus|2 4 4 8 2 8 5
30|Vitis spp.|7 2.3 2 7 2 5 6
32|Prunus americana|2 5 4 6 2 8 5
36|Fragaria virginiana|5 .2 .5 4 2 2 5
38|Aronia spp.|3 2 2 4 3 5 5
41|Cornus sericea|3 2.5 3 4 4 5 6
43|Apios americana|7 2 1 4 3 2 8
50|Achillea millefolium|4 .7 .5 6 1 2 6
51|Echinacea purpurea|4 1 .6 6 2 3 7
52|Monarda fistulosa|4 1 .8 5 2 2 7
60|Allium schoenoprasum|4 .4 .3 5 2 2 5
62|Allium tricoccum|6 .3 .2 2 3 5 7
66|Phaseolus vulgaris|7 2 .4 6 2 1 7
77|Allium cepa|6 .5 .15 6 2 1 0
78|Trifolium repens|5 .2 .5 4 2 1 6
107|Allium schoenoprasum|4 .4 .3 5 2 2 5
148|Thymus vulgaris|5 .3 .4 6 1 2 6"""
rows={int(line.split('|')[0]): line.split('|')[1:] for line in profiles.splitlines()}
catalog={}
for row in csv.DictReader(next((root/'import-to-update').glob('*.csv')).open()):
    i=int(row['id'])
    if row['type']!='plant': continue
    name,traits=rows.get(i,(None,None))
    p=dict(plantId=i,commonName=row['name'],color=row['color'],scientificName=name,
           status='scenario' if traits else 'identity-only')
    if traits:
        for key,value in zip('layer heightM diameterM minSunH moisture yearsToSize bloomMonth'.split(),traits.split()):
            p[key]=float(value) if '.' in value else int(value)
        if i in [6,8,17,19,20,22,32]: p['pollination']='Verify compatible pollen source and flowering overlap'
        if i==17: p['soilNote']='Check acidic soil and drainage'
        if p['layer']==7: p['support']='Provide a trellis or suitable support'
    catalog[i]=p
(root/'data/plants.json').write_text(json.dumps(catalog,indent=2)+'\n')
