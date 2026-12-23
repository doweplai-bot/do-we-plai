import re,json
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor, white
src=open('/home/claude/basta/index.html',encoding='utf8').read()
arr=lambda n: json.loads(re.search(r"const "+n+r"=(\[.*?\]);",src).group(1).replace("'",'"'))
EASY,HARD=arr('EASY'),arr('HARD')
LET=list('ABCDEFGHIJLMNOPRSTUV')
RED,BLUE,INK,YEL,GRN,ORG=map(HexColor,['#e8382c','#1f2b7a','#1b1b2e','#ffd23f','#2f9a3a','#e8781a'])
W,H=A4;CW,CH=63*mm,88*mm;MX=(W-3*CW)/2;MY=(H-3*CH)/2
B='Helvetica-Bold';R='Helvetica'
c=canvas.Canvas('/home/claude/pdfgen/Stop relámpago - cartas imprimibles.pdf',pagesize=A4)
c.setTitle('Stop relámpago - cartas imprimibles');c.setAuthor('Juegos en familia')

def center_lines(lines,x,y,font,size,lead):
    for i,l in enumerate(lines): c.drawCentredString(x,y-i*lead,l)

# hoja de reglas
c.setFillColor(BLUE);c.rect(0,H-60*mm,W,60*mm,0,1)
c.setFillColor(YEL);c.setFont(B,40);c.drawString(20*mm,H-32*mm,'Stop relámpago');
c.setFillColor(white);c.setFont(B,15);c.drawString(20*mm,H-44*mm,'Cartas para imprimir y jugar sin tablet')
y=H-75*mm
def h(t):
    global y;c.setFillColor(RED);c.setFont(B,16);c.drawString(20*mm,y,t);y-=8*mm
def p(t,size=12):
    global y;c.setFillColor(INK);c.setFont(R,size)
    for l in simpleSplit(t,R,size,W-40*mm):c.drawString(20*mm,y,l);y-=size*0.5*mm
    y-=3*mm
h('Qué hay que imprimir')
p(f'Páginas 2 a 8: {len(LET)*3} cartas de letra (las 20 letras, 3 veces cada una). Páginas 9 en adelante: {len(EASY)+len(HARD)} cartas de categoría. Las de etiqueta verde son fáciles (Peques) y las naranjas, difíciles (Mayores).')
p('Imprime al 100 % (sin «ajustar a la página»), mejor en cartulina de unos 200 g. Recorta por las líneas discontinuas. Cada carta mide 63 × 88 mm, como una carta de baraja normal, así que caben en fundas estándar.')
h('Preparación')
p('Baraja por separado las letras y las categorías. Reparte 5 letras boca arriba a cada jugador (3 para partidas cortas o con peques, 7 para alargarla). El resto de letras forman el mazo de castigo. Pon el mazo de categorías boca abajo en el centro. Para jugar con peques, usa solo las categorías de etiqueta verde.')
h('Cómo se juega')
p('1. Se da la vuelta a una categoría. Todos juegan a la vez: no hay turnos.')
p('2. Quien tenga una palabra de esa categoría que empiece por una de sus letras la dice en voz alta y pone esa carta de letra encima de la categoría.')
p('3. En cuanto alguien juega, se da la vuelta a una categoría nueva y se sigue.')
p('4. Si los demás no dan por buena la palabra, el jugador recupera su letra y roba otra del mazo de castigo.')
p('5. Si nadie encuentra palabra, se pasa a otra categoría.')
p('6. Quien se quede antes sin letras grita «¡Stop!» y gana la ronda. Se juega a 3 o 5 rondas ganadas.')
c.setFillColor(HexColor('#777777'));c.setFont(R,10);c.drawString(20*mm,15*mm,'Versión casera para jugar en familia. Para la versión de tablet, abre «Juegos en familia».')
c.showPage()

def grid(cards,drawfn):
    for k in range(0,len(cards),9):
        page=cards[k:k+9]
        for j,cd in enumerate(page):
            col,row=j%3,j//3;x=MX+col*CW;yb=H-MY-(row+1)*CH
            drawfn(cd,x,yb)
        c.setDash(3,3);c.setStrokeColor(HexColor('#999999'));c.setLineWidth(.5)
        rows=(len(page)+2)//3
        for i in range(4):c.line(MX+i*CW,H-MY,MX+i*CW,H-MY-rows*CH)
        for i in range(rows+1):c.line(MX,H-MY-i*CH,MX+3*CW,H-MY-i*CH)
        c.setDash();c.showPage()

def letter(L,x,y):
    pad=3*mm
    c.setFillColor(white);c.setStrokeColor(RED);c.setLineWidth(3);c.roundRect(x+pad,y+pad,CW-2*pad,CH-2*pad,4*mm,1,1)
    c.setFillColor(RED);c.setFont(B,120);c.drawCentredString(x+CW/2,y+CH/2-42,L)
    c.setFont(B,20);c.drawString(x+7*mm,y+CH-14*mm,L)
    c.saveState();c.translate(x+CW-7*mm,y+14*mm);c.rotate(180);c.drawString(0,0,L);c.restoreState()
    c.setFillColor(INK);c.setFont(B,8);c.drawCentredString(x+CW/2,y+8*mm,'LETRA')

def category(cd,x,y):
    t,lvl=cd;pad=3*mm
    c.setFillColor(white);c.setStrokeColor(BLUE);c.setLineWidth(3);c.roundRect(x+pad,y+pad,CW-2*pad,CH-2*pad,4*mm,1,1)
    c.setFillColor(BLUE);c.roundRect(x+pad,y+CH-pad-18*mm,CW-2*pad,18*mm,4*mm,0,1);c.rect(x+pad,y+CH-pad-18*mm,CW-2*pad,8*mm,0,1)
    c.setFillColor(YEL);c.setFont(B,14);c.drawCentredString(x+CW/2,y+CH-pad-11*mm,'CATEGORÍA')
    for size in (22,20,18,16,14):
        lines=simpleSplit(t,B,size,CW-14*mm)
        if len(lines)<=4:break
    lead=size*1.15;tot=lead*len(lines)
    c.setFillColor(INK);c.setFont(B,size)
    center_lines(lines,x+CW/2,y+CH/2-4*mm+tot/2-size*.8,B,size,lead)
    col=GRN if lvl=='e' else ORG
    c.setFillColor(col);c.roundRect(x+CW/2-14*mm,y+8*mm,28*mm,7*mm,3.5*mm,0,1)
    c.setFillColor(white);c.setFont(B,9);c.drawCentredString(x+CW/2,y+10.3*mm,'PEQUES' if lvl=='e' else 'MAYORES')

grid([L for L in LET for _ in range(3)],letter)
grid([(t,'e') for t in EASY]+[(t,'h') for t in HARD],category)
c.save()
print(len(LET)*3,len(EASY)+len(HARD))
