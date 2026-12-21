"""Native 19px glyphs. Symmetric patterns include the center column."""
from PIL import Image, ImageDraw

# shadow, dark accent, midtone, light accent, ivory
PALETTES = [
    ('#1c1421','#671c2c','#ce2831','#ff6444','#fff5d9'),
    ('#211728','#811f30','#dd3030','#ff8346','#fff9ea'),
    ('#0c1c31','#0c4367','#0085c3','#40d5ff','#f3ffff'),
]
RED = [
    # 冲盈
    '....rr....','.....rr..w','..rrrrr.w.',
    '...rwww.w.','...rw..w..','...rw.w..w',
    '...r.w...w','..r.w...w.','.r.w..ww..',
    'r.w..w..ww','.r.w..ww..','..r.w....w',
    '...r.w..w.','...rw.w..w','...rw..w..',
    '...rwww.w.','..rrrrr.w.','.....rr..w','....rr....',
]
DRAGON = [
    '...w..w...','...ww..w.r','r...ww.w.r',
    '.rr..www.r','..rr..wwrr','w..ww..wwr',
    '.ww.www.ww','..ww..ww.w','r..www..ww',
    '.rr..ww..w','..rw...hh.','..r.ww..hh',
    '.r...www..','r..w..w.ww','..ww..rw..',
    '.ww..rr.ww','....rr.w.w','...rr.w..w','..rr.....h',
]
TOWER = [
    '....rr...w','.....rr.ww','..rrrrrwww',
    '...rr.ww..','....rww..r','....rw..rr',
    'r...rw..rr','.r..r..r.w','..rrr.r.w.',
    '...rr..w.r','.wwr..w.rr','...r...w.r',
    '..ww..w.w.','.w..ww.r.w','w.....w.w.',
    '...rr..w.r','..rr..w.w.','.rr..w.r.w','rr..w.rrr.',
]
STAVES = [
    '..........','..www.....','.w...w...h',
    '.w.ww.w..h','..w.w.w..w','...ww.w.rw',
    '....ww.rrw','...rr.w.rr','..rrr..w.r',
    '.hwwwhr.w.','..rrr..w.r','..rrr.w.rr',
    '..rr.w.rrw','..r.w.rrrh','...w.rrrrh',
    '..w.rrrrrh','.w.rrrrrrh','..rrrrrrrh','..rrrrrrrh',
]
ERUPT = [
    'w....rr..w','.ww...rr.w','...ww..r.w',
    'r....w.rrw','.rr...w.rr','...rr..w.r',
    '.....rr.ww','rr.....r..','..rrr...hh',
    '.....rwwww','.....wwwww','...ww.ww.w',
    '..ww.w..rr','.www.w.rrr','ww..w.rrrh',
    'w..w.rrrhh','..w.rrrhhw','.w.rrrhhww','..rrrhhwww',
]
FLAME = [
    '....rrwrrrrrrrr....','....rrwwrrrrrrr....','.....rrwwwrrrr.....',
    '.....rrwwwwrrr.....','.....rrrwwwwrr.....','......rrwwwwwr.w...',
    '..r...rwwwwww..ww..','..rr..rwwwwwww..w..','..rr..wwwwwwww.ww..',
    'r..r.wwwwwwwwwwww.r','rr...wwwwrwwwwwww.r','rrr.wwwwrrwwwwwww.r',
    '.rr.wwwwrrrwwwwww.r','..r.wwwwrhrrwwww.rr','..r.wwwwrhhrwwww.rr',
    '.rw..wwwrhhrwww.rr.','.rww..wwrrhrrw.rr..','..rrww..rrrrr.rr...',
    '....rrr..rrr.rr....',
]
MED = [
    '.........h','.......hhh','.....hh..r','...hh.rrrr',
    '.hh.rrrrrr','.h.rrrrrrr','.h.rrrrrrr','.h.rrrrrrr',
    '.h.rrrrrrr','.h.rrrrrrr','.h.rrrrrrr','.h.rrrrrrr',
    '.h.rrrrrrr','.h.rrrrrrr','.hh.rrrrrr','...hh.rrrr',
    '.....hh..r','.......hhh','.........h',
]

def atlas():
    out = Image.new('RGB',(57,57))
    for index, pattern in enumerate([RED,DRAGON,TOWER,STAVES,FLAME,ERUPT,MED,MED,[]]):
        palette = dict(zip('.drhw', PALETTES[index//3]))
        im = Image.new('RGB',(19,19),palette['.'])
        draw = ImageDraw.Draw(im)
        for y,row in enumerate(pattern):
            assert len(row) in (10,19)
            for x,key in enumerate(row if len(row)==19 else row+row[-2::-1]):
                draw.point((x,y),palette[key])
        if index in (6,7):
            for sign in (-1,1):
                for y in (6,12):
                    draw.line((9+sign*6,y,9+sign*5,y+(1 if y==6 else -1)),palette['w'],1)
        if index==6:
            draw.rectangle((8,4,10,10),palette['w'])
            for x in range(6):
                y=8+x*3//4
                for sign in (-1,1):
                    draw.line((9+x*sign,y,9+x*sign,y+1),palette['w'])
        if index==7:
            draw.rounded_rectangle((5,3,13,15),radius=4,fill=palette['d'])
            draw.rounded_rectangle((6,4,12,14),radius=3,fill=palette['w'])
            draw.rectangle((6,9,12,9),palette['d'])
            draw.rectangle((7,10,11,12),palette['r'])
            draw.rectangle((8,12,10,13),palette['r'])
        if index==8:  # 钙质化 · offset lattice of mineral nodes
            for y in range(2,19,4):
                for x in range(1 if y%8==2 else 3,19,4):
                    draw.rectangle((x-1,y-1,x+1,y+1),palette['r' if y<10 else 'h'])
            for y in range(3,19,4):
                for x in range(4 if y%8==3 else 1,19,6):
                    draw.ellipse((x-2,y-2,x+2,y+2),palette['.'])
                    draw.rectangle((x-1,y-1,x+1,y+1),palette['w'])
        out.paste(im,(index%3*19,index//3*19))
    return out
