# Lecții documentar (test)

Douăzeci de lecții în stil realist. Cincisprezece dintre ele sunt folosite direct de modulele aplicației. Regula: o lecție nu înlocuiește un modul vechi până nu are toate funcțiile lui. Lista de control e în `INTERACTIUNI.md`.

- `film.js`: pașii, pauza, reluarea, tastele, butoanele, glisoarele și etichetele. `scena.js`: lecții din filme. `lume.js`: motorul 3D comun; `forme.js`: forme (aripi, apă, cer, copaci, roți dințate); `planete.js`: Pământul; `jocuri.js`: reflexe și memorie. `anatomie.js`: corpul; datele sunt în `o/`.
- Anatomia: BodyParts3D © The Database Center for Life Science, CC BY 4.0, prin open-anatomy-3d (CC BY 4.0), modificat. Reconstituite de noi, deci aproximative: suprafața plămânilor, bronhiile, traseul fin al coronarelor, drumul exact prin intestin.
- Pământul: imagini NASA din three-globe (MIT). Norii sunt simulați. Mărimile și distanțele față de Soare nu sunt la scară.
- Planetele (`p/`): hărți prin @johnmorrisdotca/wakusei-planets (cod MIT). Venus, Luna, Marte, Jupiter: NASA/JPL/USGS, domeniu public. Mercur: Shady Tex și Solar System Scope; Saturn, Neptun, Soarele: Solar System Scope; Uranus și polii lui Saturn: NestaEric. Toate acestea CC BY 4.0, redimensionate.
- Lumina (`l/`): Poly Haven, CC0, prin @pmndrs/assets.
- Trenul, vaporul, submarinul, avionul, motorul, vulcanul interactiv: modele făcute de noi, în cod. Curgerea aerului pe aripă e calculată (profil Jukovski), desprinderea aerului e simplificată.
- Vulcanul (`vulcan`): erupția și lava sunt filme generate cu AI în Canva, secțiunea e randată în Blender. Dinozaurul din lecția separată: generat cu AI în Canva. Fără sunet.
- Dinozaurii din modulul aplicației (`dz/`): sculptați de noi și randați în Blender (`surse/dz`), fără Canva. Triceratops: scanarea 3D „Hatcher” a Smithsonian (CC0), cu piele și mușchi adăugați de noi. T. rex și Brachiosaurus: reconstituiți după măsurători publicate (pentru Brachiosaurus, oasele lui Giraffatitan MB.R.2181). Proporțiile sunt din fosile; culorile, dungile și textura pielii sunt presupuneri.
- `offline.json`: fișierele pe care `sw.js` le aduce pentru folosirea fără internet. Se reface când se adaugă fișiere noi.
- three.js: MIT. `surse/`: scripturile care refac modelele.
- Animalele, oamenii, vehiculele și corpul: autorii și licențele sunt în `CREDITE.md`.
