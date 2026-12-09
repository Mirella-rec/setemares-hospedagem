"""Contraste WCAG dos pares de cor da marca: python3 scripts/contrast.py"""
C = {"ink": "#0f2d45", "ink2": "#2a4a63", "mut": "#5c7083", "paper": "#fffcf5", "sand": "#fff5db",
     "sand2": "#e8f5fe", "sky": "#38b7fe", "sea": "#0b6fa8", "navy": "#0c3553", "sun": "#ffde59",
     "coral": "#c23d27", "white": "#ffffff", "err": "#b42318", "ok": "#1f7a46", "wa": "#25d366"}

def lum(h):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def ratio(a, b):
    la, lb = sorted((lum(C[a]), lum(C[b])), reverse=True)
    return (la + 0.05) / (lb + 0.05)

PAIRS = [("ink", "paper"), ("ink2", "paper"), ("mut", "paper"), ("mut", "white"), ("mut", "sand"),
         ("sea", "paper"), ("sea", "white"), ("white", "sea"), ("white", "navy"), ("sun", "navy"),
         ("ink", "sun"), ("ink", "sky"), ("white", "sky"), ("white", "coral"), ("coral", "white"),
         ("err", "white"), ("ok", "white"), ("ink", "wa"), ("ink", "sand2"), ("sea", "sand2")]
for fg, bg in PAIRS:
    r = ratio(fg, bg)
    tag = "AA" if r >= 4.5 else ("AA grande" if r >= 3 else "FALHA")
    print(f"{fg:>6} sobre {bg:<6} {r:5.2f}:1  {tag}")
