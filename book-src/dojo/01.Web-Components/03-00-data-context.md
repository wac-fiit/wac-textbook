# Poskytnutie údajov v komponente

V komponente `<pfx>-patient-list` zatiaľ zobrazujeme troch fixných pacientov, čo neposkytuje veľmi užitočnú funkcionality. Zoznam pacientov potrebujeme získať z nejakého externého zdroja. Zárove\ ale chceme aby sme mali unifikovaný zoznam pacientov pre rôzne situácie, to znamena aby sme rovnaký komponent mohli použiť napríklad pri plánovaní budúcich operácií alebo pri výpise zoznamu pacientov čakajúcich na vyšetrenie. Oddelíme preto samotnú funkcionalitu poskytovania zoznamu pacientov (údaje) od zobrazenie zoznamu pacientov (používateľské rozhranie) a použijeme k tomu [Context Community Protocol]

V príkazovom riadku prejdite do priečinka `${WAC_ROOT}/<pfx>-hospital-ufe` a nainštalujte knižnicu pre podporu _Context Community Protocol_

```sh
npm i @lit/context isomorphic-dompurify
```

Upravte súbor `${WAC_ROOT}/<pfx>-hospital-ufe/src/<pfx>-patient-list/<pfx>-patient-list.stories.ts`

```ts
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { createContext, provide } from "@lit/context";  @_add_@
import { LitElement, html } from "lit"; @_add_@
import { customElement, property } from "lit/decorators.js";    @_add_@
import { expect } from "storybook/test";    @_add_@
import { within } from 'shadow-dom-testing-library'; @_add_@

import ".";

type Patient = {    @_add_@ 
  id: number;   @_add_@ 
  name: string;   @_add_@ 
  sub: string;    @_add_@ 
};    @_add_@ 
    @_add_@ 
const patientListContext = createContext<Patient[]>("patient-list");    @_add_@ 
    @_add_@ 
const defaultPatients: Patient[] = [   @_add_@ 
  {   @_add_@ 
    id: 1,    @_add_@ 
    name: "Viktor Talis",   @_add_@ 
    sub: "<b>Vek:&nbsp;</b>32</b>&nbsp;<b>Diagnóza:&nbsp;</b>degeneratívna porucha chrbtice",   @_add_@ 
  },    @_add_@ 
  {   @_add_@ 
    id: 2,    @_add_@ 
    sub: "<b>Vek:&nbsp;</b>19</b>&nbsp;<b>Diagnóza:&nbsp;</b>zlyhávanie orgánov",   @_add_@ 
    name: "Orianna Reveck",   @_add_@ 
  },    @_add_@ 
  {   @_add_@ 
    id: 3,    @_add_@ 
    sub: "<b>Vek:&nbsp;</b>307</b>&nbsp;<b>Diagnóza:&nbsp;</b>anémia",    @_add_@ 
    name: "Cecil Heimerdinger",   @_add_@ 
  },    @_add_@ 
  {   @_add_@ 
    id: 4,    @_add_@ 
    sub: "<b>Vek:&nbsp;</b>25</b>&nbsp;<b>Diagnóza:&nbsp;</b>choroba z ožiarenia",    @_add_@ 
    name: "Lucy	MacLean",   @_add_@ 
  },    @_add_@ 
];    @_add_@ 
        @_add_@
// jednoduchý element pre poskytnutie contextu      @_add_@
@customElement("story-patient-list-provider")       @_add_@
export class StoryPatientListProvider extends LitElement {      @_add_@
  @provide({ context: patientListContext })     @_add_@
  @property({ attribute: false })       @_add_@
  patients: Patient[] = [];     @_add_@
        @_add_@
  render() {        @_add_@
    return html`<slot></slot>`;     @_add_@
  }     @_add_@
}       @_add_@

const meta = {
  title: "Patient/Patient List",
  component: "pfx-patient-list",
  tags: ["autodocs"],
  render: () => html`<pfx-patient-list></pfx-patient-list>`, @_remove_@
  render: () => html`       @_add_@
    <story-patient-list-provider .patients=${defaultPatients}>     @_add_@
      <pfx-patient-list></pfx-patient-list>     @_add_@
    </story-patient-list-provider>      @_add_@
  `,        @_add_@
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  play: async ({ canvasElement }) => {      @_add_@
    const canvas = within(canvasElement); // query accross shadowDOM  @_add_@
      
    const items = await canvas.findAllByShadowRole("listitem"); @_add_@
    await expect(items).toHaveLength(4);  @_add_@
    
    await canvas.findByShadowText("Viktor Talis"); // throws if nothing found @_add_@
    await canvas.findByShadowText("Lucy MacLean"); @_add_@
  },        @_add_@
};
```

Nový kód teraz definuje pomocný _custom element_ `StoryPatientListProvider`, ktorého úlohou je poskytovať kontext `patient-list` so zoznamom pacientov. V samotnej `Default` _story_ sme pridali funkciu `play`, ktorej úlohou je simulovať interakciu s komponentom (_subject under test_) a verifikovať očakávaný stav komponentu. Všimnite si, že pri verifikácii obsahu používame funkcie `findAllByShadowRole` a `findByShadowText`. Tito jednak pomáhajú prehľadávať DOM dokument aj skrz hranice [Shadow DOM] a tiež verifikovať funkcionalitu z pohľadu používateľa (obsah, [ARIA] role) namiesto pohľadu vývojara. 

Vykonajte príkaz `npm run storybook` a v prehliadači v ľavom panely storybook zvoľte položku _Patient List -> Default_. V spodnom panely zvoľte záložku _Interactions_, v ktorej panely uvidíte chybové hlásenie. Máme definované očakávané spravanie ale implementácia toto správanie zatiaľ neimplementuje. 

![Chybná implementácia komponentu](03-01-interaction-error.png)

Teraz zmeňte obsah súboru súbor `${WAC_ROOT}/<pfx>-hospital-ufe/src/<pfx>-patient-list/index.ts` takto (nahraďte celý obsah): 


```typescript
import { consume, createContext } from "@lit/context";    @_important_@
import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { unsafeHTML } from 'lit/directives/unsafe-html.js'; @_important_@
import { sanitize } from 'isomorphic-dompurify';  @_important_@
import "@material/web/list/list.js";
import "@material/web/list/list-item.js";
import "@material/web/icon/icon.js";

export type Patient = {
  id: number;
  name: string;
  sub: string;
};

// TBD: ideally we will have dedicated file for declaring context using symbols
export const patientListContext = createContext<Patient[]>("patient-list"); @_important_@

@customElement("pfx-patient-list")
export class PfxPatientList extends LitElement {
  @consume({ context: patientListContext, subscribe: true })
  @property({ attribute: false })
  patients: Patient[] = [];

  
  render() {
    return html`      
      <md-list>
        ${this.patients.map(  @_important_@
          (patient) => html`
            <md-list-item
            >
              <div slot="headline">${patient.name}</div>
              <div slot="supporting-text">
                ${unsafeHTML(sanitize(patient.sub))}                 
              </div>
              <md-icon-button 
                slot="end"
                >
                <md-icon>open_in_new</md-icon>
              </md-icon-button>
            </md-list-item>
          `
        )}
      </md-list>
    `;
  }
}
```

Všimnite si, že namiesto statického zoznamu pacientov použijeme údaje, ktoré sme získali pomocou [Context Community Protocol]-u. Vo vlastnom elemente ste použili dekorátor `@consume`, zatiaľ čo v ľubovoľnom nadradenom elemente - v tomto prípade v pomocnom elemente `story-patient-list-provider` - použijete dekorátor `@provide` z knižnice [`@lit/context`](https://lit.dev/docs/data/context/). Uložte súbory a v prehliadači otvorte storybook projektu. V ľavom panely storybook zvoľte položku _Patient List -> Default_ a v spodnom panely zvoľte záložku _Interactions_. V panely vidíte zelený indikátor _PASSED_ a všetky verifikácie úspešne overené

![Verifikovaná implementácia komponentu](03-02-interaction-passed.png)

Pridáme daľšie požiedavky - _stories_ - do súboru `${WAC_ROOT}/<pfx>-hospital-ufe/`, tentokrát pre prípad kedy je zoznam pacientov prázdny a tiež budeme očakávať, že náš element odošle udalosť `patient-open` vždy keď použivateľ stlačí na príslušného pacienta.  Upravte súbor `${WAC_ROOT}/<pfx>-hospital-ufe/src/src/<pfx>-patient-list/<pfx>-patient-list.stories.ts`


```typescript
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { createContext, provide } from "@lit/context";
import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { expect, fn, userEvent, waitFor } from "storybook/test"; @_add_@
import { deepQuerySelectorAll, within } from 'shadow-dom-testing-library'; @_add_@
import { expect } from "storybook/test";    @_remove_@
import { within } from 'shadow-dom-testing-library'; @_remove_@

...

type StoryArgs = {  @_add_@
  patients: Patient[];  @_add_@
  onPatientOpen: (event: CustomEvent<{ patientId: number; inNew?: boolean }>) => void;  @_add_@
};  @_add_@

const meta = {
  title: "Patient/Patient List",
  component: "pfx-patient-list",
  tags: ["autodocs"],
  args: { @_add_@
    patients: defaultPatients,  @_add_@
    onPatientOpen: fn(),  @_add_@ 
  } as StoryArgs, @_add_@ 
  render: (args: StoryArgs) => html` 
    <story-patient-list-provider .patients=${args.patients}>    @_add_@
      <pfx-patient-list @patient-open=${args.onPatientOpen}></pfx-patient-list>   @_add_@
    <story-patient-list-provider .patients=${defaultPatients}>     @_remove_@
      <pfx-patient-list></pfx-patient-list>     @_remove_@
    </story-patient-list-provider>
  `,
} satisfies Meta<StoryArgs>;

...

export const EmptyList: Story = {
  name: "Empty List",
  args: {
    patients: [],
  },
  parameters: {
    docs: {
      description: {
        story:
          `
When the patient-list context contains no patients, 
the component renders the empty-state text 'Žiadny pacienti'.`,
      },
    },
  },
  play: async ({ canvasElement }) => {    
    await  within(canvasElement).findByShadowText("Žiadny pacienti");    
  },
};

export const OpenPatient: Story = {
  name: "Open Patient",
  parameters: {
    docs: {
      description: {
        story:
          `
Clicking a patient row emits the patient-open event
with the patientId in the detail payload. 
Clicking the open-in-new icon emits the same event and adds inNew: true.`,
      },
    },
  },
  play: async ({ canvasElement, args }) => {
    
    const patientItem = within(await waitFor(() => deepQuerySelectorAll(canvasElement, "md-list-item")[0]));
    const item = patientItem.getByShadowRole("listitem");
    const button = patientItem.getByShadowRole("button");

    await userEvent.click(item);
    await expect(args.onPatientOpen).toHaveBeenCalledWith(
      expect.objectContaining(
        { detail: { patientId: defaultPatients[0].id } }
      ));
    
    await userEvent.click(button);
    await expect(args.onPatientOpen).toHaveBeenCalledWith(
      expect.objectContaining(
        { detail: { patientId: defaultPatients[0].id, inNew: true } }
      ));
  },
};
```

Po uložení kódu. môžete zistit v panely _Interactions_ pre nové _stories_, že verifikácie zatiaľ zlyhávajú. V nových stories sme pridali argumenty _args_. V záložke _Controls_ teraz môžete vidieť nové položky a prípadne upraviť zoznam pacientov priamo v storybook. Navyše sme použili ako jeden z argumentov funkciu  `onPatientOpen` nastavenú na [_spy funkciu_](https://storybook.js.org/docs/writing-tests/interaction-testing#spying-on-functions-with-fn) `fn()`, pomocou ktorej neskôr verifikujeme či bola udalosť elementu naozaj odoslaná. 

Teraz upravte súbor `${WAC_ROOT}/<pfx>-hospital-ufe/src/<pfx>-patient-list/index.ts`

```typescript
import { consume, createContext } from "@lit/context";   
import { LitElement, html, css } from "lit";  @_add_@
import { LitElement, html } from "lit"; @_remove_@
import { customElement, property } from "lit/decorators.js";
import { sanitize } from 'isomorphic-dompurify';
import "@material/web/list/list.js";
import "@material/web/list/list-item.js";
import "@material/web/icon/icon.js";
import "@material/web/iconbutton/icon-button.js";

export class PatientOpenEvent extends CustomEvent<{ patientId: number; inNew?: boolean }> {   @_add_@
  constructor(patientId: number, inNew?: boolean) {   @_add_@
    super("patient-open", {   @_add_@
      bubbles: true,    @_add_@
      composed: true,   // composed events crosses shadow DOM boundaries @_add_@
      detail: { patientId, inNew: inNew || undefined },   @_add_@
    });   @_add_@
  }   @_add_@
}   @_add_@

...

@customElement("pfx-patient-list")
export class PfxPatientList extends LitElement {

  ...
  
  render() {
    if (this.patients.length === 0) {   @_add_@
      return html`<div class="empty-list">Žiadny pacienti</div>`;   @_add_@
    }   @_add_@

    return html`
      <md-list>
        ${this.patients.map(
          (patient) => html`
            <md-list-item 
              @click=${(event: Event) => this.#emitPatientOpen(event, patient.id)} @_add_@
            >
              <div slot="headline">${patient.name}</div>
              <div slot="supporting-text">
                ${unsafeHTML(sanitize(patient.sub))}
              </div>
              <md-icon-button
                slot="end"
                @click=${(event: Event) => this.#emitPatientOpen(event, patient.id, true)} @_add_@
                >
                <md-icon>open_in_new</md-icon>
              </md-icon-button>
            </md-list-item>
          `
        )}
      </md-list>
    `;
  }

  #emitPatientOpen(event: Event, patientId: number, inNew = false) {    @_add_@
    event.stopPropagation(); // stop original event   @_add_@

    const detail: { patientId: number; inNew?: boolean } = {    @_add_@
      patientId,    @_add_@
      inNew: inNew || undefined   @_add_@
    };
    
    this.dispatchEvent(   @_add_@
      new PatientOpenEvent(detail.patientId, detail.inNew)  @_add_@
    );    @_add_@
  }   @_add_@

  static styles = css`    @_add_@
    empty-list {    @_add_@
      font-style: italic;   @_add_@
      font-weight: bold;    @_add_@
      display: flex;    @_add_@
      align-items: center;        @_add_@
      justify-content: center;    @_add_@
      color: color-mix(in srgb, currentColor, transparent 70%);   @_add_@
    }   @_add_@
    :host, .empty-list {    @_add_@
      width: 100%;    @_add_@
      height: 100%;   @_add_@
      box-sizing: border-box;   @_add_@
    }   @_add_@
  `;    @_add_@
}
```

Následne overte funkčnosť zmien v prehliadači v okne storybook. Týmto máte element pre zobrazovanie zoznamu pacientov pripravený na opätovné použitie. 
