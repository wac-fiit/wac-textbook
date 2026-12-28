# Poskytnutie údajov v komponente

V komponente `<pfx>-appointment-list` zatiaľ zobrazujeme dva fixné termíny, čo neposkytuje veľmi užitočnú funkcionalitu. Zoznam pacientov potrebujeme získať z nejakého externého zdroja. Aby sme urdžali náš zoznam komponentov čo najjednoduchší nebudeme zatiaľ pracovať priamo so získavaním údajov zo servera, ale budeme predpokladať že nám údaje poskytne niektorý z naradených elementov dokumentu, čo umožní jednoduchšie znovupoužívanie tojto komponentu v rôznych prostrediach. Oddelíme preto samotnú funkcionalitu poskytovania zoznamu pacientov (údaje) od zobrazenie zoznamu pacientov (používateľské rozhranie) a použijeme k tomu [Context Community Protocol] implementovaný knižnicou `@lit/context`. Pre lepšie pochopenie uvedených ukážok kódu odporúčame naštudovať [dokumentáciu knižnice Lit](https://lit.dev/docs/) a [dokumentáciu k testovaniu v prostredí Storybook](https://storybook.js.org/docs/writing-tests/interaction-testing).

V príkazovom riadku prejdite do priečinka `${WAC_ROOT}/<pfx>-clinic-office-webc` a nainštalujte knižnicu pre podporu _Context Community Protocol_ a pomocnú knižnicu pre testovanie a verifikáciu [Shadow DOM] v prostredí [Storybook]

```sh
npm i -D @lit/context shadow-dom-testing-library
```

Technikou _[Test Driven Design]_ upravte najprv súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/<pfx>-appointment-list/<pfx>-appointment-list.stories.ts`

```ts
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { LitElement, html } from "lit";   @__add__@
import { customElement, property } from "lit/decorators.js";    @__add__@
import { expect } from "storybook/test";    @__add__@
import { within } from "shadow-dom-testing-library";    @__add__@
import { createContext, provide } from "@lit/context";    @__add__@

import "./<pfx>-appointment-list.js";
import { html } from "lit"; @__remove__@

const DAY = 24 * 60 * 60 * 1000;    @__add__@

// TODO: odstrániť dočasné deklarácie pre test-first prístup    @__add__@
const appointmentListContext = createContext<Appointment[]>("appointement-list");   @__add__@

// TODO: odstrániť dočasné deklarácie pre test-first prístup    @__add__@
interface Appointment {   @__add__@
  appointmentId: string;    @__add__@
  patientId: string;    @__add__@
  patientName?: string;   @__add__@
  startTimestamp: string;   @__add__@
  estimatedDuration?: string;   @__add__@
  primaryDisease?: string;    @__add__@
}

const defaultAppointments: Appointment[] = [    @__add__@
  {   @__add__@
    appointmentId: "pondelok1030",    @__add__@
    patientId: "talisv",    @__add__@
    patientName: "Viktor Talis",    @__add__@
    startTimestamp: new Date(new Date().setHours(10, 30, 0, 0)).toISOString(),    @__add__@
    estimatedDuration: "PT1H00M",   @__add__@
    primaryDisease: "degeneratívna porucha chrbtice",   @__add__@
  },    @__add__@
  {   @__add__@
    appointmentId: "pondelok1130",    @__add__@
    patientId: "oreveck",   @__add__@
    patientName: "Orianna Reveck",    @__add__@
    startTimestamp: new Date(new Date().setHours(11, 30, 0, 0) + 5 * DAY).toISOString(),    @__add__@
    estimatedDuration: "PT1H30M",   @__add__@
    primaryDisease: "zlyhávanie orgánov",   @__add__@
  },    @__add__@
  {   @__add__@
    appointmentId: "pondelok1230",    @__add__@
    patientId: "cheimerdinger",   @__add__@
    patientName: "Cecil Heimerdinger",    @__add__@
    startTimestamp: new Date(new Date().setHours(12, 30, 0, 0) + DAY).toISOString(),    @__add__@
    estimatedDuration: "PT0H30M",   @__add__@
    primaryDisease: "anémia",   @__add__@
  },    @__add__@
  {   @__add__@
    appointmentId: "pondelok1330",    @__add__@
    patientId: "lmaclean",    @__add__@
    patientName: "Lucy	MacLean",   @__add__@
    startTimestamp: new Date(new Date().setHours(8, 30, 0, 0) + 21 * DAY).toISOString(),    @__add__@
    estimatedDuration: "PT3H00M",   @__add__@
    primaryDisease: "choroba z ožiarenia",    @__add__@
  },    @__add__@
];    @__add__@

// helper context provider    @__add__@
@customElement("story-appointment-provider")    @__add__@
class StoryAppointmentProvider extends LitElement {   @__add__@
  @provide({ context: appointmentListContext })   @__add__@
  @property({ attribute: false })   @__add__@
  appointments: Appointment[] = [];   @__add__@

  render() {    @__add__@
    return html`<slot></slot>`;   @__add__@
  }   @__add__@
}

void StoryAppointmentProvider;    @__add__@

type StoryArgs = {    @__add__@
  appointments: Appointment[];    @__add__@
};    @__add__@

const meta = {
  title: "Appointments/Appointment List",
  component: "<pfx>-appointment-list",
  tags: ["autodocs"],
  args: {
    appointments: defaultAppointments,
  },
  render: () => html`<<pfx>-appointment-list></<pfx>-appointment-list>`, @__remove__@
  render: (args: StoryArgs) => html`    @__add__@
  <story-appointment-provider .appointments=${args.appointments}>   @__add__@
    <<pfx>-appointment-list></<pfx>-appointment-list>   @__add__@
  </story-appointment-provider>`,   @__add__@
} satisfies Meta<StoryArgs>; @__add__@
} satisfies Meta<{}>; @__remove__@

export default meta;
type Story = StoryObj<{}>; @__remove__@
type Story = StoryObj<StoryArgs>; @__add__@

export const Default: Story = {
  parameters: {   @__add__@
    docs: {   @__add__@
      description: {    @__add__@
        story: "Displays list of appointments from the appointment-list context.",    @__add__@
      },    @__add__@
    },    @__add__@
  },    @__add__@
  play: async ({ canvasElement }) => {    @__add__@
    const canvas = within(canvasElement); // query accross shadowDOM    @__add__@

    const items = await canvas.findAllByShadowRole("listitem");   @__add__@
    await expect(items).toHaveLength(4);    @__add__@

    const viktor = await canvas.findByShadowText("Viktor Talis");   @__add__@
    expect(viktor).toBeInTheDocument();   @__add__@

    const lucy = await canvas.findByShadowText("Lucy MacLean");   @__add__@
    expect(lucy).toBeInTheDocument();   @__add__@
  },    @__add__@
};
```

Nový kód teraz definuje pomocný _custom element_ `StoryAppointmentProvider`, ktorého úlohou je poskytovať kontext `appointment-list` so zoznamom pacientov. V samotnej `Default` _story_ sme pridali funkciu `play`, ktorej úlohou je simulovať interakciu s komponentom (_subject under test_) a verifikovať očakávaný stav komponentu. Všimnite si, že pri verifikácii obsahu používame funkcie `findAllByShadowRole` a `findByShadowText`. Tito jednak pomáhajú prehľadávať DOM dokument aj skrz hranice [Shadow DOM] a tiež verifikovať funkcionalitu z pohľadu používateľa (obsah, [ARIA] role) namiesto pohľadu vývojara. 

Vykonajte príkaz `npm run storybook` a v prehliadači v ľavom panely storybook zvoľte položku _Appointments/Appointment List -> Default_. V spodnom panely zvoľte záložku _Interactions_, v ktorej  uvidíte chybové hlásenie. Máme definované očakávané spravanie ale implementácia toto správanie zatiaľ neimplementuje. 

![Chybná implementácia komponentu](03-01-interaction-error.png)

Upravte teraz náš zdrojový kód tak aby spĺňal očakávané správania. Nateraz kvôli zjednodušeniu opustťe techniku _[Test Driven Design]_ a implemenujte aj ovládacie prvky pre úpravu a zmazanie jednotlivých položiek zoznamu ako aj špeciálne správanie v prípade prázdneho zoznamu. Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/<pfx>-appointment-list/<pfx>-appointment-list.ts` a upravte ho (nahraďte celý obsah): 

```ts
import { consume, createContext } from "@lit/context";
import { LitElement, html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import "@material/web/list/list.js";
import "@material/web/list/list-item.js";
import "@material/web/labs/item/item.js";
import "@material/web/icon/icon.js";
import "@material/web/iconbutton/icon-button.js";

declare global {
  interface HTMLElementTagNameMap {
    "<pfx>-appointment-list": PfxAppointmentList;
  }

  namespace Intl {
    class DurationFormat {
      constructor(locales?: string | string[], options?: any);
      format(duration: Record<string, string | undefined>): string;
    }
  }
}

export interface Appointment {
  appointmentId: string;
  patientId: string;
  patientName?: string;
  startTimestamp: string;
  estimatedDuration?: string;
  primaryDisease?: string;
}

export const AppointmentEventType = {
  Selected: "selected-appointment",
  Edit: "edit-appointment",
  Remove: "remove-appointment",
} as const;

export type AppointmentEventType = (typeof AppointmentEventType)[keyof typeof AppointmentEventType];

export class AppointmentEvent extends CustomEvent<{ appointmentId: string; index: number }> {
  constructor(type: AppointmentEventType, appointmentId: string, index: number) {
    super(type, {
      bubbles: true,
      composed: true, // ensures the event will cross shadow dom boundaries
      detail: { appointmentId, index },
    });
  }
}

export const appointmentListContext = createContext<Appointment[]>("appointement-list");

/** 
 * Element to list appointments of patients 
 * 
 * @fires {CustomEvent<{ appointmentId: string; index: number }>} selected-appointment - 
 *  Fired when an appointment is selected
 * @fires {CustomEvent<{ appointmentId: string; index: number }>} edit-appointment - 
 *  Fired when an appointment edit icon is clicked
 * @fires {CustomEvent<{ appointmentId: string; index: number }>} remove-appointment - 
 *  Fired when an appointment remove icon is clicked
 */
@customElement("<pfx>-appointment-list")
export class PfxAppointmentList extends LitElement {
  @consume({ context: appointmentListContext, subscribe: true }) @__important__@
  @property({ attribute: false })
  appointments: Appointment[] = [];

  /** Selected item index in the appointments list */
  @property({ attribute: "selected-item", reflect: true, type: Number })
  selectedItem?: number;

  /** Whether the appointments can be removed */
  @property({ attribute: "can-remove", type: Boolean }) canRemove = false; @__important__@
  /** Whether the appointments can be edited */
  @property({ attribute: "can-edit", type: Boolean }) canEdit: boolean = false; @__important__@

  #emitAppointmentSelected(event: Event, appointmentId: string, index: number) {
    event.stopPropagation();
    this.dispatchEvent(new AppointmentEvent(AppointmentEventType.Selected, appointmentId, index));
  }

  #emitAppointmentEdit(event: Event, appointmentId: string, index: number) {
    event.stopPropagation();
    this.dispatchEvent(new AppointmentEvent(AppointmentEventType.Edit, appointmentId, index));
  }

  #emitAppointmentRemove(event: Event, appointmentId: string, index: number) {
    event.stopPropagation();
    this.dispatchEvent(new AppointmentEvent(AppointmentEventType.Remove, appointmentId, index));
  }

  render() {
    if (this.appointments.length === 0) {
      return html`<div class="empty-list">Žiadne termíny</div>`;
    }

    return html`
      <md-list>
        ${this.appointments.map(
          (appointment, index) => html`
            <md-list-item 
              @click=${(event: Event) => {
                this.selectedItem = index;
                this.#emitAppointmentSelected(event, appointment.appointmentId, index);
              }} 
              type="button"
              ?selected=${this.selectedItem === index}>
              
              <div slot="headline">
                <patient-span patient-id="${appointment.patientId}"> @__important__@
                  ${appointment.patientName || appointment.patientId}
                </patient-span>
                <md-icon>stethoscope</md-icon>
                <disease-span disease-id="${appointment.primaryDisease || ""}"> @__important__@
                  ${appointment.primaryDisease || ""}
                </disease-span>
              </div>
              <div slot="supporting-text">
                  <md-icon>schedule</md-icon><span>${this.#formatDateTime(appointment.startTimestamp)}<span>
                  <md-icon>timelapse</md-icon><span>${this.#formatIsoDuration(appointment.estimatedDuration || "")}<span>
              </div>
              ${
                this.selectedItem === index && this.canEdit
                  ? html`
                      <md-icon-button
                        slot="end"
                        aria-label="Edit appointment"
                        @click=${(event: Event) =>
                          this.#emitAppointmentEdit(event, appointment.appointmentId, index)}
                      >
                        <md-icon>edit</md-icon>
                      </md-icon-button>
                    `
                  : nothing
              } 
              ${
                this.selectedItem === index && this.canRemove
                  ? html`
                      <md-icon-button
                        slot="end"
                        aria-label="Remove appointment"
                        @click=${(event: Event) =>
                          this.#emitAppointmentRemove(event, appointment.appointmentId, index)}
                      >
                        <md-icon>delete</md-icon>
                      </md-icon-button>
                    `
                  : nothing
              }
              <md-icon slot="start">person</md-icon>
            </md-list-item>
          `,
        )}
      </md-list>
    `;
  }

  #formatDateTime(timestamp: string): string {
    const DAY = 24 * 60 * 60 * 1000;
    const YEAR = 365 * DAY;

    const date = new Date(Date.parse(timestamp));
    const now = new Date();
    const delta = date.getTime() - now.getTime();

    if (delta < DAY && date.getDay() === now.getDay()) {
      return `dnes o ${date.toLocaleTimeString("sk", { hour: "numeric", minute: "2-digit" })}`;
    } else if (delta < 2 * DAY && delta > 0) {
      return `zajtra o ${date.toLocaleTimeString("sk", { hour: "numeric", minute: "2-digit" })}`;
    } else if (delta < 0 && Math.abs(delta) < DAY) {
      return `včera o ${date.toLocaleTimeString("sk", { hour: "numeric", minute: "2-digit" })}`;
    } else if (delta < 7 * DAY && delta > 0) {
      return `v ${date.toLocaleDateString("sk", { weekday: "long" })} o ${date.toLocaleTimeString("sk", { hour: "numeric", minute: "2-digit" })}`;
    } else if (delta < 0 && Math.abs(delta) < 7 * DAY) {
      return `minulý ${date.toLocaleDateString("sk", { weekday: "long" })} o ${date.toLocaleTimeString("sk", { hour: "numeric", minute: "2-digit" })}`;
    } else {
      return `${date.toLocaleDateString("sk", {
        year: delta > 0 && delta < YEAR ? undefined : "numeric",
        weekday: "long",
        month: "long",
        day: "numeric",
      })} o ${date.toLocaleTimeString("sk", { hour: "numeric", minute: "2-digit" })}`;
    }
  }

  #formatIsoDuration(iso: string): string {
    const match = iso.match(
      /^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/,
    );
    if (!match) return iso;

    const [, years, months, weeks, days, hours, minutes, seconds] = match;
    return new Intl.DurationFormat("sk", { style: "short" }).format({
      years: years || undefined,
      months: months || undefined,
      weeks: weeks || undefined,
      days: days || undefined,
      hours: hours || undefined,
      minutes: minutes || undefined,
      seconds: seconds || undefined,
    });
  }

  static styles = css`
    :host,
    .empty-list {
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      --md-list-item-leading-icon-color: var(--md-sys-color-primary);
    }

    .empty-list {
      display: flex;
      align-items: center;
      justify-content: center;
      color: color-mix(in srgb, currentColor, transparent 50%);
      font-family: var(--md-sys-typescale-emphasized-title-large-font);
      font-size: var(--md-sys-typescale-emphasized-title-large-size);
      font-weight: var(--md-sys-typescale-emphasized-title-large-weight);
      line-height: var(--md-sys-typescale-emphasized-title-large-line-height);
    }

    [slot="headline"] {
      display: grid;
      grid-template-columns: 1fr 2rem auto;
      align-items: center;
      gap: 0.5rem;
      padding-bottom: 0.5rem;
    }

    [selected] [slot="headline"] {
      font-family: var(--md-sys-typescale-emphasized-body-large-font);
      font-size: var(--md-sys-typescale-emphasized-body-large-size);
      font-weight: var(--md-sys-typescale-emphasized-body-large-weight);
      line-height: var(--md-sys-typescale-emphasized-body-large-line-height);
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

    [selected] {
      background-color: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      --md-icon-color: var(--md-sys-color-on-secondary-container);
    }
  `;
}
```

Všimnite si, že namiesto statického zoznamu termínov sa použijú údaje získané pomocou [Context Community Protocol]-u. Vo vlastnom elemente je použitý  dekorátor `@consume`, zatiaľ čo v ľubovoľnom nadradenom elemente - v tomto prípade v pomocnom elemente `story-appointment-provider` - je použitý dekorátor `@provide` z knižnice [`@lit/context`](https://lit.dev/docs/data/context/). V elemente je tiež umožnené riadiť viditeľnosť tlačidiel _Edit_ a _Remove_, obsluha udalostí vyvolaných stlačením týchto tlačidiel je tiež ponechaná na nadradené elementy. Tým ste dosiahli, že komponent `<<pfx>-appointment-list>` je len jednoduchou vizualizáciou údajov, ich získanie a úpravu ste prenechali na elementy ktoré tento elementy budu používať. To umožňuje jednoduchšie znovu použitie tohto elementu respektíve zámenu vizualizácie údajov iným elementom pokiaľ si to zmenové požiadavky budu vyžadovať. Všimnite si tiež že ste v tele použili elementy `<patient-span>` a `<disease-span>`. V danej situácii sa správajú len ako neznáme elementy - ekvivalent elmentu `<div>`. V prostredí mikrofrontend aplikácie ale ponechávajú možnosť aby tieto elementy dodala integrovaná aplikácia, a napríklad umožnila vhodnejšiu vizualizáciu príslušných informácií. 

 Uložte súbor a v prehliadači otvorte storybook projektu. V ľavom panely storybook zvoľte položku _Appointments/Appointment List -> Default_ a v spodnom panely zvoľte záložku _Interactions_. V panely vidíte zelený indikátor _PASSED_ a všetky verifikácie úspešne overené

![Verifikovaná implementácia komponentu](03-02-interaction-passed.png)

Pridáme daľšie požiedavky - _stories_ - do súboru `${WAC_ROOT}/<pfx>-clinic-office-webc/<pfx>-appointment-list/<pfx>-appointment-list.stories.ts`, tentokrát pre prípad kedy je zoznam termínov prázdny, zvolenie termínu a overenie odoslania udalosti v prípade stlačenia tlačidiel pre úpravu a odstránenie elementu. 

V prvom kroku pridajte dekorátor pre sledovanie udalostí priamo v rozhraní storybook. Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.storybook/decorators/with-event-log.ts` s obsahom: 

```ts
import { LitElement, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { Decorator } from "@storybook/web-components-vite";

@customElement("story-event-log")
class StoryEventLog extends LitElement {
  @property({ attribute: false }) 
  events: string[] = [];
  
  @state() 
  private entries: { type: string; detail: unknown }[] = [];

  #onEvent = (e: Event) => {
    const detail = e instanceof CustomEvent ? e.detail : undefined;
    this.entries = [{ type: e.type, detail }, ...this.entries.slice(0, 4)];
  };

  firstUpdated() {
    for (const name of this.events) {
      this.addEventListener(name, this.#onEvent, true);
    }
  }

  disconnectedCallback() {
    for (const name of this.events) {
      this.removeEventListener(name, this.#onEvent, true);
    }
    super.disconnectedCallback();
  }

  render() {
    return html`
      <slot></slot>
      <pre
        style="margin: 0.75rem 0 0; padding: 0.5rem 0.75rem; font-size: 12px;
               background: var(--md-sys-color-surface-container, #f5f5f5);
               border-radius: 4px; overflow-x: auto;"
      >${this.entries.length
          ? this.entries.map((e) => `${e.type}: ${JSON.stringify(e.detail)}`).join("\n")
          : "Interact with the component to see emitted events..."}</pre>
    `;
  }
}

void StoryEventLog;

export const withEventLog =
  (events: string[]): Decorator =>
  (story) =>html`<story-event-log .events=${events}>${story()}</story-event-log>`;
```

Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/tsconfig.json` pre odstránenie chybových hlásení vo VS Code: 

```json
{
  "compilerOptions": {
    ...
  },
  "include": ["src", "dev"] @__remove__@
  "include": ["src", "dev", ".storybook/decorators"] @__add__@
}

```
Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/src/<pfx>-appointment-list/<pfx>-appointment-list.stories.ts`


```ts
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { expect } from "storybook/test";    @__remove__@
import { within } from "shadow-dom-testing-library";    @__remove__@
import { createContext, provide } from "@lit/context";    @__remove__@
import { expect, fn, userEvent, waitFor } from "storybook/test";    @__add__@
import { deepQuerySelectorAll, within } from "shadow-dom-testing-library";    @__add__@
import { provide } from "@lit/context";   @__add__@
import { appointmentListContext } from "./<pfx>-appointment-list.js";   @__add__@
import { ifDefined } from "lit/directives/if-defined.js";   @__add__@
import { withEventLog } from "../../../.storybook/decorators/with-event-log.js";    @__add__@

import "./<pfx>-appointment-list.js";

const DAY = 24 * 60 * 60 * 1000;

// TODO: odstrániť dočasné deklarácie pre test-first prístup  @__remove__@
const appointmentListContext = createContext<Appointment[]>("appointement-list"); @__remove__@

// TODO: odstrániť dočasné deklarácie pre test-first prístup
interface Appointment {
  ...
}

...

type StoryArgs = {
  appointments: Appointment[];
  selectedItem?: number;    @__add__@
  canEdit?: boolean;    @__add__@
  canRemove?: boolean;    @__add__@
  "selected-appointment": (event: CustomEvent<{ appointmentId: string; index: number }>) => void;   @__add__@
  "edit-appointment": (event: CustomEvent<{ appointmentId: string; index: number }>) => void;   @__add__@
  "remove-appointment": (event: CustomEvent<{ appointmentId: string; index: number }>) => void;   @__add__@
};

const meta = {
  title: "Appointments/Appointment List",
  component: "<pfx>-appointment-list",
  tags: ["autodocs"],
  args: {
    appointments: defaultAppointments,
    canEdit: true,   @__args__@
    canRemove: true,   @__args__@
    "selected-appointment": fn(),   @__args__@
    "edit-appointment": fn(),   @__args__@
    "remove-appointment": fn(),   @__args__@
  } as StoryArgs,
  argTypes: {   @__add__@
    "selected-appointment": { table: { disable: true } }, // do not show in controls table    @__add__@
    "edit-appointment": { table: { disable: true } },   @__add__@
    "remove-appointment": { table: { disable: true } },   @__add__@
  },    @__add__@
  render: (args: StoryArgs) => html`
  <story-appointment-provider .appointments=${args.appointments}>
    <<pfx>-appointment-list></<pfx>-appointment-list> @__remove__@
    <<pfx>-appointment-list   @__add__@
      selected-item=${ifDefined(args.selectedItem)}   @__add__@
      ?can-edit=${args.canEdit}   @__add__@
      ?can-remove=${args.canRemove}   @__add__@
      @selected-appointment=${args["selected-appointment"]}   @__add__@
      @edit-appointment=${args["edit-appointment"]}   @__add__@
      @remove-appointment=${args["remove-appointment"]}   @__add__@
    ></<pfx>-appointment-list>    @__add__@
  </story-appointment-provider>`,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Default: Story = {
  ...
};

export const EmptyList: Story = {     @__add__@
  name: "Empty List",     @__add__@
  args: {     @__add__@
    appointments: [],     @__add__@
  },      @__add__@
  parameters: {     @__add__@
    docs: {     @__add__@
      description: {      @__add__@
        story: `      @__add__@
When the appointment list context contains no appointments,       @__add__@
the component renders the empty-state text 'Žiadne termíny'.`,      @__add__@
      },      @__add__@
    },      @__add__@
  },      @__add__@
  play: async ({ canvasElement }) => {      @__add__@
    await within(canvasElement).findByShadowText("Žiadne termíny");     @__add__@
  },      @__add__@
};      @__add__@

export const SelectedAppointment: Story = {     @__add__@
  name: "Selected Appointment",     @__add__@
  args: {     @__add__@
    selectedItem: 2,      @__add__@
  },      @__add__@
  parameters: {     @__add__@
    docs: {     @__add__@
      description: {      @__add__@
        story: "Highlights the appointment matching the selected-item story argument.",     @__add__@
      },      @__add__@
    },      @__add__@
  },      @__add__@
  play: async ({ canvasElement }) => {      @__add__@
    const items = await waitFor(() => deepQuerySelectorAll(canvasElement, "md-list-item"));     @__add__@

    await expect(items[0]).not.toHaveAttribute("selected");     @__add__@
    await expect(items[2]).toHaveAttribute("selected");     @__add__@
  },      @__add__@
};      @__add__@

export const SelectEvent: Story = {     @__add__@
  name: "Select Event",     @__add__@
  decorators: [withEventLog(["selected-appointment", "edit-appointment", "remove-appointment"])],     @__add__@
  parameters: {     @__add__@
    docs: {     @__add__@
      description: {      @__add__@
        story: `      @__add__@
Clicking an appointment row emits the selected-appointment event      @__add__@
with the appointmentId and index in the detail payload.`,     @__add__@
      },      @__add__@
    },      @__add__@
  },      @__add__@
  play: async ({ canvasElement, args }) => {      @__add__@
    const patientItem = within(     @__add__@
      await waitFor(() => deepQuerySelectorAll(canvasElement, "md-list-item")[0]),      @__add__@
    );      @__add__@
    const item = patientItem.getByShadowRole("listitem");     @__add__@

    await userEvent.click(item);      @__add__@
    await expect(args["selected-appointment"]).toHaveBeenCalledWith(      @__add__@
      expect.objectContaining({     @__add__@
        detail: { appointmentId: defaultAppointments[0].appointmentId, index: 0 },      @__add__@
      }),     @__add__@
    );      @__add__@
  },      @__add__@
};      @__add__@

export const EditAndRemoveAppointment: Story = {      @__add__@
  name: "Edit And Remove Appointment",      @__add__@
  decorators: [withEventLog(["selected-appointment", "edit-appointment", "remove-appointment"])],     @__add__@
  args: {     @__add__@
    selectedItem: 0,      @__add__@
  },      @__add__@
  parameters: {     @__add__@
    docs: {     @__add__@
      description: {      @__add__@
        story:      @__add__@
          "Clicking the edit and remove actions emits their respective events with the selected appointment details.",      @__add__@
      },      @__add__@
    },      @__add__@
  },      @__add__@
  play: async ({ canvasElement, args }) => {      @__add__@
    const appointment = within(     @__add__@
      await waitFor(() => deepQuerySelectorAll(canvasElement, "md-list-item")[0]),      @__add__@
    );      @__add__@
    const editButton = await appointment.findByShadowRole("button", {     @__add__@
      name: "Edit appointment",     @__add__@
    });     @__add__@
    const removeButton = await appointment.findByShadowRole("button", {     @__add__@
      name: "Remove appointment",     @__add__@
    });     @__add__@

    await userEvent.click(editButton);      @__add__@
    await expect(args["edit-appointment"]).toHaveBeenCalledWith(      @__add__@
      expect.objectContaining({     @__add__@
        detail: { appointmentId: defaultAppointments[0].appointmentId, index: 0 },      @__add__@
      }),     @__add__@
    );      @__add__@

    await userEvent.click(removeButton);      @__add__@
    await expect(args["remove-appointment"]).toHaveBeenCalledWith(      @__add__@
      expect.objectContaining({     @__add__@
        detail: { appointmentId: defaultAppointments[0].appointmentId, index: 0 },      @__add__@
      }),     @__add__@
    );      @__add__@
  },      @__add__@
};      @__add__@


```

Po uložení kódu. uvidíte v bočnom panely pod záložkou __Appointments/Appointment List__ nové __stories__ a overiť ich správnosť na záložke _Interactions_. V rozhraní pri zmene vybranej položky vidíte aj zachytené udalosti za zobrazené novým dekorátorom `with-event-log`. V bočnom paney úplne naspodu vidíte tlačidlo _Run tests_, ktoré vykoná všetky testy - funkcie `play` v registrovaných stories a verifikuje ich úspešné vykonanie.

Ako ste si všimli v kóde elementu ste použili aj dokumentačné komentáre v štýle [JSDoc]. Aby sa plne reflektovali v sekcii _docs_ v storybook musíte vykonať niekoľko úprav v konfigurácii projektu. Najprv nainštalujte knižnicu `@custom-elements-manifest/analyzer`: 

```sh
npm i -D "@custom-elements-manifest/analyzer"
```

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/package.json` a vykonajte nasledujúce úpravy

```json
{
  ...
  "customElements": "custom-elements.json", @__add__@
  "sideEffects": true,  @__add__@
  "scripts": {
    ...
    "storybook": "storybook dev -p 6006", @__remove__@
    "build-storybook": "storybook build" @__remove__@
    "analyze": "cem analyze --litelement --globs \"src/**/*.ts\" --exclude \"src/**/*.stories.ts\"", @__add__@
    "storybook": "npm run analyze && storybook dev -p 6006",  @__add__@
    "build-storybook": "npm run analyze && storybook build"  @__add__@
  },
  "peerDependencies": {
    "@lit/context": "^1.0.0", @__add__@
    "@material/web": "^2.0.0",  @__add__@
    "lit": "^3.0.0"
  },
  "devDependencies": {
   ...
  }
}
```

Uvedené úpravy umožňujú generovať [Custom Element Manifest](https://custom-elements-manifest.open-wc.org/) priamo zo zdrojového kódu web komponentov, a následne ich použiť v dokumentácii genrovanej pomocou Storybook. Tiež sme doplnili voľbu `"sideEffects": true,`, ktorá núti konzumentov - najmä balíkovače kódu - aby neoptimalizovali priame volania v štýle `ìmport "@pfx/<pfx>-appointment-list`, ktoré ako vedľajší efekt rregistrujú web komponent v objekte [CustomElementRegistry](https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry) prehliadača. Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.storybook/main.ts` a upravte ho: 

```ts
import { defineMain } from '@storybook/web-components-vite/node';
import path from "node:path"; @__add__@

export default defineMain({
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],
  "framework": "@storybook/web-components-vite" @__remove__@
  features: {   @__add__@
    docgenServer: true,   @__add__@
  },    @__add__@
  framework: {    @__add__@
    name:  "@storybook/web-components-vite",    @__add__@
    options: {    @__add__@
      customElementsManifest: path.resolve(import.meta.dirname, "../custom-elements.json"),   @__add__@
    },    @__add__@
  },      @__add__@
});
```

Uložte všetky súbory, zastavte storybook server a znova ho naštartujte príkazom 

```sh
npm run storybook
```

V projekte sa vytvorí nový súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/custom-elements.json` - manifest definijúci vlastnosti web komponentov poskytovaných projektom. Na stránke storybook servera [http://127.0.0.1:6006/] prejdite v bočnom panely do záložky _Appointments/Appointment List->Docs_. Všimnite si že v opise elementu je obsah [JSDoc] komentárov a pod zobrazením komponentu sú panely s opisom udalostí, atribútov, a vlastností elementu. Ak by sme použili a  zdokumentovali [Web Component Slots](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/slot) pomocou značky `@slot` pribudol by tam panel opisujúci sloty web komponentu. 