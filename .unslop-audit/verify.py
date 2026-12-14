"""Local Chrome checks via its debugging protocol; Python standard library only."""
import base64
import json
import os
from pathlib import Path
import socket
import struct
import subprocess
import time
import urllib.request
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / '.unslop-audit'

class CDP:
    def __init__(self, url):
        u = urlsplit(url)
        self.sock = socket.create_connection((u.hostname, u.port), timeout=30)
        key = base64.b64encode(os.urandom(16)).decode()
        self.sock.sendall((f'GET {u.path} HTTP/1.1\r\nHost: {u.netloc}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n').encode())
        header = b''
        while not header.endswith(b'\r\n\r\n'):
            header += self.sock.recv(1)
        assert header.startswith(b'HTTP/1.1 101 '), header
        self.serial = 0
        self.errors = []

    def read(self, size):
        data = b''
        while len(data) < size:
            chunk = self.sock.recv(size - len(data))
            if not chunk:
                raise EOFError('Chrome closed the connection')
            data += chunk
        return data

    def call(self, method, params=None):
        self.serial += 1
        data = json.dumps({'id': self.serial, 'method': method, 'params': params or {}}).encode()
        mask = os.urandom(4)
        n = len(data)
        header = bytes([0x81, 0x80 | n]) if n < 126 else bytes([0x81, 0xFE]) + struct.pack('!H', n) if n < 65536 else bytes([0x81, 0xFF]) + struct.pack('!Q', n)
        self.sock.sendall(header + mask + bytes(x ^ mask[i % 4] for i, x in enumerate(data)))
        while True:
            first, second = self.read(2)
            size = second & 127
            if size == 126:
                size = struct.unpack('!H', self.read(2))[0]
            elif size == 127:
                size = struct.unpack('!Q', self.read(8))[0]
            payload = self.read(size)
            if first & 15 == 8:
                raise EOFError('WebSocket closed')
            message = json.loads(payload)
            if message.get('method') == 'Runtime.exceptionThrown':
                self.errors.append(message['params'])
            if message.get('id') == self.serial:
                if 'error' in message:
                    raise RuntimeError(message['error'])
                return message.get('result', {})

    def evaluate(self, expression):
        result = self.call('Runtime.evaluate', {'expression': expression, 'returnByValue': True, 'awaitPromise': True})
        if 'exceptionDetails' in result:
            raise RuntimeError(result['exceptionDetails'])
        return result['result'].get('value')

def wait_for(predicate, timeout=15):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        value = predicate()
        if value:
            return value
        time.sleep(.1)
    raise TimeoutError('Browser condition timed out')

profile = OUT / f'verify-profile-{os.getpid()}'
log = open(OUT / 'chrome-verify.log', 'w', encoding='utf-8')
process = subprocess.Popen([
    r'C:\Program Files\Google\Chrome\Application\chrome.exe', '--headless', '--disable-gpu',
    '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0',
    f'--user-data-dir={profile}', 'about:blank'
], stdout=log, stderr=log, creationflags=subprocess.CREATE_NO_WINDOW)
cdp = None
try:
    port_file = profile / 'DevToolsActivePort'
    wait_for(lambda: port_file.exists())
    port = port_file.read_text().splitlines()[0]
    tabs = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json'))
    cdp = CDP(next(tab for tab in tabs if tab['type'] == 'page')['webSocketDebuggerUrl'])
    cdp.call('Page.enable')
    cdp.call('Runtime.enable')
    cdp.call('Emulation.setEmulatedMedia', {'features': [{'name': 'prefers-reduced-motion', 'value': 'reduce'}]})
    results = []

    def size(width, height):
        cdp.call('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': False})

    def check(expression, label):
        result = cdp.evaluate(expression)
        assert result, label
        results.append(label)

    for page, width, height, shot in [
        ('index.html', 1440, 1000, 'home-after.png'),
        ('characters.html', 820, 1400, 'characters-after.png'),
        ('lineage.html', 390, 1200, 'lineage-after.png'),
    ]:
        size(width, height)
        cdp.call('Page.navigate', {'url': (ROOT / page).as_uri()})
        wait_for(lambda: cdp.evaluate('document.readyState === "complete"'), timeout=30)
        cdp.evaluate('Promise.race([document.fonts.ready.then(()=>true),new Promise(r=>setTimeout(()=>r(false),10000))])')
        check('document.documentElement.scrollWidth <= innerWidth', f'{page}: no horizontal page overflow at {width}px')
        check('getComputedStyle(document.documentElement).scrollBehavior === "auto"', f'{page}: reduced motion disables smooth scrolling')
        shot_data = cdp.call('Page.captureScreenshot', {'format': 'png', 'captureBeyondViewport': False})
        (OUT / shot).write_bytes(base64.b64decode(shot_data['data']))
        if page == 'characters.html':
            check('getComputedStyle(document.querySelector(".character-grid")).gridTemplateColumns.split(" ").length === 2', '820px: two character columns')
            check('document.querySelectorAll(".char-card").length === 9', 'Nine character cards retained')
            check('document.querySelectorAll(".spoiler-content[aria-hidden=true]").length === 9', 'All spoilers initially hidden from assistive technology')
            for filter_name, count in [('belmont', 8), ('morris', 1), ('classic', 4), ('metroidvania', 5), ('all', 9)]:
                check(f'''(()=>{{document.querySelector('[data-filter="{filter_name}"]').click();return document.querySelectorAll('.char-card:not(.is-hidden)').length === {count} && document.querySelector('[data-filter="{filter_name}"]').getAttribute('aria-pressed') === 'true'}})()''', f'Filter {filter_name}: {count} visible cards and selected state')
            check('(()=>{document.querySelector(".spoiler-toggle").click();return document.querySelector(".spoiler-toggle").getAttribute("aria-expanded")==="true" && document.querySelector(".spoiler-content").getAttribute("aria-hidden")==="false"})()', 'Individual spoiler reveal updates accessible state')
            check('(()=>{document.getElementById("global-spoiler-btn").click();return document.querySelectorAll(".spoiler-box.is-revealed").length===9})()', 'Reveal all spoilers')
            check('(()=>{document.getElementById("global-spoiler-btn").click();return document.querySelectorAll(".spoiler-content[aria-hidden=true]").length===9})()', 'Hide all spoilers')
            check('(()=>{document.querySelector(".slider-btn.next").click();return document.querySelector(".slider-track").scrollLeft>0})()', 'Next image works with reduced motion')
            check('(()=>{document.querySelector(".slider-btn.prev").click();return document.querySelector(".slider-track").scrollLeft===0})()', 'Previous image works')
            for w, columns in [(320, 1), (390, 1), (768, 1), (769, 2), (1024, 2), (1440, 3)]:
                size(w, 1200)
                check(f'getComputedStyle(document.querySelector(".character-grid")).gridTemplateColumns.split(" ").length==={columns} && document.documentElement.scrollWidth<=innerWidth', f'{w}px: {columns} columns, no page overflow')
            size(390, 1200)
            check('(()=>{document.querySelector(".nav-toggle").click();return document.querySelector(".nav-toggle").getAttribute("aria-expanded")==="true" && getComputedStyle(document.querySelector(".site-nav")).display!=="none"})()', 'Mobile navigation opens')
            cdp.evaluate('document.querySelector(".nav-toggle").click();location.hash="john-jonathan"')
            wait_for(lambda: cdp.evaluate('document.getElementById("john-jonathan").classList.contains("is-targeted")'))
            check('(()=>{const r=document.getElementById("john-jonathan").getBoundingClientRect();return r.bottom>72 && r.top<innerHeight})()', 'Hash navigation reaches Morris card')
        if page == 'lineage.html':
            check('Math.abs(document.querySelector(".tree-node").getBoundingClientRect().top-document.querySelector(".page-header").getBoundingClientRect().bottom-32)<1', 'Lineage gap is 32px')
            check('getComputedStyle(document.querySelector(".tree-node.collateral")).borderLeftStyle==="dashed"', 'Collateral branch retains dashed distinction')
        results.append({'page': page, 'fontStatus': cdp.evaluate('({sans:document.fonts.check("400 16px Noto Sans TC","貝爾蒙特"),serif:document.fonts.check("700 32px Noto Serif TC","貝爾蒙特"),webFonts:[...document.fonts].filter(f=>f.status==="loaded").map(f=>f.family).filter((v,i,a)=>a.indexOf(v)===i)})')})
    assert not cdp.errors, cdp.errors
    (OUT / 'verification.json').write_text(json.dumps({'checks': results, 'runtimeErrors': cdp.errors}, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'passed': len([r for r in results if isinstance(r, str)]), 'runtimeErrors': len(cdp.errors), 'details': results}, ensure_ascii=False, indent=2))
finally:
    if cdp:
        try:
            cdp.call('Browser.close')
        except (EOFError, ConnectionError):
            pass
    try:
        process.wait(timeout=10)
    except subprocess.TimeoutExpired:
        process.terminate()
    log.close()
