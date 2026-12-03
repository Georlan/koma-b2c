"""Build original KÔMA Fachada display face. Requires fonttools[woff].
Usage from the repo root: python docs/design/tools/build-koma-fachada.py
"""
from collections import OrderedDict
from pathlib import Path
import unicodedata
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables._g_l_y_f import flagOverlapSimple

# Hand-set signage skeletons, in a 6x8 coordinate grid. Short diagonals
# echo corners of the KÔMA wordmark rather than modifying a third-party font.
S = {
 'A': ['0,0 2.45,7 3.25,7 5.7,0','1,2.5 4.7,2.5'],
 'B': ['0,0 0,7 3.8,7 5.2,5.9 5.2,4.6 4.1,3.6 0,3.6','4.1,3.6 5.45,2.6 5.45,1.1 4.1,0 0,0'],
 'C': ['5.4,6 4.25,7 1.5,7 0,5.55 0,1.45 1.5,0 4.25,0 5.4,1'],
 'D': ['0,0 0,7 3.65,7 5.6,5.1 5.6,1.9 3.65,0 0,0'],
 'E': ['5.2,7 0,7 0,0 5.2,0','0,3.55 4.25,3.55'],
 'F': ['5.2,7 0,7 0,0','0,3.55 4.25,3.55'],
 'G': ['5.45,6 4.25,7 1.5,7 0,5.5 0,1.5 1.5,0 4.25,0 5.45,1.2 5.45,3.2 3,3.2'],
 'H': ['0,0 0,7','5.3,0 5.3,7','0,3.6 5.3,3.6'],
 'I': ['0,7 2.55,7','1.28,7 1.28,0','0,0 2.55,0'],
 'J': ['5.1,7 5.1,1.4 3.7,0 1.35,0 0,1.15'],
 'K': ['0,0 0,7','5.4,7 0,2.65','2.25,4.45 5.65,0'],
 'L': ['0,7 0,0 5.15,0'],
 'M': ['0,0 0,7 .5,7 3.2,3.6 5.9,7 6.4,7 6.4,0'],
 'N': ['0,0 0,7 .3,7 5.6,0 5.8,0 5.8,7'],
 'O': ['1.5,7 4.1,7 5.6,5.5 5.6,1.5 4.1,0 1.5,0 0,1.5 0,5.5 1.5,7'],
 'P': ['0,0 0,7 4,7 5.35,5.75 5.35,4.45 4,3.2 0,3.2'],
 'Q': ['1.5,7 4.1,7 5.6,5.5 5.6,1.5 4.1,0 1.5,0 0,1.5 0,5.5 1.5,7','3.7,2 5.85,-.25'],
 'R': ['0,0 0,7 4,7 5.35,5.75 5.35,4.45 4,3.2 0,3.2','3.15,3.2 5.6,0'],
 'S': ['5.35,6 4.25,7 1.25,7 0,5.75 0,4.55 1,3.75 4.4,3.15 5.4,2.35 5.4,1.2 4.2,0 1.05,0 0,1.05'],
 'T': ['0,7 5.6,7','2.8,7 2.8,0'],
 'U': ['0,7 0,1.55 1.5,0 4.15,0 5.65,1.55 5.65,7'],
 'V': ['0,7 2.65,0 3.25,0 5.9,7'],
 'W': ['0,7 1.35,0 2,0 3.75,4.4 5.5,0 6.15,0 7.5,7'],
 'X': ['0,7 5.5,0','5.5,7 0,0'],
 'Y': ['0,7 2.8,3.85 5.6,7','2.8,3.85 2.8,0'],
 'Z': ['0,7 5.5,7 0,0 5.5,0'],
 '.': ['0,0 .36,0'], ',': ['.45,.2 0,-.95'],
 '!': ['.2,7 .2,2.35','.2,0 .24,0'],
 '?': ['0,5.85 1.25,7 3.35,7 4.5,5.8 4.5,4.65 2.25,3.05 2.25,2.15','2.25,0 2.29,0'],
 '-': ['0,3.1 3,3.1'],
}
MARKS = {
 '\u0300': ['2.6,8.65 1.5,9.55'], '\u0301': ['2.1,8.65 3.35,9.55'],
 '\u0302': ['1.05,8.55 2.65,9.6 4.25,8.55'],
 '\u0303': ['1,8.85 1.85,9.35 3.1,8.75 4.05,9.2'],
 '\u0327': ['2.6,-.4 3,-1.4 2,-1.8'],
}
VALUES = OrderedDict((('space', []),))
VALUES.update((f'u{ord(k):04X}',v) for k,v in S.items())
for c in 'ÁÀÂÃÉÊÍÓÔÕÚÇ':
 b,m=unicodedata.normalize('NFD',c)
 VALUES[f'u{ord(c):04X}']=S[b]+MARKS[m]
GLYPHS = {}
METRICS = {}
def glyph(paths):
 pen=TTGlyphPen(None)
 def poly(points):
  q=[(round(91*x+88), round(91*y+60)) for x,y in points]
  pen.moveTo(q[0])
  for xy in q[1:]:pen.lineTo(xy)
  pen.closePath()
 import math
 max_x=0
 for seq in paths:
  points=[tuple(map(float,t.split(','))) for t in seq.split()]
  max_x=max(max_x,*[p[0] for p in points])
  for (x,y),(xx,yy) in zip(points,points[1:]):
   length=math.hypot(xx-x,yy-y)
   nx,ny=-(yy-y)/length*.66,(xx-x)/length*.66
   poly([(x+nx,y+ny),(xx+nx,yy+ny),(xx-nx,yy-ny),(x-nx,y-ny)])
  for x,y in points:
   poly([(x+.66*math.cos(-i*math.pi/4),y+.66*math.sin(-i*math.pi/4)) for i in range(8)])
 g=pen.glyph()
 if g.numberOfContours>0:
  g.flags[0] |= flagOverlapSimple
 return g,(round(max_x*91+176) if paths else 280,28 if paths else 0)
for name,paths in [('.notdef',[]),*VALUES.items()]:
 GLYPHS[name],METRICS[name]=glyph(paths)
cmap={32:'space'}
for key in VALUES:
 if key.startswith('u'):
  cp=int(key[1:],16);cmap[cp]=key
  if chr(cp).isalpha():cmap[ord(chr(cp).lower())]=key
f=FontBuilder(1000,isTTF=True)
f.setupGlyphOrder(list(GLYPHS))
f.setupCharacterMap(cmap)
f.setupGlyf(GLYPHS)
f.setupHorizontalMetrics(METRICS)
f.setupHorizontalHeader(ascent=1020,descent=-155)
f.setupNameTable({'familyName':'KOMA Fachada','styleName':'Display','uniqueFontIdentifier':'KOMA-Fachada-Display-1','fullName':'KOMA Fachada Display','psName':'KOMA-Fachada-Display','version':'Version 1.0'})
f.setupOS2(sTypoAscender=1020,sTypoDescender=-155,usWinAscent=1080,usWinDescent=155,usWeightClass=700)
f.setupPost()
f.font.flavor='woff2'
f.font.recalcTimestamp=False
f.font['head'].created=f.font['head'].modified=3872680000
f.save(Path('apps/web/public/fonts/koma-fachada.woff2'))
