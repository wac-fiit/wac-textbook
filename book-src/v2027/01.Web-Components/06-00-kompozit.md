# Kompozitný komponent Office Workbench

V tejto časti vytvoríte kompozitný webový komponent, ktorý prepojí Appointments API s vizualizáciou termínov a zároveň využije inú funkcionalitu dodanú mikrofrontendovou platformou. Pri vytváraní komponentu `<pfx>-appointment-list` ste použili prvky `patient-span` a `disease-span`, pri ktorých sa predpokladá, že môžu byť počas behu aplikácie dodané ako webové komponenty. V tejto časti použijete vlastnosti mikrofrontendovej platformy [Polyfea], ktorá bola vytvorená na účely tohto predmetu a ktorá konfiguruje mikrofrontendovú aplikáciu využívajúcu nasadenie jednotlivých funkcionalít pomocou systému Kubernetes.

## Kompozitný prvok

Vytvorte priečinok `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/` a v ňom súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.stories.ts` s vizualizáciou nového prvku v Storybooku:

```ts
import { html } from "lit";
import { expect, waitFor } from "storybook/test";
import { deepQuerySelectorAll } from "shadow-dom-testing-library";
import "./<pfx>-office-workbench.js";
import type { Meta, StoryObj } from "@storybook/web-components-vite";

type StoryArgs = {}

const meta ={
  title: "Clinic/Office Workbench",
  component: "<pfx>-office-workbench",
  tags: ["autodocs"],
  render: () => html`
    <<pfx>-office-workbench></<pfx>-office-workbench>
  `,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: `
Displays list of appointments from the appointment-list context 
and patient and disease details using elements provided exterrnally
        `,
      },
    },
  },
  play: async ({ canvasElement }) => {
    await waitFor(() => {
      expect(deepQuerySelectorAll(canvasElement, "md-list-item")).toHaveLength(4);
    });
  },
};
```

Teraz vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.ts`:

```ts
import { LitElement, unsafeCSS } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { html } from "lit";
import { AppointmentEvent, AppointmentEventType } from "../<pfx>-appointment-list";
import "@material/web/labs/card/outlined-card.js";
import "@material/web/divider/divider.js";
import "@material/web/icon/icon.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { AppointmentsApiController } from "../../controllers/appointments-api-controller";

import styles from "./<pfx>-office-workbench.css?inline";  @_important_@

@customElement("<pfx>-office-workbench")
export class PfxOfficeWorkbench extends LitElement {
  static styles = unsafeCSS(styles);  @_important_@

  @property({ type: String, attribute: "api-endpoint" })
  apiEndpoint: string = "./<pfx>-api";

  @property({ type: String, attribute: "clinical-office-id" })
  clinicOfficeId: string = "default";

  @state()
  private selectedAppointmentIndex: number | undefined = undefined;
  

  get #selectedAppointment() {
    return this.selectedAppointmentIndex === undefined
      ? undefined
      : this.#apointmentController.appointments[this.selectedAppointmentIndex];
  }

  #apointmentController = new AppointmentsApiController(this, () => ({  @_important_@
    clinicOfficeId: this.clinicOfficeId,  @_important_@
    appointmentBaseUrl: this.apiEndpoint,  @_important_@
  }));  @_important_@

  constructor() {
    super();
    this.addEventListener(AppointmentEventType.Selected, (event: Event) => { @_important_@
      const appointmentEvent = event as AppointmentEvent;
      this.selectedAppointmentIndex = appointmentEvent.detail.index;
    });
  }

  render() {
    return this.#apointmentController.loading
      ? html`<div id="list-loading">Načítavam termíny...</div>`
      : this.#apointmentController.error
        ? html`<div id="list-error">
            Chyba pri načítavaní zoznamu pacientov: ${this.#apointmentController.error}
          </div>`
        : html`
            ${
              this.selectedAppointmentIndex === undefined
                ? html`<div id="no-selection">Vyberte pacienta zo zoznamu</div>`
                : html`
                    <md-outlined-card id="patient-card">
                      <polyfea-context  @_important_@
                        id="patient-details"
                        context-name="patient-details"
                        take="1"
                        extra-patient-id=${ifDefined(this.#selectedAppointment?.patientId)}
                      >
                        <div id="fallback-patient-details">
                          Pacient: ${this.#selectedAppointment?.patientId}
                        </div>
                      </polyfea-context>
                    </md-outlined-card>
                    <md-outlined-card id="disease-card">
                      <polyfea-context  @_important_@
                        id="disease-card"
                        context-name="${this.#normalizeContextName(
                          this.#selectedAppointment?.primaryDisease || "generic",
                        )}-workbench"
                        take="1"
                        extra-patient-id=${ifDefined(this.#selectedAppointment?.patientId)}
                        extra-patient-disease=${ifDefined(
                          this.#selectedAppointment?.primaryDisease,
                        )}
                      >
                        <div id="fallback-disease-details">
                          Pre chorobu "${this.#selectedAppointment?.primaryDisease}" zatiaľ nebola
                          vytvorená žiadna karta.
                        </div>
                      </polyfea-context>
                    </md-outlined-card>
                  `
            }

            <md-outlined-card id="appointments-card" ?selected=${this.selectedAppointmentIndex !== undefined}>
              <div class="card-header">
                <div class="card-title">Zoznam objednaných pacientov</div>
              </div>
              <md-divider></md-divider>
              <div id="appointment-list-wrapper">
                <<pfx>-appointment-list  @_important_@
                  selected-item=${ifDefined(this.selectedAppointmentIndex)}
                  can-edit
                  can-remove
                ></<pfx>-appointment-list>
              </div>
            </md-outlined-card>
          `;
  }

  #normalizeContextName(input: string) {
    return input
      .normalize("NFKD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
}

```

Všimnite si, že sa v tomto prípade použijú štýly CSS z externého súboru. Venujte pozornosť aj integrácii existujúceho komponentu `<pfx>-appointment-list` a triedy `AppointmentsApiController`. Teraz vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.css`:

```css
:host {
  display: grid;
  grid-template-rows: minmax(3rem, 10rem) 1fr;
  grid-template-columns: minmax(15rem, 30rem) 1fr;
  grid-template-areas:
    "appointments patient"
    "appointments disease";
  gap: 0.5rem;
}

#appointments-card {
  grid-area: appointments;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  overflow: hidden;
}

#patient-card {
  grid-area: patient;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
}

#disease-card {
  grid-area: disease;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
}

.card-header {
  display: flex;
  box-sizing: border-box;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  font-family: var(--md-sys-typescale-title-large-font);
  font-size: var(--md-sys-typescale-title-large-size);
  font-weight: var(--md-sys-typescale-title-large-weight);
  line-height: var(--md-sys-typescale-title-large-line-height);
  color: color-mix(in srgb, currentColor, transparent 30%);
}

#appointment-list-wrapper {
  flex: 1;
  overflow-y: auto;
}

#list-error,
#list-loading {
  grid-column: 1 / span 2;
  grid-row: 1 / span 2;
  font-style: italic;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  color: color-mix(in srgb, currentColor, transparent 70%);
}

#list-error {
  color: var(--md-sys-color-error);
}

#fallback-patient-details,
#fallback-disease-details {
  margin: auto;
  padding: 1rem;
  font-weight: bold;
  text-align: center;
}

polyfea-context {
  display: contents;
}

 #no-selection {
    display: block;
    grid-row: 1 / span 2;
    grid-column: 2;
    margin: auto;
    padding: 1rem;
    text-align: center;
  }
```

Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/index.ts` s obsahom:

```ts
export * from "./<pfx>-office-workbench.js";
```

Uložte všetky súbory a v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte príkaz:

```sh
npm run storybook
```

V ľavom navigačnom paneli otvorte záložku _Clinic -> Office Workbench -> Default_ a v zozname objednávok zvoľte niektorú z načítaných objednávok. Mali by ste vidieť rozhranie podobné tomuto obrázku:

![Office Workbench](06-01-office-workbench.png)

Samotný zoznam objednávok sa načítava pomocou knižnice [MSW], ktorú ste do projektu pridali v predchádzajúcej kapitole.

## Responsive design

V hornom ovládacom paneli [Storybook] stlačte tlačidlo _Change viewport_ a prepnite zobrazenie do režimu _Large mobile_:

![Tlačidlo Change Viewport](06-02-change-viewport.png)

Po tejto voľbe sa zobrazenie v Storybooku prepne do režimu zodpovedajúceho zobrazeniu na väčšom mobilnom telefóne. Ako môžete vidieť, zobrazenie pôsobí deformovane a nečitateľne. V duchu konceptov [Responsive Design](https://www.figma.com/resource-library/responsive-website-design/) a [Mobile first](https://www.figma.com/resource-library/mobile-first-design/) upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.ts`:
```ts
import { LitElement, unsafeCSS } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { html } from "lit";
import { AppointmentEvent, AppointmentEventType } from "../<pfx>-appointment-list";
import "@material/web/labs/card/outlined-card.js";
import "@material/web/divider/divider.js";
import "@material/web/icon/icon.js";
import "@material/web/iconbutton/outlined-icon-button.js"; @_add_@
import "@material/web/progress/circular-progress.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { AppointmentsApiController } from "../../controllers/appointments-api-controller";

import styles from "./<pfx>-office-workbench.css?inline";

@customElement("<pfx>-office-workbench")
export class PfxOfficeWorkbench extends LitElement {
  ...
  render() {
    return this.#apointmentController.loading
      ? html`<div id="list-loading">Načítavam termíny...</div>`
      : this.#apointmentController.error
        ? html`<div id="list-error">
            Chyba pri načítavaní zoznamu pacientov: ${this.#apointmentController.error}
          </div>`
        : html`
            ${
              this.selectedAppointmentIndex === undefined
                ? html`<div id="no-selection">Vyberte pacienta zo zoznamu</div>`
                : html`
                    <md-outlined-card id="patient-card">
                      ...
                    </md-outlined-card>
                    <md-outlined-card id="disease-card">
                      ...
                    </md-outlined-card>
                  `
            }            
            <md-outlined-icon-button ?selected=${this.selectedAppointmentIndex!==undefined}     @_add_@
              id="unselect"     @_add_@
              @click=${() => (this.selectedAppointmentIndex = undefined)}       @_add_@
            >       @_add_@
              <md-icon>close</md-icon>      @_add_@
            </md-outlined-icon-button>      @_add_@

            <md-outlined-card id="appointments-card" ?selected=${this.selectedAppointmentIndex !== undefined}>
             ...
            </md-outlined-card>
          `;
  }
  ...
}
```

a nahraďte obsah súboru `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.css` obsahom optimalizovaným pre mobilné zariadenia:

```css
/* mobile first layout */
:host {
  display: grid;
  grid-template-rows: minmax(3rem, 10rem) 1fr;
  grid-template-columns: 1fr;
  grid-template-areas:
    "patient"
    "disease";
  gap: 0.5rem;
  position: relative;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
}

#no-selection {
  display: none; /* hide on mobile - using list if nothing selected */
}

#appointments-card {
  grid-area: 1 / 1 / -1 / -1; /* whole grid if nothing selected */
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  overflow: hidden;
}

#appointments-card[selected] {
  display: none;
}
#patient-card {
  grid-area: patient;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
}

#disease-card {
  grid-area: disease;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
}

#unselect {
  display: none; /* hide by default, shown on mobile when needed */
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 1;
}

#unselect[selected] {
  display: block;
}

.card-header {
  display: flex;
  box-sizing: border-box;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  font-family: var(--md-sys-typescale-title-large-font);
  font-size: var(--md-sys-typescale-title-large-size);
  font-weight: var(--md-sys-typescale-title-large-weight);
  line-height: var(--md-sys-typescale-title-large-line-height);
  color: color-mix(in srgb, currentColor, transparent 30%);
}

#appointment-list-wrapper {
  flex: 1;
  overflow-y: auto;
}

#list-error,
#list-loading {
  grid-column: 1 / span 2;
  grid-row: 1 / span 2;
  font-style: italic;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  color: color-mix(in srgb, currentColor, transparent 70%);
}

#list-error {
  color: var(--md-sys-color-error);
}

#fallback-patient-details,
#fallback-disease-details {
  margin: auto;
  padding: 1rem;
  font-weight: bold;
  text-align: center;
}

polyfea-context {
  display: contents;
}
```

Overte funkcionalitu používateľského rozhrania v Storybooku. V tomto prípade už rozhranie nepôsobí „stlačeno“ a zlepšila sa čitateľnosť informácií. Pri zložitejších rozhraniach môžu byť zmeny v implementácii zásadnejšie, preto sa odporúča začínať návrh a implementáciu s prihliadnutím na zariadenia s najväčšími obmedzeniami v rámci požiadaviek cieľovej skupiny používateľov. V Storybooku opäť stlačte tlačidlo _Change viewport_ a zvoľte možnosť _Reset viewport_. Hoci je rozhranie stále funkčné, tentoraz pôsobí príliš „rozťahane“. Doplňte na koniec súboru `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.css` nasledujúci obsah:

```css
...
/**         @_add_@
 * Responsive layout for larger screens         @_add_@
 */         @_add_@
@media (min-width: 600px) {         @_add_@
  :host {           @_add_@
    grid-template-rows: minmax(3rem, 10rem) 1fr;            @_add_@
    grid-template-columns: minmax(15rem, 30rem) 1fr;            @_add_@
    grid-template-areas:            @_add_@
      "appointments patient"            @_add_@
      "appointments disease";           @_add_@
    gap: 0.5rem;            @_add_@
  }         @_add_@
            @_add_@
  #appointments-card {          @_add_@
    grid-area: appointments;            @_add_@
  }         @_add_@
            @_add_@
  #appointments-card[selected] {            @_add_@
    display: flex;          @_add_@
  }         @_add_@
            @_add_@
  #no-selection {           @_add_@
    display: block;         @_add_@
    grid-row: 1 / span 2;           @_add_@
    grid-column: 2;         @_add_@
    margin: auto;           @_add_@
    padding: 1rem;          @_add_@
    text-align: center;         @_add_@
  }         @_add_@
            @_add_@
  #unselect, #unselect[selected] {          @_add_@
    display: none;          @_add_@
  }         @_add_@
}           @_add_@
```

V tomto kóde ste na základe [Media Query](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Media_queries/Using) zmenili rozloženie a spôsob zobrazenia jednotlivých prvkov používateľského rozhrania. Týmto spôsobom môžete upraviť používateľské rozhranie pre rôzne situácie, v ktorých sa majú zobrazovať informácie aplikácie (veľké obrazovky, tlač, mobilné zariadenia a podobne).

## Dialóg na úpravu termínov

Doteraz implementovaný kód zabezpečuje zobrazenie existujúcich termínov. Na ich úpravu a vytváranie je potrebný prvok rozhrania, ktorý umožní jednotlivé termíny upravovať. Vytvorte na tento účel nový webový komponent.

Vytvorte priečinok `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-appointment-dialog` a v ňom súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-appointment-dialog/<pfx>-appointment-dialog.ts`:

```ts
import { LitElement, css, html, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { MdDialog } from "@material/web/dialog/dialog.js";
import type { MdOutlinedTextField } from "@material/web/textfield/outlined-text-field.js";
import "@material/web/dialog/dialog.js";
import "@material/web/field/outlined-field.js";
import "@material/web/textfield/outlined-text-field.js";
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import "@material/web/select/outlined-select.js";
import "@material/web/select/select-option.js";
import type { MdOutlinedSelect } from "@material/web/select/outlined-select.js";
import type { Appointment } from "../../controllers/appointments-api-controller";
import { AsyncEvent } from "../../async-event";

/** 
 * Modal dialog for editing or creating office appointments
 * 
 * @fires dialog-closed - when dialog is closed for any reason
 * @fires {AsyncEvent<Appointment>} async-save-appointment - when an attempt to save the appointment is made
 */
@customElement("<pfx>-appointment-dialog")
export class PfxAppointmentDialog extends LitElement {

  static readonly ClosedEvent = "dialog-closed";
  static readonly AsyncSaveEvent = "async-save-appointment";

  /**
   * Indicates and controls whether the dialog is open
   */
  @property({ type: Boolean, reflect: true }) open = false;
  /**
   * The appointment to be edited. If not provided, the dialog will create a new appointment.
   */
  @property({ attribute: false }) appointment?: Appointment;

  @state() private draft: Appointment = {
    appointmentId: "",
    patientId: "",
    patientName: "",
    startTimestamp: new Date().toISOString(),
  };
  @state() private initialSnapshot = "";
  @state() private saving = false;
  @state() private apiError = "";
  @state() private dateFocused = false;
  @state() private dateError = "";
  @state() private durationMinutes = 0;

  @query("md-dialog") private dialogEl!: MdDialog;
  @query("#appointment-form") private formEl!: HTMLFormElement;

  protected willUpdate(changed: Map<string, unknown>) {
    // create working copy and initial snapshot on open
    if ((changed.has("open") || changed.has("appointment")) && this.open) {
      this.initialSnapshot = JSON.stringify(this.appointment ?? {});
      this.draft = JSON.parse(this.initialSnapshot);
      this.durationMinutes = this.#isoDurationToMinutes(this.draft.estimatedDuration ?? "PT0M");

      this.apiError = "";
      this.saving = false;
    }
  }

  get #isDirty(): boolean {
    return JSON.stringify(this.draft) !== this.initialSnapshot;
  }

  #handleInput(field: keyof Appointment, e: Event) {
    const input = e.target as MdOutlinedTextField;
    input.setCustomValidity("");
    this.draft = { ...this.draft, [field]: input.value };
  }

  private validateForm(): boolean {
    const dateInput = this.formEl.querySelector<HTMLInputElement>('input[name="startTimestamp"]')!;
    this.dateError = dateInput.checkValidity() ? "" : dateInput.validationMessage;

    const mdControls = Array.from(
      this.formEl.querySelectorAll<MdOutlinedTextField | MdOutlinedSelect>(
        "md-outlined-text-field, md-outlined-select",
      ),
    );
    const mdValid = mdControls.every((el) => el.reportValidity());

    return !this.dateError && mdValid;
  }

  async #handleSubmit(e: SubmitEvent) { @_important_@
    e.preventDefault();
    if (this.saving) return;

    if (!this.validateForm()) return;

    // no storing if no changes
    if (!this.#isDirty) {
      this.dialogEl.close();
      return;
    }

    const event = new AsyncEvent(PfxAppointmentDialog.AsyncSaveEvent, { ...this.draft }); @_important_@
    this.dispatchEvent(event); @_important_@

    // no async tasks attached by any listener
    if (!event.getPending()) {
      if (!event.defaultPrevented) {
        this.dialogEl.close();
      }
      return;
    }

    this.saving = true;
    this.apiError = "";

    try {
      await event.getPending();
      if (this.isConnected) {
        this.dialogEl.close();
      }
    } catch (err) {
      this.apiError = err instanceof Error ? err.message : "Nepodarilo sa uložiť zmeny.";
    } finally {
      this.saving = false;
    }
  }

  #handleCancel(e: Event) {
    // crosscheck if there are unsaved changes before closing by Esc or clicking outside the dialog
    if (this.saving || (this.#isDirty && !window.confirm("Zahodiť neuložené zmeny?"))) {
      e.preventDefault();
    }
    this.open = false;
    this.dialogEl.close();
  }


  render() {
    return html`
      <md-dialog
        ?open=${this.open}
        @cancel=${this.#handleCancel}
        @closed=${() => {
          this.open = false;
          this.dispatchEvent(new CustomEvent(PfxAppointmentDialog.ClosedEvent))} // not composed event - we have to reemit it
        }
      >
        <div slot="headline">${this.appointment ? "Upraviť termín" : "Nový termín"}</div>

        <form autofocus id="appointment-form" slot="content" novalidate @submit=${this.#handleSubmit} tabindex="-1">
            <polyfea-context context-name="patient-picker-field" extra-value=${this.draft.patientId} extra-required> @_important_@
                <md-outlined-text-field
                    label="Identifikátor pacienta"
                    name="patientId"
                    required
                    .value=${this.draft.patientId || ""}
                    ?disabled=${this.saving}
                    @input=${(e: Event) => this.#handleInput("patientId", e)}
                ></md-outlined-text-field>
                <md-outlined-text-field
                    label="Meno pacienta"
                    name="patientName"
                    required
                    .value=${this.draft.patientName || ""}
                    ?disabled=${this.saving}
                    @input=${(e: Event) => this.#handleInput("patientName", e)}
                ></md-outlined-text-field>
          </polyfea-context>

          <polyfea-context context-name="disease-picker-field" extra-value=${this.draft.primaryDisease}> @_important_@
            <md-outlined-text-field
                label="Choroba"
                name="primaryDisease"
                .value=${this.draft.primaryDisease || ""}
                ?disabled=${this.saving}
                @input=${(e: Event) => this.#handleInput("primaryDisease", e)}
            ></md-outlined-text-field>
          </polyfea-context>

          <md-outlined-field
            label="Dátum a čas"
            populated
            required
            ?focused=${this.dateFocused}
            ?error=${Boolean(this.dateError)}
            error-text=${this.dateError}
            @focusin=${() => (this.dateFocused = true)}
            @focusout=${() => (this.dateFocused = false)}
          >
            <input
              type="datetime-local"
              name="startTimestamp"
              aria-label="Dátum a čas"
              required
              .value=${this.#toDatetimeLocalValue(this.draft.startTimestamp)}
              @input=${(e: Event) => {
                const input = e.target as HTMLInputElement;
                this.draft.startTimestamp = new Date(input.value).toISOString();
                this.dateError = "";
              }}
            />
          </md-outlined-field>

          <md-outlined-text-field
                label="Odhadované trvanie"
                name="estimatedDuration"
                type="number"
                min="5"
                max="480"
                step="5"
                suffix-text="min"
                required
                supporting-text=${this.#formatIsoDuration(this.draft.estimatedDuration || "PT0M")}
                .value=${this.durationMinutes || "PT0M"}
                @input=${(e: Event) => {
                  const el = e.target as MdOutlinedTextField;
                  el.setCustomValidity("");
                  this.draft.estimatedDuration = this.#minutesToIsoDuration(Number(el.value));
                  this.durationMinutes = this.#isoDurationToMinutes(this.draft.estimatedDuration || "PT0M");
                }}
          ></md-outlined-text-field>
        </div>

          ${this.apiError ? html`<p class="api-error" role="alert">${this.apiError}</p>` : nothing}
        </form>

        <div slot="actions">
          <md-text-button
            type="button"
            ?disabled=${this.saving}
            @click=${() => this.dialogEl.close("cancel")}
          >
            Zrušiť
          </md-text-button>

          
          <md-filled-button
            type="submit"
            form="appointment-form"
            ?disabled=${this.saving || !this.#isDirty}
          >
            ${this.saving ? "Ukladám…" : "Uložiť"}
          </md-filled-button>
        </div>
      </md-dialog>
    `;
  }

  #toDatetimeLocalValue(iso?: string): string {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  #isoDurationToMinutes(iso?: string): number {
    if (!iso) return 0;
    const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:[.,]\d+)?)S)?)?$/i.exec(
      iso.trim(),
    );
    if (!match) return 0;

    const days = Number(match[1] ?? 0);
    const hours = Number(match[2] ?? 0);
    const minutes = Number(match[3] ?? 0);
    const seconds = Number((match[4] ?? "0").replace(",", "."));

    return Math.round(days * 1440 + hours * 60 + minutes + seconds / 60);
  }
  
  #minutesToIsoDuration(totalMinutes: number): string {
    const safe = Math.max(0, Math.round(totalMinutes));
    if (safe === 0) return "PT0M";

    const hours = Math.floor(safe / 60);
    const minutes = safe % 60;

    let result = "PT";
    if (hours > 0) result += `${hours}H`;
    if (minutes > 0) result += `${minutes}M`;
    return result;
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
    :host {
      display: contents;
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding-top: 8px;
      min-width: min(420px, 80vw);
    }

    .api-error {
      margin: 0;
      color: var(--md-sys-color-error);
      font-size: var(--md-sys-typescale-body-small-size);
    }

  
    input[type="datetime-local"] {
      border: none;
      outline: none;
      background: transparent;
      color: var(--md-sys-color-on-surface);
      font-family: var(--md-sys-typescale-body-large-font);
      font-size: var(--md-sys-typescale-body-large-size);
      line-height: var(--md-sys-typescale-body-large-line-height);
      width: 100%;
    }

    polyfea-context {
      display: contents;
    }
  `;
}
```

Všimnite si, že sa podobne ako v predchádzajúcom komponente predpokladá, že niektoré komponenty poskytne aplikačná platforma prostredníctvom prvkov `polyfea-context`. Ani tento komponent nekomunikuje priamo s Appointments API, ale pomocou asynchrónnej udalosti `AsyncEvent` očakáva, že komunikáciu zabezpečí nadradený komponent. Tento prístup umožňuje opätovné použitie a oddelenie zodpovedností medzi komponentmi, čím sa zjednodušuje ich implementácia, testovanie a údržba. Teraz vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/async-event.ts` s implementáciou `AsyncEvent`:

```ts
export class AsyncEvent<T = unknown> extends CustomEvent<T> {
  readonly #promises: Promise<unknown>[] = [];
  #dispatchClosed = false;

  readonly signal?: AbortSignal;

  constructor(type: string, detail: T, signal?: AbortSignal) {
    super(type, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    this.signal = signal;
  }

  waitUntil(promise: Promise<unknown>): void { @_important_@
    if (this.#dispatchClosed) {
      throw new DOMException(
        'waitUntil() must be called synchronously during event dispatch.',
        'InvalidStateError'
      );
    }
    this.#promises.push(promise);
  }

  /** to be called immediately after this.dispatchEvent(event) to get the aggregate Promise. */
  getPending(): Promise<unknown> | null {
    this.#dispatchClosed = true;
    return this.#promises.length > 0 ? Promise.all(this.#promises) : null;
  }
}
```

Za štandardných okolností je spracovanie udalostí v prehliadači synchrónne a okamžité. Táto implementácia napodobňuje aplikačné rozhranie [`ExtendableEvent`](https://developer.mozilla.org/en-US/docs/Web/API/ExtendableEvent/waitUntil) a pomocou metódy `waitUntil` umožňuje konzumentovi udalosti informovať zdroj udalosti o prebiehajúcej asynchrónnej operácii, na ktorej úspešné ukončenie má zdroj udalosti počkať pred ďalším pokračovaním. V metóde `PfxAppointmentDialog.#handleSubmit` sa tak čaká na úspešné uloženie údajov pred zatvorením modálneho dialógu alebo pred zobrazením prípadného chybového hlásenia.

Pretože modálny dialóg bude po stlačení tlačidiel _Uložiť_ alebo _Zrušiť_ zatvorený, a teda pre používateľa neviditeľný, vytvorte pomocný dekorátor pre Storybook, ktorý umožní dialóg znova otvoriť. Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.storybook/decorators/with-dialog-trigger.ts` s obsahom:

```ts
import type { Decorator } from "@storybook/web-components-vite";
import { html } from "lit";
import "@material/web/button/filled-button.js";

type DialogElement = HTMLElement & { open: boolean; show?: () => void };

export const withDialogTrigger =
  (selector = "md-dialog"): Decorator =>
  (story) => html`
    <div style="display: contents">
      <md-filled-button
        @click=${(e: Event) => {
          const root = (e.currentTarget as HTMLElement).parentElement;
          const dialog = root?.querySelector<DialogElement>(selector);
          if (dialog) {
            dialog.setAttribute("open", "");
          }
        }}
      >
        Otvoriť dialóg
      </md-filled-button>
      ${story()}
    </div>
  `;
```

Teraz vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-appointment-dialog/<pfx>-appointment-dialog.stories.ts` s obsahom:

```ts
import { html } from "lit";
import { expect, fn, mocked } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/web-components-vite";
import type { Appointment } from "../../controllers/appointments-api-controller";
import { fireEvent } from '@testing-library/dom';
import { within } from "shadow-dom-testing-library";
import { withDialogTrigger } from "../../../.storybook/decorators/with-dialog-trigger";
import { withEventLog } from "../../../.storybook/decorators/with-event-log";

import "./<pfx>-appointment-dialog";

const existingAppointment: Appointment = {
  appointmentId: "appointment-123",
  patientId: "patient-123",
  patientName: "Cooper Howard",
  primaryDisease: "degeneracia organizmu",
  startTimestamp: "2026-12-15T09:30:00.000Z",
  estimatedDuration: "PT30M",
};

type StoryArgs = {
  open: boolean;
  appointment?: Appointment;
  "async-save-appointment": (event: CustomEvent<Appointment>) => void;
  "dialog-closed": (event: CustomEvent) => void;
};

const meta = {
  title: "Appointments/Dialog",
  component: "<pfx>-appointment-dialog",
  tags: ["autodocs"],
  parameters: {
    docs: {
      story: {
        inline: false, // use iframes in modal dialog documentation
        height: '45rem'
      }
    },
  },
  args: {
    open: true,
    "async-save-appointment": fn(),
    "dialog-closed": fn(),
    appointment: existingAppointment,
  } satisfies StoryArgs,
  decorators: [withDialogTrigger("<pfx>-appointment-dialog")], @_important_@
  render: (args: StoryArgs) => html`
    <<pfx>-appointment-dialog
      ?open=${args.open}
      .appointment=${args.appointment}
      @async-save-appointment=${args["async-save-appointment"]}
      @dialog-closed=${args["dialog-closed"]}
    ></<pfx>-appointment-dialog>
  `,
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Default: Story = {};

export const Edit: Story = {
  parameters: {
    docs: {
      description: {
        story: `
After changing the appointment details and clicking "Uložiť", the async-save-appointment event is emitted with the updated appointment in the detail payload.
The dialog is waiting until promise set to event.waitUntil is resolved before closing, even if the default action is not prevented, ensuring that any asynchronous save operations complete successfully.
`,
      },
    },
  },
  decorators: [withEventLog(["dialog-closed", "async-save-appointment"])],
  play: async ({ args, canvasElement, userEvent }) => {
    const patientName = within(canvasElement).getByShadowLabelText(/Meno pacienta/) as HTMLInputElement;

    await userEvent.click(patientName);
    await userEvent.type(patientName, "{Backspace}", {
      initialSelectionStart: 0,
      initialSelectionEnd: patientName.value.length,
    });
    await userEvent.type(patientName, "Howard Cooper");
    await userEvent.click(within(canvasElement).getByShadowRole("button", { name: "Uložiť" }));

    const onAsyncSave = mocked(args["async-save-appointment"]);
    await expect(onAsyncSave).toHaveBeenCalledOnce();
    // detail is getter on CustomEvent, so we access it via event?.detail instead of objectContaining expectations
    const event = onAsyncSave.mock.lastCall?.[0];
    expect(event?.detail).toMatchObject({
      appointmentId: existingAppointment.appointmentId,
      patientName: "Howard Cooper",
    });
  },
};

export const NewAppointment: Story = {
  parameters: {
    docs: {
      description: {
        story: `
After changing the appointment details and clicking "Uložiť", the async-save-appointment event is emitted with the updated appointment in the detail payload.
The dialog is waiting until promise set to event.waitUntil is resolved before closing, even if the default action is not prevented, ensuring that any asynchronous save operations complete successfully.
`,
      },
    },
  },
  args: {
    appointment: undefined,
    "async-save-appointment": fn(),
  },
  decorators: [withEventLog(["dialog-closed", "async-save-appointment"])],
  play: async ({ args, canvasElement, userEvent }) => {
    const patientId = within(canvasElement).getByShadowLabelText(/Identifikátor pacienta/) as HTMLInputElement;
    await userEvent.type(patientId, "macleanl");
    
    const patientName = within(canvasElement).getByShadowLabelText(/Meno pacienta/) as HTMLInputElement;
    await userEvent.type(patientName, "Lucy MacLean");

    const primaryDisease = within(canvasElement).getByShadowLabelText(/Choroba/) as HTMLInputElement;
    await userEvent.type(primaryDisease, "akútna choroba z ožiarenia");
    
    const start = (within(canvasElement).getByShadowLabelText(/čas/, {selector: 'input',})) as HTMLInputElement;
    fireEvent.input(start, {
      target: { value: '2026-12-15T10:30' },
    });

    const duration = within(canvasElement).getByShadowLabelText(/trvanie/) as HTMLInputElement;
    await userEvent.type(duration, "35");

    await userEvent.click(within(canvasElement).getByShadowRole("button", { name: "Uložiť" }));

    const onAsyncSave = mocked(args["async-save-appointment"]);
    await expect(onAsyncSave).toHaveBeenCalledOnce();
    // detail is getter on CustomEvent, so we access it via event?.detail instead of objectContaining expectations
    const event = onAsyncSave.mock.lastCall?.[0];
    expect(event?.detail.appointmentId).toBeUndefined();
    expect(event?.detail).toMatchObject({
      patientName: "Lucy MacLean",
    });
  },
};
```

Nakoniec vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-appointment-dialog/index.ts`:

```ts
export * from "./<pfx>-appointment-dialog.js";
```

Uložte všetky súbory a v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte príkaz:

```sh
npm run storybook
```

V rozhraní Storybook prejdite na záložku _Appointment -> Dialog_ a overte funkcionalitu novovytvoreného komponentu.

## Úprava termínov v komponente Office Workbench

Otvorte teraz súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.stories.ts` a pridajte nové _stories_ pre očakávanú funkcionalitu:

```ts
import { html } from "lit";
import { expect, waitFor } from "storybook/test";   @_remove_@
import { deepQuerySelectorAll } from "shadow-dom-testing-library"; @_remove_@
import { expect, waitFor, fireEvent } from "storybook/test"; @_add_@
import { deepQuerySelectorAll, within } from "shadow-dom-testing-library";  @_add_@
import "./<pfx>-office-workbench.js";
import type { Meta, StoryObj } from "@storybook/web-components-vite";
...
export const Default: Story = {
  ...
};

export const CreateAppointment: Story = {           @_add_@
  parameters: {         @_add_@
    docs: {         @_add_@
      description: {            @_add_@
        story: `            @_add_@
Before storing new appointment, the user must fill in the patient and disease details. The          @_add_@
workbench then saves the new appointment using Appointment controller.          @_add_@
        `,          @_add_@
      },            @_add_@
    },          @_add_@
  },            @_add_@
            @_add_@
  play: async ({ canvasElement, userEvent }) => {           @_add_@
    const canvas = within(canvasElement);           @_add_@
    await waitFor(() => {           @_add_@
      expect(deepQuerySelectorAll(canvasElement, "md-list-item")).toHaveLength(4);          @_add_@
    });         @_add_@
            @_add_@
    await userEvent.click(          @_add_@
      canvas.getByShadowRole("button", { name: "Add appointment" }),            @_add_@
    );          @_add_@
            @_add_@
    await userEvent.type(           @_add_@
      canvas.getByShadowLabelText(/Identifikátor pacienta/),            @_add_@
      "foxm",           @_add_@
    );          @_add_@
    await userEvent.type(           @_add_@
      canvas.getByShadowLabelText(/Meno pacienta/),         @_add_@
      "Marlene Fox",            @_add_@
    );          @_add_@
    await userEvent.type(           @_add_@
      canvas.getByShadowLabelText(/Choroba/),           @_add_@
      "vysoký tlak",            @_add_@
    );          @_add_@
            @_add_@
    const start = canvas.getByShadowLabelText(/Dátum a čas/, {          @_add_@
      selector: "input",            @_add_@
    }) as HTMLInputElement;         @_add_@
    fireEvent.input(start, {            @_add_@
      target: { value: "2026-12-17T10:30" },            @_add_@
    });         @_add_@
            @_add_@
    await userEvent.type(           @_add_@
      canvas.getByShadowLabelText(/Odhadované trvanie/),            @_add_@
      "30",         @_add_@
    );          @_add_@
    await userEvent.click(          @_add_@
      canvas.getByShadowRole("button", { name: "Uložiť" }),         @_add_@
    );          @_add_@
            @_add_@
    await waitFor(() => {           @_add_@
      expect(canvas.queryByShadowText("Marlene Fox")).toBeInTheDocument();          @_add_@
      expect(deepQuerySelectorAll(canvasElement, "md-list-item")).toHaveLength(5);          @_add_@
    }, { timeout: 5000 });          @_add_@
  },            @_add_@
};          @_add_@
```

Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.ts`:

```ts
import { LitElement, unsafeCSS } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { html } from "lit";
import { AppointmentEvent, AppointmentEventType } from "../<pfx>-appointment-list";
import "@material/web/labs/card/outlined-card.js";
import "@material/web/divider/divider.js";
import "@material/web/icon/icon.js";
import "@material/web/iconbutton/outlined-icon-button.js";
import "@material/web/iconbutton/filled-tonal-icon-button.js";  @_add_@
import { ifDefined } from "lit/directives/if-defined.js";
import { AppointmentsApiController } from "../../controllers/appointments-api-controller"; @_remove_@
import { AppointmentsApiController, type Appointment } from "../../controllers/appointments-api-controller.js"; @_add_@

import styles from "./<pfx>-office-workbench.css?inline";
import { PfxAppointmentDialog } from "../<pfx>-appointment-dialog/<pfx>-appointment-dialog.js";     @_add_@
import type { AsyncEvent } from "../../async-event.js";     @_add_@
        @_add_@
import "./../<pfx>-appointment-dialog/<pfx>-appointment-dialog.js"      @_add_@

@customElement("<pfx>-office-workbench")
export class PfxOfficeWorkbench extends LitElement {
  ...
  @state()
  private selectedAppointmentIndex: number | undefined = undefined;
  #dialogAppointment?: Appointment;     @_add_@
  @state() private openDialog: boolean = false;     @_add_@
  ...

  constructor() {
    super();
    this.addEventListener(AppointmentEventType.Selected, (event: Event) => {
      const appointmentEvent = event as AppointmentEvent;
      this.selectedAppointmentIndex = appointmentEvent.detail.index;
    });
    this.addEventListener(AppointmentEventType.Edit, (event: Event) => {            @_add_@
      const appointmentEvent = event as AppointmentEvent;           @_add_@
      this.#dialogAppointment = this.#apointmentController.appointments.find(           @_add_@
        (a) => a.appointmentId === appointmentEvent.detail.appointmentId,           @_add_@
      );            @_add_@
      this.openDialog = !!this.#dialogAppointment;          @_add_@
    });         @_add_@
    this.addEventListener(PfxAppointmentDialog.AsyncSaveEvent, (ev) =>          @_add_@
      this.#handleSaveAppointment(ev as AsyncEvent<Appointment>),           @_add_@
    );          @_add_@
  }

  render() {
    return this.#apointmentController.loading
      ? html`<div id="list-loading">Načítavam termíny...</div>`
      : this.#apointmentController.error
        ? html`<div id="list-error">
            Chyba pri načítavaní zoznamu pacientov: ${this.#apointmentController.error}
          </div>`
        : html`
            ...

            <md-outlined-card id="appointments-card" ?selected=${this.selectedAppointmentIndex !== undefined}>
              <div class="card-header">
                <div class="card-title">Zoznam objednaných pacientov</div>
                <md-filled-tonal-icon-button        @_add_@
                  aria-label="Add appointment"      @_add_@
                  @click=${() => {      @_add_@
                    this.#dialogAppointment = undefined;        @_add_@
                    this.openDialog = true;     @_add_@
                  }}        @_add_@
                >       @_add_@
                  <md-icon>add</md-icon>        @_add_@
                </md-filled-tonal-icon-button>      @_add_@
              </div>
              <md-divider></md-divider>
              <div id="appointment-list-wrapper">
                <<pfx>-appointment-list
                  selected-item=${ifDefined(this.selectedAppointmentIndex)}
                  can-edit
                  can-remove
                ></<pfx>-appointment-list>
              </div>
            </md-outlined-card>

            <<pfx>-appointment-dialog     @_add_@
              ?open=${this.openDialog}      @_add_@
              .appointment=${this.#dialogAppointment}       @_add_@
              @dialog-closed=${() => (this.openDialog = false)}     @_add_@
            ></<pfx>-appointment-dialog>      @_add_@
          `;
  }

  #normalizeContextName(input: string) {
    ...
  }

  #handleSaveAppointment(event: AsyncEvent<Appointment>) {          @_add_@
    if (!event.detail) {            @_add_@
      event.waitUntil(Promise.reject(new Error("No appointment detail provided")));         @_add_@
    } else if (event.detail.appointmentId === undefined) {          @_add_@
      event.waitUntil(          @_add_@
        this.#apointmentController.createAppointment({          @_add_@
          clinicOfficeId: this.clinicOfficeId,          @_add_@
          ...event.detail,          @_add_@
        }),         @_add_@
      );            @_add_@
    } else {            @_add_@
      event.waitUntil(          @_add_@
        this.#apointmentController.updateAppointment({          @_add_@
          clinicOfficeId: this.clinicOfficeId,          @_add_@
          ...event.detail,          @_add_@
        }),         @_add_@
      );            @_add_@
    }           @_add_@
  }         @_add_@
}
```

Uložte všetky súbory a v Storybooku overte funkčnosť pridanej funkcionality v záložke _Clinic -> Office Workbench -> Create Appointment_.

## Odstránenie termínu

Ďalšia funkcionalita, ktorú potrebujete implementovať, je odstránenie termínu zo zoznamu. Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.stories.ts` a doplňte ďalšie _story_:

```ts
...
export const RemoveAppointment: Story = {       @_add_@
  parameters: {     @_add_@
    docs: {     @_add_@
      description: {        @_add_@
        story: `        @_add_@
On removal the workbench deletes the selected appointment using Appointment controller. The list        @_add_@
is refreshed within the controller automatically.       @_add_@
        `,      @_add_@
      },        @_add_@
    },      @_add_@
  },        @_add_@
        @_add_@
  play: async ({ canvasElement, userEvent }) => {       @_add_@
    const canvas = within(canvasElement);       @_add_@
    await waitFor(() => {       @_add_@
      expect(deepQuerySelectorAll(canvasElement, "md-list-item")).toHaveLength(4);      @_add_@
    });     @_add_@
    const firstAppointment = within(        @_add_@
      deepQuerySelectorAll(canvasElement, "md-list-item")[0],       @_add_@
    );      @_add_@
        @_add_@
    await userEvent.click(      @_add_@
      firstAppointment.getByShadowRole("listitem"),     @_add_@
    );      @_add_@
    await userEvent.click(      @_add_@
      canvas.getByShadowRole("button", { name: "Remove appointment" }),     @_add_@
    );      @_add_@
        @_add_@
    await waitFor(() => {       @_add_@
      expect(deepQuerySelectorAll(canvasElement, "md-list-item")).toHaveLength(3);      @_add_@
    });     @_add_@
    await expect(canvas.queryByShadowText("Viktor Talis")).not.toBeInTheDocument();     @_add_@
  },        @_add_@
};      @_add_@
```

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.ts` a upravte ho:

```ts
...
@customElement("<pfx>-office-workbench")
export class PfxOfficeWorkbench extends LitElement {
  ...

  @state()
  private selectedAppointmentIndex: number | undefined = undefined;
  #dialogAppointment?: Appointment;
  @state() private openDialog: boolean = false;
  @state() private removingAppointment: boolean = false;        @_add_@
  @state() private errorMessage?: string;       @_add_@
  ...

  constructor() {
    ...
    this.addEventListener(AppointmentEventType.Remove, (event: Event) =>        @_add_@
      this.#handleRemoveAppointment(event as AppointmentEvent),     @_add_@
    );      @_add_@
  }

  render() {
    return this.#apointmentController.loading
      ? html`<div id="list-loading">Načítavam termíny...</div>`
      : this.#apointmentController.error
        ? html`<div id="list-error">
            Chyba pri načítavaní zoznamu pacientov: ${this.#apointmentController.error}
          </div>`
        : html`
            ...
            <<pfx>-appointment-dialog
              ?open=${this.openDialog}
              .appointment=${this.#dialogAppointment}
              @dialog-closed=${() => (this.openDialog = false)}
            ></<pfx>-appointment-dialog>

            <md-dialog      @_add_@
              ?open=${this.removingAppointment}     @_add_@
              @cancel=${(e: Event) => e.preventDefault()}       @_add_@
            >
              <div slot="content" style="display: flex; align-items: center; gap: 16px;">       @_add_@
                <md-circular-progress indeterminate></md-circular-progress>     @_add_@
                <span>Odstraňujem termín…</span>        @_add_@
              </div>        @_add_@
            </md-dialog>        @_add_@
            <div id="error-alert" ?visible=${!!this.errorMessage}>      @_add_@
              <md-elevation></md-elevation>     @_add_@
              <div id="error-alert-content">        @_add_@
                <md-icon>error</md-icon>        @_add_@
                ${this.errorMessage ?? ""}      @_add_@
              </div>        @_add_@
            </div>      @_add_@
          `;

          
  }

  #normalizeContextName(input: string) {
    ...
  }

  #handleSaveAppointment(event: AsyncEvent<Appointment>) {
    ...
  }

  #handleRemoveAppointment(event: AppointmentEvent) {       @_add_@
    const appointmentEvent = event as AppointmentEvent;     @_add_@
    this.removingAppointment = true;        @_add_@
    this.#apointmentController      @_add_@
      .deleteAppointment({      @_add_@
        clinicOfficeId: this.clinicOfficeId,        @_add_@
        appointmentId: appointmentEvent.detail.appointmentId,       @_add_@
      })        @_add_@
      .catch((error) => {       @_add_@
        this.errorMessage = `Chyba pri odstraňovaní termínu ${appointmentEvent.detail.appointmentId}: ${error.message ?? error}`;       @_add_@
        setTimeout(() => (this.errorMessage = undefined), 5000);        @_add_@
        console.error("Failed to delete appointment:", error);      @_add_@
      })        @_add_@
      .finally(() => {      @_add_@
        this.removingAppointment = false;       @_add_@
      });       @_add_@
  }     @_add_@
}
```

Otvorte a upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.css`:

```css
...
polyfea-context {
  display: contents;
}

#error-alert {      @_add_@
  position: fixed;      @_add_@
  bottom: 2rem;     @_add_@
  right: 2rem;      @_add_@
  min-height: 4rem;     @_add_@
  max-height: 80vh;     @_add_@
  min-width: 20rem;     @_add_@
  max-width: 80vw;      @_add_@
  padding: 1rem;        @_add_@
  background: var(--md-sys-color-error-container);      @_add_@
  color: var(--md-sys-color-error);     @_add_@
  border-radius: var(--md-sys-shape-corner-medium);     @_add_@
  --md-elevation-level: 3;      @_add_@
  display: flex;        @_add_@
  flex-direction: column;       @_add_@
  justify-content: center;      @_add_@
  align-items: center;      @_add_@
        @_add_@
  opacity: 0;       @_add_@
  transform: translateY(1rem);      @_add_@
  pointer-events: none;     @_add_@
  transition:       @_add_@
    opacity 250ms ease,     @_add_@
    transform 250ms ease;       @_add_@
}       @_add_@
        @_add_@
#error-alert[visible] {     @_add_@
  opacity: 1;       @_add_@
  transform: translateY(0);     @_add_@
  pointer-events: auto;     @_add_@
}       @_add_@
        @_add_@
#error-alert-content {      @_add_@
  display: flex;        @_add_@
  align-items: center;      @_add_@
  gap: 0.5rem;      @_add_@
  margin: auto;     @_add_@
}       @_add_@

/**
 * Responsive layout for larger screens
 */
@media (min-width: 600px) {
    ...
}
```

Podobne ako pri úprave a vytváraní termínu ponechajte aj v tomto prípade počas komunikácie s Appointments API zobrazený modálny dialóg a pri zlyhaní upozornite používateľa na problém dočasným oznámením v pravom dolnom rohu. Vykonajte príkaz `npm run storybook` a v záložke Storybooku _Clinic -> Office Workbench -> Remove Appointment_ overte pridanú funkcionalitu.

## Podpora odkazov na jednotlivé termíny

Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><pfx>-clinic-office-webc</title>
    <script type="module" src="/dev/m3-tokens.ts"></script>
    <script type="module">
      if (import.meta.env.DEV) {
        const { setupWorker } = await import('msw/browser');
        const {
          appointmentHandlers,
          resetInmemoryAppointments,
        } = await import('/dev/appointment-msw-handlers');

        resetInmemoryAppointments();
        const worker = setupWorker(...appointmentHandlers.inmemory);
        await worker.start({onUnhandledRequest: 'bypass',});
        // Import the office workbench component after msw handlers are active      @_add_@
        await import ("./src/components/<pfx>-office-workbench/index.ts")     @_add_@
      }
    </script>
  </head>
  <body>  
    <<pfx>-appointment-list></<pfx>-appointment-list> @_remove_@
    <<pfx>-office-workbench></<pfx>-office-workbench>  @_add_@
  </body>
</html>

```

V priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc/` vykonajte príkaz:

```sh
npm run dev
```

>info:> Storybook zobrazuje komponent v internom prvku `iframe`, ktorého URL nie je v prehliadači viditeľná. Na demonštráciu funkcionality preto použite vývojový server.

V prehliadači otvorte stránku [http://localhost:5173/](http://localhost:5173/). Vyberte ľubovoľný termín a znova načítajte stránku (`CTRL+R`/`F5`). Zvolený termín nie je premietnutý do adresy stránky, preto sa po opätovnom načítaní zobrazí komponent bez zvoleného termínu. To môže byť pre používateľa nežiadúce, najmä ak sa predpokladá zložitejšia navigácia medzi aplikáciou alebo stránkou a externými stránkami, prípadne ak sa majú používať odkazy na navigáciu ku konkrétnemu termínu. Je preto vhodné, aby bol zvolený termín premietnutý do adresy (URL) zobrazenej stránky. V tomto prípade sa stav komponentu premietne ako [identifikátor fragmentu stránky](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL#anchor). Ďalšou možnosťou by bolo zakódovať túto informáciu ako segment cesty v URL.

Na ovládanie adresy stránky a navigáciu medzi jej stavmi bez potreby opätovného načítania celej stránky použite [Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API) prehliadača. Najprv vytvorte novú implementáciu rozhrania [`ReactiveController`](https://lit.dev/docs/composition/controllers/). Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/controllers/hash-state-controller.ts` s obsahom:

```ts
import { type ReactiveController, type ReactiveControllerHost } from 'lit';

export class HashStateController implements ReactiveController {
  #host: ReactiveControllerHost;
  #key: string;
  #defaultValue: string;
  #value: string;

  constructor(host: ReactiveControllerHost, key: string, defaultValue = '') {
    this.#host = host;
    this.#key = key;
    this.#defaultValue = defaultValue;
    this.#value = this.#readFromUrl(window.location.href) ?? defaultValue; @_important_@
    host.addController(this);
  }

  get value(): string {
    return this.#value;
  }

  set value(newValue: string) {
    if (this.#value === newValue) return;
    this.#value = newValue;
    this.#writeToHash(newValue);
    this.#host.requestUpdate();
  }

  hostConnected() {
    window.navigation?.addEventListener('currententrychange', this.#handleEntryChange); @_important_@
    // sync url#hash on initial connection
    this.#syncFromCurrentUrl(); @_important_@
  }

  hostDisconnected() {
    window.navigation?.removeEventListener('currententrychange', this.#handleEntryChange);
  }

  #handleEntryChange = () => {
    this.#syncFromCurrentUrl();
  };

  #syncFromCurrentUrl() {
    const url = window.navigation?.currentEntry?.url ?? window.location.href; @_important_@
    const hashValue = this.#readFromUrl(url) ?? this.#defaultValue;
    if (this.#value !== hashValue) {
      this.#value = hashValue;
      this.#host.requestUpdate();
    }
  }

  #readFromUrl(urlString: string): string | null {
    const url = new URL(urlString);
    const params = new URLSearchParams(url.hash.slice(1));
    return params.get(this.#key);
  }

  #writeToHash(val: string) {
    const url = new URL(window.location.href);
    // hash is interpreted as query string to allow state combitation from various components on the page
    const params = new URLSearchParams(url.hash.slice(1)); @_important_@

    if (!val || val === this.#defaultValue) {
      params.delete(this.#key);
    } else {
      params.set(this.#key, val);
    }

    const serialized = params.toString();
    const newHash = `#${serialized}`; // keep hash to avoid reloading of page by Navigation API

    if (url.hash === newHash) return;

    url.hash = newHash;    
    window.navigation.navigate(url.toString(), { @_important_@
      // no back navigation entry will be created on selection change, 
      // use "push" if you want navigate over selection changes
      history: 'replace', 
      state: window.navigation.currentEntry?.getState(),  
    });
  }
}
```

Táto trieda sleduje zmeny v [Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API) a snaží sa zrkadliť prenesený stav podľa nakonfigurovaného kľúča `#key` v premennej `value`. Ak sa zmení hodnota premennej `value`, stav sa podobne zapíše do fragmentu (_hash_) URL stránky. Obsah fragmentu je pre potreby aplikácie reprezentovaný vo formáte zhodnom s formátom [parametrov](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL#parameters) URL, čo umožňuje kombinovať v adrese stránky stav rôznych komponentov. Parametre URL nie je vhodné používať na zachovanie stavu stránky, pretože ich server pri odpovedi odstráni z adresy.

Teraz upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/src/components/<pfx>-office-workbench/<pfx>-office-workbench.ts`:

```ts
...
import { HashStateController } from "../../controllers/hash-state-controller.js"; @_add_@

@customElement("<pfx>-office-workbench")
export class PfxOfficeWorkbench extends LitElement {
  ...

  get selectedAppointmentIndex(): number | undefined {          @_add_@
    const appointmentId = this.#hashStateController.value;          @_add_@
    // naive approach: just find the index by appointmentId, assumes all appointments are loaded.           @_add_@
    // In case of paging we have to either manage "page" state or fetch the specific appointment by ID          @_add_@
    const index = this.#apointmentController.appointments.findIndex(            @_add_@
      (a) => a.appointmentId === appointmentId,         @_add_@
    );          @_add_@
    return index !== -1 ? index : undefined;            @_add_@
  };            @_add_@
  set selectedAppointmentIndex(index: number | undefined) {         @_add_@
    this.#hashStateController.value = index === undefined ? "" : this.#apointmentController.appointments[index].appointmentId;          @_add_@
  }         @_add_@

  #apointmentController = new AppointmentsApiController(this, () => ({
    clinicOfficeId: this.clinicOfficeId,
    appointmentBaseUrl: this.apiEndpoint,
  }));

  #hashStateController = new HashStateController(this, "appointment", ""); @_add_@

  constructor() {
    ...
  }
  ...
}
```

V priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte príkaz:

```sh
npm run dev
```

a v prehliadači otvorte stránku [http://localhost:5173/](http://localhost:5173/). Vyberte niektorý z termínov a všimnite si, ako sa zmenila adresa stránky. Skúste opätovne načítať stránku so zmenenou adresou alebo ju vložiť do riadka adresy v novom okne prehliadača. V oboch prípadoch sa prenesie stav zvoleného termínu a daný termín bude zvolený.

>info:> Táto implementácia predpokladá, že sú načítané všetky termíny. Pri podpore stránkovania, teda načítavania termínov po častiach, by sa do stavu a logiky aplikácie muselo zahrnúť aj načítanie termínu alebo stránky, na ktorej sa daný termín nachádza.

Uložte všetky súbory a archivujte repozitár:

```sh
git add .
git commit -m "publishing"
git push
```

>local_library:> Samostatne doplňte dokumentáciu prvku `<<pfx>-office-workbench>` a jeho verejných premenných. Pomocou kódovacieho agenta vytvorte aj nové _stories_ pre situácie, keď volanie Appointments API zlyhá. Použite na to lokálne obsluhy knižnice [MSW], ktoré namiesto aktuálneho stavu vrátia chybovú odpoveď.

