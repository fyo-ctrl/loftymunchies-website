import re
MAP = open("assets/map.svg").read()
WA = open("assets/wa.svg").read()
LOGO = open("assets/lofty-logo.svg").read()  # currentColor
# brand logos: (name, file, aspect w/h, mono_ok)
BRANDS = [
 ("Aquela Kombucha","assets/logos/aquela.png",613/157,True),
 ("Why Not","assets/logos/whynot.png",395/240,True),
 ("Better With","assets/logos/betterwith.png",2139/1181,True),
 ("Tarwi","assets/logos/tarwi.png",1750/469,True),
 ("I'm Nat","assets/logos/imnat.png",250/215,True),
 ("Pepita","assets/logos/pepita.svg",473.3/107,True),
 ("BioBarra","assets/logos/biobarra.png",1692/279,True),
 ("Oh!MySnacks","assets/logos/ohmysnacks.png",782/139,True),
 ("Paparico","assets/logos/paparico.png",226/62,True),
 ("Bettery","assets/logos/bettery.png",439/101,True),
 ("Gutsy Captain","assets/logos/gutsy.svg",100/106,True),
 ("Urban Foods","assets/logos/urbanfoods.png",1096/626,False),
 ("Sunlover","assets/logos/sunlover.png",1,False),
 ("Truppi","assets/logos/truppi.png",879/480,True),
 ("Fruut","assets/logos/fruut.png",1024/245,True),
 ("Nau do Cacau","assets/logos/naudocacau.png",250/148,True),
 ("Spall's","assets/logos/spalls.png",507/420,True),
 ("GluOff","assets/logos/gluoff.png",1158/444,True),
]
ROW1 = BRANDS[:7]; ROW2 = BRANDS[7:13]
C_ROW1 = [BRANDS[i] for i in (0,13,1,2,14,3,4,15,5)]
C_ROW2 = [BRANDS[i] for i in (6,16,7,8,17,9,10,11,12)]
FAQ = [
 ("Does a vending machine cost us anything?","No. We place our machines free of charge in suitable locations (around 100+ people passing daily) and take care of stocking, servicing and maintenance."),
 ("How often do you restock?","We aim to restock every site at least once a week, and we track stock levels remotely so we know when a machine needs some love."),
 ("What goes into a snack box?","A rotating, curated mix of healthier sweet, savoury and functional snacks and drinks from Portuguese and like-minded brands, tailored to your team."),
 ("Do you cater for dietary needs?","Yes: tell us about vegan, gluten-free or nut-free needs and we will build the mix around them."),
 ("Which areas do you cover?","Lisbon and the surrounding area. Ask us on WhatsApp if you are further out."),
]
def wa(): return f'<a class="wa" href="#">{WA}</a>'
