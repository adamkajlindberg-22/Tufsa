#!/usr/bin/env python3
"""Tufsa – bygger alla mejl i tre versioner från samma källa:
   shopify/  Liquid-mallar för Shopifys aviseringar (Inställningar > Aviseringar)
   klaviyo/  HTML-mallar för Klaviyos flöden och kampanjer
   forhandsvisning/  samma mejl med exempeldata, för att titta på dem i webbläsaren
Kör:  python3 mejl/bygg.py
Ändra SITE och BILDER när butiken har sin riktiga domän, och FIRMA när företagsuppgifterna är klara."""
import re
import os, json, html

SITE = "https://adamkajlindberg-22.github.io/Tufsa/"
BILDER = SITE + "mejl/img/"
FIRMA = {"namn": "Tufsa AB", "orgnr": "", "adress": "Exempelgatan 1, 111 11 Stockholm", "epost": "support@tufs.se"}
HERE = os.path.dirname(os.path.abspath(__file__))

C = dict(bg="#F1E8D6", panel="#FFFDF8", ink="#14241C", muted="#56605A", brand="#1A4A36", pine="#0E2A1E",
         sun="#F7BE38", berry="#B4372B", line="#E3D9C5", soft="#F6EFE2", cream="#FBF6EC", sage="#DDE9D6")
SERIF = "'Young Serif','Iowan Old Style','Palatino Linotype',Georgia,serif"
SANS = "'Instrument Sans','Segoe UI',Helvetica,Arial,sans-serif"


class T:
    """En målplattform. x(uttryck, exempel) ger uttrycket i mallen och exemplet i förhandsvisningen."""
    def __init__(self, kind):
        self.kind = kind
        self.pv = kind == "preview"
        self.img = "../img/" if self.pv else BILDER
    def x(self, expr, sample):
        return html.escape(str(sample)) if self.pv else expr
    def raw(self, expr, sample=""):
        return sample if self.pv else expr
    def loop(self, open_, close, items, fn):
        if self.pv:
            return "".join(fn(i) for i in items)
        return open_ + fn(None) + close


# ---------- byggstenar ----------
def esc(s): return html.escape(s, quote=True)

def p(text, size=16, color=None, align="center", pad="0 0 16px", extra=""):
    return f'<p style="margin:0;padding:{pad};font-family:{SANS};font-size:{size}px;line-height:1.65;color:{color or C["muted"]};text-align:{align};{extra}">{text}</p>'

def row(inner, pad="0 48px", cls="px"):
    return f'<tr><td class="{cls}" style="padding:{pad}">{inner}</td></tr>'

def hero(t, name, alt):
    return f'<tr><td style="padding:12px 12px 0"><img src="{t.img}hero-{name}.jpg" width="576" alt="{esc(alt)}" style="display:block;width:100%;max-width:576px;height:auto;border:0;border-radius:20px"></td></tr>'

def intro(eyebrow, h1, lead, pad_top=44):
    e = f'<p style="margin:0 0 12px;font-family:{SERIF};font-size:16px;line-height:1.3;color:{C["berry"]};text-align:center">{eyebrow}</p>' if eyebrow else ""
    return row(e + f'<h1 class="h1" style="margin:0 0 18px;font-family:{SERIF};font-weight:400;font-size:38px;line-height:1.12;color:{C["ink"]};text-align:center;letter-spacing:-.01em">{h1}</h1>' + (p(lead, 17) if lead else ""), pad=f"{pad_top}px 48px 8px")

def button(text, url, pad="12px 48px 36px", alt=None):
    a = f'<p style="margin:16px 0 0;font-family:{SANS};font-size:14px;line-height:1.5;text-align:center"><a href="{alt[1]}" style="color:{C["brand"]};text-decoration:underline">{alt[0]}</a></p>' if alt else ""
    return row(f'''<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr><td bgcolor="{C["brand"]}" style="border-radius:999px;background:{C["brand"]}">
<a href="{url}" style="display:inline-block;padding:17px 34px;font-family:{SANS};font-size:16px;font-weight:600;line-height:1;color:{C["cream"]};text-decoration:none;border-radius:999px">{text}</a></td></tr></table>{a}''', pad=pad)

def paw(t, pad="4px 48px 28px"):
    line = f'<td width="45%" style="border-bottom:1px solid {C["line"]};font-size:0;line-height:0">&nbsp;</td>'
    return row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>{line}<td width="10%" align="center" style="padding:0 10px"><img src="{t.img}tass.png" width="22" height="22" alt="" style="display:block;border:0"></td>{line}</tr></table>', pad=pad)

def box(inner, pad="0 48px 28px", bg=None):
    return row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="background:{bg or C["soft"]};border-radius:18px;padding:22px 24px">{inner}</td></tr></table>', pad=pad)

def h2(text, align="left"):
    return f'<h2 style="margin:0 0 12px;font-family:{SERIF};font-weight:400;font-size:22px;line-height:1.25;color:{C["ink"]};text-align:{align}">{text}</h2>'

def item(img, title, sub, right, size=88):
    return f'''<tr><td width="{size}" valign="middle" style="padding:10px 16px 10px 0"><img src="{img}" width="{size}" height="{size}" alt="" style="display:block;width:{size}px;height:{size}px;border:0;border-radius:14px;background:{C["soft"]}"></td>
<td valign="middle" style="padding:10px 0;font-family:{SANS};font-size:15px;line-height:1.45;color:{C["ink"]}"><b style="font-weight:600">{title}</b><br><span style="color:{C["muted"]};font-size:14px">{sub}</span></td>
<td valign="middle" align="right" style="padding:10px 0 10px 12px;font-family:{SANS};font-size:15px;color:{C["ink"]};white-space:nowrap">{right}</td></tr>'''

def items(inner, title=None, pad="8px 48px 20px"):
    return row((h2(title) if title else "") + f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">{inner}</table>', pad=pad)

def totals(lines, total):
    tr = "".join(f'<tr><td style="padding:5px 0;font-family:{SANS};font-size:15px;color:{C["muted"]}">{a}</td><td align="right" style="padding:5px 0;font-family:{SANS};font-size:15px;color:{C["ink"]}">{b}</td></tr>' for a, b in lines)
    tot = f'<tr><td style="padding:14px 0 0;border-top:1px solid {C["line"]};font-family:{SERIF};font-size:20px;color:{C["ink"]}">{total[0]}</td><td align="right" style="padding:14px 0 0;border-top:1px solid {C["line"]};font-family:{SERIF};font-size:20px;color:{C["ink"]}">{total[1]}</td></tr>'
    extra = f'<tr><td colspan="2" style="padding:6px 0 0;font-family:{SANS};font-size:13px;color:{C["muted"]}">{total[2]}</td></tr>' if len(total) > 2 else ""
    return row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid {C["line"]};margin-top:4px"><tr><td colspan="2" style="height:10px"></td></tr>{tr}{tot}{extra}</table>', pad="0 48px 32px")

def two(a, b):
    cell = lambda x: f'<td class="col" width="50%" valign="top" style="padding:0 8px 0 0;font-family:{SANS};font-size:14.5px;line-height:1.6;color:{C["muted"]}">{x}</td>'
    return row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>{cell(a)}{cell(b)}</tr></table>', pad="0 48px 28px")

def label(s): return f'<span style="display:block;font-family:{SERIF};font-size:16px;color:{C["ink"]};margin-bottom:4px">{s}</span>'

def ticks(t, rows):
    tr = "".join(f'<tr><td width="30" valign="top" style="padding:3px 0 14px"><img src="{t.img}tass.png" width="18" height="18" alt="" style="display:block;border:0"></td><td valign="top" style="padding:0 0 14px;font-family:{SANS};font-size:15.5px;line-height:1.6;color:{C["muted"]}"><b style="color:{C["ink"]};font-weight:600">{a}</b> {b}</td></tr>' for a, b in rows)
    return row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">{tr}</table>', pad="4px 48px 12px")

def grid(cards):
    """två kort per rad: (bild, namn, rad, länk)"""
    out = ""
    for i in range(0, len(cards), 2):
        cs = ""
        for c in cards[i:i + 2]:
            cs += f'''<td class="col" width="50%" valign="top" style="padding:0 6px 16px"><a href="{c[3]}" style="text-decoration:none;color:{C["ink"]}"><img src="{c[0]}" width="252" alt="{esc(c[1])}" style="display:block;width:100%;height:auto;border:0;border-radius:16px;background:{C["soft"]}">
<span style="display:block;padding:12px 2px 0;font-family:{SERIF};font-size:18px;line-height:1.3;color:{C["ink"]}">{c[1]}</span><span style="display:block;padding:2px 2px 0;font-family:{SANS};font-size:14px;color:{C["muted"]}">{c[2]}</span></a></td>'''
        out += f"<tr>{cs}</tr>"
    return row(f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">{out}</table>', pad="8px 42px 12px")

def signoff(t, text="Varma hälsningar,"):
    return row(f'<p style="margin:0;font-family:{SANS};font-size:15px;line-height:1.6;color:{C["muted"]};text-align:center">{text}</p><p style="margin:2px 0 0;font-family:{SERIF};font-size:22px;color:{C["ink"]};text-align:center">Tufsa</p>', pad="4px 48px 44px")

def firma(t):
    if t.kind == "klaviyo":
        return "{{ organization.name }}, {{ organization.full_address }}"
    return esc(FIRMA["namn"] + (", org.nr " + FIRMA["orgnr"] if FIRMA["orgnr"] else "") + ", " + FIRMA["adress"])

def footer(t, kind):
    links = [("Butiken", "butik"), ("Djurpasset", "djurpasset"), ("Provrummet", "provrummet"), ("Fråga Nosa", "nosa")]
    nav = "".join(f'<a href="{SITE}#{h}" style="color:{C["cream"]};text-decoration:none;font-family:{SANS};font-size:14px;margin:0 9px;display:inline-block;padding:4px 0">{n}</a>' for n, h in links)
    if kind == "marknad":
        if t.kind == "klaviyo":
            why = f'Du får Tufsabrevet för att du har sagt ja till det. <a href="{{% manage_preferences_link %}}" style="color:{C["sun"]}">Välj vad du får</a> eller <a href="{{% unsubscribe_link %}}" style="color:{C["sun"]}">avsluta prenumerationen</a>.'
        else:
            why = f'Du får Tufsabrevet för att du har sagt ja till det. <a href="#" style="color:{C["sun"]}">Välj vad du får</a> eller <a href="#" style="color:{C["sun"]}">avsluta prenumerationen</a>.'
    else:
        why = f'Det här är ett servicemejl om ditt köp eller konto. Frågor? Svara på mejlet eller skriv till <a href="mailto:{FIRMA["epost"]}" style="color:{C["sun"]}">{FIRMA["epost"]}</a>.'
    return f'''<tr><td style="padding:16px 0 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="{C["pine"]}" align="center" style="background:{C["pine"]};border-radius:28px;padding:36px 28px 32px">
<a href="{SITE}"><img src="{t.img}logo-mork.png" width="112" height="31" alt="Tufsa" style="display:block;margin:0 auto 18px;border:0"></a>
<p style="margin:0 0 20px;font-family:{SERIF};font-size:16px;line-height:1.4;color:{C["sun"]}">Se det på ditt eget husdjur innan du köper.</p>
<div style="margin:0 0 22px">{nav}</div>
<p style="margin:0 0 10px;font-family:{SANS};font-size:12.5px;line-height:1.6;color:#B9C4BD">{why}</p>
<p style="margin:0;font-family:{SANS};font-size:12.5px;line-height:1.6;color:#8FA197">{firma(t)}</p>
</td></tr></table></td></tr>'''

def page(t, m, body):
    pre = t.raw(m.get("pre_expr", m["pre"]), m["pre"])
    title = m["subject_pv"] if t.pv else m["subject"]
    return f'''<!DOCTYPE html>
<html lang="sv" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,address=no,email=no,date=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>{esc(title) if t.pv else title}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>h1,h2,p,td,a,span{{font-family:Georgia,serif!important}}</style><![endif]-->
<!--[if !mso]><!--><link href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Instrument+Sans:wght@400;600&display=swap" rel="stylesheet"><!--<![endif]-->
<style>
body{{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}}
img{{-ms-interpolation-mode:bicubic}}
a[x-apple-data-detectors]{{color:inherit!important;text-decoration:none!important}}
@media (max-width:620px){{
 .wrap{{padding:16px 8px!important}}
 .px{{padding-left:24px!important;padding-right:24px!important}}
 .h1{{font-size:30px!important}}
 .col{{display:block!important;width:100%!important;padding-left:0!important;padding-right:0!important}}
}}
</style>
</head>
<body style="margin:0;padding:0;background:{C["bg"]}">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all">{pre}{"&#847;&zwnj;&nbsp;" * 40}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{C["bg"]}" style="background:{C["bg"]}"><tr><td class="wrap" align="center" style="padding:32px 12px 40px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td align="center" style="padding:6px 0 26px"><a href="{SITE}"><img src="{t.img}logo.png" width="140" height="39" alt="Tufsa" style="display:block;border:0"></a></td></tr>
<tr><td bgcolor="{C["panel"]}" style="background:{C["panel"]};border-radius:28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
{body}
</table></td></tr>
{footer(t, m["kind"])}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>
'''


# ---------- exempeldata för förhandsvisningen ----------
PROD = {x["id"]: x for x in json.load(open(os.path.join(HERE, "exempel.json"), encoding="utf8"))}
def kr(n): return f"{n:,.0f} kr".replace(",", " ")
def pimg(t, pid): return f"{t.img}p-{pid}.jpg"


# ---------- Shopify ----------
# Kundens egen text (gravyr, namn, form) är egenskaper på raden i Shopify. De som börjar med _ är interna och visas inte.
EGET = "{% for p in line.properties %}{% assign forsta = p.first | slice: 0 %}{% if p.last != blank and forsta != '_' %}{{ p.first }}: {{ p.last }}, {% endif %}{% endfor %}"
def orderbekraftelse(t):
    ex = [("stig-sele", "Senap / M", 1), ("id-bricka", "Guld, gravyr: Doris", 1), ("lax-godis", "", 2)]
    sub = sum(PROD[i]["pr"] * q for i, _, q in ex)
    def li(i):
        if i is None:
            return item("{{ line | img_url: '240x240', crop: 'center' }}", "{% if line.product.title %}{{ line.product.title }}{% else %}{{ line.title }}{% endif %}",
                        "{% if line.variant.title != 'Default Title' %}{{ line.variant.title }}, {% endif %}" + EGET + "{{ line.quantity }} st",
                        "{{ line.final_line_price | money }}")
        return item(pimg(t, i[0]), esc(PROD[i[0]]["n"]), (esc(i[1]) + ", " if i[1] else "") + f"{i[2]} st", kr(PROD[i[0]]["pr"] * i[2]))
    lines = t.loop("{% for line in subtotal_line_items %}", "{% endfor %}", ex, li)
    rabatt = t.raw("{% if discounts_amount > 0 %}" + f'<tr><td style="padding:5px 0;font-family:{SANS};font-size:15px;color:{C["muted"]}">Rabatt</td><td align="right" style="padding:5px 0;font-family:{SANS};font-size:15px;color:{C["ink"]}">−{{{{ discounts_amount | money }}}}</td></tr>' + "{% endif %}", "")
    tot = totals([("Delsumma", t.x("{{ subtotal_price | money }}", kr(sub))), ("Frakt", t.x("{{ shipping_price | money }}", "0 kr"))], ("Totalt", t.x("{{ total_price | money_with_currency }}", kr(sub)), "Varav moms " + t.x("{{ tax_price | money }}", kr(sub * 0.2))))
    tot = tot.replace('<tr><td style="padding:14px 0 0', rabatt + '<tr><td style="padding:14px 0 0', 1)
    hej = t.raw("{% if customer.first_name %}Tack, {{ customer.first_name }}.{% else %}Tack för din beställning.{% endif %}", "Tack, Elin.")
    adr = t.raw("{% if shipping_address %}{{ shipping_address.name }}<br>{{ shipping_address.address1 }}{% if shipping_address.address2 != blank %}<br>{{ shipping_address.address2 }}{% endif %}<br>{{ shipping_address.zip }} {{ shipping_address.city }}{% else %}Skickas via mejl{% endif %}", "Elin Berg<br>Granvägen 4<br>123 45 Stockholm")
    lev = t.raw("{% if shipping_method %}{{ shipping_method.title }}{% else %}Leverans till ombud{% endif %}", "PostNord ombud")
    return hero(t, "l-paket", "Labrador som nosar i ett öppnat paket med en sele") + \
        intro("Order " + t.x("{{ order_name }}", "#1042"), hej, "Vi har fått din beställning och packar den med omsorg. Du får ett nytt mejl med spårningslänk när paketet lämnar lagret.") + \
        button("Följ din order", t.x("{{ order_status_url }}", SITE + "#ordrar")) + paw(t) + items(lines, "Din beställning") + tot + \
        two(label("Leveransadress") + adr, label("Leveranssätt") + lev + "<br>Lagervaror 2–4 vardagar, personliga produkter 5–8") + \
        box(h2("Passar det inte?") + p(f'Första storleksbytet är gratis, och du startar det själv under <a href="{SITE}#ordrar" style="color:{C["brand"]}">Ordrar och byten</a>. Du har också 14 dagars ångerrätt och 30 dagars öppet köp. <a href="{SITE}#angra" style="color:{C["brand"]}">Ångra köp</a>.', 15, align="left", pad="0 0 12px") + p(f'Är det fel på varan har du tre års reklamationsrätt. <a href="{SITE}#villkor/tvist" style="color:{C["brand"]}">Läs om din reklamationsrätt</a>.', 15, align="left", pad="0")) + signoff(t)

def skickad(t):
    ex = [("skur-regnjacka", "Regngul / S", 1), ("knut-rep", "Hav", 1)]
    def li(i):
        if i is None:
            return item("{{ line.line_item | img_url: '240x240', crop: 'center' }}", "{{ line.line_item.title }}", "{{ line.quantity }} st", "")
        return item(pimg(t, i[0]), esc(PROD[i[0]]["n"]), esc(i[1]) + f", {i[2]} st", "")
    lines = t.loop("{% for line in fulfillment.fulfillment_line_items %}", "{% endfor %}", ex, li)
    url = t.raw("{% if fulfillment.tracking_urls.size > 0 %}{{ fulfillment.tracking_urls.first }}{% else %}{{ order_status_url }}{% endif %}", SITE + "#ordrar")
    bolag = t.x("{{ fulfillment.tracking_company | default: 'Fraktbolaget' }}", "PostNord")
    nr = t.raw("{% if fulfillment.tracking_numbers.size > 0 %}Spårningsnummer " + "{{ fulfillment.tracking_numbers.first }}" + "{% endif %}", "Spårningsnummer 00370712345678901")
    return hero(t, "l-leverans", "Katt som sitter vid ytterdörren bredvid ett paket") + \
        intro("Order " + t.x("{{ order_name }}", "#1042"), "Paketet är på väg.", bolag + " har ditt paket. Fraktbolaget säger till när det går att hämta eller är på väg till dörren.") + \
        row(p(nr, 13.5, pad="0 0 6px"), pad="0 48px") + button("Spåra paketet", url, pad="10px 48px 36px") + paw(t) + items(lines, "I paketet") + \
        box(h2("Medan du väntar") + p(f'Lägg in måtten i <a href="{SITE}#djurpasset" style="color:{C["brand"]}">Djurpasset</a> om du inte redan har gjort det. Då ser du direkt om nästa sele, täcke eller bädd passar.', 15, align="left", pad="0")) + signoff(t)

def levererad(t):
    return hero(t, "hem-garanti", "Person som provar en grön sele på en whippet") + \
        intro("Order " + t.x("{{ order_name }}", "#1042"), "Framme. Passar det?", "Paketet har kommit fram. Prova i lugn och ro inomhus, gärna med en godisbit till hands.") + \
        ticks(t, [("Två fingrar.", "Två fingrar ska få plats under selen eller halsbandet, varken mer eller mindre."), ("Röra sig fritt.", "Låt husdjuret gå, sätta sig och skaka på sig. Inget ska skava bakom frambenen."), ("Byt om det behövs.", "Sitter något inte som det ska byter du storlek med två tryck. Första bytet är gratis.")]) + \
        button("Byt storlek", SITE + "#ordrar", alt=("Visa din order", t.x("{{ order_status_url }}", SITE + "#ordrar"))) + signoff(t)

def aterbetalning(t):
    def li(i):
        if i is None:
            return item("{{ line.line_item | img_url: '240x240', crop: 'center' }}", "{{ line.line_item.title }}", "{{ line.quantity }} st", "")
        return item(pimg(t, i[0]), esc(PROD[i[0]]["n"]), esc(i[1]) + ", 1 st", "")
    lines = t.loop("{% for line in refund_line_items %}", "{% endfor %}", [("fjall-halsband", "Hav / M")], li)
    return intro("Order " + t.x("{{ order_name }}", "#1038"), "Pengarna är på väg tillbaka.", "Vi har betalat tillbaka " + f'<b style="color:{C["ink"]}">' + t.x("{{ amount | money }}", kr(199)) + "</b> till samma betalsätt som du använde. Det syns på kontot inom några bankdagar.", pad_top=52) + \
        paw(t, pad="12px 48px 28px") + items(lines, "Återbetalt") + \
        box(p(f'Letar du efter en annan storlek eller färg? Djurpasset vet vad som passar. <a href="{SITE}#butik" style="color:{C["brand"]}">Till butiken</a>', 15, align="left", pad="0")) + signoff(t)

def presentkort(t):
    kod = t.x("{{ gift_card.code | format_code }}", "TUFS 7Q2K 9MXA 4HPL")
    varde = t.x("{{ gift_card.initial_value | money_without_trailing_zeros }}", "500 kr")
    msg = t.raw("{% if gift_card.message != blank %}" + box(p("”{{ gift_card.message }}”", 17, C["ink"], pad="0", extra=f"font-family:{SERIF}"), pad="0 48px 24px") + "{% endif %}",
                box(p("”God jul, Elin och Doris! Hoppas ni hittar något fint till nästa skogspromenad.”", 17, C["ink"], pad="0", extra=f"font-family:{SERIF}"), pad="0 48px 24px"))
    giltig = t.raw("{% if gift_card.expires_on %}Gäller till {{ gift_card.expires_on | date: '%Y-%m-%d' }}.{% else %}Gäller i två år.{% endif %}", "Gäller till 2028-12-19.")
    kort = row(f'''<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="{C["brand"]}" style="background:{C["brand"]};border-radius:22px;padding:28px 28px 26px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td><img src="{t.img}logo-mork.png" width="96" height="27" alt="Tufsa" style="display:block;border:0"></td><td align="right"><img src="{t.img}tass-sol.png" width="34" height="34" alt="" style="display:block;border:0"></td></tr></table>
<p style="margin:34px 0 4px;font-family:{SANS};font-size:13px;color:#B9C4BD">Presentkort</p>
<p style="margin:0 0 22px;font-family:{SERIF};font-size:40px;line-height:1;color:{C["cream"]}">{varde}</p>
<p style="margin:0;font-family:{SANS};font-size:13px;color:#B9C4BD">Kod</p>
<p style="margin:2px 0 0;font-family:'Courier New',monospace;font-size:19px;letter-spacing:.12em;color:{C["sun"]}">{kod}</p></td></tr></table>''', pad="12px 48px 28px")
    return intro("Presentkort", "Något fint till ditt husdjur.", "Du har fått ett presentkort från Tufsa. Välj själv bland selar, bäddar, leksaker och personliga presenter, i rätt storlek.", pad_top=52) + kort + msg + \
        button("Använd presentkortet", t.x("{{ gift_card.url }}", SITE + "#butik")) + \
        row(p(giltig + " Koden fungerar i flera köp, och det som blir över finns kvar till nästa gång.", 13.5, pad="0 0 28px"), pad="0 48px") + signoff(t)

def konto_valkommen(t):
    hej = t.raw("{% if customer.first_name %}Välkommen, {{ customer.first_name }}.{% else %}Välkommen till Tufsa.{% endif %}", "Välkommen, Elin.")
    return hero(t, "hem-provrum", "Border collie som provar en grön sele") + intro("Ditt konto är klart", hej, "Nu sparas Djurpasset, önskelistan och bilderna från Provrummet på kontot, så att de finns med dig på mobilen och datorn.") + \
        ticks(t, [("Djurpasset.", "Lägg in ras, vikt och mått en gång, så visar butiken rätt storlek överallt."), ("Provrummet.", "Prova selen på ditt husdjur och bädden i ditt rum innan du köper."), ("Sniffa.", "Svep bland produkter som passar, och spara favoriterna med ett tryck.")]) + \
        button("Skapa Djurpasset", SITE + "#djurpasset") + signoff(t)

def konto_aktivera(t):
    return intro("Ett steg kvar", "Aktivera ditt konto.", "Vi har skapat ett konto åt dig hos Tufsa. Tryck på knappen, så är du klar.", pad_top=52) + \
        button("Aktivera kontot", t.x("{{ customer.account_activation_url }}", SITE + "#konto")) + \
        row(p("Har du inte bett om ett konto kan du bortse från det här mejlet. Inget händer om du inte trycker på knappen.", 13.5, pad="0 0 32px"), pad="0 48px") + signoff(t)


# ---------- Klaviyo ----------
FN = "{% if first_name %}, {{ first_name }}{% endif %}"

def bekrafta(t):
    return hero(t, "l-sixten", "Grå randig katt som sitter i ett ljust rum") + \
        intro("Tufsabrevet", "Bekräfta din e-post.", "Tryck på knappen, så får du nyheter och tips som passar just ditt husdjur. Ett eller två brev i månaden, aldrig mer.") + \
        button("Ja, jag vill ha Tufsabrevet", t.raw("BEKRAFTA_LANK", SITE)) + \
        row(p("Har du inte anmält dig? Då kan du bortse från mejlet. Utan bekräftelse skickar vi ingenting.", 13.5, pad="0 0 36px"), pad="0 48px") + signoff(t)

def valkommen_1(t):
    return hero(t, "hem-final", "Person och hund som sitter på en brygga i solnedgången") + \
        intro("Välkommen", "Fint att du är här" + t.raw(FN, ", Elin") + ".", "Tufsa är butiken där du ser selen, täcket eller bädden på ditt eget husdjur innan du köper. Så här kommer du igång.") + \
        ticks(t, [("Gör ett Djurpass.", "Ras, vikt och mått, en gång. Sedan visar hela butiken rätt storlek."), ("Prova i Provrummet.", "Lägg in ett foto och se plagget på ditt husdjur, eller bädden i ditt vardagsrum."), ("Fråga Nosa.", "Vår assistent svarar på allt från storlekar till kost och klor, dygnet runt.")]) + \
        button("Skapa Djurpasset", SITE + "#djurpasset") + paw(t) + \
        row(p("Vi lovar en sak: passar inte storleken är första bytet gratis.", 15, C["ink"], pad="0 0 8px", extra=f"font-family:{SERIF};font-size:18px;line-height:1.45"), pad="0 48px") + signoff(t)

def valkommen_2(t):
    return hero(t, "hem-matt", "Händer som mäter en grå katts halsomfång med måttband") + \
        intro("Två minuter med måttbandet", "Rätt storlek från början.", "De flesta byten beror på en centimeter hit eller dit. Så här mäter du, och så hjälper Djurpasset dig resten av vägen.") + \
        ticks(t, [("Bröstomfång.", "Runt den bredaste delen av bröstkorgen, strax bakom frambenen."), ("Halsomfång.", "Där halsbandet sitter. Lägg till två fingrar så att det inte blir för tajt."), ("Ryggens längd.", "Från skulderbladen, där halsen slutar, till svansroten. För täcken och regnjackor.")]) + \
        button("Lägg in måtten", SITE + "#djurpasset", alt=("Läs hela storleksguiden", SITE + "#storleksguiden")) + signoff(t)

def valkommen_3(t):
    return hero(t, "hem-valp", "Beagle som leker med ett tjockt rep på en matta") + \
        intro("Hitta favoriter", "Svep fram det som passar.", "I Sniffa visar vi produkter i rätt storlek för " + t.raw("{{ person|lookup:'Husdjur namn'|default:'ditt husdjur' }}", "Doris") + ". Svep höger för att spara, vänster för nej tack. Ju mer du sveper, desto bättre blir förslagen.") + \
        ticks(t, [("Dagens 10.", "Tio nya kort varje dag."), ("Duell.", "Två produkter, en vinnare, tills favoriten står kvar."), ("Med en vän.", "Skicka en länk och se vad ni båda gillar.")]) + \
        button("Börja sniffa", SITE + "#sniffa") + signoff(t)

def overgiven(t):
    ex = [("moln-badd", "Havre / M", 1), ("glad-bandana", "Lingon / S", 1)]
    def li(i):
        if i is None:
            return item("{{ item.product.images.0.src }}", "{{ item.product.title }}", "{{ item.quantity }} st", "{{ item.line_price|floatformat:0 }} kr")
        return item(pimg(t, i[0]), esc(PROD[i[0]]["n"]), esc(i[1]) + f", {i[2]} st", kr(PROD[i[0]]["pr"]))
    lines = t.loop("{% for item in event.extra.line_items %}", "{% endfor %}", ex, li)
    return hero(t, "hem-studio", "Golden retriever som sover gott på en mjuk filt") + \
        intro("Din varukorg", "Den väntar på dig.", "Du var nästan klar. Vi har sparat varukorgen, i rätt storlek, så att du kan fortsätta precis där du slutade.") + \
        items(lines, pad="8px 48px 12px") + button("Fortsätt till kassan", t.raw("{{ event.extra.checkout_url }}", SITE + "#kassa")) + \
        box(p("Osäker på storleken? Prova produkten på ditt husdjur i Provrummet först, eller fråga Nosa.", 15, align="left", pad="0")) + signoff(t)

def prisfall(t):
    pid = "nord-sele"
    namn = t.x("{{ event.ProductName }}", PROD[pid]["n"])
    return row(f'<a href="{t.raw("{{ event.URL }}", SITE + "#p-" + pid)}"><img src="{t.raw("{{ event.ImageURL }}", pimg(t, pid))}" width="576" alt="" style="display:block;width:100%;max-width:576px;height:auto;border:0;border-radius:20px;background:{C["soft"]}"></a>', pad="12px 12px 0", cls="") + \
        intro("Du bevakar den här", namn + " har blivit billigare.", "Priset har sänkts på en produkt i din önskelista. Storleken som passar " + t.raw("{{ person|lookup:'Husdjur namn'|default:'ditt husdjur' }}", "Doris") + " finns i lager.") + \
        row(f'<p style="margin:0 0 6px;font-family:{SERIF};font-size:34px;line-height:1;color:{C["berry"]};text-align:center">{t.x("{{ event.Price }}", "399")} kr</p>' + p("Lägsta pris de senaste 30 dagarna: " + t.x("{{ event.Low30 }}", "449") + " kr", 13.5, pad="0 0 8px"), pad="0 48px") + \
        button("Se produkten", t.raw("{{ event.URL }}", SITE + "#p-" + pid)) + signoff(t)

def tillbaka(t):
    pid = "tur-kattsele"
    return row(f'<a href="{t.raw("{{ event.URL }}", SITE + "#p-" + pid)}"><img src="{t.raw("{{ event.ImageURL }}", pimg(t, pid))}" width="576" alt="" style="display:block;width:100%;max-width:576px;height:auto;border:0;border-radius:20px;background:{C["soft"]}"></a>', pad="12px 12px 0", cls="") + \
        intro("Tillbaka i lager", "Nu finns den i rätt storlek.", t.x("{{ event.ProductName }}", PROD[pid]["n"]) + " i storlek " + t.x("{{ event.Size }}", "S") + " är tillbaka. Du bad oss säga till när den fanns igen.") + \
        button("Se produkten", t.raw("{{ event.URL }}", SITE + "#p-" + pid)) + signoff(t)

def pafyllning(t):
    ex = [("klump-kattsand", "10 l", 2), ("tonfisk-kattgodis", "60 g", 3)]
    def li(i):
        if i is None:
            return item("{{ item.ImageURL }}", "{{ item.ProductName }}", "{{ item.Quantity }} st", "")
        return item(pimg(t, i[0]), esc(PROD[i[0]]["n"]), f"{i[2]} st", "")
    lines = t.loop("{% for item in event.Items %}", "{% endfor %}", ex, li)
    dag = t.x("{{ event.DeliveryDate }}", "tisdag 22 december")
    return intro("Påfyllning", "Snart dags igen.", "Din nästa påfyllning skickas " + f'<b style="color:{C["ink"]}">{dag}</b>' + ". Vill du ändra något har du tre dagar på dig.", pad_top=52) + \
        paw(t, pad="12px 48px 28px") + items(lines, "Det här skickas") + \
        button("Ändra, pausa eller hoppa över", t.raw("{{ event.ManageURL }}", SITE + "#pafyllning")) + \
        row(p("Ingen bindningstid. Du avslutar med ett klick när du vill.", 13.5, pad="0 0 28px"), pad="0 48px") + signoff(t)

def anger(t):
    ex = [("jogg-koppel", "Natt", 1)]
    def li(i):
        if i is None:
            return item("{{ item.ImageURL }}", "{{ item.ProductName }}", "{{ item.Quantity }} st", "")
        return item(pimg(t, i[0]), esc(PROD[i[0]]["n"]), esc(i[1]) + f", {i[2]} st", "")
    lines = t.loop("{% for item in event.Items %}", "{% endfor %}", ex, li)
    return intro("Order " + t.x("{{ event.OrderNumber }}", "#1045"), "Vi har fått ditt ångermeddelande.", "Du skickade det " + t.x("{{ event.Sent }}", "19 december 2026 kl. 14.05") + ". Skicka tillbaka varorna senast " + f'<b style="color:{C["ink"]}">' + t.x("{{ event.ReturnBy }}", "2 januari 2027") + "</b>. Pengarna kommer inom 14 dagar, men vi får vänta tills varorna är hos oss.", pad_top=52) + \
        paw(t, pad="12px 48px 28px") + items(lines, "Det här ångrar du") + \
        box(h2("Så går returen till") + p("Packa varorna, gärna i originalförpackningen, och skriv ordernumret på en lapp i paketet. Skicka till:", 15, align="left", pad="0 0 8px") + p("<b>Tufsa AB, retur</b><br>" + t.x("{{ event.ReturnAddress }}", "Exempelgatan 1, 111 11 Stockholm"), 15, C["ink"], align="left", pad="0 0 8px") + p("Returfrakten betalar du själv. Spara kvittot tills pengarna har kommit. Vi mejlar när de är på väg.", 15, align="left", pad="0")) + \
        t.raw("{% if event.Text %}" + box(h2("Det du skrev") + p("{{ event.Text }}", 13.5, align="left", pad="0", extra="white-space:pre-line")) + "{% endif %}", "") + \
        button("Läs mer om ångerrätten", SITE + "#villkor/anger", pad="0 48px 36px") + signoff(t)

def fodelsedag(t):
    namn = t.raw("{{ person|lookup:'Husdjur namn'|default:'ditt husdjur' }}", "Doris")
    return hero(t, "hem-fodelse", "Corgi med röd bandana framför en tårta med ett ljus") + \
        intro("Grattis!", "Hurra för " + namn + ".", "I dag fyller " + namn + " år, och det ska firas. Vi har plockat ihop några presenter som passar, i rätt storlek förstås.") + \
        button("Se födelsedagspresenterna", SITE + "#butik", alt=("Gravera en ID-bricka med namnet", SITE + "#p-id-bricka")) + paw(t) + \
        row(p("Kram och en extra godisbit från oss alla.", 15, C["ink"], pad="0 0 8px", extra=f"font-family:{SERIF};font-size:18px"), pad="0 48px") + signoff(t, "Grattis från")

def nytt(t):
    cards = [("rimfrost-tacke", "Fodrat och vindtätt till de kallaste dagarna."), ("mys-fleece", "Mjuk fleece för kvällar på altanen."),
             ("syns-vast", "Reflex som syns på 150 meter."), ("blink-lampa", "Klickas fast på selen. Laddas med usb.")]
    g = grid([(pimg(t, c[0]), PROD[c[0]]["n"], kr(PROD[c[0]]["pr"]) + ". " + c[1], SITE + "#p-" + c[0]) for c in cards])
    namn = t.raw("{{ person|lookup:'Husdjur namn'|default:'ditt husdjur' }}", "Doris")
    return hero(t, "hem-vinter", "Vit samojed i röd vinterväst i en snöig björkskog") + \
        intro("Nytt i vinter", "Varmt, synligt och mysigt.", "Kylan är här. Det här är nyheterna vi tror att " + namn + " kommer att gilla, och alla finns i rätt storlek.") + g + \
        button("Se allt nytt", SITE + "#butik", pad="4px 48px 36px") + paw(t) + \
        box(h2("Veckans tips") + p("Torka tassarna efter promenaden när det är saltat på gatorna. Lite tassvax före promenaden skyddar mot salt och is.", 15, align="left", pad="0")) + signoff(t)

def saknar(t):
    return hero(t, "l-regn", "Hund i gul regnjacka på en blöt skogsväg") + \
        intro("Det var ett tag sedan", "Vi saknar er" + t.raw(FN, ", Elin") + ".", "Mycket har hänt sedan sist. Här är det nyaste, och lite som gör vardagen enklare för " + t.raw("{{ person|lookup:'Husdjur namn'|default:'ditt husdjur' }}", "Doris") + ".") + \
        ticks(t, [("Nya produkter.", "Vintertäcken, reflexer och mjuka bäddar i rätt storlek."), ("Provrummet.", "Byt plagg och färg innan du bestämmer dig."), ("Matkollen.", "Se på en sekund om ditt husdjur får äta det du håller i handen.")]) + \
        button("Se vad som är nytt", SITE + "#butik") + signoff(t)


MAILS = [
    # id, plattform, typ, funktion, ämnesrad (mall), ämnesrad (exempel), förhandstext, när
    ("orderbekraftelse", "shopify", "service", orderbekraftelse, "Tack för din beställning {{ order_name }}", "Tack för din beställning #1042", "Vi har fått den och packar den med omsorg.", "Orderbekräftelse. Skickas direkt efter köpet och fungerar som kvitto."),
    ("skickad", "shopify", "service", skickad, "Paketet är på väg ({{ order_name }})", "Paketet är på väg (#1042)", "Spåra paketet hela vägen hem.", "Leveransbekräftelse. Skickas när ordern lämnar lagret."),
    ("levererad", "shopify", "service", levererad, "Framme! Passar det?", "Framme! Passar det?", "Tre snabba sätt att kontrollera passformen.", "Leverans levererad. Skickas när fraktbolaget har lämnat paketet."),
    ("aterbetalning", "shopify", "service", aterbetalning, "Pengarna är på väg tillbaka ({{ order_name }})", "Pengarna är på väg tillbaka (#1038)", "Återbetalningen är gjord.", "Återbetalning av order. Skickas när ni betalar tillbaka."),
    ("presentkort", "shopify", "service", presentkort, "Du har fått ett presentkort från Tufsa", "Du har fått ett presentkort från Tufsa", "Något fint till ditt husdjur.", "Nytt presentkort. Skickas till mottagaren."),
    ("konto-valkommen", "shopify", "service", konto_valkommen, "Välkommen till Tufsa", "Välkommen till Tufsa", "Ditt konto är klart.", "Välkomstmejl för kundkonto. Skickas när kontot är aktiverat."),
    ("konto-aktivera", "shopify", "service", konto_aktivera, "Aktivera ditt konto hos Tufsa", "Aktivera ditt konto hos Tufsa", "Ett steg kvar.", "Inbjudan till kundkonto. Skickas när ni skapar ett konto åt en kund."),
    ("bekrafta-prenumeration", "klaviyo", "service", bekrafta, "Bekräfta din e-post", "Bekräfta din e-post", "Ett tryck, så får du Tufsabrevet.", "Dubbel bekräftelse. Klaviyo skickar den när någon anmäler sig till listan."),
    ("valkommen-1", "klaviyo", "marknad", valkommen_1, "Välkommen till Tufsa{% if first_name %}, {{ first_name }}{% endif %}", "Välkommen till Tufsa, Elin", "Så kommer du igång på två minuter.", "Välkomstserie, mejl 1. Direkt efter bekräftad prenumeration."),
    ("valkommen-2", "klaviyo", "marknad", valkommen_2, "Rätt storlek från början", "Rätt storlek från början", "Två minuter med måttbandet.", "Välkomstserie, mejl 2. Två dagar senare."),
    ("valkommen-3", "klaviyo", "marknad", valkommen_3, "Svep fram favoriterna", "Svep fram favoriterna", "Produkter som passar, på ett svep.", "Välkomstserie, mejl 3. Fem dagar senare."),
    ("overgiven-kassa", "klaviyo", "marknad", overgiven, "Din varukorg väntar", "Din varukorg väntar", "Vi har sparat den, i rätt storlek.", "Övergiven kassa. Fyra timmar efter att någon lämnat kassan."),
    ("prisfall", "klaviyo", "marknad", prisfall, "{{ event.ProductName }} har blivit billigare", "Nord Y-sele har blivit billigare", "En produkt du bevakar har sänkt pris.", "Prisfall. När en bevakad produkt sänks i pris."),
    ("tillbaka-i-lager", "klaviyo", "service", tillbaka, "Tillbaka i lager: {{ event.ProductName }}", "Tillbaka i lager: Tur kattsele", "Storleken du väntat på finns igen.", "Tillbaka i lager. När en bevakad storlek fylls på."),
    ("pafyllning", "klaviyo", "service", pafyllning, "Din påfyllning skickas {{ event.DeliveryDate }}", "Din påfyllning skickas tisdag 22 december", "Ändra, pausa eller hoppa över.", "Påfyllning. Tre dagar före varje leverans."),
    ("anger-bekraftelse", "klaviyo", "service", anger, "Vi har fått ditt ångermeddelande ({{ event.OrderNumber }})", "Vi har fått ditt ångermeddelande (#1045)", "Här är din bekräftelse och returadressen.", "Ångerbekräftelse. När kunden skickar ångerblanketten."),
    ("fodelsedag", "klaviyo", "marknad", fodelsedag, "Grattis {{ person|lookup:'Husdjur namn'|default:'' }}!", "Grattis Doris!", "Det ska firas.", "Födelsedag. På husdjurets födelsedag enligt Djurpasset."),
    ("nytt-for-ditt-husdjur", "klaviyo", "marknad", nytt, "Nytt i vinter, i rätt storlek", "Nytt i vinter, i rätt storlek", "Varmt, synligt och mysigt.", "Kampanjmall. Nyheter som passar husdjuret, ett eller två brev i månaden."),
    ("vi-saknar-dig", "klaviyo", "marknad", saknar, "Vi saknar er{% if first_name %}, {{ first_name }}{% endif %}", "Vi saknar er, Elin", "Det här är nytt sedan sist.", "Vi saknar dig. 90 dagar efter senaste köpet."),
]


def main():
    out = {}
    for d in ("shopify", "klaviyo", "forhandsvisning"):
        os.makedirs(os.path.join(HERE, d), exist_ok=True)
    # SITE#p-namn blir SITE/p/namn/ och SITE#sida blir SITE/sida/, samma adresser som på hemsidan
    adr = lambda h: re.sub(re.escape(SITE) + r"#([a-z0-9/-]+)", lambda m: SITE + ("p/" + m[1][2:] if m[1].startswith("p-") else m[1]) + "/", h)
    for mid, plat, kind, fn, subj, subj_pv, pre, when in MAILS:
        m = {"kind": kind, "subject": subj, "subject_pv": subj_pv, "pre": pre}
        real = T(plat)
        ext = ".liquid" if plat == "shopify" else ".html"
        open(os.path.join(HERE, plat, mid + ext), "w", encoding="utf8").write(adr(page(real, m, fn(real))))
        pv = T("preview")
        open(os.path.join(HERE, "forhandsvisning", mid + ".html"), "w", encoding="utf8").write(adr(page(pv, m, fn(pv))))
        out[mid] = {"plattform": plat, "typ": kind, "amne": subj_pv, "amnesrad_i_mallen": subj, "forhandstext": pre, "nar": when}
    json.dump(out, open(os.path.join(HERE, "mejl.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    print(len(MAILS), "mejl byggda")

if __name__ == "__main__":
    main()
