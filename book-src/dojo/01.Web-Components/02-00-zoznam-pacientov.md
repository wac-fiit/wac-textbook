# Vytvorenie nového komponentu

V tejto časti vytvoríte nový komponent _Zoznam pacientov_.  Jeho úlohou je zobraziť jednoduchý zoznam pacientov získaný z kontextu aplikácie. Aby sme zabezpečili jednotný vzhľad nášho systému budeme používať tzvn _Design System_ Material Design 3, čo je systém vzhľadu používateľských aplikácií navrhnutý pre zariadenia android a aplikácie od spoločnosti Alphabet. V praxi sa stretnete aj s inými design system-ami, v závislosti od zákazníka alebo spoločnosť pre ktorú pracujete. Na internete môžete nájsť aj iné systémy, napríklad [Siemens ix](https://ix.siemens.io), [Adobe Spectrum](https://spectrum.adobe.com/), [IBM Carbon](https://spectrum.adobe.com/), [SAP Fiori](https://www.sap.com/design-system/fiori-design-web) a [ďaľšie](https://www.designsystems.one/design-systems?stack=web-components).

Nainštalujte knižnicu web komponentov `@material/web`


```sh
npm install @material/web
```

>info:> Projekt _@material/web_ je v stave _maintanace mode_. V [diskusii](https://github.com/material-components/material-web/discussions/5642) nájdete vysvetlenie ako aj odkazy na alternatívne projekty a forky repozitára implementujúce Material Design 3 systém. Pre naše účely postačia komponenty, ktoré sú súčasťou  tohto repozitára

Vytvorte nový súbor `${WAC_ROOT}/<pfx>-hospital-ufe/src/<pfx>-patient-list/index.ts` s týmto obsahom. 

```ts
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import "@material/web/list/list.js";
import "@material/web/list/list-item.js";
import "@material/web/icon/icon.js";


@customElement("<pfx>-patient-list")
export class <Pfx>PatientList extends LitElement {
  render() {
    return html`
      <md-list>
        <md-list-item>
          <div slot="headline">Viktor Talis</div>
          <div slot="supporting-text">
            <span>Vek: 32</span> <span>Diagnóza: degeneratívna porucha chrbtice</span>
          </div>
          <md-icon slot="end">open_in_new</md-icon>
        </md-list-item>
        <md-list-item>
          <div slot="headline">Orianna Reveck</div>
          <div slot="supporting-text">
            <span>Vek: 19</span> <span>Diagnóza: zlyhávanie orgánov</span>
          </div>
          <md-icon slot="end">open_in_new</md-icon>
        </md-list-item>
        <md-list-item>
          <div slot="headline">Cecil Heimerdinger</div>
          <div slot="supporting-text"><span>Vek: 307</span> <span>Diagnóza: artritída</span></div>
          <md-icon slot="end">open_in_new</md-icon>
        </md-list-item>
      </md-list>
    `;
  }
}
```

Upravte súbor `${WAC_ROOT}/<pfx>-hospital-ufe/index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>pfx-ambulance-ufe</title>
    <link rel="stylesheet" href="./src/index.css" /> @_remove_@
    <script type="module" src="/src/my-element/index.ts"></script> @_remove_@
    <script type="module" src="/src/<pfx>-patient-list/index.ts"></script> @_add_@
    <link   @_add_@
      href="https://fonts.googleapis.com/icon?family=Material+Symbols+Outlined" @_add_@
      rel="stylesheet"  @_add_@
    />  @_add_@
    <link   @_add_@
      href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap"  @_add_@
      rel="stylesheet"  @_add_@
    />  @_add_@
    <style> @_add_@
      :root,    @_add_@
      :host {   @_add_@
        color-scheme: light dark;   @_add_@

        --md-sys-color-primary: light-dark(#ec6602, #ffb68b);   @_add_@
        --md-sys-color-on-primary: light-dark(#ffffff, #522000);    @_add_@
        --md-sys-color-secondary: light-dark(#009999, #6bd8d8); @_add_@
        --md-sys-color-on-secondary: light-dark(#ffffff, #003737);  @_add_@

        --md-sys-color-primary-container: color-mix(    @_add_@
          in srgb,  @_add_@
          var(--md-sys-color-primary) 20%,  @_add_@
          light-dark(#ffffff, #000000)  @_add_@
        );  @_add_@
        --md-sys-color-on-primary-container: color-mix(         @_add_@
          in srgb,  @_add_@
          var(--md-sys-color-primary) 85%,  @_add_@
          light-dark(#000000, #ffffff)  @_add_@
        );  @_add_@
        --md-sys-color-secondary-container: color-mix(  @_add_@
          in srgb,  @_add_@
          var(--md-sys-color-secondary) 22%,    @_add_@
          light-dark(#ffffff, #000000)  @_add_@
        );  @_add_@
        --md-sys-color-on-secondary-container: color-mix(   @_add_@
          in srgb,  @_add_@
          var(--md-sys-color-secondary) 85%,    @_add_@
          light-dark(#000000, #ffffff)  @_add_@
        );  @_add_@

        --md-sys-color-surface: light-dark(#f8fafa, #0f1415);   @_add_@
        --md-sys-color-on-surface: light-dark(#191c1d, #e0e3e3);    @_add_@
      } @_add_@
    </style>    @_add_@
  </head>
  <body>
    <my-element>    @_remove_@
      <h1>Get started</h1>  @_remove_@
    </my-element>   @_remove_@
    <<pfx>-patient-list></<pfx>-patient-list>  @_add_@
  </body>
</html>
```

Tieto zmeny zabezpečia načítanie súborov fontov pre Material Design a definujú základnú farebnú schému. Nakoniec namiesto vygenerovaného komponentu `my-element` sa na stránke vykreslí komponent `<pfx>-patient-list. 

V príkazovom riadku v priečinku `${WAC_ROOT}/<pfx>-hospital-ufe` vykonajte príkaz

```sh
npm run dev 
```

a otvorte v prehliadači stránku [http://localhost:5173]. Mali by ste vidieť nasledujúci obsah: 

![Jednoduchý zoznam pacientov](02-01-simple-list.png)

Naším cieľom je vytvoriť sadu web komponetov, ktoré budeme integrovať do mikro frontend platformy. Namiesto toho aby sme zakaždým upravovali súbor `index.html` je vhodnejšie použiť systém, ktorý nám efektívne umožní pracovať s komponentami v rôznych situáciach a v rôznych kombináciach. K tomu použijeme knižnicu/aplikáciu [Storybook]. V priečinku `${WAC_ROOT}/<pfx>-hospital-ufe` vykonajte nasledujúci príkaz:

```sh
npm create storybook@latest
```

na výzvy programu vyberte predvolené odpovede stlačením tlačidla `ENTER`. Nasledne vykonajte príkaz

```sh
npm run storybook
```

>debug:>  Pokiaľ sa pri vykonávaní tohto príkazu zobrazí chyba `[PARSE_ERROR] Identifier "path" has already been declared` tak v súbore `${WAC_ROOT}/<pfx>-hospital-ufe/vite.config.ts` odstráňte jeden z duplikovaných riadkov `import path from 'node:path';` a príkaz zopakujte.

Po vykonaní tohto príkazu sa otvorí prehliadač so stránkou [http://localhost:6006] s obsahom vygenerovaným pri inštalácii [Storybook]. V priečinku projektu nájdete nové podpriečinky. Priečinok `${WAC_ROOT}/<pfx>-hospital-ufe/.storybook` obsahuje konfiguračné súbory pre špecifické nastavenia projektu, priečinok `${WAC_ROOT}/<pfx>-hospital-ufe/stories` obsahuje kód pre jednotlivé _stories_. V kontexte prostredia [Storybook] (a vo všeobecnosti v agilnom spôsobe vývoja) je _story_ (príbeh/požiadavka) opisom nejakej elementárnej funkcionality, ktorú má softvérový systém implementovať. Vytvoríme teraz nové _stories_ pre komponent `<pfx>-patient-list`. 


Vytvorte súbor `${WAC_ROOT}/<pfx>-hospital-ufe/.storybook/preview-head.html` s nižšie uvedeným obsahom. Obsah tohto súboru bude použitý v hlavičke `<head>` pri renderovaní príslušnej _story_ v [Storybook]. Umiest\ujeme tu už použité sekcie `importma` a `<style>` zo súborov `test.html` a  `index.html`
```html
<script type="importmap">
    {
    "imports": {
        "lit": "https://esm.sh/lit",
        "lit/": "https://esm.sh/lit/",
        "@lit/reactive-element": "https://esm.sh/@lit/reactive-element",
        "@lit/reactive-element/": "https://esm.sh/@lit/reactive-element/",
        "@lit/localize": "https://esm.sh/@lit/localize",
        "@lit/localize/": "https://esm.sh/localize/",
        "@lit/context": "https://esm.sh/@lit/context",
        "@lit/context/": "https://esm.sh/@lit/context/",
        "@polyfea/core": "https://esm.sh/@polyfea/core",
        "@polyfea/core/": "https://esm.sh/@polyfea/core/",
        "@material/web": "https://esm.sh/@material/web",
        "@material/web/": "https://esm.sh/@material/web/",
        "rxjs": "https://esm.sh/rxjs",
        "rxjs/": "https://esm.sh/rxjs/"
    }
    }
</script>
<link
    href="https://fonts.googleapis.com/icon?family=Material+Symbols+Outlined"
    rel="stylesheet"
/>
<link
    href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap"
    rel="stylesheet"
/>
<style>
    :root,
    :host {
    color-scheme: light dark;

    --md-sys-color-primary: light-dark(#ec6602, #ffb68b);
    --md-sys-color-on-primary: light-dark(#ffffff, #522000);
    --md-sys-color-secondary: light-dark(#009999, #6bd8d8);
    --md-sys-color-on-secondary: light-dark(#ffffff, #003737);

    --md-sys-color-primary-container: color-mix(
        in srgb,
        var(--md-sys-color-primary) 20%,
        light-dark(#ffffff, #000000)
    );
    --md-sys-color-on-primary-container: color-mix(     
        in srgb,
        var(--md-sys-color-primary) 85%,
        light-dark(#000000, #ffffff)
    );
    --md-sys-color-secondary-container: color-mix(
        in srgb,
        var(--md-sys-color-secondary) 22%,
        light-dark(#ffffff, #000000)
    );
    --md-sys-color-on-secondary-container: color-mix(
        in srgb,
        var(--md-sys-color-secondary) 85%,
        light-dark(#000000, #ffffff)
    );

    --md-sys-color-surface: light-dark(#f8fafa, #0f1415);
    --md-sys-color-on-surface: light-dark(#191c1d, #e0e3e3);
    }
</style>
```


Pridajte podporu pre riadenie motívu komponentov (_light/dark_) v storybook. Zmeňte obsah súboru `${WAC_ROOT}/<pfx>-hospital-ufe/.storybook/preview.ts`

```ts
import type { Preview } from '@storybook/web-components-vite';

const withTheme = (Story: any, context: any) => {
  const theme = context.globals.theme || 'light';
  const root = document.documentElement;

  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;
  document.body.style.background = theme === 'dark' ? '#111827' : '#f8fafc';

  return Story();
};

const preview: Preview = {
  globals: {
    theme: 'light',
  },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Global theme for components',
      toolbar: {
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [withTheme],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
  },
};

export default preview;
```

Teraz vytvorte súbor `${WAC_ROOT}/<pfx>-hospital-ufe/src/<pfx>-patient-list/<pfx>-patient-list.stories.ts`

```ts
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";

import ".";

const meta = {
  title: "Patient/Patient List",
  component: "pfx-patient-list",
  tags: ["autodocs"],
  render: () => html`<pfx-patient-list></pfx-patient-list>`,
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {};
```

Zmažte z projektu priečinky `${WAC_ROOT}/<pfx>-hospital-ufe/public`, `${WAC_ROOT}/<pfx>-hospital-ufe/src/assets`, `${WAC_ROOT}/<pfx>-hospital-ufe/src/my-element`, `${WAC_ROOT}/<pfx>-hospital-ufe/src/stories` a súbor `${WAC_ROOT}/<pfx>-hospital-ufe/test.html` ktoré už nebudeme potrebovať. Znova vykonajte príkaz 

```sh
npm run storybook
```

V prehliadači by ste mali vidieť obsah podobný tomuto

![Zoznam pacientov v Storybook](02-02-storybook.png)

