#!/usr/bin/env python3
"""Puts the arcade together before it goes online. Run it after every change, then commit and push everything:

    python3 tools/release.py

1. The party room, online.html, is written as ONE file from tools/room/. Change the files in tools/room/, never online.html itself.
2. Every online game gets the link to the room (sns-online.js) packed inside, and a number for its content. The room knows these numbers,
   so all phones always play exactly the same copy of a game.
3. index.html gets a number for its content too, so an open front page can tell that there is a newer one.
4. sw.js gets the list of all files with their check sums. Phones then download only what really changed.

It can be run as often as you like: the version number of the room goes up at most once for every commit.
"""
import base64, hashlib, json, os, re, subprocess, sys

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ROOM = 'tools/room/'
# small scripts that are packed into the online games which use them
PACK = ['sns-online.js', 'snskazoku-quiz/soal.js']
# only phones with an older saved copy of the room still ask for these: they lead to the newest room
OLD = ['online/avatar.js', 'online/games.js', 'online/party.js', 'online/score.js', 'online/hub.js', 'online/hub.css']


def read(f):
    with open(f, encoding='utf-8', newline='') as h:
        return h.read()


def write(f, t):
    if os.path.exists(f) and read(f) == t:
        return
    with open(f, 'w', encoding='utf-8', newline='') as h:
        h.write(t)
    print('  written:', f)


def sha(t, n=16):
    return hashlib.sha256(t if isinstance(t, bytes) else t.encode()).hexdigest()[:n]


def inside(code, tag):  # text that may stand between <script> or <style> tags
    if '</' + tag in code.lower():
        sys.exit('a closing </%s> inside a packed file' % tag)
    return code


def stamp(t):
    """a number for the content of a page, written into the page itself"""
    t = re.sub(r'<meta name="arcade-v" content="\w*">', '', t)
    n = sha(t, 10)
    m = re.search(r'<meta charset=["\']?utf-8["\']?\s*/?>', t, re.I)
    if not m:
        sys.exit('a page without <meta charset="utf-8">')
    return t[:m.end()] + '<meta name="arcade-v" content="%s">' % n + t[m.end():], n


# ---------- the online games ----------
games = re.findall(r"file:'([\w.-]+\.html)'", read(ROOM + 'games.js'))
numbers = {}
for g in games:
    t = read(g)
    for s in PACK:
        code = inside(read(s), 'script')
        t = re.sub(r'<script src="%s"></script>|<script data-from="%s">.*?</script>' % (re.escape(s), re.escape(s)),
                   lambda m: '<script data-from="%s">%s</script>' % (s, code), t, flags=re.S)
    t, n = stamp(t)
    write(g, t)
    numbers[g] = [sha(t), n]
numbers['online/mqtt.min.js'] = [sha(open('online/mqtt.min.js', 'rb').read()), '']

# ---------- the front page ----------
write('index.html', stamp(read('index.html'))[0])

# ---------- the room ----------
css = inside(read(ROOM + 'room.css'), 'style')
css = re.sub(r'url\((?!data:|online/)([^)]+)\)', r'url(online/\1)', css)
js = [inside(read(ROOM + n), 'script') for n in ('avatar.js', 'games.js', 'party.js', 'score.js', 'hub.js')]
# the smallest pictures travel inside the page, so they are there as soon as the page is
pics = {}
for f in sorted(os.listdir('online/img')):
    if re.match(r'[ap]-\w+\.webp$', f):
        pics[f[:-5]] = 'data:image/webp;base64,' + base64.b64encode(open('online/img/' + f, 'rb').read()).decode()
data = 'self.SNSFILES=%s;self.SNSPICS=%s' % (json.dumps(numbers, separators=(',', ':')), json.dumps(pics, separators=(',', ':')))
# phones with different numbers must not start a match together, so the number goes up when the program or a game changed
mark = sha('\n'.join(js + [data]), 8)
try:
    last = subprocess.run(['git', 'show', 'HEAD:online.html'], capture_output=True, text=True, check=True).stdout
except Exception:
    last = read('online.html')
m = re.search(r'data-v="(\d+)" data-h="(\w+)"', last)
number = int(m.group(1)) + (m.group(2) != mark) if m else 1
page = read(ROOM + 'page.html')
for k, v in {'{{NUMBER}}': str(number), '{{MARK}}': mark, '{{CSS}}': css, '{{JS}}': '\n'.join('<script>%s</script>' % c.strip() for c in [data] + js)}.items():
    if page.count(k) != 1:
        sys.exit('page.html needs exactly one ' + k)
    page = page.replace(k, v)
write('online.html', page)

# ---------- the list of files to save on every device ----------
files = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard'], capture_output=True, text=True, check=True).stdout.split('\n')
files = sorted({f for f in files if f and os.path.isfile(f) and f != 'sw.js' and not f.startswith(('tools/', '.')) and f not in OLD and not f.endswith('.md')})
first = ['index.html', 'online.html']
files = first + [f for f in files if f not in first]
sums = {f: sha(open(f, 'rb').read()) for f in files}
worker = read('tools/sw.js')
version = 'family-arcade-' + sha(json.dumps(sums), 10)
write('sw.js', worker.replace('{{VERSION}}', version).replace('{{FILES}}', json.dumps(sums, separators=(',', ':'))))
print('room number %d, %s, %d files, %.1f MB' % (number, version, len(files), sum(os.path.getsize(f) for f in files) / 1e6))
