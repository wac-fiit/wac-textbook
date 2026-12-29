# Vytvorenie nového projektu

V tejto časti si vytvoríte základnú štruktúru projektu pre používateľské rozhranie. Budete používať technológiu [Web Components] s knižnicou [Lit]. Na lokálny vývoj a dokumentáciu webových komponentov použite [Storybook].

## Nový projekt Vite + Lit + TypeScript

V príkazovom riadku prejdite do priečinku `${WAC_ROOT}` a vykonajte nasledujúci príkaz:

```sh
npm create vite@latest <pfx>-clinic-office-webc -- --template lit-ts
```

Na otázku `Add Vite DevTools` môžete odpovedať `Yes` (nepovinné). Na otázku `Install with npm and start now?` odpovedzte `Yes` (stlačte `ENTER`).

Po chvíli by ste mali na konzole vidieť výpis:

```plain
➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

Otvorte prehliadač a prejdite na stránku [http://localhost:5173/]. Mali by ste vidieť ukážkovú aplikáciu vytvorenú šablónou `lit-ts` pre projekt [Vite].

![Vite Lit ukážka](01-01-vite-demo.png)

Prerušte beh programu stlačením klávesov `CTRL+C` a otvorte priečinok `${WAC_ROOT}/<pfx>-clinic-office-webc` v aplikácii Visual Studio Code.

## Štruktúra projektu

Projekt sa skladá z niekoľkých priečinkov a súborov. Zdrojový kód komponentov je v priečinku `src`, kde je momentálne iba jeden ukážkový komponent `my-element.css`. Ďalším dôležitým priečinkom je `node_modules`, do ktorého sa inštalujú všetky závislosti projektu. V súvislosti s týmto priečinkom je vhodné skontrolovať súbor `.gitignore`, ktorý určuje, ktoré súbory a priečinky sa nemajú ukladať do vzdialeného repozitára Git. Medzi ne patrí aj `node_modules`, keďže závislosti projektu si môžete opakovane nainštalovať vo vlastnom vývojovom prostredí.

Súbor `package.json` obsahuje konfiguráciu projektu. Okrem iného obsahuje zoznam závislostí projektu, ktoré možno nainštalovať príkazom `npm install`, a zoznam príkazov `scripts`, ktoré pomáhajú automatizovať niektoré často vykonávané úlohy.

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

Ďalším súborom je súbor `tsconfig.json`, ktorý konfiguruje prekladač jazyka TypeScript.

Súbor `index.html` je vstupným bodom aplikácie. Keďže sa implementácia zameriava na integráciu formou mikrofrontendu a neskoršie využitie platformy [Storybook] na lokálny vývoj, bude tento súbor slúžiť iba na pomocné účely.

V aplikácii Visual Studio Code otvorte terminál a v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte príkaz:

```sh
npm run build
```

Po jeho vykonaní sa v projekte objaví nový priečinok `dist`, ktorý obsahuje súbory pripravené na nasadenie. Všimnite si, že okrem iných obsahuje aj súbor `assets/index-<ABCDE>.js` (časť `<ABCDE>` je hash súboru, ktorý pomáha pri vyčistení vyrovnávacej pamäte prehliadača v prípade zmeny kódu). Tento súbor – tzv. _bundle_ – obsahuje všetok použitý kód v projekte, teda kód zo súboru `src/my-element.ts` aj kód z knižnice [Lit], ktorý bol použitý priamym alebo nepriamym volaním. Pri samostatnom nasadení tejto aplikácie by bol tento prístup v poriadku a vo väčšine prípadov aj odporúčaný. V tomto prípade sa však predpokladá, že kód bude nasadený v prostredí, v ktorom bude viacero podobných mikroaplikácií, pričom väčšina z nich bude postavená na knižnici [Lit] a ďalších knižniciach, ktoré sa budú postupne používať. Je zbytočné, aby každá aplikácia pribaľovala časti týchto knižníc do vlastného modulu – _bundle_. V modernejších aplikáciách sa preto odporúča ponechať moduly knižníc aj vlastné moduly oddelené a cestu k nim určiť pomocou takzvaných [import maps], ktoré mapujú takzvané _bare modules_ – moduly bez relatívnej alebo absolútnej cesty – na konkrétne absolútne alebo relatívne umiestnenie. Na prípadné využitie webových komponentov prostredníctvom [import maps] je vhodné každý webový komponent umiestniť do samostatného transpilovaného súboru namiesto spoločného _bundle_ pre celú aplikáciu.

Aby ste to dosiahli, musíte upraviť konfiguráciu prekladača [Vite] a lepšie definovať závislosti na spoločné súbory.

V priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc/` vykonajte nasledujúci príkaz na doinštalovanie potrebných knižníc:

```bash
npm i -D fast-glob @types/node http-server
```

Otvorte alebo vytvorte konfiguračný súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/vite.config.ts`, zmažte jeho existujúci obsah a upravte ho do tvaru:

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
      entry: entries, // computed entries @_important_@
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

V konfigurácii projektu je určený režim kompilácie typu `lib` – knižnica modulov JavaScriptu – pričom vstupným bodom pre preklad zdrojových súborov TypeScript na moduly JavaScriptu je vždy adresár komponentu a v ňom umiestnený súbor `index.ts`. Každý komponent je takto samostatným modulom, ktorý možno do mikrofrontendovej aplikácie načítať až v momente, keď je potrebný. Zároveň ste vo vlastnosti `rolldownOptions.external` určili, aby sa do výsledných modulov nepridával kód zo spoločných knižníc (balík `rxjs` sa v tomto projekte priamo používať nebude, ale konfigurácii to neprekáža). Tento prístup umožní zmenšiť veľkosť výsledných modulov, vyhnúť sa opätovnému načítavaniu spoločného kódu aj konfliktom pri používaní rôznych verzií spoločných knižníc a efektívnejšie riadiť nasadzovanie ich novších verzií.

Ďalej upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/package.json` a presuňte definíciu závislosti na knižnicu `lit` zo sekcie `dependencies` do sekcií `peerDependencies` a `devDependencies`:

```json
{
  "name": "<pfx>-clinic-office-webc",
  ...
  "dependencies": {
    "lit": "^3.3.3" @_remove_@
  },
  "peerDependencies": { @_add_@
    "lit": "^3.0.0" @_add_@
  } @_add_@
  "devDependencies": {
    "lit": "^3.3.3", @_add_@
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

Sekcia `peerDependencies` informuje konzumenta, že daná knižnica je potrebná, ale očakáva sa, že bude dostupná (nainštalovaná) v prostredí konzumenta. V tejto sekcii bol rozsah verzií rozšírený na `^3.0.0` pre prípad, že by konzument používal staršiu minoritnú verziu knižnice.

Zároveň ste knižnicu pridali aj do sekcie `devDependencies`, pretože ju budete používať počas vývoja.

>info:> Ďalej v tomto postupe nebudete počas vývoja vykonávať tieto presuny pre jednotlivé balíky, ale vykonáte ich v jednom kroku pred publikovaním projektu.

Presuňte a premenujte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/my-element.ts` na `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/my-element/index.ts`. V adresári `${WAC_ROOT}/<pfx>-clinic-office-webc/` vykonajte tieto príkazy:

```sh
mkdir src/components
mkdir src/components/my-element
mv src/my-element.ts src/components/my-element/index.ts
```

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/my-element/index.ts` a upravte cesty jeho závislostí:

```ts
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import heroImg from './assets/hero.png' @_remove_@
import litLogo from './assets/lit.svg' @_remove_@
import viteLogo from './assets/vite.svg' @_remove_@
import heroImg from '../../assets/hero.png'@_add_@
import litLogo from '../../assets/lit.svg'@_add_@
import viteLogo from '../../assets/vite.svg'@_add_@
```

Uložte všetky súbory a vykonajte príkaz:

```sh
npm run build
```

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/dist/my-element.js`. Všimnite si na jeho začiatku príkazy:

```js
import { LitElement as e, css as t, html as n } from "lit";
import { customElement as r, property as i } from "lit/decorators.js";
...
```

Tento kód sa snaží načítať ďalšie zdrojové súbory, ale keďže cesta k nim nezačína znakmi `/` alebo `./`, ide o takzvané názvy _bare modules_, ktoré prehliadač nedokáže sám načítať. Vytvorte teraz súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/test.html` s obsahom:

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

Otvorte príkazový riadok v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` a príkazom:

```sh
npx http-server . -o test.html
```

spustite lokálny HTTP server. V prehliadači sa otvorí stránka [http://127.0.0.1:8080/test.html](http://127.0.0.1:8080/test.html). Prejdite do _Nástrojov pre vývojárov_ (_F12/Developer tools_) a otvorte záložku _Konzola/Console_. Mali by ste vidieť výpis podobný tomuto:

```plain
Uncaught TypeError: Failed to resolve module specifier "lit". Relative references must start with either "/", "./", or "../".
```

Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/test.html` a vložte prvok `<script type="importmap">`, ktorý musí byť umiestnený pred ostatnými prvkami `script`.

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

V prehliadači opätovne načítajte stránku [http://127.0.0.1:8080/test.html]. Tentoraz by sa jej obsah mal zobraziť bez problémov. V paneli _Nástrojov pre vývojárov_ prejdite na záložku _Sieť/Network_. Vidíte, že sa načítalo množstvo modulov z knižnice [Lit]. Aby tento spôsob fungoval efektívne, je potrebné, aby produkčný server a firewall podporovali protokol HTTP [verzie 3](https://datatracker.ietf.org/doc/html/rfc9114) alebo aspoň [verzie 2](https://datatracker.ietf.org/doc/html/rfc9113), čo je dnes vlastnosť väčšiny moderných serverov a firewallov.

>info:> Príkaz `npm run dev` nie je závislý od existencie _import map_ v súbore `index.html`. V tomto režime [Vite] dynamicky prekladá jednotlivé zdrojové súbory a rieši cesty k modulom použitých knižníc.

Súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/test.html` a priečinky `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/my-element`, `${WAC_ROOT}/<pfx>-clinic-office-webc/public` a `${WAC_ROOT}/<pfx>-clinic-office-webc/src/assets` teraz môžete odstrániť, pretože ich obsah už ďalej nebude potrebný.
