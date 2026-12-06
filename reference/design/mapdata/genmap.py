import json,math
LAT0,LAT1=38.693,38.7375; H=800; W=1000
s=H/(LAT1-LAT0); sx=s*math.cos(math.radians(38.716))
cx=-9.1544; lon0=cx-W/2/sx
def P(la,lo): return ((lo-lon0)*sx,(LAT1-la)*s)
d=json.load(open('osm.json'))
coast=json.load(open('coast.json'))
pts=[P(g['lat'],g['lon']) for g in coast]
# simplify: drop points closer than 1.5 units
simp=[pts[0]]
for p in pts[1:]:
    if math.dist(p,simp[-1])>1.5: simp.append(p)
end=simp[-1]
poly=simp+[(3000,end[1]),(3000,3000),(-3000,3000),(-3000,simp[0][1])]
water='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in poly)+'Z'
d2=json.load(open('osm2.json'))
def pth(geom): return 'M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in (P(g['lat'],g['lon']) for g in geom))
R={'tertiary':[],'secondary':[],'primary':[]};park=[]
for e in d['elements']+d2['elements']:
    t=e['tags']
    if t.get('leisure')=='park': park.append(pth(e['geometry'])+'Z');continue
    h=t.get('highway')
    if not h: continue
    if h=='trunk': h='primary'
    if h in R: R[h].append(pth(e['geometry']))
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800" fill="none">
<rect width="1000" height="800" fill="var(--land,#F7EEE6)"/>
<path d="{' '.join(park)}" fill="var(--park,#EFE8D9)"/>
<g stroke-linecap="round" stroke-linejoin="round"><path d="{' '.join(R['tertiary'])}" stroke="var(--road2,#F1E6DC)" stroke-width="3"/>
<path d="{' '.join(R['secondary'])}" stroke="var(--road2,#F1E6DC)" stroke-width="4.5"/>
<path d="{' '.join(R['primary'])}" stroke="var(--road,#EBDCCF)" stroke-width="6.5"/></g>
<path d="{water}" fill="var(--water,#D9CCE2)"/>
<text x="760" y="720" font-family="Metropolis, sans-serif" font-size="20" letter-spacing="7" fill="var(--watertext,#735587)" opacity=".7">RIO TEJO</text>
</svg>'''
open('../assets/map_lisbon.svg','w').write(svg)
LOC={"sseb":(38.73317,-9.15273),"pal":(38.72853,-9.14723),"deh":(38.73071,-9.14821),"vx":(38.72248,-9.14690),"santos":(38.70436,-9.16109),"conde":(38.70311,-9.16196)}
json.dump({k:P(*v) for k,v in LOC.items()},open('pins.json','w'))
print(len(svg), {k:tuple(round(c) for c in P(*v)) for k,v in LOC.items()})
