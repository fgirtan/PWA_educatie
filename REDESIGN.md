# Redesign: inventarul celor 61 de module

Ramura de lucru: `claude/vibrant-tesla-f34p89`. Publicat pe `main` cu acordul proprietarului.

## Unde suntem, pe scurt

| | Module |
|---|---|
| Interfață nouă, decor propriu, etichete și culori noi, copertă nouă* | 61 din 61 |
| Desenele din interior refăcute **integral** (VERIFIED COMPLETE) | 59 din 61 |
| Desenele din interior refăcute **parțial** | 1 din 61 |
| Doar decorul și stilul sunt noi; silueta figurii principale e cea veche | 1 din 61 |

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
| 1 | Big Bang (`bigbang`) | cerneală violet, praf cosmic | scânteia cu chip, personajele-particule, plasma și harta primei lumini în trepte, pânza cosmică din straturi, galaxiile cu brațe tăiate din hârtie, stelele | — | VERIFIED COMPLETE |
| 2 | Gaura neagră (`blackhole`) | negru cald, disc de foc | discul din inele de hârtie care se rotesc, arcul de lumină, gaura cu ochi care urmăresc prada, planetele cu chip | — | VERIFIED COMPLETE |
| 3 | Explozii cosmice (`explosions`) | nebuloasă prună și roz | stelele cu chip în toate etapele, norii din hârtie, undele de șoc zimțate, pulsarul, gaura neagră, cele patru tipuri de explozii | — | VERIFIED COMPLETE |
| 4 | Laborator de gravitație (`gravity`) | țesătura spațiului, adâncită de masă | steaua cu flăcări, planete cu patru fețe diferite și inele | — | VERIFIED COMPLETE |
| 5 | Ziua, noaptea și anotimpurile (`seasons`) | bleumarin și alamă | globul, Soarele cu chip, casa din fereastră, peisajul pe anotimpuri | — | VERIFIED COMPLETE |
| 6 | Luna: faze și eclipse (`moon`) | planșă astronomică bleumarin | Luna cu chip și cratere în toate fazele, orbita, Soarele cu chip, ferestrele „ce vezi de pe Pământ” | — | VERIFIED COMPLETE |
| 7 | Drumul spre Lună (`moontrip`) | coasta Floridei, palmieri | peisajul de lansare, nava cu astronaut la hublou, modulul lunar, capsula | — | VERIFIED COMPLETE |
| 8 | Viața pe Stația Spațială (`isslife`) | interior alb de laborator | interiorul stației, obiectele care plutesc, bila de apă, masa, sacul de dormit, banda, cupola, astronautul | — | VERIFIED COMPLETE |
| 9 | Constelațiile (`constellations`) | noapte la sat | orizontul, siluetele figurilor (urși, leu, lebădă, Orion, regină, scorpion) | — | VERIFIED COMPLETE |
| 10 | Cât de mari sunt lucrurile (`scale`) | primăvară sălbatică | furnica, casa, Turnul Eiffel, zgârie-norul, Everestul, Jupiter, Betelgeuse, Sistemul Solar, galaxia, peisajul, animalele | — | VERIFIED COMPLETE |

### Corpul omenesc

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 11 | Inima și circulația (`heart`) | roz de atlas, vase ca ramurile | inima în secțiune, plămânii, vasele ca tuburi cu globule, EKG-ul, celulele corpului | — | VERIFIED COMPLETE |
| 12 | Plămânii și respirația (`lungs`) | albastru de aer, curenți | bustul, cutia toracică, lobii, bronhiile, diafragma, alveola | — | VERIFIED COMPLETE |
| 13 | Scheletul (`skeleton`) | sală de clasă, medalion, raft | toate oasele, craniul cu ochi, silueta corpului | — | VERIFIED COMPLETE |
| 14 | Digestia (`digestion`) | bucătărie galbenă, față de masă | copilul, organele, mâncarea pe tot drumul ei | — | VERIFIED COMPLETE |
| 15 | Creierul (`brain`) | lila de atlas | creierul pe lobi colorați cu falduri, cerebelul, trunchiul, jocul de reflexe, memoria | — | VERIFIED COMPLETE |
| 16 | Cele 5 simțuri (`senses`) | hârtie cu raze colorate | ochiul, urechea, nasul, limba, mâna, creierul, fețele de copil | — | VERIFIED COMPLETE |
| 17 | Mușchii (`muscles`) | sală de sport, spalier | brațul cu mușchi, oase și tendoane, chipurile mușchilor, copilul, figura întreagă | — | VERIFIED COMPLETE |
| 18 | Sângele (`blood`) | roz cu globule | corpul copilului cu vase, interiorul vasului, celula albă | — | VERIFIED COMPLETE |
| 19 | Microbii și apărarea corpului (`immune`) | vișiniu de microscop | mâinile, microbii, globula albă, vaccinul | — | VERIFIED COMPLETE |
| 20 | Dinții (`teeth`) | mentă de cabinet | fața copilului, buzele, limba, coroanele, dinții cu chip, periuța, bomboana, bacteriile | — | VERIFIED COMPLETE |
| 21 | Cum creștem (`growth`) | camera copilului | camera: tapet, lambriu, fereastră; personajele la toate vârstele | — | VERIFIED COMPLETE |
| 22 | Microbii și mâinile murdare (`germs`) | verde cu microbi pe perete | dealurile, copiii, intestinele, microbii, globula albă, fișele de boli și de reguli | — | VERIFIED COMPLETE |

### Cum funcționează

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 23 | Circuitul electric (`circuit`) | placă de experiențe din lemn | bateria, becul, LED-ul, ventilatorul, soneria, soclurile, firele | — | VERIFIED COMPLETE |
| 24 | Cum „gândește” calculatorul (`binary`) | dulap de calculator din anii ’60 | comutatoarele, calculatorul cu ochi, pixelii din modul Culori | — | VERIFIED COMPLETE |
| 25 | Telefonul mobil (`phone`) | câmp seara, oraș; noptieră | peisajul, cei doi copii, ecranul tactil cu aplicații, turnurile | — | VERIFIED COMPLETE |
| 26 | Aparatul foto (`camera`) | camera obscură, lumină roșie | aparatul retro în secțiune, satul de toamnă, lumânarea, lentila cu montură | — | VERIFIED COMPLETE |
| 27 | Mecanisme (`mechanics`) | atelier de ceasornicar | roțile dințate, telul cu copil, ceasul deșteptător, macaraua cu macaragiu, pârghia cu pisică și pinguin | — | VERIFIED COMPLETE |
| 28 | Motorul termic (`engine`) | garaj de cărămidă | tot motorul în secțiune: bloc, chiulasă, piston cu ochi, bielă, arbore | — | VERIFIED COMPLETE |
| 29 | Panourile solare (`solar`) | asfințit de vară | peisajul, casa cu oameni la geam, Soarele, panoul, bateria | — | VERIFIED COMPLETE |
| 30 | Mașina electrică (`emotor`) | drum de munte, verde | peisajul, mașina, motorul | — | VERIFIED COMPLETE |
| 31 | Cum zboară avionul (`airplane`) | cer deschis, câmp | avionul cu pasageri, profilul aripii, solul, cerul | — | VERIFIED COMPLETE |
| 32 | Motoarele avionului (`aeroengine`) | stand de probă; aerodrom de toamnă | ambele moduri: reactor cu carenă pictată; avion de școală, pilot, pistoane, elice de lemn, lupă | — | VERIFIED COMPLETE |
| 33 | Trenul (`train`) | depou și câmp de lavandă | peisajul, locomotiva, pantograful, roțile | — | VERIFIED COMPLETE |
| 34 | Mașina (`car`) | apus portocaliu | peisajul, mașina, roata, frâna (pedală, pompă, disc, etrier), cadranele | — | VERIFIED COMPLETE |
| 35 | Elicopterul (`helicopter`) | vale de munte | peisajul, elicopterul cu pilot | — | VERIFIED COMPLETE |
| 36 | Vaporul și submarinul (`boat`) | mare și baie | vaporul cu căpitan, rățușca, submarinul galben cu echipaj, piatra, bușteanul și bila cu chip | — | VERIFIED COMPLETE |
| 37 | Racheta: acțiune și reacțiune (`rocketphys`) | camera de petrecere, parc | balonul, skateboardul, racheta, copilul, peisajul | — | VERIFIED COMPLETE |
| 38 | Bicicleta (`bicycle`) | alee cu copaci | bicicleta cu foaie, lanț și pinioane, copilul, peisajul | — | VERIFIED COMPLETE |
| 39 | Pârghii și scripeți (`levers`) | parc verde | balansoarul, scripeții, elefantul, oamenii, peisajul | — | VERIFIED COMPLETE |
| 40 | Lumina și culorile (`light`) | catifea neagră, masă optică | prisma, curcubeul, amestecul de culori, câmpul de lavandă, lanterna | — | VERIFIED COMPLETE |
| 41 | Magneții (`magnets`) | pupitru de școală; marea noaptea | magneții, obiectele de pe masă, busola, corabia | — | VERIFIED COMPLETE |
| 42 | Frigiderul (`fridge`) | bucătărie cu faianță | frigiderul, alimentele, serpentinele, compresorul, radioul | — | VERIFIED COMPLETE |
| 43 | Internetul (`internet`) | cartier, secțiune prin pământ | casele, cablurile, satelitul, antena, centrul de date, personajele | — | VERIFIED COMPLETE |
| 44 | Evoluția avioanelor (`planeevo`) | hangar | toate cele 14 aparate de zbor, piloții, casele Parisului, dealurile | — | VERIFIED COMPLETE |
| 45 | Evoluția mașinilor (`carevo`) | muzeu al automobilului | dealurile, caroseriile coborâte pe roți, pasagerii la geam | — | VERIFIED COMPLETE |

### Planeta Pământ

| Nr. | Modul | Direcție artistică și decor | Desenat din nou în interior | Rămas de redesenat | Status |
|---|---|---|---|---|---|
| 46 | Evoluția omului (`human`) | cer de savană, cronologie pe hârtie | corpurile, fețele, hainele și uneltele tuturor speciilor, cronologia | — | VERIFIED COMPLETE |
| 47 | Fauna și flora în timp (`lifeevo`) | dioramă de muzeu | scena: creste, pădure din Permian, apă și sol cu textură, ramă | animalele și plantele (stil aprobat) | IMPLEMENTARE PARȚIALĂ |
| 48 | Evoluția civilizației (`civ`) | perete de peșteră cu mâini | toate scenele cu clădiri și personaje, pictogramele momentelor | — | VERIFIED COMPLETE |
| 49 | Pământul în timp (`earthtime`) | glob pictat în spațiu | globul în toate erele: crusta topită, continentele în trepte de culoare, norii; Theia cu chip | — | VERIFIED COMPLETE |
| 50 | Formarea reliefului (`relief`) | bloc geologic, munți înzăpeziți | straturile cu fosile, mantaua în valuri, munții cu chip, vulcanii | — | VERIFIED COMPLETE |
| 51 | Vulcani (`volcano`) | amurg violet | vulcanul în secțiune, camera magmatică cu chip, erupția, fumul, manometrul | — | VERIFIED COMPLETE |
| 52 | Straturile Pământului (`layers`) | glob tăiat, cerneală | straturile ca inele de hârtie, nucleul cu chip, turnul de foraj, globul | — | VERIFIED COMPLETE |
| 53 | Oceane și adâncimi (`ocean`) | mare în secțiune | submersibilul cu explorator, toate animalele pe adâncimi | — | VERIFIED COMPLETE |
| 54 | Dinozaurii (`dinosaurs`) | vale preistorică; șantier | — | dinozaurii (stil aprobat, păstrat intenționat) | DIRECȚIE ȘI DECOR |
| 55 | Circuitul apei (`watercycle`) | coastă cu munte | marea în straturi cu pești și barcă, râul, muntele, Soarele și norii cu chip | — | VERIFIED COMPLETE |
| 56 | Vremea (`weather`) | sat în trei anotimpuri | norii cu stări, casa, satul pe anotimpuri, Soarele, tornada | — | VERIFIED COMPLETE |
| 57 | Plantele (`plants`) | grădină cu gard | planta în toate etapele, sămânța, floarea, fructul, rădăcina, gardul, albina | — | VERIFIED COMPLETE |
| 58 | Habitatele lumii (`habitats`) | șase peisaje | Soarele, umbrele dunelor, toate animalele | — | VERIFIED COMPLETE |
| 59 | Ciclul de viață (`lifecycle`) | caiet de naturalist | fluturele, broasca și găina, în toate etapele; săgețile, hârtia, plantele presate | — | VERIFIED COMPLETE |
| 60 | Harta lumii (`worldmap`) | masa exploratorului | harta: biomuri și adâncimi din hârtie decupată, animalele | — | VERIFIED COMPLETE |
| 61 | Plăcile tectonice (`tectonics`) | masa cartografului | harta Pangeea, secțiunea prin plăci cu straturi, magma și vulcanul | — | VERIFIED COMPLETE |

Scopul fiecărui modul este cel din descrierea de pe cardul lui din `index.html`.

## Pașii următori

1. Redesenarea e încheiată. Animalele din „Fauna și flora în timp” păstrează intenționat stilul aprobat.
2. Dinozaurii rămân cum sunt: stilul lor a fost aprobat.
3. De văzut pe telefon și restul modurilor secundare.
4. La următoarea publicare: `CACHE` din `sw.js` și `?v=` se cresc de la 74 la 75.
