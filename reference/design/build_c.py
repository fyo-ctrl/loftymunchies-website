from common import *
FAQ_C = [
 ("What does a vending machine cost?","There is no installation fee. Hosts join a simple monthly service & maintenance plan that covers stocking, servicing, cleaning and remote monitoring. Every space is different, so we send you a tailored quote."),
 ("Is my space a good fit for a machine?","Machines work best where around 100+ people pass every day: coworkings, offices, hubs and campuses. Smaller team? A weekly snack box is usually the better fit."),
 ("How do snack box deliveries work?","We deliver on Mondays in colourful foldable crates, weekly or every two weeks for smaller teams. The selection changes every one to two weeks, and you can pause deliveries over the holidays."),
 ("What goes into a snack box?","A mix of savoury, sweet and functional snacks from Portuguese makers, with local healthy sodas and kombucha if you like. We size it to your team and office days, and can add freshly roasted beans from a Lisbon roastery. Every box comes as a tailored quote."),
 ("Do you cater for dietary needs?","Yes. Tell us about vegan, gluten-free or nut-free needs and we will build the mix around them."),
 ("How often do you restock machines?","We restock every machine at least once a week and track stock levels remotely, so it never sits empty."),
]
def tile(b):
    n,f,ar,mono=b
    w=min(140,int(58*ar)); h=int(w/ar)
    if h>64: h=64; w=int(64*ar)
    if not mono:
        if "sunlover" in f: return f'<div class="tile" style="background:var(--purple)"><img src="{f}" style="width:62px;height:auto"></div>'
        inner=f'<img src="{f}" style="width:{min(110,int(64*ar))}px;height:auto;filter:grayscale(1) contrast(1.1);opacity:.75">'
    else: inner=f'<span class="lm" style="width:{w}px;height:{h}px;-webkit-mask-image:url({f});mask-image:url({f})"></span>'
    return f'<div class="tile">{inner}</div>'
r1=''.join(tile(b) for b in C_ROW1); r2=''.join(tile(b) for b in C_ROW2)
MAPL=open('assets/map_lisbon.svg').read()
faq=''.join(f'<details {"open" if i==0 else ""}><summary><span>0{i+1}</span><b>{q}</b><i>{"−" if i==0 else "+"}</i></summary><p>{a}</p></details>' for i,(q,a) in enumerate(FAQ_C))
html=f'''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lofty — Direction C · Clean premium (v2)</title><link rel="stylesheet" href="base.css"><style>
:root{{--line:rgba(115,85,135,.14);--muted:#5f5169;--soft:#8a7c95;--pad:80px}}
html,body{{overflow-x:hidden}} body{{background:#FFFAF4;color:var(--ink)}} .wrap{{max-width:1440px;margin:0 auto;overflow:hidden}}
.lbl{{font:600 12px var(--sans);letter-spacing:.22em;text-transform:uppercase;color:var(--orange)}}
nav{{display:flex;align-items:center;justify-content:space-between;padding:26px var(--pad);border-bottom:1px solid var(--line)}}
nav .logo{{width:36px;color:var(--purple)}} nav ul{{display:flex;gap:40px;list-style:none;font:500 15px var(--sans);color:var(--ink)}} nav ul li:first-child{{color:var(--purple);font-weight:600}}
.navr{{display:flex;align-items:center;gap:22px;font:500 14px var(--sans)}} .navr .lang{{color:var(--soft)}} .navr .lang b{{color:var(--purple)}}
.burger{{display:none}}
.btn{{display:inline-flex;align-items:center;justify-content:center;gap:10px;font:600 16px var(--sans);padding:17px 28px;border-radius:999px;letter-spacing:.005em;white-space:nowrap}}
.btn.p{{background:var(--purple);color:#fff}} .btn.l{{border:1px solid rgba(115,85,135,.5);color:var(--purple)}} .btn.s{{padding:11px 20px;font-size:14px}}
.tl{{font:600 15px var(--sans);color:var(--purple);border-bottom:1px solid currentColor;padding-bottom:3px}}
.hero{{display:grid;grid-template-columns:1.05fr .95fr;min-height:760px;padding:0 var(--pad);align-items:center;position:relative;gap:20px}}
.hero h1{{font:700 80px/1.03 var(--mono);color:var(--purple);margin:24px 0 26px;letter-spacing:-.015em}}
.hero h1 span{{color:var(--orange)}}
.hero p{{font:400 19px/1.65 var(--sans);max-width:500px;color:var(--muted)}}
.ctas{{display:flex;gap:12px;margin-top:38px;flex-wrap:wrap}}
.choice{{display:flex;gap:26px;margin-top:44px;padding-top:26px;border-top:1px solid var(--line);font:500 14px var(--sans);color:var(--muted);max-width:560px}} .choice span{{display:flex;align-items:center;gap:8px}} .choice b{{width:18px;height:18px;border-radius:50%;background:rgba(96,147,62,.15);color:var(--green);display:grid;place-items:center;font-size:11px}}
.vis{{position:relative;height:700px}}
.orb{{position:absolute;left:50%;top:50%;width:540px;height:540px;transform:translate(-50%,-50%);border-radius:50%;background:var(--grad)}}
.orb:after{{content:"";position:absolute;inset:-56px;border:1px solid rgba(115,85,135,.16);border-radius:50%}}
.vis .m{{position:absolute;left:50%;top:51%;transform:translate(-50%,-50%);height:590px;filter:drop-shadow(0 36px 36px rgba(59,42,71,.22))}}
.note{{position:absolute;background:#fff;border-radius:16px;padding:14px 18px;box-shadow:0 18px 44px rgba(59,42,71,.12);font:500 13px/1.45 var(--sans);color:var(--muted)}} .note b{{display:block;font:700 15px var(--mono);color:var(--purple);margin-bottom:2px}}
.proof{{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:56px;padding:30px var(--pad);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}}
.proof .logos{{display:flex;align-items:center;gap:56px}} .proof img{{height:38px;width:auto;filter:grayscale(1);opacity:.5}}
.stats{{display:flex;align-items:center;gap:40px}} .stat{{font:700 26px var(--mono);color:var(--purple)}} .stat small .example{{margin-left:6px;vertical-align:1px}} .stat small{{display:block;font:500 12px var(--sans);color:var(--soft);letter-spacing:.03em;margin-top:2px}}
.mq{{padding:22px 0;gap:56px;border-bottom:1px solid var(--line);background:#FFF6EE}} .mq span{{font:700 20px var(--mono);color:var(--purple)}} .mq i{{width:7px;height:7px;border-radius:50%;background:var(--orange);align-self:center;flex:none}}
section{{padding:120px var(--pad)}}
.h2{{font:700 54px/1.06 var(--mono);color:var(--purple);margin-top:16px;letter-spacing:-.01em}}
.sub{{font:400 18px/1.65 var(--sans);color:var(--muted);max-width:460px}}
.split{{display:flex;justify-content:space-between;align-items:end;margin-bottom:56px;gap:40px}}
.offers .grid{{display:grid;grid-template-columns:1fr 1fr;gap:32px}}
.oc{{background:#fff;border-radius:28px;padding:14px;box-shadow:0 1px 0 var(--line)}}
.oc .img{{height:440px;border-radius:20px;overflow:hidden;background:var(--cream);position:relative}} .oc .img img{{width:100%;height:100%;object-fit:cover}}
.oc .tagx{{position:absolute;left:18px;top:18px;background:rgba(255,250,244,.92);color:var(--purple);font:600 12px var(--sans);letter-spacing:.12em;text-transform:uppercase;padding:8px 12px;border-radius:99px}}
.oc .meta{{padding:30px 22px 22px}}
.oc h3{{font:700 32px var(--mono);color:var(--purple)}} .oc p{{font:400 16px/1.6 var(--sans);color:var(--muted);max-width:440px;margin-top:10px}}
.oc ul{{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:10px 20px;margin:22px 0 28px;font:500 14px var(--sans);color:var(--ink)}} .oc li{{display:flex;gap:10px;align-items:center}} .oc li:before{{content:"";width:6px;height:6px;border-radius:50%;background:var(--orange);flex:none}}
.oc .row{{display:flex;align-items:center;gap:22px}}
.brands{{background:var(--cream);padding-bottom:100px}}
.trow{{gap:16px;margin:0 calc(var(--pad)*-1) 16px}} .trow.r2{{margin-left:calc(var(--pad)*-1 - 120px)}}
.tile{{flex:none;width:220px;height:124px;border-radius:18px;background:#FFF6EE;display:grid;place-items:center}}
.tile .lm{{display:block;background:var(--purple);opacity:.82;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;-webkit-mask-position:center;mask-size:contain;mask-repeat:no-repeat;mask-position:center}}
.tile.hov{{background:#fff;box-shadow:0 18px 40px rgba(59,42,71,.12)}}
.bfoot{{display:flex;justify-content:space-between;align-items:center;margin-top:40px;font:500 14px var(--sans);color:var(--muted)}}
.claims{{display:grid;grid-template-columns:repeat(4,1fr);padding-top:0;padding-bottom:0;border-bottom:1px solid var(--line)}}
.claim{{padding:64px 36px 64px 0;margin-right:36px;border-right:1px solid var(--line)}} .claim:last-child{{border-right:none;margin-right:0}}
.seal{{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;margin-bottom:28px}} .seal i{{width:26px;height:26px;background:#fff;-webkit-mask:url(assets/img/asterisk1.png) center/contain no-repeat}}
.claim h4{{font:700 22px/1.25 var(--mono);color:var(--purple)}} .claim p{{font:400 15px/1.6 var(--sans);color:var(--muted);margin-top:8px}}
.testi{{display:grid;grid-template-columns:auto 1fr;gap:64px;align-items:center;padding:120px var(--pad) 120px 160px}}
.testi .qm{{font:700 200px/0.7 var(--mono);color:var(--orange);opacity:.9;align-self:start}}
.testi blockquote{{font:700 38px/1.28 var(--mono);color:var(--purple);margin:18px 0 28px;max-width:980px}}
.testi .who{{display:flex;align-items:center;gap:14px;font:500 15px var(--sans);color:var(--soft)}} .testi .who i{{width:44px;height:44px;border-radius:50%;background:var(--cream)}} .testi .who b{{color:var(--ink);font-weight:600}}
.map{{display:grid;grid-template-columns:.8fr 1.2fr;gap:72px;align-items:center;padding-top:0}}
.mapbox{{position:relative;border-radius:28px;overflow:hidden;--land:#F7EEE6;--road:#E8D6C5;--road2:#EFE2D5;--park:#EEE9DA;--water:#D9CCE2;--watertext:#735587}} .mapbox svg{{display:block;width:100%;height:auto}}
.pin{{position:absolute;white-space:nowrap;transform:translate(-8px,-50%);display:flex;align-items:center;gap:8px;font:600 13px var(--sans);color:var(--purple);background:rgba(255,250,244,.9);padding:5px 10px 5px 6px;border-radius:99px}} .pin i{{width:12px;height:12px;border-radius:50%;background:var(--orange);box-shadow:0 0 0 5px rgba(255,113,57,.22)}} .pin.s i{{background:var(--purple);box-shadow:0 0 0 5px rgba(115,85,135,.2)}}
.loc{{margin-top:32px;list-style:none}} .loc li{{display:flex;justify-content:space-between;padding:15px 0;border-top:1px solid var(--line);font:500 16px var(--sans);color:var(--ink)}} .loc li:last-child{{border-bottom:1px solid var(--line)}} .loc span{{color:var(--soft);font-size:14px}}
.founders{{display:grid;grid-template-columns:1fr 1fr;gap:96px;align-items:center;background:#fff}}
.founders img{{width:100%;height:600px;object-fit:cover;border-radius:28px}}
.founders p{{font:400 18px/1.7 var(--sans);color:var(--muted);margin-top:18px;max-width:520px}} .founders .sig{{font:700 20px var(--mono);color:var(--orange);margin-top:28px}}
.faq{{display:grid;grid-template-columns:.8fr 1.2fr;gap:80px}}
details{{border-top:1px solid var(--line);padding:24px 0}} details:last-child{{border-bottom:1px solid var(--line)}}
summary{{list-style:none;display:grid;grid-template-columns:40px 1fr 24px;align-items:center;font:600 19px var(--sans);color:var(--ink)}} summary span{{font:600 13px var(--sans);color:var(--orange);letter-spacing:.1em}} summary i{{font-style:normal;color:var(--purple);font-size:22px;text-align:right}}
details p{{font:400 16px/1.65 var(--sans);color:var(--muted);margin:12px 24px 0 40px;max-width:640px}}
.contact{{margin-top:36px;padding:24px;border-radius:20px;background:#FFF6EE;font:500 15px/1.6 var(--sans);color:var(--muted)}} .contact b{{display:block;font:700 17px var(--mono);color:var(--purple);margin-bottom:4px}}
.final{{margin:0 var(--pad) 72px;border-radius:32px;background:var(--purple);color:#fff;display:grid;grid-template-columns:1.3fr 1fr;overflow:hidden}}
.final .t{{padding:84px 76px}} .final h2{{font:700 58px/1.06 var(--mono);color:var(--cream)}} .final p{{font:400 18px/1.6 var(--sans);opacity:.85;margin-top:18px;max-width:440px}}
.final .g{{background:var(--grad);position:relative;min-height:380px}} .final .g .logo{{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:150px;color:var(--cream)}}
footer{{display:grid;grid-template-columns:1fr auto;gap:20px;padding:0 var(--pad) 56px;font:500 13px var(--sans);color:var(--soft)}} footer .legal{{display:flex;gap:24px;text-transform:uppercase;letter-spacing:.08em;font-size:11px}}
.wa{{background:var(--purple)}}
.pin.l{{flex-direction:row-reverse;transform:translate(calc(-100% + 8px),-50%);padding:5px 6px 5px 10px}} .mapnote{{margin-top:16px;font:500 12px var(--sans);color:var(--soft)}} .oc .img.cut{{background:radial-gradient(120% 90% at 50% 60%,#FFD7B5 0%,#FFE5CE 55%,#FFF1E4 100%)}} .oc .img.cut img{{position:absolute;left:50%;top:50%;height:114%;width:auto;object-fit:contain;transform:translate(-50%,-50%);filter:drop-shadow(0 18px 24px rgba(59,42,71,.18))}}
.mapbox svg.leaders{{position:absolute;inset:0;width:100%;height:100%}} .leaders line{{stroke:var(--purple);stroke-width:1.2;opacity:.55;vector-effect:non-scaling-stroke}} .dot{{position:absolute;width:12px;height:12px;border-radius:50%;background:var(--orange);box-shadow:0 0 0 4px rgba(255,113,57,.22),0 0 0 1.5px #fff inset;transform:translate(-50%,-50%)}} .mlab{{position:absolute;white-space:nowrap;transform:translate(0,-50%);font:600 13px var(--sans);color:var(--purple);background:rgba(255,250,244,.96);padding:5px 11px;border-radius:99px;box-shadow:0 2px 8px rgba(59,42,71,.08)}} .mlab.l{{transform:translate(-100%,-50%)}}
@media (max-width:600px){{
:root{{--pad:20px}}
nav{{padding:16px 20px}} nav ul,.navr .btn,.navr .lang{{display:none}} nav .logo{{width:30px}} .burger{{display:grid;gap:5px;width:42px;height:42px;place-content:center;border-radius:50%;border:1px solid var(--line)}} .burger i{{display:block;width:18px;height:2px;background:var(--purple)}}
.hero{{grid-template-columns:1fr;min-height:0;padding:36px 20px 44px;gap:0}}
.hero h1{{font-size:42px;margin:12px 0 16px}} .hero p{{font-size:16px}} .lbl{{font-size:11px;letter-spacing:.18em}}
.ctas{{flex-direction:column;margin-top:26px}} .ctas .btn{{width:100%}}
.choice{{flex-wrap:wrap;gap:10px 18px;margin-top:28px;padding-top:20px;font-size:13px}}
.vis{{height:300px;order:-1;margin:-16px 0 8px}} .orb{{width:230px;height:230px}} .orb:after{{inset:-24px}} .vis .m{{height:270px}}
.note{{font-size:11px;padding:10px 12px;border-radius:12px}} .note b{{font-size:12px}} .note.n1{{left:0!important;top:40px!important}} .note.n2{{right:0!important;bottom:30px!important}}
.proof{{grid-template-columns:1fr;gap:20px;padding:26px 20px}} .proof .logos{{gap:18px;justify-content:space-between}} .proof img{{height:auto!important;max-height:36px;max-width:22%}} .stats{{gap:12px;flex-wrap:nowrap;justify-content:space-between}} .stat{{font-size:22px}} .stat small{{font-size:11px}}
.mq{{padding:16px 0;gap:30px}} .mq span{{font-size:16px}}
section{{padding:72px 20px}} .h2{{font-size:36px}} .sub{{font-size:16px}}
.split{{flex-direction:column;align-items:flex-start;margin-bottom:32px;gap:14px}}
.offers .grid{{grid-template-columns:1fr;gap:20px}} .oc{{padding:10px;border-radius:22px}} .oc .img{{height:260px;border-radius:16px}} .oc .meta{{padding:22px 12px 14px}} .oc h3{{font-size:26px}} .oc ul{{grid-template-columns:1fr}} .oc .row{{flex-direction:column;align-items:stretch}} .oc .row .tl{{align-self:center}}
.brands{{padding-bottom:64px}} .trow{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 8px}} .trow .track{{display:contents}} .trow .track .tile:nth-child(n+10){{display:none}} .trow.r2{{margin-left:0}} .tile{{width:auto;min-width:0;overflow:hidden;height:72px;border-radius:12px}} .tile .lm{{transform:none;width:78%!important;height:56%!important}} .tile img{{transform:none;max-width:78%!important;max-height:56%!important;width:auto!important;height:auto!important;object-fit:contain}}

.bfoot{{flex-direction:column;align-items:flex-start;gap:14px;margin-top:24px}}
.claims{{grid-template-columns:1fr 1fr;border-bottom:none;padding:0 20px}} .claim{{padding:30px 14px 30px 0;margin-right:14px;border-bottom:1px solid var(--line)}} .claim:nth-child(2n){{border-right:none;margin-right:0;padding-left:0}} .seal{{width:48px;height:48px;margin-bottom:18px}} .seal i{{width:20px;height:20px}} .claim h4{{font-size:18px}} .claim p{{font-size:14px}}
.testi{{grid-template-columns:1fr;gap:0;padding:72px 20px}} .testi .qm{{font-size:110px;height:60px}} .testi blockquote{{font-size:25px}}
.map{{grid-template-columns:1fr;gap:28px;padding-top:0}} .mlab{{font-size:9.5px;padding:3px 7px}} .dot{{width:8px;height:8px;box-shadow:0 0 0 3px rgba(255,113,57,.22)}} .pin{{font-size:10px;padding:3px 7px 3px 4px;gap:5px}} .pin.l{{padding:3px 4px 3px 7px;transform:translate(calc(-100% + 6px),-50%)}} .pin i{{width:8px;height:8px}}
.founders{{grid-template-columns:1fr;gap:28px}} .founders img{{height:340px;border-radius:20px}} .founders p{{font-size:16px}}
.faq{{grid-template-columns:1fr;gap:28px}} summary{{font-size:16px;grid-template-columns:32px 1fr 20px}} details p{{margin-left:32px;font-size:15px}}
.final{{grid-template-columns:1fr;margin:0 16px 40px;border-radius:24px}} .final .t{{padding:48px 26px}} .final h2{{font-size:38px}} .final .g{{min-height:200px;order:-1}} .final .g .logo{{width:90px}}
footer{{grid-template-columns:1fr;padding:0 20px 96px}} footer .legal{{flex-wrap:wrap;gap:10px 16px}}
.wa{{width:54px;height:54px;right:16px;bottom:16px}} .wa svg{{width:28px;height:28px}}
}}
</style></head><body><div class="wrap">
<nav><a class="logo">{LOGO}</a><ul><li>Snack boxes</li><li>Vending</li><li>Brands</li><li>About</li><li>FAQ</li></ul><div class="navr"><span class="lang"><b>EN</b> / PT</span><a class="btn p s">Get a quote</a><span class="burger"><i></i><i></i><i></i></span></div></nav>
<header class="hero"><div><div class="lbl">Healthy snacking for workplaces · Lisboa</div>
<h1>Feel-good snacks,<br><span>made in Portugal.</span></h1>
<p>Say goodbye to the same old snack drawer. We curate the best healthy snacks from independent Portuguese makers and bring them to your workplace, in weekly snack boxes or our own vending machines.</p>
<div class="ctas"><a class="btn p">Explore snack boxes →</a><a class="btn l">Host a vending machine</a></div>
<div class="choice"><span><b>✓</b>No installation fee</span><span><b>✓</b>Weekly restocks</span><span><b>✓</b>Local makers</span></div></div>
<div class="vis"><div class="orb"></div><img class="m" src="assets/img/cut_machine.png">
<div class="note n1" style="left:10px;top:170px"><b>Stocked weekly</b>Tracked remotely, never empty</div>
<div class="note n2" style="right:0;bottom:150px"><b>25+ local brands</b>Sweet, savoury & functional <span class="example">example</span></div></div></header>
<div class="proof"><span class="lbl" style="color:var(--soft)">Snacking at</span><div class="logos"><img src="assets/img/logo_idea_dark.png" alt="IDEA Spaces"><img src="assets/img/logo_lacs.png" alt="LACS" style="height:52px"><img src="assets/img/logo_dehouse.png" alt="DeHouse" style="height:16px"><img src="assets/img/logo_venturex.svg" alt="Venture X" style="height:30px"></div>
<div class="stats"><div class="stat">8<small>Machines in Lisbon</small></div><div class="stat">Weekly<small>Deliveries</small></div><div class="stat">25+<small>Local brands <span class="example">example</span></small></div></div></div>
<div class="mq marquee"><div class="track" style="gap:56px"><span>Natural ingredients</span><i></i><span>Portuguese makers</span><i></i><span>Plant-powered</span><i></i><span>Design-forward brands</span><i></i><span>Sustainably sourced</span><i></i><span>Natural ingredients</span><i></i><span>Portuguese makers</span><i></i></div></div>
<section class="offers"><div class="split"><div><div class="lbl">What we do</div><h2 class="h2">Two ways to<br>snack better at work.</h2></div><p class="sub">Choose a weekly snack box for your team or a Lofty machine for your building. We take care of everything else.</p></div>
<div class="grid"><div class="oc"><div class="img cut"><img src="assets/img/cut_snackpile.png" alt="Lofty snack selection"><span class="tagx">01 · For teams</span></div><div class="meta"><h3>Curated snack boxes</h3><p>A rotating mix of savoury, sweet and functional snacks, plus local drinks if you like, delivered in colourful foldable crates.</p>
<ul><li>Weekly or bi-weekly, on Mondays</li><li>New picks every 1–2 weeks</li><li>Sized to your team</li><li>Add drinks or Lisbon-roasted coffee</li></ul><div class="row"><a class="btn p">Request a tailored quote →</a><a class="tl">How it works</a></div></div></div>
<div class="oc"><div class="img"><img src="assets/img/machine.jpg" style="object-position:50% 45%"><span class="tagx">02 · For hosts</span></div><div class="meta"><h3>Lofty vending machines</h3><p>A beautifully wrapped machine for spaces with 100+ daily visitors, on a simple monthly service & maintenance plan, quoted for your space.</p>
<ul><li>No installation fee</li><li>Restocked weekly</li><li>Remote stock monitoring</li><li>Card payments, no cash needed</li></ul><div class="row"><a class="btn p">Host a machine →</a><a class="tl">How hosting works</a></div></div></div></div></section>
<section class="brands"><div class="split"><div><div class="lbl">On our shelves</div><h2 class="h2">The makers behind<br>every bite.</h2></div><p class="sub">Independent, design-forward brands we have tasted, met and love. Discover their snacks on the Brands page.</p></div>
<div class="trow r1 marquee"><div class="track" style="gap:16px">{r1}{r1}</div></div><div class="trow r2 marquee"><div class="track" style="gap:16px">{r2}{r2}</div></div>
<div class="bfoot"><span>A selection of the brands we stock.</span><a class="tl">Meet all our brands →</a></div></section>
<section class="claims">
<div class="claim"><div class="seal" style="background:var(--orange)"><i></i></div><h4>Portuguese brands</h4><p>We champion independent makers from across Portugal.</p></div>
<div class="claim"><div class="seal" style="background:var(--green)"><i></i></div><h4>Healthier choices</h4><p>Natural ingredients, less sugar, nothing artificial.</p></div>
<div class="claim"><div class="seal" style="background:var(--yellow)"><i></i></div><h4>Sustainable</h4><p>Local sourcing and short supply chains wherever we can.</p></div>
<div class="claim"><div class="seal" style="background:var(--purple)"><i></i></div><h4>Effortless</h4><p>Stocking, servicing and restocking are all on us.</p></div></section>
<section class="testi"><div class="qm">“</div><div><span class="example">Example testimonial</span><blockquote>Lofty turned our snack corner into something our members actually talk about. Beautiful machine, brilliant products.</blockquote><div class="who"><i></i><span><b>Community Manager</b> · Coworking space, Lisbon (placeholder)</span></div></div></section>
<section class="map"><div><div class="lbl">Find us</div><h2 class="h2">6 spaces,<br>8 machines.</h2><p class="sub" style="margin-top:18px">Lofty machines live in coworkings across Lisbon, and some spaces host more than one.</p>
<ul class="loc"><li>IDEA Spaces<span>São Sebastião</span></li><li>IDEA Spaces<span>Palácio</span></li><li>DeHouse<span>Picoas</span></li><li>Venture X<span>Avenida da Liberdade</span></li><li>LACS<span>Santos</span></li><li>LACS<span>Conde d’Óbidos</span></li></ul><p class="mapnote">Map data © OpenStreetMap contributors</p></div>
<div class="mapbox">{MAPL}<svg class="leaders" viewBox="0 0 1000 800" preserveAspectRatio="none"><line x1="523.4" y1="77.8" x2="470" y2="58"/><line x1="586.8" y1="122.1" x2="650" y2="98"/><line x1="600.6" y1="161.3" x2="650" y2="176"/><line x1="605.2" y1="270.0" x2="650" y2="272"/><line x1="406.2" y1="595.8" x2="500" y2="556"/><line x1="394.0" y1="618.2" x2="500" y2="652"/></svg><i class="dot" style="left:52.34%;top:9.73%"></i><i class="dot" style="left:58.68%;top:15.26%"></i><i class="dot" style="left:60.06%;top:20.16%"></i><i class="dot" style="left:60.52%;top:33.75%"></i><i class="dot" style="left:40.62%;top:74.47%"></i><i class="dot" style="left:39.40%;top:77.28%"></i><span class="mlab l" style="left:47.0%;top:7.25%">IDEA Spaces São Sebastião</span><span class="mlab r" style="left:65.0%;top:12.25%">DeHouse Picoas</span><span class="mlab r" style="left:65.0%;top:22.00%">IDEA Spaces Palácio</span><span class="mlab r" style="left:65.0%;top:34.00%">Venture X Liberdade</span><span class="mlab r" style="left:50.0%;top:69.50%">LACS Santos</span><span class="mlab r" style="left:50.0%;top:81.50%">LACS Conde d’Óbidos</span></div></section>
<section class="founders"><img src="assets/img/founders.jpg" style="object-position:40% 30%"><div><div class="lbl">Our story</div><h2 class="h2">Made in Lisbon,<br>by Fyodor & Alex.</h2><p>When we made Lisbon home and worked from spaces across the city, we missed healthy local snacks that were easy to discover. So we teamed up with innovative Portuguese makers. Lofty is how we bring them to the places people work.</p><p>Healthy? Yes. Boring? Never.</p><div class="sig">Fyodor & Alex</div><div class="ctas" style="margin-top:28px"><a class="tl">Read our story →</a></div></div></section>
<section class="faq"><div><div class="lbl">FAQ</div><h2 class="h2">Good questions.</h2><p class="sub" style="margin-top:18px">The essentials on snack boxes, machines and how we work.</p><div class="contact"><b>Still curious?</b>hello@loftymunchies.com<br>or message us on WhatsApp</div></div><div>{faq}</div></section>
<div class="final"><div class="t"><h2>Bring Lofty to<br>your workplace.</h2><p>Tell us about your team or space and we will come back with a tailored proposal.</p><div class="ctas"><a class="btn" style="background:var(--cream);color:var(--purple)">Snack boxes →</a><a class="btn" style="border:1px solid rgba(255,229,206,.6);color:var(--cream)">Vending machines</a></div></div><div class="g"><div class="logo">{LOGO}</div></div></div>
<footer><div>© 2026 Lofty · Mandala Crocante, Unipessoal Lda · Lisboa</div><div class="legal"><span>Termos</span><span>Política de Privacidade</span><span>Política de Cookies</span><span>Centro de Arbitragem</span><span>Livro de Reclamações</span></div></footer>
</div>{wa()}</body></html>'''
open("c.html","w").write(html)
