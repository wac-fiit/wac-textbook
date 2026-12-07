# Vytvorenie nového projektu

V tejto časti si vytvoríme základnú štruktúru projektu pre naše používateľské rohranie


## Nový Vite+Lit+TypeScript projekt

V príkazovom riadku prejdite do priečinku `${WAC_ROOT}` a vykonajte nasledujúci príkaz: 

```sh
npm create vite@latest <pfx>-ambulance-ufe -- --template lit-ts
```

Na otázku `Install with npm and start now?` odpovedzte `Yes`(stlačte `ENTER`). 



Po chvíli by ste mali na konzole vidieť výpis: 

```
➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

Otvorte prehliadač a prejdite na stránku [http://localhost:5173/]. Mali by ste vidieť ukážkovú aplikáciu vytvorenú šablónou `lit-ts` pre projekt vite. 

![Vite Lit ukážka](01-01-vite-demo.png)

Prerušte beh programu stlačením tlačidla `CTRL+C` a otvorte priečinok `${WAC_ROOT}/<pfx>-ambulance-ufe` v aplikáci Visual Studio Code. 

## Štruktúra projektu

Projekt sa skladá z niekoľkých priečinkov a súborov. Samotný zdrojový kód našich komponentov je v priečinku `src`, kde je momentálne len jeden ukážkový komponent `my-element.css`. Ďaľším dôležitým priečinkom je `node_modules` do ktorého sa inštalujú všetky závislostí projektu. V súvislosti s týmto priečinkom je vhodné skontrolovať súbor `.gitignore`, ktorý špecifikuje, ktoré súbory a priečinky sa namajú ukladať do vzdialeného repozitára git. Medzi ne patrí aj `node_modules keďže závislosti nášho projektu si môžeme opakovane nainštalovať vo vlastnom vývojovom prostredí. 

Súbor `package.json` obsahuje konfiguráciu nášho projektu. Okrem iného je tu zoznam závislostí projektu - ktoré možno doinštalovať príkazom `npm install`- a tiež zoznam príkazov - `scripts` - ktoré pomáhajú automizovať niektore často vykonávane úlohy.

```json
{
  "name": "<pfx>-ambulance-ufe",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": { @_important@
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {  @_important@
    "lit": "^3.3.3"
  },
  "devDependencies": {  @_important@
    "typescript": "~6.0.3", 
    "vite": "^8.3.4"
  }
}
```

Ďalším súborom je súbor ̀tsconfig.json`, ktorý konfiguruje prekladač jazyka TypeScript. 

Súbor `index.html`je vstupným bodom našej aplikácie. Vzhľadom na naše zameranie sa na implementáciu formou micro front-end integrácie, tento súbor bude v našom prípade slúžiť len na pomocné účely.

V aplikácii Visual Studio Code otvorte terminál a vykonajte príkaz 

```sh
npm run build
```

Po jeho vykonaní sa v projekte objaví nový priečinok `dist`, ktorý obsahuje súbory pripravené na nasadenie. Všimnite si že okrem iných obsahuje aj súbor `assets/index-ABCDE.js` (časť `ABCDE` je hash súboru ktorý pomáha pri vyčistení vyrovnávacej pamäti prehliadača v prípade zmeny kódu). Tento súbor - tzv. _bundle_ - obsahuje všetok použitý kód v našom projekte, to znamená kód zo súboru `src/my-element.ts`ako aj kód z knižnice _Lit_, ktorý sme akýkoľvek spôsobom použili a to či priamim alebo nepriamim volaním. V prípade, že by sme túto aplikáciu nasadzovali samostatne, bol by tento prístup v poriadku a vo väčšine prípadov aj odporúčaný. V našom prípade ale predpokladáme, že náš kód bude nasadení v prostredí kde bude viacero takýchto (micro-)aplikácii, váčšina z nich tiež postavená na knižnici Lit a ďaľších ktoré budeme postupne používať. Je ale zbytočné aby každá z nich pribaľovala časti týchto knižníc do vlastného modulu - _bundle_. V modernejších aplikáciach sa preto odporúča ponechať moduly knižníc ako aj vlastné moduly oddelené a cestu k nim špecifikovať pomocou takzvaných _Import Maps_, ktoré mapujú takzvané _bare modules_ - moduly bez relatívnej alebo absolútnej cesty - na špecifické absolútne alebo relatívne umiestnenie. 

Pridajte do projektu konfiguračný súbor `${WAC_ROOT}/<pfx>-ambulance-ufe/vite.config.ts` s nasledujúcim obsahom: 

```ts
import { defineConfig } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fg from "fast-glob";

const cwd = path.dirname(fileURLToPath(import.meta.url));

// Každý komponent má vlastný adresár a vstupný bod (index.ts)
const entries = Object.fromEntries(fg.sync("src/*/index.ts").map(file => {
  const name = path.relative("src", file).split("/")[0];
  return [name, path.resolve(cwd, file)];
}));

// Spoločné knižnice zdielané medzi mikrofrontend komponentmi musia byť importované počas behu  (importmap)
const external = (id) => {
  // do not put CSS files as external, as they are imported in JS and should be included in the bundle
  if (id.endsWith(".css") || id.includes(".css?inline") || id.includes("?inline")) {
    return false;
  }
  const externalRegexes = [
    /^lit/,
    /^@lit\/reactive-element/,
    /^@lit\/localize/,
    /^@lit\/context/,
    /^@polyfea\/core/,
    /^@material\/web/,
    /^rxjs/,
  ];
  return externalRegexes.some((regex) => regex.test(id));
};

export default defineConfig({
  build: {
    target: "esnext",
    lib: {
      entry: entries, // vypočítané entries @_important_@
      formats: ["es"],
    },
    rolldownOptions: {
      external, // vypočítané knižnice ktoré nebudú zahrnuté do balíku komponentu @_important_@
      output: {
        format: "es",
        entryFileNames: "[name].js",
        chunkFileNames: "[name]-[hash].js",
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
});

```


V konfigurácii projektu určuje mód kompilácie typu `lib` - knižnica javascript modulov - pričom vstupným bodom pre preklad zo zdrojových TypeScript súborov do javascript modulov je vždy adresár komponentu a v ňom umiestnený súbor `index.ts`. Každý komponent je takto nezávislým modulom , ktorý môže byť do mikro frontend aplikácie byť načítaný až v momente kedy je potrebný. Zároveň sme vo vlastnosti `rolldownOptions.external` určili, aby sa do výsledných modulov nepridával kód zo spoločných knižníc. Tento prístup umožní zmenšiť veľkosť výsledných modulov a vyhnúť sa opätovnému načítavaniu spoločného kódu a zároveň sa vyhnúť konfliktom pri použití rôznych verzií spoločných knižníc, respektíve efektívnejšie riadiť nasadzovanie ich novších verzií. 

Upravte teraz štruktúru zdrojového a presuňte súbor `${WAC_ROOT}/<pfx>-ambulance-ufe/src/my-element.ts` do súboru `${WAC_ROOT}/<pfx>-ambulance-ufe/src/my-element/index.ts` V adresári `${WAC_ROOT}/<pfx>-ambulance-ufe/` vykonajte tieto príkazy: 

```sh
mkdir src/my-element
mv src/my-element.ts src/my-element/index.ts
```

Doinštalujte nové závislosti

```sh
npm install -D fast-glob http-server
```

a vykonajte príkaz 

```sh
npm run build
```

Otvorte súbor `${WAC_ROOT}/<pfx>-ambulance-ufe/dist/my-element.js`. Všimnite si na jeho začiatku príkazy 

```js
import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i } from "lit/decorators.js";
...
```

Tento kód sa snaží načítať daľšie zdrojové súbory, ale keďže cesta k nim nezačína znakmi `/` alebo `./` jedná sa o takzvané _bare modules names_, ktoré prehliadač nedokáže sám o sebe načítať. Vytvorte teraz súbor `${WAC_ROOT}/<pfx>-ambulance-ufe/test.html` s obsahom:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <script type="module" src="./dist/my-element.js"></script>
  </head>
  <body>
    <my-element>
      <h1>Get started</h1>
    </my-element>
  </body>
</html>
```
Otvorte príkazový riadok v priečinku `${WAC_ROOT}/<pfx>-ambulance-ufe` a vykonajte príkaz

```sh
npx http-server . -o test.html
```

V prehliadači sa otvorí stránka [http://127.0.0.1:8080/test.html]. Prejdite do _Nástrojov pre vývojárov_ - F12/Developer tools - a otvorte záložku _Konzola/Console_. Mali by ste vidieť výpis podobrný tomuto

```
Uncaught TypeError: Failed to resolve module specifier "lit". Relative references must start with either "/", "./", or "../".
```

Upravte súbor `${WAC_ROOT}/<pfx>-ambulance-ufe/test.html`. Element `<script type="importmap">` musí byť umiestnený pred ostatnými `script` elementmi.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <script type="importmap"> @_add_@
      {    @_add_@
        "imports": {    @_add_@
          "lit": "https://esm.sh/lit",    @_add_@
          "lit/": "https://esm.sh/lit/",    @_add_@
          "@lit/reactive-element": "https://esm.sh/@lit/reactive-element",    @_add_@
          "@lit/reactive-element/": "https://esm.sh/@lit/reactive-element/",    @_add_@
          "@lit/localize": "https://esm.sh/@lit/localize",    @_add_@
          "@lit/localize/": "https://esm.sh/localize/",    @_add_@
          "@lit/context": "https://esm.sh/@lit/context",    @_add_@
          "@lit/context/": "https://esm.sh/@lit/context/",    @_add_@
          "@polyfea/core": "https://esm.sh/@polyfea/core",    @_add_@
          "@polyfea/core/": "https://esm.sh/@polyfea/core/",    @_add_@
          "@material/web": "https://esm.sh/@material/web",    @_add_@
          "@material/web/": "https://esm.sh/@material/web/",    @_add_@
          "rxjs": "https://esm.sh/rxjs",    @_add_@
          "rxjs/": "https://esm.sh/rxjs/"    @_add_@
        }    @_add_@
      }    @_add_@
    </script>    @_add_@

    <script type="module" src="./dist/my-element.js"></script>
  </head>
  <body>
    <my-element>
      <h1>Get started</h1>
    </my-element>
  </body>
</html>
```

V prehliadači opätovne načítajte stránku  [http://127.0.0.1:8080/test.html]. Tentoraz by sa jej obsah mal zobraziť bez problémov. V panely _Nástrojov pre vývojárov_ prejdité na záložku _Sieť/Network_. Vidíte, že sa načitalo množstvo modulov z knižnice [Lit]. Aby tento spôsob fungoval efektívne je potrebné aby produkčný server a firewall podporoval HTTP protokol [verzie 3](https://datatracker.ietf.org/doc/html/rfc9114) alebo aspoň [verzie 2](https://datatracker.ietf.org/doc/html/rfc9113) čo je dnes vlastnosť väčšiny moderných serverov a firewall-ov. 

>info:> Príkaz `npm run dev` nie ja závislý na existencii _importmap_ v súbore `index.html`. V tomto móde [Vite] dynamicky prekladá jednotlivé zdrojové súbory a rieši cesty k modulom jednotlivých použitých knižníc.