#!/usr/bin/env python3
"""Gera public/congregar/index.html (estudo de Hebreus 10:23-25). Os versículos vêm de versos-arc.json
(texto ARC conferido no bibliaonline). Uso, na raiz do repositório: python3 scripts/congregar/gerar.py"""
import json, os, html, hashlib

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, 'public', 'congregar')
V = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'versos-arc.json'), encoding='utf-8'))
EGW = 'https://m.egwwritings.org/pt/book/1813.3530'

def texto(*chaves):
    return ' '.join(V[c].strip() for c in chaves)

def capital(t):
    return t[0].upper() + t[1:]

def verso(ref, *chaves, cls=''):
    t = capital(texto(*chaves)).rstrip(' ,;')
    if t[-1] not in '.!?':
        t += '.'
    link = 'https://www.bibliaonline.com.br/arc/' + chaves[0] + ('+' if len(chaves) == 1 else '')
    return (f'<figure class="verso {cls}"><blockquote>“{html.escape(t)}”</blockquote>'
            f'<figcaption><a href="{link}" target="_blank" rel="noopener">{ref} ↗</a></figcaption></figure>')

# ---------- texto base com palavras tocáveis ----------
def marca(t, trecho, chave):
    assert trecho in t, (trecho, t)
    return t.replace(trecho, f'<button class="pal" data-pal="{chave}" type="button">{trecho}</button>', 1)

b23 = capital(V['hb/10/23'])
b23 = marca(marca(b23, 'Retenhamos firmes', 'reter'), 'fiel é o que prometeu', 'fiel')
b24 = V['hb/10/24'].rstrip(',') + '.'
b24 = marca(marca(marca(b24, 'consideremo-nos', 'considerar'), 'estimularmos', 'estimular'), 'boas obras', 'obras')
b25 = capital(V['hb/10/25'])
b25 = marca(marca(marca(b25, 'congregação', 'congregacao'), 'admoestando-nos', 'admoestar'), 'aquele Dia', 'dia')

# ---------- os 7 pontos da casa ----------
# x, y, w, h em % sobre casa.jpg (3:2); px, py = onde fica o número
PONTOS = [
    ('chegada', 'Não deixar de vir', 4.5, 25, 15.5, 45, 12, 29,
     'Alguém chega e é recebido. Deixar de se reunir já era “costume de alguns”.',
     [('Hebreus 10:25', ['hb/10/25']), ('Salmo 133:1', ['sl/133/1'])]),
    ('considerar', 'Considerar o outro', 20, 47, 20.5, 37, 27, 50,
     'Antes de falar, olhar: perceber como o irmão está e pensar em como ajudá-lo.',
     [('Filipenses 2:4', ['fp/2/4']), ('Eclesiastes 4:9-10', ['ec/4/9', 'ec/4/10'])]),
    ('dia', 'Aquele Dia', 31, 22, 17, 25, 39.5, 25,
     'O horizonte clareia. Quanto mais perto a volta de Jesus, mais precisamos uns dos outros.',
     [('Hebreus 3:13', ['hb/3/13']), ('Mateus 24:12', ['mt/24/12'])]),
    ('oracao', 'Orar juntos', 44, 34, 17.5, 30, 53, 37,
     'A igreja reunida ora, e ora por quem está em aperto.',
     [('Atos 1:14', ['at/1/14']), ('Atos 12:5', ['at/12/5']), ('Atos 12:12', ['at/12/12'])]),
    ('pao', 'Repartir e fazer o bem', 40.5, 63, 26, 34, 55, 66,
     'A comunhão vira gesto: o pão repartido é uma boa obra que se vê.',
     [('Atos 2:42', ['at/2/42']), ('Mateus 5:16', ['mt/5/16'])]),
    ('palavra', 'Ensinar e aprender', 62, 42, 20, 32, 75, 44,
     'A Palavra é lida, ouvida e conversada.',
     [('Colossenses 3:16', ['cl/3/16']), ('Atos 20:7', ['at/20/7'])]),
    ('consolo', 'Animar e consolar', 79, 52, 20, 37, 87, 55,
     'Admoestar também é isto: ficar ao lado de quem chora.',
     [('1 Tessalonicenses 5:11', ['1ts/5/11']), ('Eclesiastes 4:10', ['ec/4/10'])]),
]

hots = '\n'.join(
    f'<button class="hot" type="button" data-id="{i}" style="left:{x}%;top:{y}%;width:{w}%;height:{h}%" aria-label="{n}: {nome}"></button>'
    f'<span class="num" data-id="{i}" style="left:{px}%;top:{py}%" aria-hidden="true">{n}</span>'
    for n, (i, nome, x, y, w, h, px, py, frase, vs) in enumerate(PONTOS, 1))

chips = ''.join(f'<button type="button" class="chip" data-id="{p[0]}"><b>{n}</b> {p[1]}</button>' for n, p in enumerate(PONTOS, 1))

paineis = '\n'.join(
    f'<article class="ponto" id="p-{i}" hidden><h3><span class="bola">{n}</span> {nome}</h3><p class="frase">{frase}</p>'
    + ''.join(verso(r, *ks) for r, ks in vs) + '</article>'
    for n, (i, nome, x, y, w, h, px, py, frase, vs) in enumerate(PONTOS, 1))

FRUTOS = ['amor', 'gozo', 'paz', 'longanimidade', 'benignidade', 'bondade', 'fé', 'mansidão', 'temperança']
# posições na copa (viewBox 600x420)
POS = [(300, 62), (205, 88), (395, 88), (135, 142), (262, 140), (365, 148), (468, 142), (200, 196), (400, 200)]
frutos_svg = ''.join(
    f'<g class="fruto" data-f="{n}" style="--i:{n}"><circle cx="{x}" cy="{y}" r="27"/><text x="{x}" y="{y+6}">{n+1}</text></g>'
    for n, (x, y) in enumerate(POS))
frutos_chips = ''.join(f'<button type="button" class="chip fr" data-f="{n}"><b>{n+1}</b> {f}</button>' for n, f in enumerate(FRUTOS))

EMAUS = [
    ('Voltando para casa',
     f'<p>Dois discípulos voltavam para casa conversando sobre as coisas da fé. Iam para lá <a class="egw" href="{EGW}" target="_blank" rel="noopener">“a fim de meditar e orar”</a> <small>(Ellen White, O Desejado de Todas as Nações, DTN 562.1)</small>.</p>',
     '17% 30%', '1.7', 'emaus'),
    ('Falando um ao outro', '<p>Enquanto conversavam, Jesus Se juntou a eles sem que O reconhecessem.</p>' + verso('Lucas 24:15', 'lc/24/15'), '50% 62%', '1.25', 'emaus'),
    ('O coração ardia', '<p>Ele lhes abriu as Escrituras, e algo acendeu por dentro.</p>' + verso('Lucas 24:32', 'lc/24/32'), '50% 46%', '2', 'emaus ardendo'),
    ('Na mesma hora, voltaram', '<p>Não guardaram para si: levantaram-se e foram ao encontro dos outros.</p>' + verso('Lucas 24:33', 'lc/24/33'), '14% 26%', '2.1', 'emaus'),
    ('Jesus no meio deles', '<p>Reunidos, falando sobre essas coisas.</p>' + verso('Lucas 24:36', 'lc/24/36'), '50% 55%', '1.05', 'casa'),
]
em_botoes = ''.join(f'<button type="button" class="passo" data-n="{n}" data-o="{e[2]}" data-s="{e[3]}" data-c="{e[4]}"><b>{n+1}</b><span>{e[0]}</span></button>' for n, e in enumerate(EMAUS))
em_textos = ''.join(f'<article class="em-texto" data-n="{n}"{" hidden" if n else ""}><h3>{e[0]}</h3>{e[1]}</article>' for n, e in enumerate(EMAUS))

JUNTOS = [
    ('conversa', 'Conversando sobre a fé', [verso('Malaquias 3:16', 'ml/3/16')]),
    ('orar', 'Reunidos para orar e aprender', [
        verso('Atos 1:14', 'at/1/14'), verso('Atos 2:1', 'at/2/1'), verso('Atos 2:42', 'at/2/42'), verso('Atos 12:5', 'at/12/5'),
        verso('Atos 12:12', 'at/12/12'), verso('Atos 20:7', 'at/20/7'), verso('Daniel 2:17-18', 'dn/2/17', 'dn/2/18')]),
    ('ajudar', 'Estimulando e ajudando', [
        verso('1 Tessalonicenses 5:11', '1ts/5/11'), verso('Colossenses 3:16', 'cl/3/16'),
        verso('Eclesiastes 4:9-10', 'ec/4/9', 'ec/4/10'), verso('Salmo 133:1', 'sl/133/1')]),
]
abas = ''.join(f'<button type="button" role="tab" class="aba" id="t-{i}" aria-controls="a-{i}" aria-selected="{str(n==0).lower()}">{t} <small>{len(v)}</small></button>' for n, (i, t, v) in enumerate(JUNTOS))
abas_conteudo = ''.join(f'<div role="tabpanel" id="a-{i}" aria-labelledby="t-{i}" class="grade"{" hidden" if n else ""}>{"".join(v)}</div>' for n, (i, t, v) in enumerate(JUNTOS))

QUIZ = [
    ('Segundo Hebreus 10:24, por que devemos considerar uns aos outros?', ['Para corrigir os erros de cada um', 'Para nos estimularmos ao amor e às boas obras', 'Para saber quem faltou'], 1, 'É o motivo que o próprio texto dá.'),
    ('“Admoestar”, no verso 25, é só repreender?', ['Sim, é chamar a atenção', 'Não: é também exortar, encorajar e consolar'], 1, 'O termo grego parakaleō tem esse sentido amplo.'),
    ('O que havia de errado nas reuniões em Corinto?', ['Eles quase não se reuniam', 'Reuniam-se, mas divididos, cada um cuidando de si'], 1, 'Estavam no mesmo lugar, mas não unidos (1 Coríntios 11:17-22).'),
    ('Quantos precisam se reunir em nome de Jesus para Ele estar no meio?', ['Uma igreja cheia', 'Pelo menos dez', 'Dois ou três'], 2, 'Mateus 18:20.'),
    ('À medida que aquele Dia se aproxima, o que devemos fazer?', ['Admoestar uns aos outros ainda mais', 'Cada um se cuidar sozinho'], 0, '“E tanto mais quanto vedes que se vai aproximando aquele Dia.”'),
]
quiz = ''.join(
    f'<fieldset class="q" data-certa="{c}"><legend>{n+1}. {p}</legend>'
    + ''.join(f'<button type="button" class="alt" data-n="{k}">{a}</button>' for k, a in enumerate(alts))
    + f'<p class="porque" hidden>{porque}</p></fieldset>'
    for n, (p, alts, c, porque) in enumerate(QUIZ))

SEMANA = ['Olhar com atenção para um irmão e perceber como ele está', 'Dar a alguém uma palavra de ânimo', 'Orar junto com alguém', 'Procurar quem parou de vir', 'Ir à reunião para receber e também para dar']
semana = ''.join(f'<label><input type="checkbox" data-s="{n}"><span>{t}</span></label>' for n, t in enumerate(SEMANA))

def ver_hash(nome):
    return hashlib.md5(open(os.path.join(SAIDA, nome), 'rb').read()).hexdigest()[:8]

MOLDE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'molde.html'), encoding='utf-8').read()
valores = dict(
    CSSV=ver_hash('style.css'), JSV=ver_hash('app.js'), B23=b23, B24=b24, B25=b25,
    HOTS=hots, CHIPS=chips, PAINEIS=paineis, FRUTOS_SVG=frutos_svg, FRUTOS_CHIPS=frutos_chips,
    EM_BOTOES=em_botoes, EM_TEXTOS=em_textos, ABAS=abas, ABAS_CONTEUDO=abas_conteudo, QUIZ=quiz, SEMANA=semana,
    V_FP=verso('Filipenses 2:4', 'fp/2/4'), V_GL=verso('Gálatas 5:22-23', 'gl/5/22', 'gl/5/23'), V_EF=verso('Efésios 2:10', 'ef/2/10'),
    V_MT5=verso('Mateus 5:16', 'mt/5/16'), V_1TS=verso('1 Tessalonicenses 5:11', '1ts/5/11'), V_MT24=verso('Mateus 24:12', 'mt/24/12'),
    V_HB3=verso('Hebreus 3:13', 'hb/3/13'), V_MT18=verso('Mateus 18:20', 'mt/18/20'), V_1CO17=verso('1 Coríntios 11:17', '1co/11/17'),
    V_RM=verso('Romanos 1:12', 'rm/1/12'), V_1CO18=verso('1 Coríntios 11:18', '1co/11/18'), V_1CO21=verso('1 Coríntios 11:21', '1co/11/21'),
    V_1CO22=verso('1 Coríntios 11:22', '1co/11/22'), V_1CO28=verso('1 Coríntios 11:28', '1co/11/28'), V_1CO33=verso('1 Coríntios 11:33', '1co/11/33'),
)
for k, v in valores.items():
    MOLDE = MOLDE.replace('{{' + k + '}}', v)
assert '{{' not in MOLDE, MOLDE[MOLDE.index('{{'):][:40]
open(os.path.join(SAIDA, 'index.html'), 'w', encoding='utf-8').write(MOLDE)
print('index.html gerado', len(MOLDE))
