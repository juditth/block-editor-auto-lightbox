# Atlas Auto Lightbox · ověření pracovní verze 2.1.1

Správce volí bloky a chování. Návštěvník ovládá dialog nad obrázky stránky. Testy používají syntetické obrázky, odkazy a alternativní popisky. Plugin načítá GLightbox ze své distribuce.

- V Chromiu, Firefoxu a WebKitu se ověřuje otevření, Escape, návrat fokusu, popis dialogu, seskupování, přidání i odebrání obrázků, dynamické zdroje, zachování vlastních odkazů, rozměrů a alternativních textů a simulovaný dotyk.
- Deaktivace zachová nastavení a obsah bloků. Odinstalace odstraní beal_settings a beal_version. Běžné obrázky zůstávají v obsahu stránky.
- Test na skutečném telefonu, v Safari a se čtečkou obrazovky má ještě provést tester přístupnosti. Ověří také pořadí fokusu a návrat na původní místo po zavření.

## Integrační testy administrace

V místním projektu spusťte `ATLAS_ADMIN_ONLY=1 ./atlas frontend`. Sada `tests/integration/actions.php` běží na dočasném webu. Ověřuje výchozí hodnoty a explicitně vypnuté volby. Playwright navíc po načtení stránky vloží galerii s atributem data-srcset a kontroluje výběr největšího obrázku i zachování tlačítek, navigace a stahování. Pro měření včetně veřejného webu použijte `./atlas coverage`.
