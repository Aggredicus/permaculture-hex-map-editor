from pathlib import Path
import argparse
root=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('edition',choices=['demo','premium'])
edition=parser.parse_args().edition
s=(root/'index.html').read_text()
if edition=='premium':
    marker='  resize();\n  centerGrid();\n  loadPlantDictionaryFromCSV(DEFAULT_DICTIONARY_CSV);'
    assert s.count(marker)==1
    s=s.replace(marker,(root/'premium/ledger.js').read_text()+'\n'+marker)
else:
    assert 'plantingLedger' not in s
out=root/'dist'/edition
out.mkdir(parents=True,exist_ok=True)
(out/'index.html').write_text(s)
