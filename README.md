# Kronensplitter

Offene Voxel-Welt für bis zu drei Spieler je Raum, gebaut aus Voxel Heldenhalle, Voxel-Magie Stadt und Crownless.

**Spielen:** https://lk47-maker.github.io/huetten-einkauf/

Raum wählen, Spieler 1, 2 oder 3 antippen, los. Wer im selben Raum ist, spielt in derselben Welt; andere Räume bekommen davon nichts mit. „Einladen“ teilt den Link zum Raum (`?raum=Name`). Belegte Plätze sind im Titelbild gesperrt.

## Technik

- Reines HTML, CSS und JavaScript, kein Bauschritt. Three.js r159 liegt als `three.min.js` dabei (MIT-Lizenz).
- `js/netz.js`: Verbindung direkt von Gerät zu Gerät (WebRTC), vermittelt über öffentliche MQTT-Server. Klappt die direkte Leitung nicht, läuft alles über die Vermittler. Übertragen werden nur Spieldaten und die Spielernummer.
- `js/koop.js`: gemeinsame Gegner, Treffer, zerstörte Häuser, Bündnisse.
- `js/welt-karte.js`: die Weltkarte, ein Zeichen je 400-Meter-Feld.
- `js/orte.js`: Städte, Anlagen, Ruftürme, Truhen, Geschichte. `js/reise.js`: Reisen, Grüfte, Verstecke, Bosskämpfe. `js/kern.js`: Figuren, Splitter, Spielstand.
- `js/einsturz.js`: Statik und Einsturz wie in Voxel-Magie Stadt. Häuser kippen am Stück oder sacken zusammen, auf allen Geräten gleich.
- `js/jagd.js`: Gegner im Freien bewachen ihr Revier, wittern, jagen und geben auf. Danach laufen sie auf ihrer eigenen Spur zurück, auch über Feldgrenzen. Je gefährlicher die Gegend oder je höher das Figuren-Level, desto zäher.
- `js/mitkarte.js`: Mitspieler, ihre Ziele und Markierungen auf kleiner und großer Karte.
- `js/arena.js`: die sechs Arenen mit Grundriss, Bau, Publikum, Toren und Wellen. `js/stadtautos.js`: parkende Autos, Karosserien aus Voxel-Panzer.
- Der Spielstand liegt im Browser des jeweiligen Geräts.
