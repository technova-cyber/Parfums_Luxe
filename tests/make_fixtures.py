import zipfile, os
os.makedirs('tests/fixtures', exist_ok=True)
rows = [["wilaya_code","wilaya_ar","wilaya_fr","commune_ar","commune_fr"],
 ["1","ولاية تجريبية أ","Wilaya Test A","بلدية أ1","Commune A1"],["1","ولاية تجريبية أ","Wilaya Test A","بلدية أ2","Commune A2"],
 ["1","ولاية تجريبية أ","Wilaya Test A","بلدية أ2","Commune A2"],
 ["2","ولاية تجريبية ب","Wilaya Test B","بلدية ب1 & ب","Commune B1"],["x","bad","bad","bad","bad"]]
def esc(s): return s.replace("&","&amp;").replace("<","&lt;")
# xlsx (inline strings + shared strings mix)
shared = sorted({c for r in rows for c in r}); idx = {s:i for i,s in enumerate(shared)}
sheet = '<?xml version="1.0"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>' + ''.join(
 f'<row r="{i+1}">' + ''.join(f'<c r="{chr(65+j)}{i+1}" t="s"><v>{idx[c]}</v></c>' for j,c in enumerate(r)) + '</row>' for i,r in enumerate(rows)) + '</sheetData></worksheet>'
sst = '<?xml version="1.0"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + ''.join(f'<si><t>{esc(s)}</t></si>' for s in shared) + '</sst>'
with zipfile.ZipFile('tests/fixtures/loc.xlsx','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('xl/worksheets/sheet1.xml',sheet); z.writestr('xl/sharedStrings.xml',sst)
# docx with Arabic headers
arows = [["رقم الولاية","اسم الولاية","Wilaya","البلدية","Commune"]] + [r for r in rows[1:]]
tbl = '<w:tbl>' + ''.join('<w:tr>' + ''.join(f'<w:tc><w:p><w:r><w:t>{esc(c)}</w:t></w:r></w:p></w:tc>' for c in r) + '</w:tr>' for r in arows) + '</w:tbl>'
doc = f'<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>{tbl}</w:body></w:document>'
with zipfile.ZipFile('tests/fixtures/loc.docx','w',zipfile.ZIP_DEFLATED) as z: z.writestr('word/document.xml',doc)
open('tests/fixtures/loc.csv','w',encoding='utf-8-sig').write('\n'.join(';'.join(r) for r in rows))
print('fixtures ok')
