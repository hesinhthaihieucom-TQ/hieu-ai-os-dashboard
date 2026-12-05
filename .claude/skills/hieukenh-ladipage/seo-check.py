#!/usr/bin/env python3
"""Soát ladipage HIỂU theo chuẩn SEO + thứ tự section (xem SKILL.md mục 15).
Dùng: python3 .claude/skills/hieukenh-ladipage/seo-check.py <file.html> [...]
Chỉ đọc, không sửa file. Thoát mã 1 nếu có lỗi."""
import re, sys, json, html
from html.parser import HTMLParser

# Thứ tự chuẩn: gạch đầu dòng là từ khoá tiêu đề (H2) tìm theo thứ tự xuất hiện, bỏ qua mục không có.
ORDER = [
        ("nhận được / việc AI làm", r"nhận được|làm thay|trong buổi này"),
    ("nỗi đau",     r"một mình|không xong|nghe có quen"),
    ("so sánh",     r"chỉ có ở đây|không làm được|khác biệt"),
    ("các bước",    r"từng khâu|từng bước|chương trình|cách dùng"),
    ("demo thật",   r"xem trang thật|không tin|trang thật"),
    ("người chia sẻ", r"về mình|người đồng hành|người chia sẻ"),
    ("bằng chứng",  r"học viên|kiếm tiền|bằng chứng|tin nhắn thật"),
    ("hợp với ai",  r"hợp với"),
    ("giá",         r"dang-ky-gia|ưu đãi|nhận được gì|hiểu kênh$"),
    ("đăng ký",     r"id=\"dang-ky\"|đăng ký|lấy mã qr"),
    ("giải đáp",    r"giải đáp|câu hỏi"),
]
errs, warns = [], []
class Tags(HTMLParser):
    def __init__(s): super().__init__(); s.h1=0; s.imgs=0; s.noalt=0; s.main=0
    def handle_starttag(s,t,a):
        d=dict(a)
        if t=='h1': s.h1+=1
        if t=='main': s.main+=1
        if t=='img':
            s.imgs+=1
            if 'alt' not in d: s.noalt+=1  # alt="" là hợp lệ (ảnh trang trí)
def check(p):
    s=open(p,encoding='utf-8').read(); e=[]; w=[]
    g=lambda pat: re.search(pat,s,re.S)
    t=g(r'<title>(.*?)</title>')
    if not t: e.append('thiếu <title>')
    elif not 30<=len(t.group(1))<=65: w.append(f'title {len(t.group(1))} ký tự (nên 30–65)')
    d=g(r'<meta name="description" content="([^"]*)"')
    if not d: e.append('thiếu meta description')
    elif not 90<=len(d.group(1))<=170: w.append(f'description {len(d.group(1))} ký tự (nên 90–170)')
    for need,pat in [('canonical',r'rel="canonical"'),('robots',r'name="robots"'),('og:url',r'og:url'),('og:image',r'og:image"'),('og:locale',r'og:locale'),('twitter:title',r'twitter:title'),('twitter:image',r'twitter:image')]:
        if not g(pat): e.append('thiếu '+need)
    ld=g(r'ld\+json">(.*?)</script>')
    if not ld: e.append('thiếu JSON-LD')
    else:
        try:
            j=json.loads(ld.group(1)); types=[x.get('@type') for x in j.get('@graph',[j])]
            if not any(x in types for x in ('Product','Event','Service','Course')): w.append('JSON-LD chưa có Product/Event/Service/Course')
            if g(r'<summary>') and 'FAQPage' not in types: w.append('có FAQ <details> nhưng JSON-LD chưa có FAQPage')
        except Exception as ex: e.append('JSON-LD lỗi cú pháp: '+str(ex))
    q=Tags(); q.feed(s)
    if q.h1!=1: e.append(f'có {q.h1} thẻ H1 (phải đúng 1)')
    if q.main!=1: e.append('thiếu/thừa thẻ <main>')
    if q.noalt: e.append(f'{q.noalt}/{q.imgs} ảnh thiếu alt')
    # thứ tự section: lấy H2 + id theo thứ tự trong <main>
    body=s[s.find('<main'):] if '<main' in s else s
    heads=[]
    for m in re.finditer(r'<h2[^>]*>(.*?)</h2>',body,re.S):
        sec=re.findall(r'<section([^>]*)>',body[:m.start()])  # section gần nhất phía trước, lấy id/class
        heads.append((m.start(), html.unescape(re.sub(r'<[^>]+>',' ',m.group(1))).lower()+' '+(sec[-1] if sec else '')))
    found=[]
    for name,pat in ORDER:
        for i,(st,txt) in enumerate(heads):
            if re.search(pat,txt): found.append((i,name)); break
    for (i1,n1),(i2,n2) in zip(found,found[1:]):
        if i2<i1: w.append(f'thứ tự: "{n2}" đang nằm TRƯỚC "{n1}" (chuẩn: {n1} → {n2})')
    return e,w
bad=0
for f in sys.argv[1:]:
    e,w=check(f); bad+=bool(e)
    print(f'\n== {f}'); [print('  LỖI :',x) for x in e]; [print('  nên :',x) for x in w]
    if not e and not w: print('  đạt')
sys.exit(1 if bad else 0)
