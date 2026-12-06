# Adds pt-PT accented letters to Monotalic Bold by combining Monotalic base letters
# with accent marks borrowed from Space Mono Bold (OFL). Output: Monotalic-Bold-pt.ttf
from fontTools.ttLib import TTFont
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
M=TTFont('Monotalic-Bold-clean.ttf'); S=TTFont('/usr/share/fonts/truetype/sand-box/google/Space Mono/SpaceMono-Bold.ttf')
mg=M.getGlyphSet(); sg=S.getGlyphSet(); mc=M.getBestCmap(); sc=S.getBestCmap()
CH='áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ'
def bbox(font,name):
    g=font['glyf'][name]; g.recalcBounds(font['glyf']); return g.xMin,g.yMin,g.xMax,g.yMax
order=list(M.getGlyphOrder())
for ch in CH:
    sname=sc[ord(ch)]; sgl=S['glyf'][sname]
    import unicodedata
    base=unicodedata.normalize('NFD',ch)[0]
    mbase=mc[ord(base)]; sbase=sc[ord(base)]
    if sgl.isComposite():
        marks=[(c.glyphName,c.x,c.y) for c in sgl.components[1:]]
    else:
        marks=[('cedilla',None,0)]  # Ccedilla/ccedilla are simple in Space Mono
    pen=TTGlyphPen(mg); mg[mbase].draw(pen)
    mb=bbox(M,mbase); sb=bbox(S,sbase)
    dx=((mb[0]+mb[2])-(sb[0]+sb[2]))/2
    for mname,x,y in marks:
        mk=bbox(S,mname)
        dy=0
        if x is None:
            x=(mb[0]+mb[2])/2-(mk[0]+mk[2])/2-dx
        if mk[1]+y>300:  # mark above: align to Monotalic base height
            dy=mb[3]-sb[3]
        if base.lower()=='i': dy=0 if base.islower() else dy
        rp=DecomposingRecordingPen(sg); sg[mname].draw(rp); rp.replay(TransformPen(pen,(1,0,0,1,x+dx,y+dy)))
    glyph=pen.glyph()
    name='pt_'+sname
    M['glyf'][name]=glyph; order.append(name)
    M['hmtx'][name]=(M['hmtx'][mbase][0],glyph.xMin if hasattr(glyph,'xMin') else 0)
    for t in M['cmap'].tables:
        if t.isUnicode(): t.cmap[ord(ch)]=name
M.setGlyphOrder(order); M['glyf'].glyphOrder=order
M['maxp'].numGlyphs=len(order)
if 'post' in M: M['post'].formatType=3.0
M.save('Monotalic-Bold-pt.ttf'); print('ok',len(order))
