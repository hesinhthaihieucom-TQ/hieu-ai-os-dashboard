#!/usr/bin/env python3
"""Vẽ thumbnail 1200x630 từ một file JSON, tự báo chữ tràn/đè. Dùng: python3 ve.py cau-hinh.json anh-ra.jpg"""
import json, sys, os, re, subprocess, tempfile, shutil, html

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
cf = json.load(open(sys.argv[1], encoding='utf-8'))
ra = os.path.abspath(sys.argv[2])
goc = os.path.dirname(os.path.abspath(sys.argv[1]))
def url(p): 
    p = p if os.path.isabs(p) else os.path.join(REPO if os.path.exists(os.path.join(REPO, p)) else goc, p)
    if not os.path.exists(p): sys.exit('Không thấy file: ' + p)
    return 'file://' + p
def mau(s):  # {chữ} = chữ cam
    return re.sub(r'\{(.+?)\}', r'<i>\1</i>', html.escape(s, quote=False))

loi = []
tieu = cf['tieu_de']
if len(re.sub(r'[{}]', '', ' '.join(tieu)).split()) > 10: loi.append('tiêu đề dài quá 10 chữ')
if tieu[-1].rstrip(' }').endswith('?'): loi.append('tiêu đề kết bằng câu hỏi: phải trả lời ngay hoặc nói lợi ích')
if re.search(r'\d[\d.]*\s*(đ\b|k\b|triệu)|ưu đãi|giảm \d', json.dumps(cf, ensure_ascii=False), re.I): loi.append('có giá hoặc ưu đãi trên thumbnail')
if len(cf.get('nhan', [])) > 3: loi.append('quá 3 nhãn')
dt = cf.get('dien_thoai')
if bool(cf.get('anh')) == bool(dt): loi.append('chọn đúng một: "anh" (ảnh người) hoặc "dien_thoai" (hình sản phẩm)')
MAU = ['#EA580C', '#2563EB', '#16A34A']
may = ''
if dt:
    may = '<div class="khung may"><div class="scr"><div class="hd">%s</div>%s</div></div>' % (mau(dt['tieu']), ''.join(
        '<div class="c" style="border-left-color:{m}"><div class="r"><b>{g}</b><span style="color:{m};background:{m}1A">{l}</span>{x}</div><p>{n}</p></div>'.format(
            m=MAU[i % 3], g=mau(b[0]), l=mau(b[1]), n=mau(b[2]), x='<em>✓</em>' if len(b) > 3 and b[3] else '') for i, b in enumerate(dt['bai'][:3])))

fonts = ''.join("@font-face{font-family:B;src:url(%s);font-weight:%s}" % (url('api/_lib/fonts/BeVietnamPro-%s.ttf' % n), w)
                for n, w in (('ExtraBold', 800), ('Bold', 700), ('Regular', 400)))
the = ''.join('<div class="noi n%d">%s</div>' % (i, mau(t)) for i, t in enumerate(cf.get('the_noi', [])[:2]))
page = '''<!doctype html><meta charset="utf-8"><style>%s
*{margin:0;padding:0;box-sizing:border-box;font-family:B}
body{width:1200px;height:630px;overflow:hidden;position:relative;color:#111827;background:radial-gradient(800px 560px at 100%% 100%%,#FDBA74 0,rgba(253,186,116,0) 62%%),radial-gradient(620px 480px at 100%% 0,#FED7AA 0,rgba(254,215,170,0) 70%%),#FFF6EC}
i{font-style:normal;color:#EA580C}
.trai{position:absolute;left:64px;top:52px;bottom:52px;width:680px;display:flex;flex-direction:column}
.hieu{font-size:30px;font-weight:800;line-height:1.35}
.kicker{margin-top:auto;font-size:22px;font-weight:800;color:#EA580C;letter-spacing:.03em;text-transform:uppercase;white-space:nowrap}
h1{margin-top:14px;font-size:%dpx;line-height:1.24;font-weight:800;letter-spacing:-.01em}
h1 div{white-space:nowrap}
.nhan{margin-top:auto;display:flex;gap:12px}
.nhan span{background:#111827;color:#fff;font-size:24px;font-weight:700;padding:13px 22px;border-radius:99px;white-space:nowrap}
.khung{position:absolute;right:72px;top:74px;width:356px;height:500px;border-radius:36px;border:8px solid #fff;outline:3px solid #EA580C;box-shadow:0 36px 60px -28px rgba(124,45,18,.55);background:url("%s") %s/cover}
.may{height:640px;top:56px;background:#111827;border:0;outline:0;border-radius:56px;padding:12px}
.scr{background:#FFF8F1;height:100%%;border-radius:45px;padding:30px 20px}
.hd{font-size:25px;font-weight:800;margin:0 6px 18px}
.c{background:#fff;border-radius:20px;border-left:8px solid;padding:16px 18px;margin-bottom:16px;box-shadow:0 12px 24px -18px rgba(124,45,18,.55)}
.r{display:flex;align-items:center;gap:10px}.r b{font-size:30px;font-weight:800}.r span{font-size:18px;font-weight:700;padding:3px 12px;border-radius:99px}
.r em{margin-left:auto;font-style:normal;width:36px;height:36px;border-radius:50%%;background:#16A34A;color:#fff;font-size:22px;display:flex;align-items:center;justify-content:center}
.c p{font-size:22px;font-weight:700;color:#374151;margin-top:6px;white-space:nowrap;overflow:hidden}
.noi{position:absolute;background:#111827;color:#fff;font-size:24px;font-weight:800;padding:14px 22px;border-radius:18px;white-space:nowrap;box-shadow:0 18px 30px -14px rgba(17,24,39,.6)}
.noi i{color:#FB923C}
.n0{right:262px;top:40px}.n1{right:40px;bottom:34px;background:#fff;color:#111827;border:2px solid #111827}
</style><body><div class="trai"><div class="hieu">%s</div><div class="kicker">%s</div><h1>%s</h1><div class="nhan">%s</div></div>
%s%s
<script>document.fonts.ready.then(function(){var l=[],b=function(s){return document.querySelector(s)};
var gh=b('.khung')?b('.khung').getBoundingClientRect().left-24:1160;
document.querySelectorAll('h1 div,.kicker,.nhan span').forEach(function(e){var r=document.createRange();r.selectNodeContents(e);if(r.getBoundingClientRect().right>gh)l.push('tràn sang ảnh: '+e.textContent)});
var t=b('.trai'),n=b('.nhan').getBoundingClientRect();if(t.scrollHeight>t.clientHeight+1||b('h1').getBoundingClientRect().bottom>n.top-12)l.push('tiêu đề đè nhãn');
document.body.setAttribute('data-loi',l.join(' | '))})</script></body>''' % (
    fonts, cf.get('co_chu', 66), url(cf['anh']) if cf.get('anh') else '', cf.get('anh_canh', 'center 12%'),
    mau(cf['thuong_hieu']), mau(cf.get('dong_tren', '')), ''.join('<div>%s</div>' % mau(d) for d in tieu),
    ''.join('<span>%s</span>' % mau(n) for n in cf.get('nhan', [])),
    may or ('<div class="khung"></div>' if cf.get('anh') else ''), the)

tmp = tempfile.mkdtemp()
f = os.path.join(tmp, 't.html'); open(f, 'w', encoding='utf-8').write(page)
png = os.path.join(tmp, 't.png')
chay = [CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1200,630', '--force-device-scale-factor=1', '--virtual-time-budget=3000']
subprocess.run(chay + ['--screenshot=' + png, 'file://' + f], capture_output=True, check=True)
dom = subprocess.run(chay + ['--dump-dom', 'file://' + f], capture_output=True, text=True, check=True).stdout
m = re.search(r'<body data-loi="([^"]*)"', dom)
if not m: loi.append('không đo được bố cục, tự xem ảnh')
elif m.group(1): loi.append(html.unescape(m.group(1)))
subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '88', png, '--out', ra], capture_output=True, check=True)
subprocess.run(['sips', '-Z', '360', ra, '--out', ra.rsplit('.', 1)[0] + '-nho.jpg'], capture_output=True, check=True)
shutil.rmtree(tmp)
print('Đã vẽ:', ra, '(kèm bản -nho.jpg để xem cỡ điện thoại)')
print('LỖI:\n- ' + '\n- '.join(loi) if loi else 'ĐẠT')
sys.exit(1 if loi else 0)
