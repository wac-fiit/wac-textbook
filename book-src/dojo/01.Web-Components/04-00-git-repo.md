# Vytvorenie repozitára a archivácia kódu

V tejto kapitole vytvoríte nový repozitár a archivujete doteraz vytvorený kód a vytvoríte predpis pre automatické vykonávanie integrácie a testov projektu. Využijete na to služby poskytované službou [GitHub]. Repozitár odporúčame vytvoriť ako verejný, nie je to ale podmienkou.

### 1. Vytvorenie a konfigurácia nového GitHub repozitára

Na stránke [GitHub] sa prihláste do svojho účtu a v hornom paneli rozbaľte tlačidlo označené "+" a zvoľte _New Repository_.

![Vytvorenie nového repozitára](04-01-NewRepo.png)


V zobrazenom okne zvoľte meno repozitára `<pfx>-clinic-office-webc`, a ostatné voľby ponechajte v pôvodnom stave. Skontrolujte, že všetky možnosti v sekcii _Initialize this repository with:_ sú prázdne. Následne stlačte na tlačidlo _Create repository_.

![Vytvorenie nového repozitára](04-02-CreateRepo.png)

Po vytvorení repozitára sa zobrazí stránka s pokynmi na vytvorenie lokálneho repozitára a jeho synchronizáciu so vzdialeným repozitárom. V našom prípade budeme používať príkazy zobrazené v sekcii __…or push an existing repository from the command line__.

Pokiaľ ste zvolili vytvorenie súkromného repozitára, zvoľte na zobrazenej stránke možnosť _Invite Collaborators_ a pridajte do repozitára cvičiacich ako spolupracovníkov tak, aby mali k repozitáru prístup. Tento úkon im umožní analyzovať prípadné problémy vo Vašom kóde.

### 2. Inicializácia Git repozitára a nahratie projektu na GitHub

Vo VS Code prejdite do priečinka ``${WAC_ROOT}/<pfx>-clinic-office-webc` a inicializujte lokálny git repozitár príkazmi:

```ps
git config --global init.defaultBranch main
git init
```

>info:> Prvým príkazom sme zmenili nastavenie názvu hlavnej vetvy na `main`.

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.gitignore` a skontrolujte, že obsahuje riadky so záznamom `node_modules`, `dist`, `storybook-static`. Tento súbor určuje, ktoré súbory a podpriečinky sa nemajú archivovať, čo vo väčšine prípadov znamená súbory, ktoré sú vytvárané počas kompilácie zdrojových súborov a balíky, ktoré je možné získať automatizovaným spôsobom z dostupných zdrojov a iných archívov. Za normálnych okolností by uvedené riadky mali byť v súbore už obsiahnuté

Pridajte  do archívu všetky lokálne súbory

```ps
git add .
git commit -m 'implementation of <pfx>-appointment-list'
```

Prepojíme lokány repozitár s GitHub repozitárom. V nasledujúcom príkaze zameňte `<account>` za svoje používateľské meno na GitHub.

>info:> Môžete použiť príkaz vygenerovaný na stránke vášho repozitára v [GitHub].

```ps
git remote add origin https://github.com/<account>/<pfx>-clinic-office-webc.git
```

_origin_ je meno, ktorým sme označili vzdialený repozitár

Synchronizujte váš lokálny repozitár so vzdialeným repozitárom. Pri výzve zadajte svoje prihlasovacie údaje.

>info:> Môžete použiť príkaz vygenerovaný na stránke vášho projektu v [GitHub].

```ps
git branch -M main
git push --set-upstream origin main
```

V prehliadači skontrolujte, že sú vaše súbory uložené vo vzdialenom repozitári.

![Synchronizovaný repozitár](./img/020-03-GitRepository.png)



### 3. Automatická integrácia a testovanie

Pri inštalácii knižnice storybook boli do súboru `${WAC_ROOT}/<pfx>-clinic-office-webc/vite.config.ts` pridané aj inštrukcie pre vykonávanie testov. Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/package.json` a pridajte novú úlohu pre vykonanie testov: 

```json
{
  ...
  "scripts": {
    "test": "vitest", @__add__@
    "dev": "vite",
    ...
  }
  ...
}
```

overte funkčnosť existujúcich interakčných testov vykonaním príkazu v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc`

```sh
npm run test
```

Po jeho skončení by ste mali vidieť výpis o úspešnom vykonaní piatich testov: 

```
 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  16:36:21
   Duration  10.13s (setup 48%, tests 25%, worker 24%, import 2%)
```

Program čaká na zmenu zdrojových súborov pre opätovné vykonanie testov, môžete ho prerušiť stlačním kláves _CTRL+C_. Teraz overte funkčnosť integračnej úlohy a vykonajte príkaz

```sh
npm run build
```

Pre automatizáciu kontroly správnosti archivovaného ku pridáme do repozitára predpis pre vykonávanie takzvaných [Github Workflows](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows). Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.github/workflows/ci-cd.yml` s obsahom

```yaml
name: Clinical Office CI/CD

on:
  push:
    branches: ["main"]
    tags:
      - 'v[0-9]+.[0-9]+.[0-9]+*'
  pull_request:
    branches: ["main"]

env:
  NODE_VERSION: '24.x'

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Use Node.js ${{ env.NODE_VERSION }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright Browsers
        run: npx playwright install --with-deps chromium

      - name: Analyze & Build
        run: |
          npm run analyze
          npm run build

      - name: Run tests
        run: npm test
```

Tento predpis vykoná úlohy `analyze`, `build` a `test` zakaždým keď sa v repozitáry archivuje nová verzia na vetve `main`, alebo keď sa vytvorí verzia s označením sémantickej verzie (napríklad `v1.1.4`) a vždy keď sa vytvorí požiadavka na zlúčenie kódu -  [Pull request](https://docs.github.com/en/pull-requests/reference/pull-requests) - pre vetvu `main`

### 4. Používanie vetvy main a odporúčania pre tímový vývoj

Počas cvičení budeme používať zjednodušený vývojový proces a pracovať priamo na vetve `main` repozitára. Pri práci v tíme sa ale odporúča používať vývojový postup [_Fork and Pull Requests_](https://gist.github.com/Chaser324/ce0505fbed06b947d962).

Git repozitár je možné vytvoriť aj na iných serveroch, napríklad populárnych [Azure DevOps][azure-devops], [GitLabs][gitlab], alebo [Bitbucket][bitbucket]. Dôležitým kritériom pri výbere je podpora automatizovanej kontinuálnej integrácie a nasadenia, profesionálna podpora tímu a ľahká správa prostriedkov samotným vývojovým tímom. V kontexte tejto učebnice budeme pracovať so službami poskytovanými na serveroch [GitHub].

Uložte všetky súbory a odovzdajte túto verziu repozitára

```sh
git add .
git commit -m "ci-cd workflow"
git push
```

V prehliadači prejdite na stránku Vášho repozitára a otvorte záložku _Actions_, stlačte na položku práve bežiacej alebo už skončenej integrácie. Po jej skončení by ste mali vidieť obdobný výpis: 

![Githu Workflow](04-03-github-actions.png)

Týmto máte zabezpečenú archiváciu jednotlivých verzií nášho projektu ako aj priebežnú integráciu a testovanie projektu, možete pokračovať v implementácii webových komponentov. 