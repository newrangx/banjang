#!/usr/bin/env python3
import pathlib
base = pathlib.Path(__file__).resolve().parent
shell = (base/'shell.html').read_text(encoding='utf-8')
core = (base/'core.js').read_text(encoding='utf-8')
app = (base/'app.js').read_text(encoding='utf-8')
out = shell.replace('/*Z_CORE*/', core.strip()).replace('/*APP*/', app.strip())
(base.parent/'sample-fortune.html').write_text(out, encoding='utf-8')
print('wrote sample-fortune.html', len(out))
