"""Build the dependency-free, single-HTML PWA. Python 3 only."""
from pathlib import Path
import argparse
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parent
src = root / 'src'
parser = argparse.ArgumentParser()
parser.add_argument('--check', action='store_true', help='Fail if committed outputs differ from sources')
parser.add_argument('--package', action='store_true', help='Also create a deployable PWA zip in dist/')
args = parser.parse_args()
scripts = ['legacy-cards.js', 'engine.js', 'summons.js', 'cards-a.js', 'cards-b.js', 'cards-expansion.js', 'cards-confluence.js', 'cards-mana.js', 'cards-enabler.js', 'cards-hp.js', 'cards-slayer-a.js', 'cards-slayer-b.js', 'cards-fiend-a.js', 'cards-fiend-b.js', 'cards-enabler2.js', 'cards-apex.js', 'cards-allinone.js', 'cards-lr.js', 'faction-kits.js', 'starter-kit-recipes.js','deck-building.js', 'deck-analysis.js', 'persistence.js', 'battle-save.js', 'enemies.js', 'draw-assist-data.js', 'draw-assist.js', 'challenge.js', 'difficulty.js', 'journey.js', 'inbox.js', 'strategy-ui.js', 'journey-ui.js', 'inbox-ui.js', 'tactics-ui.js', 'piles-ui.js', 'summon-ui.js', 'collection-ui.js', 'fx.js', 'challenge-ui.js', 'app.js']
js = '\n\n'.join((src / name).read_text(encoding='utf-8') for name in scripts)

def inline_script(text):
    return '<script>\n' + text.replace('</script', '<\\/script') + '\n</script>'

html = (src / 'shell.html').read_text(encoding='utf-8')
html = html.replace('<!--STYLES-->', inline_script((src / 'theme-init.js').read_text(encoding='utf-8')) + '\n<style>\n' + '\n'.join((src / name).read_text(encoding='utf-8') for name in ['styles.css', 'tactics.css', 'fx.css', 'deck-analysis.css']) + '\n</style>')
html = html.replace('<!--SCRIPTS-->', inline_script(js))
html = html.replace('<!--PWA-->', inline_script((src / 'pwa.js').read_text(encoding='utf-8')))
manifest = (src / 'manifest.webmanifest').read_text(encoding='utf-8')
icons = ['icon-192.png', 'icon-512.png', 'icon-maskable.png', 'apple-touch-icon.png']
sw_source = (src / 'sw-template.js').read_text(encoding='utf-8')
digest = hashlib.sha256(html.encode() + manifest.encode() + sw_source.encode() + b''.join((root / name).read_bytes() for name in icons)).hexdigest()[:16]
outputs = {'index.html': html, 'manifest.webmanifest': manifest, 'sw.js': sw_source.replace('__BUILD_HASH__', digest)}
for name, text in outputs.items():
    target = root / name
    if args.check:
        if not target.exists() or target.read_text(encoding='utf-8') != text:
            raise SystemExit(f'Generated output is stale: {name}. Run python3 build.py')
    else:
        target.write_text(text, encoding='utf-8')
if args.package:
    out = root / 'dist' / 'arcana-duel-4000-pwa.zip'
    out.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as bundle:
        # The live feed can change without rebuilding the cached application.
        for name in [*outputs, *icons, 'live/updates.json', 'README.txt']:
            bundle.write(root / name, name)
print(json.dumps({'file': str(root / 'index.html'), 'bytes': len(html.encode()), 'build': digest, 'check': args.check}))
