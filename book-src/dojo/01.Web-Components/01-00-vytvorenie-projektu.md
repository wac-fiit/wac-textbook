# Vytvorenie nového projektu

V tejto časti si vytvoríme základnú štruktúru projektu pre naše používateľské rohranie. Budeme používať technológiu [Web Components] s použitím knižnice [Lit]. Pre lokálny vývoj a dokumentáciu webových komponentov budeme používať [Storybook]. 


## Nový Vite+Lit+TypeScript projekt

V príkazovom riadku prejdite do priečinku `${WAC_ROOT}` a vykonajte nasledujúci príkaz: 

```sh
npm create vite@latest <pfx>-clinic-office-webc -- --template lit-ts
```

Na otázku `Add Vite DevTools` môžete odpovedať `Yes` (nepovinné). Na otázku `Install with npm and start now?` odpovedzte `Yes`(stlačte `ENTER`). 



Po chvíli by ste mali na konzole vidieť výpis: 

```
➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

Otvorte prehliadač a prejdite na stránku [http://localhost:5173/]. Mali by ste vidieť ukážkovú aplikáciu vytvorenú šablónou `lit-ts` pre projekt vite. 

![Vite Lit ukážka](01-01-vite-demo.png)

Prerušte beh programu stlačením tlačidla `CTRL+C` a otvorte priečinok `${WAC_ROOT}/<pfx>-clinic-office-webc` v aplikáci Visual Studio Code. 

## Štruktúra projektu

Projekt sa skladá z niekoľkých priečinkov a súborov. Samotný zdrojový kód našich komponentov je v priečinku `src`, kde je momentálne len jeden ukážkový komponent `my-element.css`. Ďaľším dôležitým priečinkom je `node_modules` do ktorého sa inštalujú všetky závislostí projektu. V súvislosti s týmto priečinkom je vhodné skontrolovať súbor `.gitignore`, ktorý špecifikuje, ktoré súbory a priečinky sa nemajú ukladať do vzdialeného repozitára git. Medzi ne patrí aj `node_modules keďže závislosti projektu si môžete opakovane nainštalovať vo vlastnom vývojovom prostredí. 

Súbor `package.json` obsahuje konfiguráciu projektu. Okrem iného je tu zoznam závislostí projektu - ktoré možno doinštalovať príkazom `npm install`- a tiež zoznam príkazov - `scripts` - ktoré pomáhajú automizovať niektore často vykonávane úlohy.

```json
{
  "name": "<pfx>-clinic-office-webc",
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

Súbor `index.html`je vstupným bodom našej aplikácie. Vzhľadom na zameranie sa na implementáciu formou micro front-end integrácie a neskoršie využite platformy [Storybook] pre lokálny vývoj, bude tento súbor slúžiť len na pomocné účely.

V aplikácii Visual Studio Code otvorte terminál a v priečinku  `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte príkaz 

```sh
npm run build
```

Po jeho vykonaní sa v projekte objaví nový priečinok `dist`, ktorý obsahuje súbory pripravené na nasadenie. Všimnite si že okrem iných obsahuje aj súbor `assets/index-<ABCDE>.js` (časť `<ABCDE>` je hash súboru ktorý pomáha pri vyčistení vyrovnávacej pamäti prehliadača v prípade zmeny kódu). Tento súbor - tzv. _bundle_ - obsahuje všetok použitý kód v našom projekte, to znamená kód zo súboru `src/my-element.ts`ako aj kód z knižnice _[Lit]_, ktorý sme akýkoľvek spôsobom použili a to či priamim alebo nepriamim volaním. V prípade, že by sme túto aplikáciu nasadzovali samostatne, bol by tento prístup v poriadku a vo väčšine prípadov aj odporúčaný. V našom prípade ale predpokladáme, že náš kód bude nasadení v prostredí kde bude viacero takýchto (micro-)aplikácii, váčšina z nich tiež postavená na knižnici [Lit] a ďaľších ktoré budeme postupne používať. Je ale zbytočné aby každá z nich pribaľovala časti týchto knižníc do vlastného modulu - _bundle_. V modernejších aplikáciach sa preto odporúča ponechať moduly knižníc ako aj vlastné moduly oddelené a cestu k nim špecifikovať pomocou takzvaných _[Import Maps]_, ktoré mapujú takzvané _bare modules_ - moduly bez relatívnej alebo absolútnej cesty - na špecifické absolútne alebo relatívne umiestnenie. Pre eventuálne využitie web komponent pomocou [Import Maps] je vhodné aby aj každý web komponent bol umiestnený do nazávisleho transpilovaného súboru, namiesto spoločného _bundle_ pre celú aplikáciu. 

Aby ste to dosiahli musíte upraviť konfiguráciu prekladača [Vite] ako aj lepšie definovať závislostí na spoločné súbory. 

V priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc/` vykonajte nasledujúcu príkaz pre doinštalovanie potrebných knižníc: 

```bash
npm i -D fast-glob @types/node http-server
```

Otvorte alebo vytvorte konfiguračný súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/vite.config.ts`, zmažte jeho existujúci obsah  a upravte ho do tvaru: 

```ts
import { defineConfig } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fg from "fast-glob";

const cwd = path.dirname(fileURLToPath(import.meta.url));

// Every component has own "bundle" and entry point (index.ts) in separate folder
const entries = Object.fromEntries(fg.sync("src/components/*/index.ts").map(file => {
  const name = path.relative("src/components", file).split("/")[0]; // bundle name from path
  return [name, path.resolve(cwd, file)];
}));

// do not bundle common packages for microfrontends, they will be provided by importmap
const external = (id: string) => {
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
      entry: entries, // vcomputed entries @_important_@
      formats: ["es"],
    },
    rolldownOptions: {
      external, // computed external packages @_important_@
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

V konfigurácii projektu je určený mód kompilácie typu `lib` - knižnica javascript modulov - pričom vstupným bodom pre preklad zo zdrojových TypeScript súborov do javascript modulov je vždy adresár komponentu a v ňom umiestnený súbor `index.ts`. Každý komponent je takto nezávislým modulom , ktorý môže byť do mikro frontend aplikácie  načítaný až v momente kedy je potrebný. Zároveň ste vo vlastnosti `rolldownOptions.external` určili, aby sa do výsledných modulov nepridával kód zo spoločných knižníc (balík rxjs v tomto projekte nebudeme priamo používať konfigurácii ale nevadí). Tento prístup umožní zmenšiť veľkosť výsledných modulov a vyhnúť sa opätovnému načítavaniu spoločného kódu a zároveň sa vyhnúť konfliktom pri použití rôznych verzií spoločných knižníc, respektíve efektívnejšie riadiť nasadzovanie ich novších verzií. 

Ďalej upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/package.json` apresu\te definíciu závislosti na knižnici `lit` zo sekcie `dependencies` do sekcie `peerDependencies` a sekcie `devDependencies`: 

```json
{
  "name": "<pfx>-clinic-office-webc",
  ...
  "dependencies": {
    "lit": "^3.3.3" @__remove__@
  },
  "peerDependencies": { @__add__@
    "lit": "^3.0.0" @__add__@
  } @__add__@
  "devDependencies": {
    "lit": "^3.3.3", @__add__@
    "@types/node": "^26.6.12",
    "@vitejs/devtools": "^0.9.2",
    "@vitejs/devtools-rolldown": "^0.9.2",
    "@vitejs/devtools-vite": "^0.9.2",
    "fast-glob": "^3.3.3",
    "typescript": "~7.1.2",
    "vite": "^8.4.5"
  }
}
```

Sekcia `peerDependencies` informuje konzumenta, že daná knižnica je potrebná ale očakáva sa byť dostupná (nainštalovaná) v prostredí konzumenta. V tejto sekcii sme rozšírili rozsah verzií na "^3.0.0" pre prípad, že by konzument používal staršiu minoritnú verziu knižnice.

Zároveň ste knižnicu pridali aj do sekcie `devDependencies`, pretože ju budete používať počas vývoja. 

>info:> Ďalej v tomto postupe počas vývoja nebudete tieto presuny vykonávať pre jednotlivé balíky ale budú vykonáne v jednom kroku pred publikovaním projektu.

Presuňte a premenujte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/my-element.ts` na súboru `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/my-element/index.ts` V adresári `${WAC_ROOT}/<pfx>-clinic-office-webc/` vykonajte tieto príkazy: 

```sh
mkdir src/components
mkdir src/components/my-element
mv src/my-element.ts src/components/my-element/index.ts
```

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/my-element/index.ts` a upravte cesty jeho zavíslostí: 

```ts
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import heroImg from './assets/hero.png' @_remove__@
import litLogo from './assets/lit.svg' @_remove__@
import viteLogo from './assets/vite.svg' @_remove__@
import heroImg from '../../assets/hero.png'@__add__@
import litLogo from '../../assets/lit.svg'@__add__@
import viteLogo from '../../assets/vite.svg'@__add__@
```

Uložte všetky súbory a vykonajte príkaz 

```sh
npm run build
```

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/dist/my-element.js`. Všimnite si na jeho začiatku príkazy 

```js
import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i } from "lit/decorators.js";
...
```

Tento kód sa snaží načítať daľšie zdrojové súbory, ale keďže cesta k nim nezačína znakmi `/` alebo `./` jedná sa o takzvané _bare modules names_, ktoré prehliadač nedokáže sám o sebe načítať. Vytvorte teraz súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/test.html` s obsahom:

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
Otvorte príkazový riadok v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` a príkazom 

```sh
npx http-server . -o test.html
```

naštartujte lokálny HTTP server. V prehliadači sa otvorí stránka [http://127.0.0.1:8080/test.html]. Prejdite do _Nástrojov pre vývojárov_ - F12/Developer tools - a otvorte záložku _Konzola/Console_. Mali by ste vidieť výpis podobrný tomuto

```
Uncaught TypeError: Failed to resolve module specifier "lit". Relative references must start with either "/", "./", or "../".
```

Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/test.html` a vložte element `<script type="importmap">`, ktorý musí byť umiestnený pred ostatnými `script` elementmi.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <script type="importmap"> @_add_@
      {    @_add_@
        "imports": {    @_add_@
          "lit": "https://esm.sh/lit",    @_add_@
          "lit/": "https://esm.sh/lit/"    @_add_@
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

Súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/test.html` a priečinky `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/my-element`, `${WAC_ROOT}/<pfx>-clinic-office-webc/public`, `${WAC_ROOT}/<pfx>-clinic-office-webc/src/assets` teraz môžete odstrániť, ich obsaj už ďalej nebudeme potrebovať.

