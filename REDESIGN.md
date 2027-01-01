# Redesign: inventarul celor 61 de module

Ramura de lucru: `claude/vibrant-tesla-f34p89`. Publicat pe `main` cu acordul proprietarului.

## Unde suntem, pe scurt

| | Module |
|---|---|
| Interfață nouă, decor propriu, etichete și culori noi, copertă nouă* | 61 din 61 |
| Desenele din interior refăcute **integral** (VERIFIED COMPLETE) | 26 din 61 |
| Desenele din interior refăcute **parțial** | 33 din 61 |
| Doar decorul și stilul sunt noi; silueta figurii principale e cea veche | 2 din 61 |

\* Big Bang, Gaura neagră și Explozii cosmice își păstrează fotografiile de copertă.

Un modul primește VERIFIED COMPLETE doar dacă și interfața, și tot conținutul desenat au fost refăcute și văzute
pe ecran. În toate modulele (fără dinozauri și faună, aprobate separat) volumele și umbrele sunt desenate din nou în
trepte de hârtie decupată cu granulație. Coloana „Rămas de redesenat” arată figurile care au doar această tratare nouă,
pe silueta de dinainte.

Statusuri folosite: **VERIFIED COMPLETE** = totul refăcut și verificat; **IMPLEMENTARE PARȚIALĂ** = o parte din
desene refăcute; **DIRECȚIE ȘI DECOR** = decor, culori și interfață noi, silueta figurii principale neschimbată.

## Starea dinainte (comună)

Toate modulele stăteau pe același fond bleumarin, cu aceleași panouri rotunjite, același font și emoji pe butoane.

## Ce s-a schimbat pentru toate

- Patru lumi: Spațiul (cerneală și alamă), Corpul (planșe de atlas), Cum funcționează (planșă de atelier), Pământul (hârtie decupată). Fiecare are fontul, culorile, butoanele și fișele ei.
- Meniul principal e o ilustrație în care atingi locul dorit; pictogramele sunt desenate, fără emoji pe butoane.
- `js/core/stage.js` conține decorurile, `js/core/land.js` peisajele, `js/core/art.js` textura, etichetele și volumele.
- Funcțiile, scorurile și progresul salvat au rămas la fel. Nu există sunet sau vibrație.

## Verificări

| Verificare | Rezultat |
|---|---|
| Toate butoanele, glisoarele și atingeri pe desen, 61 de module, desktop | fără erori |
| La fel, pe telefon (390×800) | fără erori |
| Testul din repo (`tests/smoke.html`) | 67 din 67 |
| Ecranul inițial al fiecărui modul, văzut pe desktop și pe telefon | 61 din 61 |
| Moduri secundare văzute | aproximativ 190 pe desktop și 25 pe telefon; nu chiar toate |
| Mișcare redusă, „Cameră luminoasă” | văzute prin sondaj (meniu, secțiuni, câteva module) |
| Telefon sau tabletă reale | neverificat, doar simulare în Chromium |

## Inventar


### Spațiul

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 1 | Big Bang (`bigbang`) | cerneală violet, praf cosmic | scânteia cu chip de la început, personajele-particule din epocile timpurii, Soarele, copilul astronaut | pânza cosmică și galaxiile (decor de particule) | IMPLEMENTARE PARȚIALĂ |
| 2 | Gaura neagră (`blackhole`) | negru cald, disc de foc | — | discul și lentila gravitațională | DIRECȚIE ȘI DECOR |
| 3 | Explozii cosmice (`explosions`) | nebuloasă prună și roz | stelele, cu coroană de flăcări, în toate etapele | norii și undele exploziilor | IMPLEMENTARE PARȚIALĂ |
| 4 | Laborator de gravitație (`gravity`) | țesătura spațiului, adâncită de masă | steaua cu flăcări, planete cu patru fețe diferite și inele | — | VERIFIED COMPLETE |
| 5 | Ziua, noaptea și anotimpurile (`seasons`) | bleumarin și alamă | globul, Soarele cu chip, casa din fereastră, peisajul pe anotimpuri | — | VERIFIED COMPLETE |
| 6 | Luna: faze și eclipse (`moon`) | planșă astronomică bleumarin | ferestrele „ce vezi de pe Pământ”, Soarele cu chip din eclipse | fazele | IMPLEMENTARE PARȚIALĂ |
| 7 | Drumul spre Lună (`moontrip`) | coasta Floridei, palmieri | peisajul de lansare, nava cu astronaut la hublou, modulul lunar, capsula | — | VERIFIED COMPLETE |
| 8 | Viața pe Stația Spațială (`isslife`) | interior alb de laborator | cupola cu harta lumii, astronautul | obiectele | IMPLEMENTARE PARȚIALĂ |
| 9 | Constelațiile (`constellations`) | noapte la sat | orizontul, siluetele figurilor (urși, leu, lebădă, Orion, regină, scorpion) | — | VERIFIED COMPLETE |
| 10 | Cât de mari sunt lucrurile (`scale`) | primăvară sălbatică | peisajul de comparație, Soarele, animalele | celelalte obiecte comparate | IMPLEMENTARE PARȚIALĂ |

### Corpul omenesc

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 11 | Inima și circulația (`heart`) | roz de atlas, vase ca ramurile | inima în secțiune (atrii, ventricule, valve, mușchi, coronare), plămânii, celulele corpului | traseele vaselor, EKG | IMPLEMENTARE PARȚIALĂ |
| 12 | Plămânii și respirația (`lungs`) | albastru de aer, curenți | bustul, cutia toracică, lobii, bronhiile, diafragma, alveola | — | VERIFIED COMPLETE |
| 13 | Scheletul (`skeleton`) | sală de clasă, medalion, raft | craniul cu ochi, silueta corpului | oasele trunchiului și ale membrelor | IMPLEMENTARE PARȚIALĂ |
| 14 | Digestia (`digestion`) | bucătărie galbenă, față de masă | copilul, ficatul, pancreasul, stomacul cu cute, intestinele | bucățile de mâncare | IMPLEMENTARE PARȚIALĂ |
| 15 | Creierul (`brain`) | lila de atlas | creierul pe lobi colorați cu falduri, cerebelul, trunchiul, jocul de reflexe, memoria | — | VERIFIED COMPLETE |
| 16 | Cele 5 simțuri (`senses`) | hârtie cu raze colorate | creierul, fețele de copil, ochiul, urechea, nasul, mâna | limba | IMPLEMENTARE PARȚIALĂ |
| 17 | Mușchii (`muscles`) | sală de sport, spalier | copilul din scena brațului, capul figurii întregi; mușchii recolorați, cu contur de cerneală | siluetele mușchilor și oaselor | IMPLEMENTARE PARȚIALĂ |
| 18 | Sângele (`blood`) | roz cu globule | corpul copilului cu vase, interiorul vasului, celula albă | — | VERIFIED COMPLETE |
| 19 | Microbii și apărarea corpului (`immune`) | vișiniu de microscop | microbii, globula albă, modul vaccin | mâinile din „Mâinile” | IMPLEMENTARE PARȚIALĂ |
| 20 | Dinții (`teeth`) | mentă de cabinet | fața copilului, buzele, limba, coroanele, dinții cu chip, periuța, bomboana, bacteriile | — | VERIFIED COMPLETE |
| 21 | Cum creștem (`growth`) | camera copilului | camera: tapet, lambriu, fereastră; personajele la toate vârstele | — | VERIFIED COMPLETE |
| 22 | Microbii și mâinile murdare (`germs`) | verde cu microbi pe perete | dealurile, copiii, intestinele, microbii, globula albă, fișele de boli și de reguli | — | VERIFIED COMPLETE |

### Cum funcționează

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 23 | Circuitul electric (`circuit`) | placă de experiențe din lemn | soclurile din lemn colorat, becul | bateria, LED-ul, ventilatorul, soneria | IMPLEMENTARE PARȚIALĂ |
| 24 | Cum „gândește” calculatorul (`binary`) | dulap de calculator din anii ’60 | comutatoarele, calculatorul cu ochi și tastatură | pixelii din modul Culori | IMPLEMENTARE PARȚIALĂ |
| 25 | Telefonul mobil (`phone`) | câmp seara, oraș; noptieră | peisajul, cei doi copii, ecranul tactil cu aplicații, turnurile | — | VERIFIED COMPLETE |
| 26 | Aparatul foto (`camera`) | camera obscură, lumină roșie | aparatul retro în secțiune, satul de toamnă, lumânarea, lentila cu montură | — | VERIFIED COMPLETE |
| 27 | Mecanisme (`mechanics`) | atelier de ceasornicar | roțile dințate, telul cu copil, ceasul deșteptător, macaraua cu macaragiu, pârghia cu pisică și pinguin | — | VERIFIED COMPLETE |
| 28 | Motorul termic (`engine`) | garaj de cărămidă | tot motorul în secțiune: bloc, chiulasă, piston cu ochi, bielă, arbore | — | VERIFIED COMPLETE |
| 29 | Panourile solare (`solar`) | asfințit de vară | peisajul, casa cu oameni la geam, Soarele, panoul, bateria | — | VERIFIED COMPLETE |
| 30 | Mașina electrică (`emotor`) | drum de munte, verde | peisajul, mașina, motorul | — | VERIFIED COMPLETE |
| 31 | Cum zboară avionul (`airplane`) | cer deschis, câmp | solul, cerul, avionul cu pasageri | profilul aripii | IMPLEMENTARE PARȚIALĂ |
| 32 | Motoarele avionului (`aeroengine`) | stand de probă; aerodrom de toamnă | ambele moduri: reactor cu carenă pictată; avion de școală, pilot, pistoane, elice de lemn, lupă | — | VERIFIED COMPLETE |
| 33 | Trenul (`train`) | depou și câmp de lavandă | peisajul, locomotiva, pantograful, roțile | — | VERIFIED COMPLETE |
| 34 | Mașina (`car`) | apus portocaliu | peisajul, mașina, roata, frâna (pedală, pompă, disc, etrier), cadranele | — | VERIFIED COMPLETE |
| 35 | Elicopterul (`helicopter`) | vale de munte | peisajul, elicopterul cu pilot | — | VERIFIED COMPLETE |
| 36 | Vaporul și submarinul (`boat`) | mare și baie | vaporul cu căpitan, rățușca, submarinul galben cu echipaj, piatra, bușteanul și bila cu chip | — | VERIFIED COMPLETE |
| 37 | Racheta: acțiune și reacțiune (`rocketphys`) | camera de petrecere, parc | peisajul, copilul, racheta | balonul, skateboardul | IMPLEMENTARE PARȚIALĂ |
| 38 | Bicicleta (`bicycle`) | alee cu copaci | peisajul, copilul | bicicleta | IMPLEMENTARE PARȚIALĂ |
| 39 | Pârghii și scripeți (`levers`) | parc verde | peisajul, oamenii, etichetele, elefantul | scripeții | IMPLEMENTARE PARȚIALĂ |
| 40 | Lumina și culorile (`light`) | catifea neagră, masă optică | câmpul de lavandă din modul cer, lanterna; prisma recolorată | amestecul de culori | IMPLEMENTARE PARȚIALĂ |
| 41 | Magneții (`magnets`) | pupitru de școală; marea noaptea | corabia și marea din modul busolă, potcoava cu ochi; barele și busola recolorate | obiectele de pe masă | IMPLEMENTARE PARȚIALĂ |
| 42 | Frigiderul (`fridge`) | bucătărie cu faianță | frigiderul roșu, ușa cu desen, radioul, fructele, compresorul | alimentele, serpentinele | IMPLEMENTARE PARȚIALĂ |
| 43 | Internetul (`internet`) | cartier, secțiune prin pământ | peisajul, personajele | casele, cablurile, satelitul | IMPLEMENTARE PARȚIALĂ |
| 44 | Evoluția avioanelor (`planeevo`) | hangar | toate cele 14 aparate de zbor, piloții, spectatorii, dealurile | casele Parisului din scena balonului | IMPLEMENTARE PARȚIALĂ |
| 45 | Evoluția mașinilor (`carevo`) | muzeu al automobilului | dealurile, caroseriile coborâte pe roți, pasagerii la geam | — | VERIFIED COMPLETE |

### Planeta Pământ

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 46 | Evoluția omului (`human`) | cer de savană, cronologie pe hârtie | cronologia, fețele hominizilor; figurile apar mai mari | corpurile și uneltele | IMPLEMENTARE PARȚIALĂ |
| 47 | Fauna și flora în timp (`lifeevo`) | dioramă de muzeu | scena: creste, pădure din Permian, apă și sol cu textură, ramă | animalele și plantele (stil aprobat) | IMPLEMENTARE PARȚIALĂ |
| 48 | Evoluția civilizației (`civ`) | perete de peșteră cu mâini | toate personajele, scena „Roata” (car, meșter), dealurile | clădirile și pictogramele momentelor | IMPLEMENTARE PARȚIALĂ |
| 49 | Pământul în timp (`earthtime`) | glob pictat în spațiu | globul de azi: continente și nori decupați | Pământul timpuriu | IMPLEMENTARE PARȚIALĂ |
| 50 | Formarea reliefului (`relief`) | bloc geologic, munți înzăpeziți | blocul până la margine, munții din spate, placa oceanică | straturile | IMPLEMENTARE PARȚIALĂ |
| 51 | Vulcani (`volcano`) | amurg violet | peisajul | vulcanul și erupția | IMPLEMENTARE PARȚIALĂ |
| 52 | Straturile Pământului (`layers`) | glob tăiat, cerneală | globul: continente, umbră și nori decupați | straturile, tunelul | IMPLEMENTARE PARȚIALĂ |
| 53 | Oceane și adâncimi (`ocean`) | mare în secțiune | submersibilul cu explorator, toate animalele pe adâncimi | — | VERIFIED COMPLETE |
| 54 | Dinozaurii (`dinosaurs`) | vale preistorică; șantier | — | dinozaurii (stil aprobat, păstrat intenționat) | DIRECȚIE ȘI DECOR |
| 55 | Circuitul apei (`watercycle`) | coastă cu munte | Soarele și norii cu chip, muntele | râul, marea | IMPLEMENTARE PARȚIALĂ |
| 56 | Vremea (`weather`) | sat în trei anotimpuri | satul pe anotimpuri, Soarele cu chip, tornada | norii | IMPLEMENTARE PARȚIALĂ |
| 57 | Plantele (`plants`) | grădină cu gard | gardul, floarea-soarelui, Soarele, albina | planta | IMPLEMENTARE PARȚIALĂ |
| 58 | Habitatele lumii (`habitats`) | șase peisaje | Soarele, umbrele dunelor, toate animalele | — | VERIFIED COMPLETE |
| 59 | Ciclul de viață (`lifecycle`) | caiet de naturalist | fluturele, broasca și găina, în toate etapele; săgețile, hârtia, plantele presate | — | VERIFIED COMPLETE |
| 60 | Harta lumii (`worldmap`) | masa exploratorului | harta: biomuri și adâncimi din hârtie decupată, animalele | — | VERIFIED COMPLETE |
| 61 | Plăcile tectonice (`tectonics`) | masa cartografului | harta Pangeea din hârtie decupată | secțiunea prin plăci | IMPLEMENTARE PARȚIALĂ |

Scopul fiecărui modul este cel din descrierea de pe cardul lui din `index.html`.

## Pașii următori

1. De redesenat siluetele din coloana „Rămas de redesenat”, începând cu corpurile din Evoluția omului, Bicicleta, scripeții și clădirile din Civilizația.
2. Dinozaurii rămân cum sunt: stilul lor a fost aprobat.
3. De văzut pe telefon și restul modurilor secundare.
4. La următoarea publicare: `CACHE` din `sw.js` și `?v=` se cresc de la 73 la 74.
