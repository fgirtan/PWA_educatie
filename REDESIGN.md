# Redesign: inventarul celor 61 de module

Ramura de lucru: `claude/vibrant-tesla-f34p89`. Nimic din acest document nu e publicat până la acordul explicit.

## Unde suntem, pe scurt

| | Module |
|---|---|
| Interfață nouă, decor propriu, etichete și culori noi, copertă nouă* | 61 din 61 |
| Desenele din interior refăcute **integral** (VERIFIED COMPLETE) | 1 din 61 |
| Desenele din interior refăcute **parțial** | 36 din 61 |
| Doar decorul și stilul sunt noi; figura principală e cea veche | 24 din 61 |

\* Big Bang, Gaura neagră și Explozii cosmice își păstrează fotografiile de copertă.

Un modul primește VERIFIED COMPLETE doar dacă și interfața, și tot conținutul desenat au fost refăcute și văzute
pe ecran. De aceea numărul e mic: figurile principale (inima, motorul, trenul etc.) primesc textura și culorile noi
din biblioteca comună, dar forma lor nu a fost redesenată.

Statusuri folosite: **VERIFIED COMPLETE** = totul refăcut și verificat; **IMPLEMENTARE PARȚIALĂ** = o parte din
desene refăcute; **DIRECȚIE ȘI DECOR** = decor, culori și interfață noi, figura principală neschimbată.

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
| La fel, pe telefon (390×800) | o eroare rară, la cercul de atingere din `js/core/modules.js`; reparată, retestată pe 3 module |
| Testul din repo (`tests/smoke.html`) | 67 din 67 |
| Ecranul inițial al fiecărui modul, văzut pe desktop și pe telefon | 61 din 61 |
| Moduri secundare văzute | aproximativ 70, pe desktop; nu toate, iar pe telefon doar câteva |
| Mișcare redusă, „Cameră luminoasă” | văzute prin sondaj (meniu, secțiuni, câteva module) |
| Telefon sau tabletă reale | neverificat, doar simulare în Chromium |

## Inventar


### Spațiul

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 1 | Big Bang (`bigbang`) | cerneală violet, praf cosmic | — | epocile și galaxiile | DIRECȚIE ȘI DECOR |
| 2 | Gaura neagră (`blackhole`) | negru cald, disc de foc | — | discul și lentila gravitațională | DIRECȚIE ȘI DECOR |
| 3 | Explozii cosmice (`explosions`) | nebuloasă prună și roz | — | steaua și exploziile | DIRECȚIE ȘI DECOR |
| 4 | Laborator de gravitație (`gravity`) | țesătura spațiului, adâncită de masă | — | planetele și urmele lor | DIRECȚIE ȘI DECOR |
| 5 | Ziua, noaptea și anotimpurile (`seasons`) | bleumarin și alamă | fereastra cu peisaj pe anotimpuri, harta Pământului | schema Soare–Pământ | IMPLEMENTARE PARȚIALĂ |
| 6 | Luna: faze și eclipse (`moon`) | planșă astronomică bleumarin | ferestrele „ce vezi de pe Pământ” | fazele | IMPLEMENTARE PARȚIALĂ |
| 7 | Drumul spre Lună (`moontrip`) | coasta Floridei, palmieri | peisajul de lansare | racheta, modulul, astronauții | IMPLEMENTARE PARȚIALĂ |
| 8 | Viața pe Stația Spațială (`isslife`) | interior alb de laborator | cupola cu harta reală a lumii | astronautul și obiectele | IMPLEMENTARE PARȚIALĂ |
| 9 | Constelațiile (`constellations`) | noapte la sat | orizontul: sat, biserică, copil cu telescop | figurile constelațiilor | IMPLEMENTARE PARȚIALĂ |
| 10 | Cât de mari sunt lucrurile (`scale`) | primăvară sălbatică | peisajul de comparație | obiectele comparate | IMPLEMENTARE PARȚIALĂ |

### Corpul omenesc

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 11 | Inima și circulația (`heart`) | roz de atlas, vase ca ramurile | — | inima, vasele, EKG | DIRECȚIE ȘI DECOR |
| 12 | Plămânii și respirația (`lungs`) | albastru de aer, curenți | — | plămânii, alveola | DIRECȚIE ȘI DECOR |
| 13 | Scheletul (`skeleton`) | sală de clasă, medalion, raft | — | scheletul | DIRECȚIE ȘI DECOR |
| 14 | Digestia (`digestion`) | bucătărie galbenă, față de masă | — | organele | DIRECȚIE ȘI DECOR |
| 15 | Creierul (`brain`) | lila de atlas | jocul de reflexe (semafor cu fețe) și memoria (4 clape cu simboluri) | schema creierului | IMPLEMENTARE PARȚIALĂ |
| 16 | Cele 5 simțuri (`senses`) | hârtie cu raze colorate | — | ochiul, urechea, nasul, limba, pielea | DIRECȚIE ȘI DECOR |
| 17 | Mușchii (`muscles`) | sală de sport, spalier | — | brațul și harta mușchilor | DIRECȚIE ȘI DECOR |
| 18 | Sângele (`blood`) | roz cu globule | — | corpul, globulele, rana | DIRECȚIE ȘI DECOR |
| 19 | Microbii și apărarea corpului (`immune`) | vișiniu de microscop | modul vaccin: fișă de laborator, seringă, zone roșu/verde | microbii și globulele albe | IMPLEMENTARE PARȚIALĂ |
| 20 | Dinții (`teeth`) | mentă de cabinet | — | gura, dintele, caria, periajul | DIRECȚIE ȘI DECOR |
| 21 | Cum creștem (`growth`) | camera copilului | camera: tapet, lambriu, fereastră | personajele pe vârste | IMPLEMENTARE PARȚIALĂ |
| 22 | Microbii și mâinile murdare (`germs`) | verde cu microbi pe perete | dealurile din scene | cele 13 scene | IMPLEMENTARE PARȚIALĂ |

### Cum funcționează

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 23 | Circuitul electric (`circuit`) | placă de experiențe din lemn | — | bateriile, becurile, motoarele | DIRECȚIE ȘI DECOR |
| 24 | Cum „gândește” calculatorul (`binary`) | dulap de calculator din anii ’60 | — | becurile și afișajul | DIRECȚIE ȘI DECOR |
| 25 | Telefonul mobil (`phone`) | câmp seara, oraș; noptieră | peisajul dintre turnuri | telefonul, turnurile, ecranul tactil | IMPLEMENTARE PARȚIALĂ |
| 26 | Aparatul foto (`camera`) | camera obscură, lumină roșie | scena fotografiată: sat de toamnă | aparatul în secțiune | IMPLEMENTARE PARȚIALĂ |
| 27 | Mecanisme (`mechanics`) | atelier de ceasornicar | — | roțile dințate, ceasul, pârghia | DIRECȚIE ȘI DECOR |
| 28 | Motorul termic (`engine`) | garaj de cărămidă | — | motorul în secțiune | DIRECȚIE ȘI DECOR |
| 29 | Panourile solare (`solar`) | asfințit de vară | peisajul | casa, panoul, bateria | IMPLEMENTARE PARȚIALĂ |
| 30 | Mașina electrică (`emotor`) | drum de munte, verde | peisajul drumului | mașina și motorul | IMPLEMENTARE PARȚIALĂ |
| 31 | Cum zboară avionul (`airplane`) | cer deschis, câmp | solul și cerul | avionul și profilul aripii | IMPLEMENTARE PARȚIALĂ |
| 32 | Motoarele avionului (`aeroengine`) | stand de probă; aerodrom de toamnă | ambele moduri: reactor cu carenă pictată; avion de școală, pilot, pistoane, elice de lemn, lupă | — | VERIFIED COMPLETE |
| 33 | Trenul (`train`) | depou și câmp de lavandă | peisajul | locomotiva, pantograful, roțile | IMPLEMENTARE PARȚIALĂ |
| 34 | Mașina (`car`) | apus portocaliu | peisajul | mașina, cadranele, frâna | IMPLEMENTARE PARȚIALĂ |
| 35 | Elicopterul (`helicopter`) | vale de munte | peisajul | elicopterul | IMPLEMENTARE PARȚIALĂ |
| 36 | Vaporul și submarinul (`boat`) | mare și baie | — | vaporul, submarinul | DIRECȚIE ȘI DECOR |
| 37 | Racheta: acțiune și reacțiune (`rocketphys`) | camera de petrecere, parc | peisajul | balonul, racheta, skateboardul | IMPLEMENTARE PARȚIALĂ |
| 38 | Bicicleta (`bicycle`) | alee cu copaci | peisajul | bicicleta, copilul | IMPLEMENTARE PARȚIALĂ |
| 39 | Pârghii și scripeți (`levers`) | parc verde | peisajul | elefantul, scripeții | IMPLEMENTARE PARȚIALĂ |
| 40 | Lumina și culorile (`light`) | catifea neagră, masă optică | câmpul de lavandă din modul cer | prisma, amestecul de culori | IMPLEMENTARE PARȚIALĂ |
| 41 | Magneții (`magnets`) | pupitru de școală; marea noaptea | corabia și marea din modul busolă | magneții, obiectele, busola | IMPLEMENTARE PARȚIALĂ |
| 42 | Frigiderul (`fridge`) | bucătărie cu faianță | — | frigiderul și circuitul | DIRECȚIE ȘI DECOR |
| 43 | Internetul (`internet`) | cartier, secțiune prin pământ | peisajul | casele, cablurile, satelitul | IMPLEMENTARE PARȚIALĂ |
| 44 | Evoluția avioanelor (`planeevo`) | hangar | dealurile din scene | cele 14 avioane | IMPLEMENTARE PARȚIALĂ |
| 45 | Evoluția mașinilor (`carevo`) | muzeu al automobilului | dealurile din scene | cele 10 mașini | IMPLEMENTARE PARȚIALĂ |

### Planeta Pământ

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 46 | Evoluția omului (`human`) | cer de savană, cronologie pe hârtie | cronologia | speciile umane | IMPLEMENTARE PARȚIALĂ |
| 47 | Fauna și flora în timp (`lifeevo`) | dioramă de muzeu | scena: creste, pădure din Permian, apă și sol cu textură, ramă | animalele și plantele (stil aprobat) | IMPLEMENTARE PARȚIALĂ |
| 48 | Evoluția civilizației (`civ`) | perete de peșteră cu mâini | dealurile din scene | scenele și pictogramele momentelor | IMPLEMENTARE PARȚIALĂ |
| 49 | Pământul în timp (`earthtime`) | glob pictat în spațiu | continentele reale pentru prezent | Pământul timpuriu | IMPLEMENTARE PARȚIALĂ |
| 50 | Formarea reliefului (`relief`) | bloc geologic, munți înzăpeziți | blocul până la marginea ecranului, munții din spate | straturile | IMPLEMENTARE PARȚIALĂ |
| 51 | Vulcani (`volcano`) | amurg violet | peisajul | vulcanul și erupția | IMPLEMENTARE PARȚIALĂ |
| 52 | Straturile Pământului (`layers`) | glob tăiat, cerneală | continentele reale | straturile, tunelul | IMPLEMENTARE PARȚIALĂ |
| 53 | Oceane și adâncimi (`ocean`) | mare în secțiune | — | animalele pe adâncimi | DIRECȚIE ȘI DECOR |
| 54 | Dinozaurii (`dinosaurs`) | vale preistorică; șantier | — | dinozaurii (stil aprobat, păstrat intenționat) | DIRECȚIE ȘI DECOR |
| 55 | Circuitul apei (`watercycle`) | coastă cu munte | — | norii, râul, picătura | DIRECȚIE ȘI DECOR |
| 56 | Vremea (`weather`) | sat în trei anotimpuri | satul care trece vară → furtună → iarnă | norii, tornada | IMPLEMENTARE PARȚIALĂ |
| 57 | Plantele (`plants`) | grădină cu gard | gardul și floarea-soarelui | planta, albina | IMPLEMENTARE PARȚIALĂ |
| 58 | Habitatele lumii (`habitats`) | șase peisaje | — | animalele | DIRECȚIE ȘI DECOR |
| 59 | Ciclul de viață (`lifecycle`) | caiet de naturalist | săgețile în cerneală, hârtia, plantele presate | fluturele, broasca, găina | IMPLEMENTARE PARȚIALĂ |
| 60 | Harta lumii (`worldmap`) | masa exploratorului | — | harta și animalele | DIRECȚIE ȘI DECOR |
| 61 | Plăcile tectonice (`tectonics`) | masa cartografului | — | harta Pangeea, secțiunea | DIRECȚIE ȘI DECOR |

Scopul fiecărui modul este cel din descrierea de pe cardul lui din `index.html`.

## Pașii următori

1. De redesenat figurile principale, câte o secțiune odată. Ordine propusă: Corpul (inima, plămânii, digestia, simțurile, dinții), apoi Cum funcționează (motorul, mașina, trenul, frigiderul, vaporul), Spațiul, Pământul.
2. Dinozaurii rămân cum sunt: stilul lor a fost aprobat.
3. De văzut pe telefon toate modurile secundare, nu doar ecranul inițial.
4. Pe telefon, la Motorul termic, numele timpului intră sub butonul de unelte, iar eticheta „arbore cotit” e tăiată jos.
5. La publicare: `CACHE` din `sw.js` și `?v=` sunt deja la 71; dacă se publică de două ori, se cresc la 72.
