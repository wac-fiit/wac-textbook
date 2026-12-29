# Poskytnutie údajov v komponente

V komponente `<pfx>-appointment-list` sa zatiaľ zobrazujú dva pevne zadané termíny, čo neposkytuje veľmi užitočnú funkcionalitu. Zoznam pacientov je potrebné získať z externého zdroja. Aby zostal zoznam komponentov čo najjednoduchší, zatiaľ sa nebude pracovať priamo so získavaním údajov zo servera. Predpokladá sa, že údaje poskytne niektorý z nadradených prvkov dokumentu, čo umožní jednoduchšie opätovné použitie komponentu v rôznych prostrediach. Funkcionalita poskytovania zoznamu pacientov (údaje) sa preto oddelí od zobrazenia zoznamu pacientov (používateľské rozhranie) a použije sa na to [Context Community Protocol] implementovaný knižnicou `@lit/context`. Na lepšie pochopenie uvedených ukážok kódu si preštudujte [dokumentáciu knižnice Lit](https://lit.dev/docs/) a [dokumentáciu k testovaniu v prostredí Storybook](https://storybook.js.org/docs/writing-tests/interaction-testing).

V príkazovom riadku prejdite do priečinka `${WAC_ROOT}/<pfx>-clinic-office-webc` a nainštalujte knižnicu na podporu _Context Community Protocol_ a pomocnú knižnicu na testovanie a verifikáciu [Shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM) v prostredí [Storybook]:

```sh
npm i -D @lit/context shadow-dom-testing-library
```

Technikou [Test Driven Design][tdd] najprv upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/<pfx>-appointment-list/<pfx>-appointment-list.stories.ts`:

```ts
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { LitElement, html } from "lit";   @_add_@
import { customElement, property } from "lit/decorators.js";    @_add_@
import { expect } from "storybook/test";    @_add_@
import { within } from "shadow-dom-testing-library";    @_add_@
import { createContext, provide } from "@lit/context";    @_add_@

import "./<pfx>-appointment-list.js";
import { html } from "lit"; @_remove_@

const DAY = 24 * 60 * 60 * 1000;    @_add_@

// TODO: odstrániť dočasné deklarácie pre test-first prístup    @_add_@
const appointmentListContext = createContext<Appointment[]>("appointement-list");   @_add_@

// TODO: odstrániť dočasné deklarácie pre test-first prístup    @_add_@
interface Appointment {   @_add_@
  appointmentId: string;    @_add_@
  patientId: string;    @_add_@
  patientName?: string;   @_add_@
  startTimestamp: string;   @_add_@
  estimatedDuration?: string;   @_add_@
  primaryDisease?: string;    @_add_@
}

const defaultAppointments: Appointment[] = [    @_add_@
  {   @_add_@
    appointmentId: "pondelok1030",    @_add_@
    patientId: "talisv",    @_add_@
    patientName: "Viktor Talis",    @_add_@
    startTimestamp: new Date(new Date().setHours(10, 30, 0, 0)).toISOString(),    @_add_@
    estimatedDuration: "PT1H00M",   @_add_@
    primaryDisease: "degeneratívna porucha chrbtice",   @_add_@
  },    @_add_@
  {   @_add_@
    appointmentId: "pondelok1130",    @_add_@
    patientId: "oreveck",   @_add_@
    patientName: "Orianna Reveck",    @_add_@
    startTimestamp: new Date(new Date().setHours(11, 30, 0, 0) + 5 * DAY).toISOString(),    @_add_@
    estimatedDuration: "PT1H30M",   @_add_@
    primaryDisease: "zlyhávanie orgánov",   @_add_@
  },    @_add_@
  {   @_add_@
    appointmentId: "pondelok1230",    @_add_@
    patientId: "cheimerdinger",   @_add_@
    patientName: "Cecil Heimerdinger",    @_add_@
    startTimestamp: new Date(new Date().setHours(12, 30, 0, 0) + DAY).toISOString(),    @_add_@
    estimatedDuration: "PT0H30M",   @_add_@
    primaryDisease: "anémia",   @_add_@
  },    @_add_@
  {   @_add_@
    appointmentId: "pondelok1330",    @_add_@
    patientId: "lmaclean",    @_add_@
    patientName: "Lucy	MacLean",   @_add_@
    startTimestamp: new Date(new Date().setHours(8, 30, 0, 0) + 21 * DAY).toISOString(),    @_add_@
    estimatedDuration: "PT3H00M",   @_add_@
    primaryDisease: "choroba z ožiarenia",    @_add_@
  },    @_add_@
];    @_add_@

// helper context provider    @_add_@
@customElement("story-appointment-provider")    @_add_@
class StoryAppointmentProvider extends LitElement {   @_add_@
  @provide({ context: appointmentListContext })   @_add_@
  @property({ attribute: false })   @_add_@
  appointments: Appointment[] = [];   @_add_@

  render() {    @_add_@
    return html`<slot></slot>`;   @_add_@
  }   @_add_@
}

void StoryAppointmentProvider;    @_add_@

type StoryArgs = {    @_add_@
  appointments: Appointment[];    @_add_@
};    @_add_@

const meta = {
  title: "Appointments/Appointment List",
  component: "<pfx>-appointment-list",
  tags: ["autodocs"],
  args: {
    appointments: defaultAppointments,
  },
  render: () => html`<<pfx>-appointment-list></<pfx>-appointment-list>`, @_remove_@
  render: (args: StoryArgs) => html`    @_add_@
  <story-appointment-provider .appointments=${args.appointments}>   @_add_@
    <<pfx>-appointment-list></<pfx>-appointment-list>   @_add_@
  </story-appointment-provider>`,   @_add_@
} satisfies Meta<StoryArgs>; @_add_@
} satisfies Meta<{}>; @_remove_@

export default meta;
type Story = StoryObj<{}>; @_remove_@
type Story = StoryObj<StoryArgs>; @_add_@

export const Default: Story = {
  parameters: {   @_add_@
    docs: {   @_add_@
      description: {    @_add_@
        story: "Displays list of appointments from the appointment-list context.",    @_add_@
      },    @_add_@
    },    @_add_@
  },    @_add_@
  play: async ({ canvasElement }) => {    @_add_@
    const canvas = within(canvasElement); // query accross shadowDOM    @_add_@

    const items = await canvas.findAllByShadowRole("listitem");   @_add_@
    await expect(items).toHaveLength(4);    @_add_@

    const viktor = await canvas.findByShadowText("Viktor Talis");   @_add_@
    expect(viktor).toBeInTheDocument();   @_add_@

    const lucy = await canvas.findByShadowText("Lucy MacLean");   @_add_@
    expect(lucy).toBeInTheDocument();   @_add_@
  },    @_add_@
};
```

Nový kód definuje pomocný vlastný prvok `StoryAppointmentProvider`, ktorého úlohou je poskytovať kontext `appointment-list` so zoznamom pacientov. V samotnom _story_ `Default` bola pridaná funkcia `play`, ktorej úlohou je simulovať interakciu s komponentom (_subject under test_) a overovať jeho očakávaný stav. Všimnite si, že pri overovaní obsahu sa používajú funkcie `findAllByShadowRole` a `findByShadowText`. Tieto funkcie pomáhajú prehľadávať dokument DOM aj cez hranice [Shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM) a zároveň overovať funkcionalitu z pohľadu používateľa (obsah, roly [ARIA](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA)), nie z pohľadu vývojára.

Vykonajte príkaz `npm run storybook` a v prehliadači zvoľte v ľavom paneli Storybook položku _Appointments/Appointment List -> Default_. V spodnom paneli zvoľte záložku _Interactions_, v ktorej uvidíte chybové hlásenie. Očakávané správanie je definované, ale implementácia ho zatiaľ nespĺňa.

![Chybná implementácia komponentu](03-01-interaction-error.png)

Teraz upravte zdrojový kód tak, aby spĺňal očakávané správanie. Zatiaľ kvôli zjednodušeniu opustite techniku [Test Driven Design][tdd] a implementujte aj ovládacie prvky na úpravu a odstránenie jednotlivých položiek zoznamu, ako aj osobitné správanie v prípade prázdneho zoznamu. Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/<pfx>-appointment-list/<pfx>-appointment-list.ts` a nahraďte celý jeho obsah:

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
  @consume({ context: appointmentListContext, subscribe: true }) @_important_@
  @property({ attribute: false })
  appointments: Appointment[] = [];

  /** Selected item index in the appointments list */
  @property({ attribute: "selected-item", reflect: true, type: Number })
  selectedItem?: number;

  /** Whether the appointments can be removed */
  @property({ attribute: "can-remove", type: Boolean }) canRemove = false; @_important_@
  /** Whether the appointments can be edited */
  @property({ attribute: "can-edit", type: Boolean }) canEdit: boolean = false; @_important_@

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
                <patient-span patient-id="${appointment.patientId}"> @_important_@
                  ${appointment.patientName || appointment.patientId}
                </patient-span>
                <md-icon>stethoscope</md-icon>
                <disease-span disease-id="${appointment.primaryDisease || ""}"> @_important_@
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

Všimnite si, že namiesto statického zoznamu termínov sa používajú údaje získané prostredníctvom protokolu [Context Community Protocol]. Vo vlastnom prvku sa používa dekorátor `@consume`, zatiaľ čo v ľubovoľnom nadradenom prvku – v tomto prípade v pomocnom prvku `story-appointment-provider` – sa používa dekorátor `@provide` z knižnice [`@lit/context`](https://lit.dev/docs/data/context/). V prvku možno tiež riadiť viditeľnosť tlačidiel _Edit_ a _Remove_. Obsluha udalostí vyvolaných stlačením týchto tlačidiel je ponechaná nadradeným prvkom. Komponent `<<pfx>-appointment-list>` je tak iba jednoduchou vizualizáciou údajov; ich získanie a úprava sú prenechané prvkom, ktoré tento prvok používajú. To umožňuje jednoduchšie opätovné použitie prvku alebo nahradenie vizualizácie údajov iným prvkom, ak si to vyžadujú zmenové požiadavky. Všimnite si tiež, že v tele boli použité prvky `<patient-span>` a `<disease-span>`. V danej situácii sa správajú iba ako neznáme prvky – ekvivalent prvku `<div>`. V prostredí mikrofrontendovej aplikácie však ponechávajú možnosť, aby tieto prvky dodala integrovaná aplikácia a umožnila napríklad vhodnejšiu vizualizáciu príslušných informácií.

Uložte súbor a v prehliadači otvorte Storybook projektu. V ľavom paneli Storybook zvoľte položku _Appointments/Appointment List -> Default_ a v spodnom paneli zvoľte záložku _Interactions_. V paneli vidíte zelený indikátor _PASSED_ a všetky overenia boli úspešné.

![Verifikovaná implementácia komponentu](03-02-interaction-passed.png)

Do súboru `${WAC_ROOT}/<pfx>-clinic-office-webc/<pfx>-appointment-list/<pfx>-appointment-list.stories.ts` pridajte ďalšie požiadavky – _stories_ – pre prípad, keď je zoznam termínov prázdny, pre zvolenie termínu a na overenie odoslania udalosti pri stlačení tlačidiel na úpravu a odstránenie prvku.

V prvom kroku pridajte dekorátor na sledovanie udalostí priamo v rozhraní Storybook. Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.storybook/decorators/with-event-log.ts` s obsahom:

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

Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/tsconfig.json`, aby sa odstránili chybové hlásenia vo VS Code:

```json
{
  "compilerOptions": {
    ...
  },
  "include": ["src", "dev"] @_remove_@
  "include": ["src", "dev", ".storybook/decorators"] @_add_@
}

```
Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/src/<pfx>-appointment-list/<pfx>-appointment-list.stories.ts`:


```ts
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { LitElement, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { expect } from "storybook/test";    @_remove_@
import { within } from "shadow-dom-testing-library";    @_remove_@
import { createContext, provide } from "@lit/context";    @_remove_@
import { expect, fn, userEvent, waitFor } from "storybook/test";    @_add_@
import { deepQuerySelectorAll, within } from "shadow-dom-testing-library";    @_add_@
import { provide } from "@lit/context";   @_add_@
import { appointmentListContext } from "./<pfx>-appointment-list.js";   @_add_@
import { ifDefined } from "lit/directives/if-defined.js";   @_add_@
import { withEventLog } from "../../../.storybook/decorators/with-event-log.js";    @_add_@

import "./<pfx>-appointment-list.js";

const DAY = 24 * 60 * 60 * 1000;

// TODO: odstrániť dočasné deklarácie pre test-first prístup  @_remove_@
const appointmentListContext = createContext<Appointment[]>("appointement-list"); @_remove_@

// TODO: odstrániť dočasné deklarácie pre test-first prístup
interface Appointment {
  ...
}

...

type StoryArgs = {
  appointments: Appointment[];
  selectedItem?: number;    @_add_@
  canEdit?: boolean;    @_add_@
  canRemove?: boolean;    @_add_@
  "selected-appointment": (event: CustomEvent<{ appointmentId: string; index: number }>) => void;   @_add_@
  "edit-appointment": (event: CustomEvent<{ appointmentId: string; index: number }>) => void;   @_add_@
  "remove-appointment": (event: CustomEvent<{ appointmentId: string; index: number }>) => void;   @_add_@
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
  argTypes: {   @_add_@
    "selected-appointment": { table: { disable: true } }, // do not show in controls table    @_add_@
    "edit-appointment": { table: { disable: true } },   @_add_@
    "remove-appointment": { table: { disable: true } },   @_add_@
  },    @_add_@
  render: (args: StoryArgs) => html`
  <story-appointment-provider .appointments=${args.appointments}>
    <<pfx>-appointment-list></<pfx>-appointment-list> @_remove_@
    <<pfx>-appointment-list   @_add_@
      selected-item=${ifDefined(args.selectedItem)}   @_add_@
      ?can-edit=${args.canEdit}   @_add_@
      ?can-remove=${args.canRemove}   @_add_@
      @selected-appointment=${args["selected-appointment"]}   @_add_@
      @edit-appointment=${args["edit-appointment"]}   @_add_@
      @remove-appointment=${args["remove-appointment"]}   @_add_@
    ></<pfx>-appointment-list>    @_add_@
  </story-appointment-provider>`,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Default: Story = {
  ...
};

export const EmptyList: Story = {     @_add_@
  name: "Empty List",     @_add_@
  args: {     @_add_@
    appointments: [],     @_add_@
  },      @_add_@
  parameters: {     @_add_@
    docs: {     @_add_@
      description: {      @_add_@
        story: `      @_add_@
When the appointment list context contains no appointments,       @_add_@
the component renders the empty-state text 'Žiadne termíny'.`,      @_add_@
      },      @_add_@
    },      @_add_@
  },      @_add_@
  play: async ({ canvasElement }) => {      @_add_@
    await within(canvasElement).findByShadowText("Žiadne termíny");     @_add_@
  },      @_add_@
};      @_add_@

export const SelectedAppointment: Story = {     @_add_@
  name: "Selected Appointment",     @_add_@
  args: {     @_add_@
    selectedItem: 2,      @_add_@
  },      @_add_@
  parameters: {     @_add_@
    docs: {     @_add_@
      description: {      @_add_@
        story: "Highlights the appointment matching the selected-item story argument.",     @_add_@
      },      @_add_@
    },      @_add_@
  },      @_add_@
  play: async ({ canvasElement }) => {      @_add_@
    const items = await waitFor(() => deepQuerySelectorAll(canvasElement, "md-list-item"));     @_add_@

    await expect(items[0]).not.toHaveAttribute("selected");     @_add_@
    await expect(items[2]).toHaveAttribute("selected");     @_add_@
  },      @_add_@
};      @_add_@

export const SelectEvent: Story = {     @_add_@
  name: "Select Event",     @_add_@
  decorators: [withEventLog(["selected-appointment", "edit-appointment", "remove-appointment"])],     @_add_@
  parameters: {     @_add_@
    docs: {     @_add_@
      description: {      @_add_@
        story: `      @_add_@
Clicking an appointment row emits the selected-appointment event      @_add_@
with the appointmentId and index in the detail payload.`,     @_add_@
      },      @_add_@
    },      @_add_@
  },      @_add_@
  play: async ({ canvasElement, args }) => {      @_add_@
    const patientItem = within(     @_add_@
      await waitFor(() => deepQuerySelectorAll(canvasElement, "md-list-item")[0]),      @_add_@
    );      @_add_@
    const item = patientItem.getByShadowRole("listitem");     @_add_@

    await userEvent.click(item);      @_add_@
    await expect(args["selected-appointment"]).toHaveBeenCalledWith(      @_add_@
      expect.objectContaining({     @_add_@
        detail: { appointmentId: defaultAppointments[0].appointmentId, index: 0 },      @_add_@
      }),     @_add_@
    );      @_add_@
  },      @_add_@
};      @_add_@

export const EditAndRemoveAppointment: Story = {      @_add_@
  name: "Edit And Remove Appointment",      @_add_@
  decorators: [withEventLog(["selected-appointment", "edit-appointment", "remove-appointment"])],     @_add_@
  args: {     @_add_@
    selectedItem: 0,      @_add_@
  },      @_add_@
  parameters: {     @_add_@
    docs: {     @_add_@
      description: {      @_add_@
        story:      @_add_@
          "Clicking the edit and remove actions emits their respective events with the selected appointment details.",      @_add_@
      },      @_add_@
    },      @_add_@
  },      @_add_@
  play: async ({ canvasElement, args }) => {      @_add_@
    const appointment = within(     @_add_@
      await waitFor(() => deepQuerySelectorAll(canvasElement, "md-list-item")[0]),      @_add_@
    );      @_add_@
    const editButton = await appointment.findByShadowRole("button", {     @_add_@
      name: "Edit appointment",     @_add_@
    });     @_add_@
    const removeButton = await appointment.findByShadowRole("button", {     @_add_@
      name: "Remove appointment",     @_add_@
    });     @_add_@

    await userEvent.click(editButton);      @_add_@
    await expect(args["edit-appointment"]).toHaveBeenCalledWith(      @_add_@
      expect.objectContaining({     @_add_@
        detail: { appointmentId: defaultAppointments[0].appointmentId, index: 0 },      @_add_@
      }),     @_add_@
    );      @_add_@

    await userEvent.click(removeButton);      @_add_@
    await expect(args["remove-appointment"]).toHaveBeenCalledWith(      @_add_@
      expect.objectContaining({     @_add_@
        detail: { appointmentId: defaultAppointments[0].appointmentId, index: 0 },      @_add_@
      }),     @_add_@
    );      @_add_@
  },      @_add_@
};      @_add_@


```

Po uložení kódu uvidíte v bočnom paneli pod záložkou __Appointments/Appointment List__ nové _stories_. Ich správnosť môžete overiť na záložke _Interactions_. Pri zmene vybranej položky v rozhraní vidíte aj udalosti zachytené a zobrazené novým dekorátorom `with-event-log`. Úplne naspodu bočného panela sa nachádza tlačidlo _Run tests_, ktoré vykoná všetky testy – funkcie `play` v registrovaných _stories_ – a overí ich úspešné vykonanie.

Ako ste si všimli, v kóde prvku boli použité aj dokumentačné komentáre v štýle [JSDoc]. Aby sa úplne premietli do sekcie _Docs_ v Storybooku, musíte vykonať niekoľko úprav konfigurácie projektu. Najprv nainštalujte knižnicu `@custom-elements-manifest/analyzer`:

```sh
npm i -D "@custom-elements-manifest/analyzer"
```

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/package.json` a vykonajte nasledujúce úpravy:

```json
{
  ...
  "customElements": "custom-elements.json", @_add_@
  "sideEffects": true,  @_add_@
  "scripts": {
    ...
    "storybook": "storybook dev -p 6006", @_remove_@
    "build-storybook": "storybook build" @_remove_@
    "analyze": "cem analyze --litelement --globs \"src/**/*.ts\" --exclude \"src/**/*.stories.ts\"", @_add_@
    "storybook": "npm run analyze && storybook dev -p 6006",  @_add_@
    "build-storybook": "npm run analyze && storybook build"  @_add_@
  },
  "peerDependencies": {
    "@lit/context": "^1.0.0", @_add_@
    "@material/web": "^2.0.0",  @_add_@
    "lit": "^3.0.0"
  },
  "devDependencies": {
   ...
  }
}
```

Uvedené úpravy umožňujú generovať [Custom Element Manifest](https://custom-elements-manifest.open-wc.org/) priamo zo zdrojového kódu webových komponentov a následne ho použiť v dokumentácii generovanej pomocou Storybooku. Bola doplnená aj voľba `"sideEffects": true`, ktorá núti konzumentov – najmä nástroje na zostavovanie balíkov – neoptimalizovať priame volania v štýle `import "@pfx/<pfx>-appointment-list";`, ktoré ako vedľajší efekt registrujú webový komponent v objekte [CustomElementRegistry](https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry) prehliadača. Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.storybook/main.ts` a upravte ho:

```ts
import { defineMain } from '@storybook/web-components-vite/node';
import path from "node:path"; @_add_@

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
  "framework": "@storybook/web-components-vite" @_remove_@
  features: {   @_add_@
    docgenServer: true,   @_add_@
  },    @_add_@
  framework: {    @_add_@
    name:  "@storybook/web-components-vite",    @_add_@
    options: {    @_add_@
      customElementsManifest: path.resolve(import.meta.dirname, "../custom-elements.json"),   @_add_@
    },    @_add_@
  },      @_add_@
});
```

Uložte všetky súbory, zastavte server Storybook a znova ho spustite príkazom:

```sh
npm run storybook
```

V projekte sa vytvorí nový súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/custom-elements.json` – manifest definujúci vlastnosti webových komponentov poskytovaných projektom. Na stránke servera Storybook [http://localhost:6006/] prejdite v bočnom paneli do záložky _Appointments/Appointment List -> Docs_. Všimnite si, že opis prvku obsahuje údaje z komentárov [JSDoc] a pod zobrazením komponentu sú panely s opisom udalostí, atribútov a vlastností prvku. Ak by ste použili a zdokumentovali [Web Component Slots](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/slot) pomocou značky `@slot`, pribudol by panel opisujúci sloty webového komponentu.
