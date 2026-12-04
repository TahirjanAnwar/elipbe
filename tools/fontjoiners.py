"""Add the invisible joiner characters to the Uyghur fonts (python tools/fontjoiners.py fonts/*.ttf).

The app colours parts of a word with <span>s and keeps the letters joined with zero-width joiners
(U+200D). The UKIJ fonts have no glyph for the joiners. Chrome does not mind, but Safari (iPhone, iPad,
Mac) then takes the joiner from another font and shows every letter of the word on its own.
This adds an empty, zero-width glyph for U+200C to U+200F (ZWNJ, ZWJ, LRM, RLM) and changes nothing else.
Running it again does nothing.
"""
import sys

from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph

JOINERS = {0x200C: 'uni200C', 0x200D: 'uni200D', 0x200E: 'uni200E', 0x200F: 'uni200F'}

for path in sys.argv[1:]:
    font = TTFont(path)
    if all(cp in font.getBestCmap() for cp in JOINERS):
        print(f'{path}: already has the joiners')
        continue
    order = list(font.getGlyphOrder())
    font.setGlyphOrder(order + [n for n in JOINERS.values() if n not in order])
    for cp, name in JOINERS.items():
        if name not in font['glyf'].glyphs:
            font['glyf'][name] = Glyph()  # no outline
        font['hmtx'][name] = (0, 0)  # no width
        for table in font['cmap'].tables:
            if table.isUnicode():
                table.cmap[cp] = name
    font['OS/2'].ulUnicodeRange1 |= 1 << 31  # the font now covers some General Punctuation
    font.save(path)
    print(f'{path}: joiners added')
