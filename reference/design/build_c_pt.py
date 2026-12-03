# Builds c-pt.html (pt-PT locale preview) from c.html by exact text replacement.
import re
s=open('c.html').read()
RAW=[('</head>','<style>.stats{align-items:flex-start}</style></head>'),
('<html>','<html lang="pt-PT">'),
('<title>Lofty — Direction C · Clean premium (v2)</title>','<title>Lofty — Snacks saudáveis para o trabalho · PT</title>'),
('<span class="lang"><b>EN</b> / PT</span>','<span class="lang">EN / <b>PT</b></span>'),
('<div class="lbl">FAQ</div>','<div class="lbl">Perguntas frequentes</div>'),
('alt="Lofty snack selection"','alt="Seleção de snacks Lofty"'),
('</b>Sweet, savoury & functional <span','</b>Doces, salgados e funcionais <span'),
('<small>Local brands <span','<small>Marcas locais <span'),
('</b> · Coworking space, Lisbon (placeholder)</span>','</b> · Espaço de coworking, Lisboa (exemplo)</span>'),
]
T={
'Snack boxes':'Caixas de snacks','Vending':'Máquinas','Brands':'Marcas','About':'Sobre nós',
'Get a quote':'Pedir orçamento',
'Healthy snacking for workplaces · Lisboa':'Snacks saudáveis para o trabalho · Lisboa',
'Feel-good snacks,':'Snacks que sabem bem,','made in Portugal.':'feitos em Portugal.',
'Say goodbye to the same old snack drawer. We curate the best healthy snacks from independent Portuguese makers and bring them to your workplace, in weekly snack boxes or our own vending machines.':
 'Diga adeus à gaveta dos snacks de sempre. Escolhemos os melhores snacks saudáveis de pequenos produtores portugueses e levamo-los até ao seu local de trabalho, em caixas semanais ou nas nossas próprias máquinas de vending.',
'Explore snack boxes →':'Conhecer as caixas →','Host a vending machine':'Receber uma máquina',
'No installation fee':'Sem custos de instalação','Weekly restocks':'Reposição semanal','Local makers':'Produtores locais',
'Stocked weekly':'Reposta todas as semanas','Tracked remotely, never empty':'Monitorizada à distância, nunca vazia',
'25+ local brands':'25+ marcas locais','Sweet, savoury &amp; functional':'Doces, salgados e funcionais','Sweet, savoury & functional':'Doces, salgados e funcionais',
'example':'exemplo','Snacking at':'Presentes em','Machines in Lisbon':'Máquinas em Lisboa','Weekly':'Semanais','Deliveries':'Entregas','Local brands':'Marcas locais',
'Natural ingredients':'Ingredientes naturais','Portuguese makers':'Produtores portugueses','Plant-powered':'Base vegetal','Design-forward brands':'Marcas com design','Sustainably sourced':'Cadeias curtas',
'What we do':'O que fazemos','Two ways to':'Duas formas de','snack better at work.':'petiscar melhor no trabalho.',
'Choose a weekly snack box for your team or a Lofty machine for your building. We take care of everything else.':'Escolha uma caixa semanal para a sua equipa ou uma máquina Lofty para o seu edifício. Nós tratamos do resto.',
'01 · For teams':'01 · Para equipas','Curated snack boxes':'Caixas de snacks',
'A rotating mix of savoury, sweet and functional snacks, plus local drinks if you like, delivered in colourful foldable crates.':'Uma seleção que vai mudando, com snacks salgados, doces e funcionais (e bebidas locais, se quiser), entregue em caixas dobráveis cheias de cor.',
'Weekly or bi-weekly, on Mondays':'Semanal ou quinzenal, às segundas','New picks every 1–2 weeks':'Novidades a cada 1–2 semanas','Sized to your team':'À medida da sua equipa','Add drinks or Lisbon-roasted coffee':'Junte bebidas ou café lisboeta',
'Request a tailored quote →':'Pedir orçamento à medida →','How it works':'Como funciona',
'02 · For hosts':'02 · Para espaços','Lofty vending machines':'Máquinas de vending Lofty',
'A beautifully wrapped machine for spaces with 100+ daily visitors, on a simple monthly service &amp; maintenance plan, quoted for your space.':'X',
'A beautifully wrapped machine for spaces with 100+ daily visitors, on a simple monthly service & maintenance plan, quoted for your space.':'Uma máquina que não passa despercebida, para espaços com mais de 100 visitas por dia, com um plano mensal simples de serviço e manutenção e um orçamento à medida do seu espaço.',
'Restocked weekly':'Reposição semanal','Remote stock monitoring':'Stock monitorizado à distância','Card payments, no cash needed':'Pagamento com cartão, sem dinheiro',
'Host a machine →':'Receber uma máquina →','How hosting works':'Como funciona',
'On our shelves':'Nas nossas prateleiras','The makers behind':'As marcas por trás','every bite.':'de cada dentada.',
'Independent, design-forward brands we have tasted, met and love. Discover their snacks on the Brands page.':'Marcas independentes e com design, que provámos, conhecemos e adoramos. Descubra os snacks de cada uma na página Marcas.',
'A selection of the brands we stock.':'Uma seleção das marcas que temos.','Meet all our brands →':'Conhecer todas as marcas →',
'Portuguese brands':'Marcas portuguesas','We champion independent makers from across Portugal.':'Damos palco a pequenos produtores de todo o país.',
'Healthier choices':'Mais saudável','Natural ingredients, less sugar, nothing artificial.':'Ingredientes naturais, menos açúcar, nada de artificial.',
'Sustainable':'Pegada mais leve','Local sourcing and short supply chains wherever we can.':'Produção local e cadeias curtas sempre que possível.',
'Effortless':'Zero dores de cabeça','Stocking, servicing and restocking are all on us.':'Abastecimento, assistência e reposição ficam por nossa conta.',
'Example testimonial':'Testemunho de exemplo',
'Lofty turned our snack corner into something our members actually talk about. Beautiful machine, brilliant products.':'A Lofty fez do nosso canto dos snacks o assunto preferido dos membros. Uma máquina linda e produtos brilhantes.',
'· Coworking space, Lisbon (placeholder)':'· Espaço de coworking, Lisboa (exemplo)',
'Find us':'Onde estamos','6 spaces,':'6 espaços,','8 machines.':'8 máquinas.',
'Lofty machines live in coworkings across Lisbon, and some spaces host more than one.':'As máquinas Lofty estão em coworkings por toda a cidade, e alguns espaços têm mais do que uma.',
'Map data © OpenStreetMap contributors':'Dados do mapa © contribuidores do OpenStreetMap',
'Our story':'A nossa história','Made in Lisbon,':'Criada em Lisboa,','by Fyodor &amp; Alex.':'X','by Fyodor & Alex.':'pelo Fyodor e pela Alex.',
'When we made Lisbon home and worked from spaces across the city, we missed healthy local snacks that were easy to discover. So we teamed up with innovative Portuguese makers. Lofty is how we bring them to the places people work.':
 'Quando fizemos de Lisboa a nossa casa e começámos a trabalhar a partir de vários espaços da cidade, sentimos falta de snacks saudáveis e locais, fáceis de descobrir. Por isso, juntámo-nos a produtores portugueses inovadores. A Lofty é a forma de os levarmos até onde as pessoas trabalham.',
'Healthy? Yes. Boring? Never.':'Saudável? Sim. Aborrecido? Nunca.','Read our story →':'Ler a nossa história →',
'Good questions.':'Boas perguntas.','The essentials on snack boxes, machines and how we work.':'O essencial sobre as caixas, as máquinas e a forma como trabalhamos.',
'Still curious?':'Mais perguntas?','or message us on WhatsApp':'ou fale connosco no WhatsApp',
'What does a vending machine cost?':'Quanto custa uma máquina de vending?',
'There is no installation fee. Hosts join a simple monthly service & maintenance plan that covers stocking, servicing, cleaning and remote monitoring. Every space is different, so we send you a tailored quote.':
 'Não há custos de instalação. Os espaços aderem a um plano mensal simples de serviço e manutenção, que inclui reposição, assistência, limpeza e monitorização à distância. Cada espaço é diferente, por isso enviamos sempre um orçamento à medida.',
'Is my space a good fit for a machine?':'O meu espaço é indicado para uma máquina?',
'Machines work best where around 100+ people pass every day: coworkings, offices, hubs and campuses. Smaller team? A weekly snack box is usually the better fit.':
 'As máquinas funcionam melhor onde passam cerca de 100 ou mais pessoas por dia: coworkings, escritórios, hubs e campus. A equipa é mais pequena? Uma caixa semanal costuma ser a melhor opção.',
'How do snack box deliveries work?':'Como funcionam as entregas das caixas?',
'We deliver on Mondays in colourful foldable crates, weekly or every two weeks for smaller teams. The selection changes every one to two weeks, and you can pause deliveries over the holidays.':
 'Entregamos às segundas-feiras, em caixas dobráveis cheias de cor, todas as semanas ou de duas em duas semanas para equipas mais pequenas. A seleção muda a cada uma ou duas semanas e pode pausar as entregas nas férias.',
'What goes into a snack box?':'O que vem numa caixa?',
'A mix of savoury, sweet and functional snacks from Portuguese makers, with local healthy sodas and kombucha if you like. We size it to your team and office days, and can add freshly roasted beans from a Lisbon roastery. Every box comes as a tailored quote.':
 'Uma mistura de snacks salgados, doces e funcionais de produtores portugueses, com refrigerantes saudáveis e kombucha locais, se quiser. Ajustamos a caixa à sua equipa e aos dias de escritório, e podemos juntar café em grão acabado de torrar numa torrefação de Lisboa. Cada caixa tem um orçamento à medida.',
'Do you cater for dietary needs?':'Têm opções para restrições alimentares?',
'Yes. Tell us about vegan, gluten-free or nut-free needs and we will build the mix around them.':'Sim. Diga-nos se precisa de opções veganas, sem glúten ou sem frutos secos, e montamos a seleção a pensar nisso.',
'How often do you restock machines?':'Com que frequência repõem as máquinas?',
'We restock every machine at least once a week and track stock levels remotely, so it never sits empty.':'Repomos cada máquina pelo menos uma vez por semana e acompanhamos o stock à distância, para que nunca fique vazia.',
'Bring Lofty to':'Leve a Lofty','your workplace.':'para o trabalho.',
'Tell us about your team or space and we will come back with a tailored proposal.':'Fale-nos da sua equipa ou do seu espaço e enviamos uma proposta à medida.',
'Snack boxes →':'Caixas de snacks →','Vending machines':'Máquinas de vending',
'Termos':'Termos e Condições',
}
for a,b in RAW:
    assert a in s,a; s=s.replace(a,b)
miss=[]
for a,b in T.items():
    k='>'+a+'<'
    if k in s: s=s.replace(k,'>'+b+'<')
    elif b!='X': miss.append(a)
open('c-pt.html','w').write(s)
print('missing:',miss)
# leftover English check
b=s[s.index('<body'):]
b=re.sub(r'<svg.*?</svg>|<style.*?</style>|<script.*?</script>','',b,flags=re.S)
left=[t.strip() for t in re.findall(r'>([^<>]+)<',b) if re.search(r'\b(the|and|our|your|we|to|of|for)\b',t.strip(),re.I)]
print('possible EN left:',left)
