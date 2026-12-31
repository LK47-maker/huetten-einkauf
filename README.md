# Kronensplitter

Offene Voxel-Welt für drei Spieler (Victor, Leonard, Henry), gebaut aus Voxel Heldenhalle, Voxel-Magie Stadt und Crownless.

**Spielen:** https://lk47-maker.github.io/huetten-einkauf/

Jeder öffnet den Link, tippt auf seinen Namen und ist mit den anderen in derselben Welt. Ein eigener Raum geht mit `?raum=name` am Ende der Adresse, dann müssen alle denselben Link nehmen.

## Technik

- Reines HTML, CSS und JavaScript, kein Bauschritt. Three.js r159 liegt als `three.min.js` dabei (MIT-Lizenz).
- `js/netz.js`: Verbindung direkt von Gerät zu Gerät (WebRTC), vermittelt über öffentliche MQTT-Server. Klappt die direkte Leitung nicht, läuft alles über die Vermittler. Übertragen werden nur Spieldaten und der gewählte Name.
- `js/koop.js`: gemeinsame Gegner, Treffer, zerstörte Häuser, Bündnisse.
- `js/welt-karte.js`: die Weltkarte, ein Zeichen je 400-Meter-Feld.
- `js/orte.js`: Städte, Anlagen, Ruftürme, Truhen, Geschichte. `js/reise.js`: Reisen, Grüfte, Verstecke, Bosskämpfe. `js/kern.js`: Figuren, Splitter, Spielstand.
- `js/einsturz.js`: Statik und Einsturz wie in Voxel-Magie Stadt. Häuser kippen am Stück oder sacken zusammen, auf allen Geräten gleich.
- `js/arena.js`: die sechs Arenen mit Grundriss, Bau, Publikum, Toren und Wellen. `js/stadtautos.js`: parkende Autos, Karosserien aus Voxel-Panzer.
- Der Spielstand liegt im Browser des jeweiligen Geräts.
