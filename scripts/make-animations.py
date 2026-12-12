"""Generates the animated SVG illustrations in public/images/anim/.
They are CSS-animated SVGs: GIF-like motion at a few KB, sharp at any size,
and static (final frame) for visitors who prefer reduced motion.
Run: python scripts/make-animations.py
"""
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'images', 'anim')
os.makedirs(OUT, exist_ok=True)

GREEN9, GREEN7, COURT, KITCHEN, BALL = '#053d2c', '#0b6e4f', '#1f8a63', '#3aa57c', '#d7f171'
RED, ORANGE = '#e5484d', '#f08a24'
FONT = "font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif"


def keyframes(name, frames):
    """frames: list of (percent, css) -> @keyframes block."""
    body = ''.join(f'{p:g}%{{{css}}}' for p, css in frames)
    return f'@keyframes {name}{{{body}}}'


def path_frames(points, hide_after=None):
    """points: list of (percent, x, y) for a ball moving in straight segments."""
    fr = [(p, f'transform:translate({x}px,{y}px)') for p, x, y in points]
    return fr


def svg(w, h, title, desc, style, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-labelledby="t d">'
            f'<title id="t">{title}</title><desc id="d">{desc}</desc>'
            f'<style>text{{{FONT}}}{style}'
            '@media (prefers-reduced-motion:reduce){*{animation:none!important}.lbl,.ring{opacity:1!important}}'
            f'</style>{body}</svg>')


def court_top(w=640, h=330):
    """Top view court: x 40..600 (44 ft), y 40..290 (20 ft). Net x=320, kitchen lines 231/409."""
    return (f'<rect width="{w}" height="{h}" rx="16" fill="#effaf4"/>'
            f'<rect x="40" y="40" width="560" height="250" fill="{COURT}"/>'
            f'<rect x="231" y="40" width="178" height="250" fill="{KITCHEN}"/>'
            '<g stroke="#fff" stroke-width="3" fill="none"><rect x="40" y="40" width="560" height="250"/>'
            '<line x1="231" y1="40" x2="231" y2="290"/><line x1="409" y1="40" x2="409" y2="290"/>'
            '<line x1="40" y1="165" x2="231" y2="165"/><line x1="409" y1="165" x2="600" y2="165"/></g>'
            f'<line x1="320" y1="30" x2="320" y2="300" stroke="{GREEN9}" stroke-width="5"/>'
            f'<text x="320" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="{GREEN9}">NET</text>'
            '<text x="275" y="170" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" opacity=".85">KITCHEN</text>'
            '<text x="365" y="170" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" opacity=".85">KITCHEN</text>')


def player(x, y, label, color, name, ncol='#fff'):
    return (f'<g><circle cx="{x}" cy="{y}" r="13" fill="{color}" stroke="#fff" stroke-width="2.5"/>'
            f'<text x="{x}" y="{y + 4.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">{label}</text>'
            f'<text x="{x}" y="{y - 19}" text-anchor="middle" font-size="11" font-weight="700" fill="{ncol}">{name}</text></g>')


def pill(x, y, text, color, cls, anchor='middle', wpx=None):
    wpx = wpx or (len(text) * 7.4 + 22)
    x0 = x - wpx / 2 if anchor == 'middle' else x
    return (f'<g class="lbl {cls}"><rect x="{x0}" y="{y - 15}" width="{wpx}" height="24" rx="12" fill="{color}"/>'
            f'<text x="{x0 + wpx / 2}" y="{y + 2}" text-anchor="middle" font-size="12.5" font-weight="800" fill="{GREEN9 if color == BALL else "#fff"}">{text}</text></g>')


def ring(x, y, cls, color='#fff'):
    return f'<circle class="ring {cls}" cx="{x}" cy="{y}" r="16" fill="none" stroke="{color}" stroke-width="3"/>'


# ---------------------------------------------------------------- two-bounce
def two_bounce():
    D = '8s'
    ball = path_frames([(0, 78, 222), (15, 505, 100), (21, 566, 102), (36, 150, 218), (41, 80, 214),
                        (55, 418, 226), (65, 205, 110), (100, 205, 110)])
    ball_op = [(0, 'opacity:1'), (64, 'opacity:1'), (68, 'opacity:0'), (98, 'opacity:0'), (100, 'opacity:1')]

    def show(start, end=93):
        return [(0, 'opacity:0'), (start - .1, 'opacity:0'), (start, 'opacity:1'), (end, 'opacity:1'), (end + 4, 'opacity:0'), (100, 'opacity:0')]

    def pop(start):
        return [(0, 'transform:scale(0);opacity:0'), (start - .1, 'transform:scale(0);opacity:0'),
                (start, 'transform:scale(.4);opacity:1'), (start + 8, 'transform:scale(1.6);opacity:0'), (100, 'transform:scale(1.6);opacity:0')]

    style = (
        f'.ball{{animation:mv {D} linear infinite,op {D} linear infinite;transform:translate(418px,226px)}}'
        f'.l1{{animation:s1 {D} infinite}}.l2{{animation:s2 {D} infinite}}.l3{{animation:s3 {D} infinite}}'
        f'.ring{{transform-box:fill-box;transform-origin:center;opacity:0}}'
        f'.r1{{animation:p1 {D} infinite}}.r2{{animation:p2 {D} infinite}}.r3{{animation:p3 {D} infinite}}'
        + keyframes('mv', ball) + keyframes('op', ball_op)
        + keyframes('s1', show(15)) + keyframes('s2', show(36)) + keyframes('s3', show(55))
        + keyframes('p1', pop(15)) + keyframes('p2', pop(36)) + keyframes('p3', pop(55))
    )
    body = (court_top()
            + '<path d="M78 222 L505 100 L566 102 L150 218 L80 214 L418 226" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 6" opacity=".35"/>'
            + player(70, 228, 'S', GREEN9, 'Server') + player(70, 105, 'P', GREEN9, 'Partner')
            + player(572, 104, 'R', ORANGE, 'Receiver') + player(432, 240, 'P', ORANGE, 'Partner')
            + ring(505, 100, 'r1') + ring(150, 218, 'r2') + ring(418, 226, 'r3', BALL)
            + pill(480, 142, '1  Serve must bounce', BALL, 'l1')
            + pill(160, 262, '2  Return must bounce', BALL, 'l2')
            + pill(500, 276, '3  Now anyone may volley', '#0e7c5a', 'l3')
            + f'<g class="ball"><circle r="8" fill="{BALL}" stroke="{GREEN9}" stroke-width="1.5"/></g>'
            + f'<text x="320" y="320" text-anchor="middle" font-size="13" font-weight="700" fill="{GREEN9}">The two-bounce rule: bounce, bounce, then play</text>')
    return svg(640, 330, 'Animation: the two-bounce rule',
               'The server serves diagonally and the ball must bounce in the receiver\'s court. The receiver returns it and it must bounce on the serving side. On the third shot, the receiving partner at the kitchen line may volley.',
               style, body)


# ---------------------------------------------------------------------- serve
def serve():
    D = '5s'
    ball = path_frames([(0, 34, 226), (40, 505, 100), (55, 540, 90), (100, 540, 90)])
    ball_op = [(0, 'opacity:1'), (55, 'opacity:1'), (62, 'opacity:0'), (96, 'opacity:0'), (100, 'opacity:1')]
    show = [(0, 'opacity:0'), (39.9, 'opacity:0'), (40, 'opacity:1'), (92, 'opacity:1'), (97, 'opacity:0'), (100, 'opacity:0')]
    pop = [(0, 'transform:scale(0);opacity:0'), (39.9, 'transform:scale(0);opacity:0'), (40, 'transform:scale(.4);opacity:1'),
           (52, 'transform:scale(1.7);opacity:0'), (100, 'transform:scale(1.7);opacity:0')]
    glow = [(0, 'opacity:.15'), (40, 'opacity:.15'), (45, 'opacity:.45'), (90, 'opacity:.3'), (100, 'opacity:.15')]
    style = (
        f'.ball{{animation:mv {D} cubic-bezier(.3,.1,.6,1) infinite,op {D} linear infinite;transform:translate(505px,100px)}}'
        f'.l1{{animation:sh {D} infinite}}.ring{{transform-box:fill-box;transform-origin:center;opacity:0;animation:pp {D} infinite}}'
        f'.target{{animation:gl {D} infinite}}'
        + keyframes('mv', ball) + keyframes('op', ball_op) + keyframes('sh', show) + keyframes('pp', pop) + keyframes('gl', glow)
    )
    body = (court_top()
            + f'<rect class="target" x="409" y="40" width="191" height="125" fill="{BALL}" opacity=".15"/>'
            + '<path d="M34 226 Q300 90 505 100" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 6" opacity=".6"/>'
            # forbidden landing zone markers
            + f'<g stroke="{RED}" stroke-width="4" stroke-linecap="round"><line x1="352" y1="92" x2="372" y2="112"/><line x1="372" y1="92" x2="352" y2="112"/></g>'
            + f'<text x="362" y="132" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">Kitchen</text>'
            + f'<text x="362" y="146" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">= fault</text>'
            + player(24, 230, 'S', GREEN9, 'Server', GREEN9)
            + player(572, 104, 'R', ORANGE, 'Receiver')
            + ring(505, 100, 'r1', BALL)
            + pill(462, 206, 'IN: diagonal court, past the kitchen', BALL, 'l1')
            + f'<g class="ball"><circle r="8" fill="{BALL}" stroke="{GREEN9}" stroke-width="1.5"/></g>'
            + f'<text x="320" y="320" text-anchor="middle" font-size="13" font-weight="700" fill="{GREEN9}">A legal serve: underhand, crosscourt, clears the kitchen</text>')
    return svg(640, 330, 'Animation: a legal pickleball serve',
               'The server stands behind the baseline in the right-hand court and serves diagonally. The ball clears the kitchen and lands in the opposite service court. A serve landing in the kitchen or on the kitchen line is a fault.',
               style, body)


# ------------------------------------------------------------- kitchen (side)
def kitchen():
    D = '9s'
    G = 250  # ground y

    def figure():
        # drawn with the front foot at x=0, ground at y=G
        return (f'<g stroke="{GREEN9}" stroke-width="7" stroke-linecap="round" fill="none">'
                f'<line x1="-26" y1="{G}" x2="-14" y2="{G - 42}"/><line x1="0" y1="{G}" x2="-10" y2="{G - 42}"/>'
                f'<line x1="-12" y1="{G - 44}" x2="-16" y2="{G - 92}"/>'
                f'<line x1="-15" y1="{G - 84}" x2="12" y2="{G - 66}"/></g>'
                f'<circle cx="-17" cy="{G - 106}" r="13" fill="{GREEN9}"/>'
                f'<rect x="10" y="{G - 86}" width="11" height="26" rx="5" fill="{ORANGE}" transform="rotate(20 15 {G - 73})"/>'
                f'<circle class="foot" cx="0" cy="{G - 2}" r="9" fill="{RED}" opacity="0"/>')
    # Player positions: legal front foot at x=292 (line at 310); fault front foot at 318 (on the line)
    move = [(0, 'transform:translateX(292px)'), (46, 'transform:translateX(292px)'), (52, 'transform:translateX(318px)'),
            (95, 'transform:translateX(318px)'), (100, 'transform:translateX(292px)')]
    ball = path_frames([(0, 640, 120), (8, 640, 120), (16, 470, 140), (24, 308, 176), (32, 520, 150), (36, 640, 140),
                        (56, 640, 120), (64, 470, 140), (72, 334, 176), (80, 520, 150), (84, 640, 140), (100, 640, 140)])
    legal = [(0, 'opacity:0'), (23.9, 'opacity:0'), (24, 'opacity:1'), (44, 'opacity:1'), (47, 'opacity:0'), (100, 'opacity:0')]
    fault = [(0, 'opacity:0'), (71.9, 'opacity:0'), (72, 'opacity:1'), (94, 'opacity:1'), (97, 'opacity:0'), (100, 'opacity:0')]
    foot = [(0, 'opacity:0'), (71.9, 'opacity:0'), (72, 'opacity:.9'), (94, 'opacity:.9'), (97, 'opacity:0'), (100, 'opacity:0')]
    style = (
        f'.who{{animation:mv {D} ease-in-out infinite;transform:translateX(318px)}}'
        f'.ball{{animation:bl {D} linear infinite;transform:translate(334px,176px)}}'
        f'.legal{{animation:lg {D} infinite;opacity:0}}.fault{{animation:ft {D} infinite}}.foot{{animation:fo {D} infinite}}'
        + keyframes('mv', move) + keyframes('bl', ball) + keyframes('lg', legal) + keyframes('ft', fault) + keyframes('fo', foot)
        + '@media (prefers-reduced-motion:reduce){.legal{opacity:0!important}.foot{opacity:.9!important}}'
    )
    body = (f'<rect width="640" height="300" rx="16" fill="#effaf4"/>'
            f'<rect x="0" y="{G}" width="640" height="50" fill="{COURT}"/>'
            f'<rect x="310" y="{G}" width="90" height="50" fill="{KITCHEN}"/>'
            f'<rect x="306" y="{G}" width="8" height="50" fill="#fff"/>'
            f'<rect x="398" y="{G - 72}" width="5" height="122" fill="{GREEN9}"/>'
            f'<path d="M400 {G - 70} L400 {G}" stroke="{GREEN9}" stroke-width="2" stroke-dasharray="3 3"/>'
            f'<text x="357" y="{G + 38}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">KITCHEN (7 ft)</text>'
            f'<text x="296" y="{G + 38}" text-anchor="end" font-size="11.5" font-weight="700" fill="#fff">kitchen line (counts as kitchen) →</text>'
            f'<text x="402" y="{G - 80}" text-anchor="middle" font-size="12" font-weight="800" fill="{GREEN9}">NET</text>'
            f'<g class="who">{figure()}</g>'
            f'<g class="ball"><circle r="8" fill="{BALL}" stroke="{GREEN9}" stroke-width="1.5"/></g>'
            + pill(160, 60, 'LEGAL: both feet behind the line', '#0e7c5a', 'legal', wpx=250)
            + pill(160, 60, 'FAULT: foot on the kitchen line', RED, 'fault', wpx=250)
            + f'<text x="320" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="{GREEN9}">The kitchen rule: no volleys while touching the kitchen or its line</text>')
    return svg(640, 300, 'Animation: the kitchen (non-volley zone) rule',
               'Side view. A player volleys with both feet behind the kitchen line: legal. The player then steps forward so the front foot touches the kitchen line and volleys again: fault.',
               style, body)


for name, fn in [('two-bounce-rule', two_bounce), ('legal-serve', serve), ('kitchen-volley-rule', kitchen)]:
    with open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(fn())
    print(name, os.path.getsize(os.path.join(OUT, name + '.svg')), 'bytes')
