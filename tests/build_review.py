from pathlib import Path
root = Path(__file__).resolve().parents[1]
s = (root/'黑流树海.html').read_text()
assert "saveKey='forest30'" in s
s = s.replace("saveKey='forest30'", "saveKey='qa-forest30'").replace("blackforest.squad.1","qa.squad.1")
s = s.replace('</script>', (root/'tests/acceptance.js').read_text()+'\n</script>')
(root.parent/'黑流树海-分批验收.html').write_text(s)
