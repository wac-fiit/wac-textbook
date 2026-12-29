# Zverejnenie artefaktov projektu

Z funkcionálneho hľadiska je používateľské rozhranie pre potreby tohto materiálu implementované. Ostáva ešte zverejniť výstupy projektu, aby sa dali ďalej používať. V tejto kapitole zverejníte projekt v registri [GitHub Packages](https://docs.github.com/en/packages), konkrétne v jeho častiach [Container Registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry) a [npm registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry).

## npm registry

Pred zverejnením knižnice komponentov upravte konfiguračné súbory. Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/vite.config.ts` a upravte ho tak, aby boli pri kompilácii projektu do výstupu zahrnuté aj implementácie objektov `ReactiveControllers` a `AsyncEvent`:

```ts
...

const cwd = path.dirname(fileURLToPath(import.meta.url));

// Every component has own "bundle" and entry point (index.ts) in separate folder
const entries = Object.fromEntries(fg.sync("src/components/*/index.ts").map(file => {   @_remove_@
  const name = path.relative("src/components", file).split("/")[0]; // bundle name from path    @_remove_@
  return [name, path.resolve(cwd, file)];   @_remove_@
}));    @_remove_@
const controllerEntries = fg.sync("src/controllers/**/*.ts", {      @_add_@
  ignore: ["**/*.test.ts", "**/*.spec.ts", "**/*.stories.ts"],      @_add_@
}).map(file => {        @_add_@
  const name = path.relative("src/controllers", file).replace(/\.ts$/, "");     @_add_@
  return [name, path.resolve(cwd, file)];       @_add_@
});     @_add_@
const controllerEntries = fg.sync("src/controllers/**/*.ts").map(file => {      @_add_@
  const rel = path.relative("src", file).replace(/\.ts$/, ""); // e.g. "controllers/my-controller"      @_add_@
  return [rel, path.resolve(cwd, file)];        @_add_@
});     @_add_@
        @_add_@
const entries = Object.fromEntries([        @_add_@
  ...componentEntries,      @_add_@
  ...controllerEntries,     @_add_@
  ["async-event", path.resolve(cwd, "src/async-event.ts")],     @_add_@
]);     @_add_@
...
export default defineConfig({
  build: {
    copyPublicDir: false, @_add_@
    ...
    rolldownOptions: {
      external, // computed external packages @_important_@
      output: {
        format: "es",
        entryFileNames: "[name].js",
        chunkFileNames: "[name]-[hash].js", @_remove_@
        chunkFileNames: "chunks/[name]-[hash].js", @_add_@
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
  ...
})
```

Uložte súbor a v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte príkaz:

```sh
npm run build
```

a následne skontrolujte obsah adresára `${WAC_ROOT}/<pfx>-clinic-office-webc/dist`. Bude obsahovať preložené súbory pre všetky vstupné body – _entries_ – vašej knižnice. Adresár `${WAC_ROOT}/<pfx>-clinic-office-webc/dist/chunks` potom obsahuje kód zdieľaný medzi jednotlivými vstupnými skriptami.

Otvorte teraz súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/package.json` a upravte ho:

```json
{
  "name": "<pfx>-clinic-office-webc",
  "private": true,  @_remove_@
  "publishConfig": {
    "access": "public"
  },
  "repository": {
    "type": "git",
    "url": "git+https://github.com/<github-accountŁ>/<pfx>-clinic-office.git"
  },
  "bugs": {
    "url": "https://github.com/<github-accountŁ>/<pfx>-clinic-office/issues"
  },
  "homepage": "https://github.com/<github-accountŁ>/<pfx>-clinic-office#readme",
  "description": "Learning example for custom elements",
  "keywords": [
    "web-components",
    "custom-elements",
    "lit",
    "micro-frontend"
  ],
  "author": "<Meno Priezvisko> <email@example.com>",
  "license": "MIT",
  "engines": {
    "node": ">=22.0.0"
  },
  "files": [
    "dist",
    "custom-elements.json",
    "api/appointments.api.yaml"
  ],
  "exports": {
    "./*": {
      "types": "./dist/*.d.ts",
      "import": "./dist/*.js"
    },
    "./custom-elements.json": "./custom-elements.json"
  },
  ...
}
```

Doplňte do projektu stručné informácie. Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/README.md`:

```md
# <PFX> Clinic Office

Students sample app for cloud native deployment
```

Uložte všetky súbory a v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte príkaz:


```sh
npm pack --dry-run
```

Skontrolujte, či výstup tohto príkazu obsahuje práve tie súbory, ktoré majú byť súčasťou zverejnenej knižnice.

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.github/workflows/ci-cd.yml` a pridajte na jeho koniec úlohu na zverejnenie knižnice v [npm registry GitHub Packages](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry). Podmienka `if: startsWith(github.ref, 'refs/tags/v')` spolu s úvodnou sekciou `on.push.tags` zabezpečí, že sa táto úloha vykoná iba v prípadoch, keď sa kód v repozitári označí _tagom_ v tvare [sémantickej verzie](https://semver.org/):

```yaml
name: Clinical Office CI/CD

on:
  push:
    branches: ["main"]
    tags:       @_important_@
      - 'v[0-9]+.[0-9]+.[0-9]+*'        @_important_@
  pull_request:
    branches: ["main"]

env:
  NODE_VERSION: '24.x'

jobs:
  build-and-test:
    ...

  publish-package:      @_add_@
    needs: build-and-test       @_add_@
    runs-on: ubuntu-latest      @_add_@
    if: startsWith(github.ref, 'refs/tags/v') # Only run this job for version tags      @_add_@
    permissions:        @_add_@
      contents: read        @_add_@
      packages: write       @_add_@
      id-token: write       @_add_@
        @_add_@
    steps:      @_add_@
      - uses: actions/checkout@v4       @_add_@
        @_add_@
      - name: Use Node.js ${{ env.NODE_VERSION }}       @_add_@
        uses: actions/setup-node@v4     @_add_@
        with:       @_add_@
          node-version: ${{ env.NODE_VERSION }}     @_add_@
          cache: 'npm'      @_add_@
          registry-url: 'https://npm.pkg.github.com'        @_add_@
          scope: '@${{ github.repository_owner }}'      @_add_@
        @_add_@
      - name: Install dependencies      @_add_@
        run: npm ci     @_add_@
        @_add_@
      - name: Extract version from tag and update package.json      @_add_@
        run: |      @_add_@
          VERSION="${GITHUB_REF_NAME#v}"        @_add_@
          echo "Publishing version: $VERSION"       @_add_@
          npm version "$VERSION" --no-git-tag-version --allow-same-version      @_add_@
        @_add_@
      - name: Ensure scoped package name for GitHub Packages        @_add_@
        run: |      @_add_@
          OWNER="$(echo '${{ github.repository_owner }}' | tr '[:upper:]' '[:lower:]')"     @_add_@
          PKG_NAME="$(node -p "require('./package.json').name")"        @_add_@
          if [[ "$PKG_NAME" != @* ]]; then      @_add_@
            npm pkg set name="@${OWNER}/${PKG_NAME}"        @_add_@
            echo "Renamed package to @${OWNER}/${PKG_NAME} for GitHub Packages"     @_add_@
          fi        @_add_@
        @_add_@
      - name: Analyze & Build       @_add_@
        run: |      @_add_@
          npm run analyze       @_add_@
          npm run build     @_add_@
        @_add_@
      - name: Publish to GitHub Packages        @_add_@
        run: npm publish        @_add_@
        env:        @_add_@
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}      @_add_@
```

Samotné zverejnenie knižnice je ukázané na konci tejto kapitoly.

## Container Registry – Backend for Frontend

Cieľom tejto aplikácie je demonštrovať nasadenie v podobe [cloud native] a [micro front-end][micro-fe] architektúry v klastri [Kubernetes]. Ak chcete používateľské rozhranie nasadiť týmto spôsobom, je vhodné použiť návrhový vzor [Backend for Frontend] pre každú vertikálnu funkcionalitu v rámci aplikácie. Dosiahnete to vytvorením kontajnerizovaného obrazu – _Docker image_ – pre implementované aplikačné rozhranie.

>local_library:> Ďalší postup vyžaduje, aby ste mali na počítači nainštalovaný podsystém na vytváranie kontajnerizovaných obrazov. Odporúča sa nainštalovať aplikáciu [Docker Desktop](https://docs.docker.com/desktop/), prípadne alternatívnu aplikáciu, napríklad [Podman Desktop](https://podman-desktop.io/) alebo [Rancher Desktop](https://rancherdesktop.io/), či samostatný runtime založený na [containerd](https://containerd.io/).

Vytvorte adresár `${WAC_ROOT}/<pfx>-clinic-office-webc/build/container` a v ňom súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/build/container/Dockerfile` s obsahom:

```dockerfile
### install dependencies and keep current buildplatform for generating static files
FROM --platform=$BUILDPLATFORM node:24-slim AS deps
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts


### build production Custom Elements
FROM deps AS build-prod
COPY . .
RUN npm run analyze && npm run build

### build Storybook static files
FROM deps AS build-storybook
COPY . .
RUN npm run build-storybook

### production image
FROM ghcr.io/polyfea/spa-base AS production

COPY --from=build-prod /app/dist /spa/public
COPY --from=build-prod /app/custom-elements.json /spa/public/custom-elements.json
COPY --from=build-prod /app/api/appointments.api.yaml /spa/public/api/appointments.api.yaml

ENV OTEL_SERVICE_NAME=<pfx>-clinic-office
ENV SPA_BASE_PORT=8080

LABEL org.opencontainers.image.title="<pfx>-clinic-office" \
      org.opencontainers.image.description="Microfrontend custom elements (Lit) BFF server"

### storybook image
FROM ghcr.io/polyfea/spa-base AS storybook

COPY --from=build-storybook /app/storybook-static /spa/public

ENV OTEL_SERVICE_NAME=<pfx>-clinic-office-storybook
ENV SPA_BASE_PORT=8080

LABEL org.opencontainers.image.title="<pfx>-clinic-office-storybook" \
      org.opencontainers.image.description="Static Storybook documentation for <pfx>-clinic-office"
```

Ide o viacfázový predpis na vytvorenie obrazu kontajnerovej aplikácie, v ktorom môžete voľbou `--target production` alebo `--target storybook` vytvoriť buď obraz so serverom poskytujúcim artefakty vašej knižnice, alebo server poskytujúci dokumentáciu [Storybook] k prvkom tejto knižnice.

Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.dockerignore` s obsahom:

```
node_modules
api/node_modules
dist
storybook-static
.git
.vscode
*.log
```

Počas vytvárania obrazu sa do prostredia containerd kopíruje obsah pracovného priečinka. Súbor `.dockerignore` určuje, ktoré súbory sa nemajú kopírovať, čo môže proces výrazne urýchliť, napríklad ignorovaním rozsiahlych priečinkov, akým je `node_modules`.

Na ukážku vykonajte v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` príkaz:

```
docker build --target storybook --tag <pfx>-clinic-office-webc:storybook --file build/container/Dockerfile .
```

Následne vykonajte príkaz:

```sh
docker run --rm -p 8080:8080 <pfx>-clinic-office-webc:storybook
```

a v prehliadači otvorte stránku [http://localhost:8080](http://localhost:8080), kde by ste mali vidieť bežiaci server Storybook s opisom vašich webových komponentov.

Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.github/workflows/ci-cd.yml` a doplňte úlohy na generovanie uvedených obrazov:

```yaml
name: Clinical Office CI/CD

on:
  ...

env:
  NODE_VERSION: '24.x'
  REGISTRY: ghcr.io   @_add_@
  IMAGE_NAME: ${{ github.repository_owner }}/<pfx>-clinic-office #account name must be lowercase    @_add_@
  STORYBOOK_IMAGE_NAME: ${{ github.repository_owner }}/<pfx>-clinic-office-storybook #account name must be lowercase    @_add_@
  DOCKERFILE_PATH: ./build/container/Dockerfile   @_add_@

jobs:
  build-and-test:
    ...
  publish-package:
    ...
  docker:     @_add_@
    needs: build-and-test     @_add_@
    runs-on: ubuntu-latest      @_add_@
    if: github.event_name != 'pull_request'     @_add_@
    permissions:      @_add_@
      contents: read      @_add_@
      packages: write     @_add_@
      id-token: write     @_add_@
      @_add_@
    steps:      @_add_@
      - uses: actions/checkout@v4     @_add_@
      @_add_@
      - name: Set up QEMU     @_add_@
        uses: docker/setup-qemu-action@v3     @_add_@
      @_add_@
      - name: Set up Docker Buildx      @_add_@
        uses: docker/setup-buildx-action@v3     @_add_@
      @_add_@
      - name: Login to GitHub Container Registry      @_add_@
        uses: docker/login-action@v3      @_add_@
        with:     @_add_@
          registry: ${{ env.REGISTRY }}     @_add_@
          username: ${{ github.actor }}     @_add_@
          password: ${{ secrets.GITHUB_TOKEN }}     @_add_@
      @_add_@
      - name: Docker meta (production)      @_add_@
        id: meta      @_add_@
        uses: docker/metadata-action@v5     @_add_@
        with:     @_add_@
          images: |     @_add_@
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}     @_add_@
          tags: |     @_add_@
            type=ref,event=branch     @_add_@
            type=ref,event=branch,suffix={{date 'YYYYMMDD.HHmm'}}     @_add_@
            type=ref,event=tag      @_add_@
            type=semver,pattern={{version}}     @_add_@
            type=semver,pattern={{major}}.{{minor}}     @_add_@
            type=semver,pattern={{major}}     @_add_@
            type=raw,value=latest,enable={{is_default_branch}}      @_add_@
      @_add_@
      - name: Build and push Docker image (production)      @_add_@
        uses: docker/build-push-action@v6     @_add_@
        with:     @_add_@
          context: .      @_add_@
          file: ${{ env.DOCKERFILE_PATH }}      @_add_@
          target: production      @_add_@
          platforms: linux/amd64,linux/arm64/v8     @_add_@
          push: true      @_add_@
          tags: ${{ steps.meta.outputs.tags }}      @_add_@
          labels: ${{ steps.meta.outputs.labels }}      @_add_@
          cache-from: type=gha      @_add_@
          cache-to: type=gha,mode=max     @_add_@
      @_add_@
      - name: Docker meta (storybook)     @_add_@
        id: meta-storybook      @_add_@
        uses: docker/metadata-action@v5     @_add_@
        with:     @_add_@
          images: |     @_add_@
            ${{ env.REGISTRY }}/${{ env.STORYBOOK_IMAGE_NAME }}     @_add_@
          tags: |     @_add_@
            type=ref,event=branch     @_add_@
            type=ref,event=branch,suffix={{date 'YYYYMMDD.HHmm'}}     @_add_@
            type=ref,event=tag      @_add_@
            type=semver,pattern={{version}}     @_add_@
            type=semver,pattern={{major}}.{{minor}}     @_add_@
            type=semver,pattern={{major}}     @_add_@
            type=raw,value=latest,enable={{is_default_branch}}      @_add_@
      @_add_@
      - name: Build and push Docker image (storybook)     @_add_@
        uses: docker/build-push-action@v6     @_add_@
        with:     @_add_@
          context: .      @_add_@
          file: ${{ env.DOCKERFILE_PATH }}      @_add_@
          target: storybook     @_add_@
          platforms: linux/amd64,linux/arm64/v8     @_add_@
          push: true      @_add_@
          tags: ${{ steps.meta-storybook.outputs.tags }}      @_add_@
          labels: ${{ steps.meta-storybook.outputs.labels }}      @_add_@
          cache-from: type=gha      @_add_@
          cache-to: type=gha,mode=max     @_add_@
```

Uložte všetky súbory a archivujte repozitár:

```sh
git add .
git commit -m "publishing"
git push
```

Prejdite na stránku svojho repozitára `https://github.com/<github-account>/<pfx>-clinic-office-webc`, pod názvom repozitára stlačte tlačidlo označené _0 Tags_ a na ďalšej stránke stlačte tlačidlo _Create a new release_. V poli _Tag: Select Tag_ zvoľte _Create new tag_, zadajte `v1.0.0` a stlačte _Create_. Do poľa _Release title_ zadajte `v1.0.0` a do poľa _Release notes_ text `Initial release`. Nakoniec stlačte tlačidlo _Publish release_.

![Zverejnenie novej verzie](07-01-publish-release.png)

Prejdite do záložky _Actions_ a počkajte, kým sa úspešne neukončí integrácia projektu pre tag `v1.0.0`. Prejdite na záložku _Code_. V pravom zozname uvidíte sekciu _Packages_ s odkazmi na jednotlivé artefakty vygenerované počas integrácie. Po stlačení jednotlivých odkazov prejdete na stránku s podrobnosťami o použití a nastavení týchto artefaktov.

![Vygenerované artefakty integrácie projektu](07-02-packages.png)

