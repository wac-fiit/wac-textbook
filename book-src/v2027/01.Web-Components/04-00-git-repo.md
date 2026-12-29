# Vytvorenie repozitára a archivácia kódu

V tejto kapitole vytvoríte nový repozitár, archivujete doteraz vytvorený kód a vytvoríte predpis na automatické vykonávanie integrácie a testov projektu. Využijete na to služby poskytované platformou [GitHub]. Repozitár možno vytvoriť aj ako súkromný, aj keď sa odporúča verejný.

### 1. Vytvorenie a konfigurácia nového repozitára GitHub

Na stránke [GitHub] sa prihláste do svojho účtu a v hornom paneli rozbaľte tlačidlo označené "+" a zvoľte _New Repository_.

![Vytvorenie nového repozitára](04-01-NewRepo.png)


V zobrazenom okne zvoľte názov repozitára `<pfx>-clinic-office-webc` a ostatné voľby ponechajte v pôvodnom stave. Skontrolujte, či sú všetky možnosti v sekcii _Initialize this repository with:_ prázdne. Následne stlačte tlačidlo _Create repository_.

![Vytvorenie nového repozitára](04-02-CreateRepo.png)

Po vytvorení repozitára sa zobrazí stránka s pokynmi na vytvorenie lokálneho repozitára a jeho synchronizáciu so vzdialeným repozitárom. V tomto prípade použite príkazy zobrazené v sekcii __…or push an existing repository from the command line__.

Ak ste zvolili vytvorenie súkromného repozitára, na zobrazenej stránke vyberte možnosť _Invite Collaborators_ a pridajte cvičiacich do repozitára ako spolupracovníkov, aby k nemu mali prístup. Tento úkon im umožní analyzovať prípadné problémy vo vašom kóde.

### 2. Inicializácia Git repozitára a nahratie projektu na GitHub

Vo VS Code prejdite do priečinka `${WAC_ROOT}/<pfx>-clinic-office-webc` a inicializujte lokálny repozitár Git príkazmi:

```ps
git config --global init.defaultBranch main
git init
```

>info:> Prvým príkazom sa zmení predvolené nastavenie názvu hlavnej vetvy na `main`.

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.gitignore` a skontrolujte, či obsahuje záznamy `node_modules`, `dist` a `storybook-static`. Tento súbor určuje, ktoré súbory a podpriečinky sa nemajú archivovať. Vo väčšine prípadov ide o súbory vytvárané počas kompilácie zdrojových súborov a balíky, ktoré možno automatizovane získať z dostupných zdrojov a iných archívov. Za normálnych okolností by uvedené záznamy už mali byť v súbore obsiahnuté.

Pridajte do archívu všetky lokálne súbory:

```ps
git add .
git commit -m 'implementation of <pfx>-appointment-list'
```

Prepojte lokálny repozitár s repozitárom na GitHube. V nasledujúcom príkaze nahraďte `<account>` svojím používateľským menom na GitHube.

>info:> Môžete použiť príkaz vygenerovaný na stránke vášho repozitára v [GitHub].

```ps
git remote add origin https://github.com/<account>/<pfx>-clinic-office-webc.git
```

`origin` je názov vzdialeného repozitára.

Synchronizujte svoj lokálny repozitár so vzdialeným repozitárom. Po výzve zadajte svoje prihlasovacie údaje.

>info:> Môžete použiť príkaz vygenerovaný na stránke vášho projektu v [GitHub].

```ps
git branch -M main
git push --set-upstream origin main
```

V prehliadači skontrolujte, či sú vaše súbory uložené vo vzdialenom repozitári.

![Synchronizovaný repozitár](./img/020-03-GitRepository.png)



### 3. Automatická integrácia a testovanie

Pri inštalácii knižnice Storybook boli do súboru `${WAC_ROOT}/<pfx>-clinic-office-webc/vite.config.ts` pridané aj inštrukcie na vykonávanie testov. Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/package.json` a pridajte novú úlohu na vykonanie testov:

```json
{
  ...
  "scripts": {
    "test": "vitest", @_add_@
    "dev": "vite",
    ...
  }
  ...
}
```

Overte funkčnosť existujúcich interakčných testov vykonaním nasledujúceho príkazu v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc`:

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

Program čaká na zmenu zdrojových súborov, aby testy znova vykonal. Môžete ho prerušiť stlačením klávesu _CTRL+C_. Teraz overte funkčnosť integračnej úlohy a vykonajte príkaz:

```sh
npm run build
```

Na automatizáciu kontroly správnosti archivovaného kódu pridajte do repozitára predpis na vykonávanie takzvaných [GitHub Workflows](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows). Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.github/workflows/ci-cd.yml` s obsahom:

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

Tento predpis vykoná úlohy `analyze`, `build` a `test` vždy, keď sa do repozitára archivuje nová verzia na vetve `main`, vytvorí sa označenie sémantickej verzie (napríklad `v1.1.4`) alebo sa vytvorí požiadavka na zlúčenie kódu – [pull request](https://docs.github.com/en/pull-requests/reference/pull-requests) – pre vetvu `main`.

### 4. Používanie vetvy main a odporúčania pre tímový vývoj

Počas cvičení použite zjednodušený vývojový proces a pracujte priamo na vetve `main` repozitára. Pri práci v tíme sa však odporúča používať vývojový postup [_Fork and Pull Requests_](https://gist.github.com/Chaser324/ce0505fbed06b947d962).

Repozitár Git možno vytvoriť aj na iných serveroch, napríklad na [Azure DevOps][azure-devops], [GitLab][gitlab] alebo [Bitbucket][bitbucket]. Dôležitým kritériom pri výbere je podpora automatizovanej kontinuálnej integrácie a nasadenia, profesionálna podpora tímu a jednoduchá správa prostriedkov samotným vývojovým tímom. V kontexte tejto učebnice sa používa služba [GitHub].

Uložte všetky súbory a odovzdajte túto verziu repozitára:

```sh
git add .
git commit -m "ci-cd workflow"
git push
```

V prehliadači prejdite na stránku svojho repozitára, otvorte záložku _Actions_ a stlačte položku práve prebiehajúcej alebo už skončenej integrácie. Po jej skončení by ste mali vidieť podobný výpis:

![GitHub Workflow](04-03-github-actions.png)

Týmto je zabezpečená archivácia jednotlivých verzií projektu, ako aj priebežná integrácia a testovanie projektu. Môžete pokračovať v implementácii webových komponentov.
