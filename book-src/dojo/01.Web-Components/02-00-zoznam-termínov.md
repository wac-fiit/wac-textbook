# Vytvorenie nového komponentu a riadenie vzhľadu komponentov

V tejto časti vytvoríte nový komponent _Zoznam objednaných pacientov_.  Jeho úlohou je zobraziť jednoduchý zoznam termínov objednaných pacientov získaný z kontextu aplikácie. Aby sme zabezpečili jednotný vzhľad nášho systému budeme používať tzvn _[Design System]_ [Material Design 3], čo je systém vzhľadu používateľských aplikácií navrhnutý pre zariadenia android a aplikácie od spoločnosti [Alphabet]. V praxi sa stretnete aj s inými design system-ami, v závislosti od zákazníka alebo spoločnosť pre ktorú pracujete. Na internete môžete nájsť aj iné systémy, napríklad [Siemens ix](https://ix.siemens.io), [Adobe Spectrum](https://spectrum.adobe.com/), [IBM Carbon](https://spectrum.adobe.com/), [SAP Fiori](https://www.sap.com/design-system/fiori-design-web) a [ďaľšie](https://www.designsystems.one/design-systems?stack=web-components).

Na začiatku nainštalujte knižnicu web komponentov `@material/web` a ďalších závislostí, ktoré budeme ďalej používať


```sh
npm install -D @material/web @material/material-color-utilities sass-embedded
```

>info:> Projekt _@material/web_ je v stave _maintainace mode_. V [diskusii](https://github.com/material-components/material-web/discussions/5642) nájdete vysvetlenie ako aj odkazy na alternatívne projekty a forky repozitára implementujúce Material Design 3 systém. Pre naše účely postačia komponenty, ktoré sú súčasťou  tohto repozitára

Vytvorte nový súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/<pfx>-appointment-list/<pfx>-appointment-list.ts` s týmto obsahom. 

```ts

import { LitElement, html, css } from "lit";
import { customElement } from "lit/decorators.js";
import "@material/web/list/list.js";
import "@material/web/list/list-item.js";
import "@material/web/labs/item/item.js";
import "@material/web/icon/icon.js";


/** 
 * Element to list appointments of patients
 */
@customElement("<pfx>-appointment-list")
export class PfxAppointmentList extends LitElement {
 
  render() {
    return html`
      <md-list>          
        <md-list-item>              
          <div slot="headline">
            <patient-span patient-id="talisv">
              Viktor Talis
            </patient-span>
            <md-icon>stethoscope</md-icon><disease-span>degeneratívna porucha chrbtice</disease-span>
          </div>
          <div slot="supporting-text">
              <md-icon>schedule</md-icon><span>10:30</span>
              <md-icon>timelapse</md-icon><span>1 hod</span>
          </div>              
          <md-icon slot="start">person</md-icon>
        </md-list-item>
        <md-list-item>              
          <div slot="headline">
            <patient-span patient-id="oreveck">
              Orianna Reveck
            </patient-span>
            <md-icon>stethoscope</md-icon><disease-span>zlyhávanie orgánov</disease-span>
          </div>
          <div slot="supporting-text">
              <md-icon>schedule</md-icon><span>11:30</span>
              <md-icon>timelapse</md-icon><span>1 hod 30 min</span>
          </div>              
          <md-icon slot="start">person</md-icon>
        </md-list-item>
      </md-list>
    `;
  }

  static styles = css`
    :host {
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      --md-list-item-leading-icon-color: var(--md-sys-color-primary);
    }

    [slot="headline"] {
      display: grid;
      grid-template-columns: 1fr 2rem auto;
      align-items: center;
      gap: 0.5rem;
      padding-bottom: 0.5rem;
    }

    [slot="supporting-text"] {
      display: grid;
      gap: 0.25rem;
      grid-template-columns: 2rem 1fr 2rem auto;
      font-family: var(--md-sys-typescale-body-small-font);
      font-size: var(--md-sys-typescale-body-small-size);
      font-weight: var(--md-sys-typescale-body-small-weight);
      line-height: var(--md-sys-typescale-body-small-line-height);
      color: color-mix(in srgb, currentColor, transparent 30%);
    }

    [slot="start"] {
      --md-icon-size: 3rem;
    }
  `;
}
```

ďalej vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/<pfx>-appointment-list/index.ts` (vstupný bod pre transpiláciu zdrojového kódu):

```ts
export * from "./<pfx>-appointment-list.js";
```

a upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><pfx>-clinic-office-webc</title>
    <link rel="stylesheet" href="./src/index.css" />  @__remove__@
    <script type="module" src="/src/my-element.ts"></script>  @__remove__@
    <script type="module" src="/src/components/<pfx>-appointment-list/index.ts"></script> @__add__@
  </head>
  <body>
    <my-element>  @__remove__@
      <h1>Get started</h1>  @__remove__@
    </my-element>  @__remove__@
    <<pfx>-appointment-list></<pfx>-appointment-list>@__add__@
  </body>
</html>
```

Pokiaľ teraz vykonáte príkaz  `npm run dev` a otvoríte stránku [http://localhost:5173/] bude zobrazenie zoznamu pôsobiť defektne, najmä čo sa týka zobrazenia ikôn. Dôvodom, že väčšina [Design System] knižníc je závisla od globálne dostupných fontov, a takzvaných _[design tokens]_, čo sú vlastne len [CSS premenné][CSS variables]. Tieto fonty a CSS štýly s premennými, musia byť sprístupnené v dokumente `index.html`, V tomto prípade ich budeme generovať do stránky dynamicky pomocou skriptu, čo nám umožní ich jednoduchšie využitie pri použití platformy [Storybook]. 

>info:> Ideálnym postupom by bolo skonvertovať definíciu _design tokens_ z formátu [Design Tokens Format Module](https://www.designtokens.org/), napríklad pomocou nástroja [Style Dictionary]() takýto formát však v čase písania tohto návodu nebol pre [Material Design 3] k dispozícii. Namiesto toho využijeme knižnicu `@material/material-color-utilities` a tokeny dostupné z knižnice `@material\web`. Konkrétný spôsob aplikácie nastavení vzhľadu sa môže pre rôzne [Design Systems] líšiť, základným pravidlom pre umožnenie riadenia vzhľadu komponentov je používanie [CSS premenných][CSS variables] pre všetky štýly ktoré chceme aby mohol používateľ ovplyvňovať. 

V produkcii budú tieto štýly poskytnuté obálkou mikro frontend aplikácie, nasledujúce súbory preto umiest\ujeme do priečinka `${WAC_ROOT}/<pfx>-clinic-office-webc/dev`. Z dôvodu typovej kontroly preto najprv upravíme súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/tsconfig.json`:

```json
{
  "compilerOptions": {
    ...
  },
  "include": ["src"] @__remove__@
  "include": ["src", "dev"] @__add__@
}
```

Tiež upravíme konfiguráciu v súbore `${WAC_ROOT}/<pfx>-clinic-office-webc/vite.config.ts` a pridáme podporu pre preklad `scss` súborov

```ts
....
export default defineConfig({
  build: {
    ....
  },
  css: {  @__add__@
    preprocessorOptions: {  @__add__@
      scss: { @__add__@
        quietDeps: true,  @__add__@
      },  @__add__@
    },  @__add__@
  },  @__add__@
});
```

Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/dev/m3-typescale.scss` pre zadefinovanie typografických token - veľkosti a štýly použitého písma na základe štýlov z knižnice `@material/web` 

```scss
@use '@material/web/typography/typeface';
@use '@material/web/typography/typescale';
@use '@material/web/tokens';

//emphasized font are not yet part of @material/web/typography/typescale
$emphasized-weights: ( 
  'display-large': var(--md-ref-typeface-weight-medium),
  'display-medium': var(--md-ref-typeface-weight-medium),
  'display-small': var(--md-ref-typeface-weight-medium),
  'headline-large': var(--md-ref-typeface-weight-medium),
  'headline-medium': var(--md-ref-typeface-weight-medium),
  'headline-small': var(--md-ref-typeface-weight-medium),
  'title-large': var(--md-ref-typeface-weight-medium),
  'title-medium': var(--md-ref-typeface-weight-bold),
  'title-small': var(--md-ref-typeface-weight-bold),
  'label-large': var(--md-ref-typeface-weight-bold),
  'label-medium': var(--md-ref-typeface-weight-bold),
  'label-small': var(--md-ref-typeface-weight-bold),
  'body-large': var(--md-ref-typeface-weight-medium),
  'body-medium': var(--md-ref-typeface-weight-medium),
  'body-small': var(--md-ref-typeface-weight-medium),
);

:root {

  @include typeface.theme(
    tokens.md-ref-typeface-values($exclude-custom-properties: true)
  );
  @include typescale.theme(
    tokens.md-sys-typescale-values($exclude-custom-properties: true)
  );

  @each $role, $weight in $emphasized-weights {
    --md-sys-typescale-emphasized-#{$role}-font: var(--md-sys-typescale-#{$role}-font);
    --md-sys-typescale-emphasized-#{$role}-size: var(--md-sys-typescale-#{$role}-size);
    --md-sys-typescale-emphasized-#{$role}-line-height: var(--md-sys-typescale-#{$role}-line-height);
    --md-sys-typescale-emphasized-#{$role}-weight: #{$weight};
  }

  --md-ref-typeface-brand: "Outfit", system-ui, sans-serif;
  --md-ref-typeface-plain: "Roboto", system-ui, sans-serif;

  font-family: var(--md-sys-typescale-body-medium-font);
  font-size: var(--md-sys-typescale-body-medium-size);
  font-weight: var(--md-sys-typescale-body-medium-weight);
  line-height: var(--md-sys-typescale-body-medium-line-height);
}
```

Ďalej vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/dev/m3-tokens.ts` ktorý vygeneruje _design tokens_ pre farebnú škálu Material Design 3 a aplikuje všetky štýly do aktuálneho dokumentu prehliadača: 

```ts
import "./m3-typescale.scss";

import {
  DynamicColor,
  Hct,
  MaterialDynamicColors,
  SchemeFidelity,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities";

const IGNORED_KEYS = new Set([
  "length",
  "name",
  "prototype",
  "colorSpec",
  "contentAccentToneDelta",
  "highestSurface",
]);

function buildM3LightDarkCss(seedHex: string, contrast = 0.0): string {
  const source = Hct.fromInt(argbFromHex(seedHex));
  const light = new SchemeFidelity(source, false, contrast);
  const dark = new SchemeFidelity(source, true, contrast);

  const lines: string[] = [];

  for (const key of Object.getOwnPropertyNames(MaterialDynamicColors)) {
    if (IGNORED_KEYS.has(key)) continue;

    const token = (MaterialDynamicColors as unknown as Record<string, unknown>)[key] as
      | DynamicColor
      | undefined;

    if (!token || typeof token.getArgb !== "function") continue;
    if (token.name.endsWith("_palette_key_color")) continue;

    const cssName = `--md-sys-color-${token.name.replace(/_/g, "-")}`;
    const lightHex = hexFromArgb(token.getArgb(light));
    const darkHex = hexFromArgb(token.getArgb(dark));
    lines.push(`  ${cssName}: light-dark(${lightHex}, ${darkHex});`);
  }

  return `
:root {
  color-scheme: light dark;
${lines.join("\n")}

  --md-ref-typeface-brand: 'Outfit', system-ui, sans-serif;
  --md-ref-typeface-plain: 'Roboto', system-ui, sans-serif;

  --md-sys-shape-corner-none: 0px;
  --md-sys-shape-corner-extra-small: 4px;
  --md-sys-shape-corner-small: 8px;
  --md-sys-shape-corner-medium: 12px;
  --md-sys-shape-corner-large: 16px;
  --md-sys-shape-corner-extra-large: 28px;
  --md-sys-shape-corner-full: 9999px;
}

body {
  background-color: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
  font-family: var(--md-ref-typeface-plain);
}
`;
}

const fontUrls = [
  "https://fonts.googleapis.com/icon?family=Material+Symbols+Outlined",
  "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap",
  "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;700&display=swap",
];

for (const href of fontUrls) {
  if (!document.querySelector(`link[href="${href}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
  }
}

const seed = "#aa22bb";
const sheet = new CSSStyleSheet();
sheet.replaceSync(`
  ${buildM3LightDarkCss(seed)}

  :root {
    color-scheme: light dark;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    margin: 1rem;
    overflow: auto;
  }

  body,
  #storybook-root,
  #root-inner {
    height: 100%;
    margin: 0;
    padding: 0;
    background-color: var(--md-sys-color-surface);
    color: var(--md-sys-color-on-surface);
    box-sizing: border-box;
  }
`);

document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]; @__important__@
```

Nakoniec upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/index.html`: 

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><pfx>-clinic-office-webc</title>
    <script type="module" src="/dev/m3-tokens.ts"></script> @__add__@
    <script type="module" src="/src/components/<pfx>-appointment-list/index.ts"></script>
  </head>
  <body>
    <<pfx>-appointment-list></<pfx>-appointment-list>
  </body>
</html>
```

V príkazovom riadku v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` znovu vykonajte príkaz

```sh
npm run dev 
```

a otvorte v prehliadači stránku [http://localhost:5173]. Mali by ste vidieť nasledujúci obsah: 

![Jednoduchý zoznam pacientov](02-01-simple-list.png)

## Vývoj s platformou [Storybook]

Naším cieľom je vytvoriť sadu web komponetov, ktoré budeme integrovať do mikro frontend platformy. Namiesto toho aby sme zakaždým upravovali súbor `index.html` je vhodnejšie použiť systém, ktorý nám efektívne umožní pracovať s komponentami v rôznych situáciach a v rôznych kombináciach. K tomu použijeme knižnicu/aplikáciu [Storybook]. V priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte nasledujúci príkaz:

```sh
npm create storybook@latest
```

na výzvy programu vyberte predvolené odpovede stlačením tlačidla `ENTER`. Následne vykonajte príkaz

```sh
npm run storybook
```

>debug:>  Pokiaľ sa pri vykonávaní tohto príkazu zobrazí chyba `[PARSE_ERROR] Identifier "path" has already been declared` tak v súbore `${WAC_ROOT}/<pfx>-clinic-office-webc/vite.config.ts` odstráňte jeden z duplikovaných riadkov `import path from 'node:path';` a príkaz zopakujte.

Po vykonaní tohto príkazu sa otvorí prehliadač so stránkou [http://localhost:6006] s obsahom vygenerovaným pri inštalácii [Storybook]. V priečinku projektu nájdete nové podpriečinky. Priečinok `${WAC_ROOT}/<pfx>-clinic-office-webc/.storybook` obsahuje konfiguračné súbory pre špecifické nastavenia projektu, priečinok `${WAC_ROOT}/<pfx>-clinic-office-webc/stories` obsahuje kód pre jednotlivé _stories_. V kontexte prostredia [Storybook] - a vo všeobecnosti v agilnom spôsobe vývoja - je _story_ (príbeh/požiadavka) opisom nejakej elementárnej funkcionality, ktorú má softvérový systém implementovať. Vytvoríme teraz nové _stories_ pre komponent `<pfx>-appointment-list`. 


Zmažte adresár `${WAC_ROOT}/<pfx>-clinic-office-webc/src/stories` a vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-appointment-list/<pfx>-appointment-list.stories.ts` s obsahom: 

```ts
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import "./<pfx>-appointment-list.js";
import { html } from "lit";

const meta = {
  title: "Appointments/Appointment List",
  component: "<pfx>-appointment-list",
  tags: ["autodocs"],
  
  render: () => html`<<pfx>-appointment-list></<pfx>-appointment-list>`,
} satisfies Meta<{}>;

export default meta;
type Story = StoryObj<{}>;

export const Default: Story = {
};
```

Pokiaľ teraz obnovíte stránku storybook v prehliadači a prejdete do záložky _Appointments/Appointment List -> Docs_, zistíte že v storybook nie sú aplikované štýly [Material Design 3]. Pridahte do storybook tieto témy a možnosť prepínania medzi tmavou a svetlou témou. Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.storybook/decorators/with-theme.ts` s obsahom 

```ts
export const withTheme = (Story: any, context: any) => {
  const theme = context.globals.theme || "light";
  const root = document.documentElement;

  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;

  return Story();
};
```

následne upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.storybook/preview.ts`: 

```ts
import { definePreview } from '@storybook/web-components-vite'
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import '../dev/m3-tokens';  @__add__@
import { withTheme } from "./decorators/with-theme";  @__add__@

export default definePreview({
  initialGlobals: { theme: "light" },   @__add__@
  globalTypes: {    @__add__@
    theme: {    @__add__@
      name: "Theme",    @__add__@
      description: "Color scheme (CSS light-dark)",   @__add__@
      toolbar: {    @__add__@
        icon: "circlehollow",   @__add__@
        items: [    @__add__@
          { value: "light", title: "Light", icon: "sun" },    @__add__@
          { value: "dark", title: "Dark", icon: "moon" },   @__add__@
        ],    @__add__@
        dynamicTitle: true,   @__add__@
      },    @__add__@
    },    @__add__@
  },    @__add__@
  decorators: [withTheme],    @__add__@
  addons: [addonA11y(), addonDocs()],
  parameters: {
    ...
  },
});
```

Pokiaľ už nebeží tak znova vykonajte príkaz 

```sh
npm run storybook
```

V prehliadači otvorte stránku [http://127.0.0.1:6006/] a v bočnom navigačnom panely prejdite do záložky _Appointments/Appointment List -> Docs_ alebo _Appointments/Appointment List -> Default_. V prehliadači by ste mali vidieť obsah podobný tomuto

![Zoznam pacientov v Storybook](02-02-storybook.png)

Všimnite si a vyskúšajte v hornom panely ovládaci prvok s nápisom _Light/Dark_, pomocou ktorého môžete riadiť predvolenú tému a overiť si vizuálnu správnosť komponentu pre oba varianty. 