# Zverejnenie výstupov projektu

Z funkcionálneho hľadiska je pre potreby tohto materiálu použivateľské rozhranie naimplementované. Ostáva ešte zverejniť výstupy projektu pre účely ich ďaľšieho použitia. V tejto kapitole zverejníme projekt v registry [GitHub Packages](https://docs.github.com/en/packages) konkrétne v jeho časti [Container Registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry) a [npm registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry)

## npm registry

Pred zverejnením našej knižnice komponentov ešte upravíme konfiguračné súbory. Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/vite.config.ts` a upravte ho tak aby pri kompilácii projektu boli do výstupu zahrnuté aj implementácie objektov `ReactiveControllers` a `AsyncEvent`

```ts
...

const cwd = path.dirname(fileURLToPath(import.meta.url));

// Every component has own "bundle" and entry point (index.ts) in separate folder
const entries = Object.fromEntries(fg.sync("src/components/*/index.ts").map(file => {   @__remove__@
  const name = path.relative("src/components", file).split("/")[0]; // bundle name from path    @__remove__@
  return [name, path.resolve(cwd, file)];   @__remove__@
}));    @__remove__@
const controllerEntries = fg.sync("src/controllers/**/*.ts", {      @__add__@
  ignore: ["**/*.test.ts", "**/*.spec.ts", "**/*.stories.ts"],      @__add__@
}).map(file => {        @__add__@
  const name = path.relative("src/controllers", file).replace(/\.ts$/, "");     @__add__@
  return [name, path.resolve(cwd, file)];       @__add__@
});     @__add__@
const controllerEntries = fg.sync("src/controllers/**/*.ts").map(file => {      @__add__@
  const rel = path.relative("src", file).replace(/\.ts$/, ""); // e.g. "controllers/my-controller"      @__add__@
  return [rel, path.resolve(cwd, file)];        @__add__@
});     @__add__@
        @__add__@
const entries = Object.fromEntries([        @__add__@
  ...componentEntries,      @__add__@
  ...controllerEntries,     @__add__@
  ["async-event", path.resolve(cwd, "src/async-event.ts")],     @__add__@
]);     @__add__@
...
export default defineConfig({
  build: {
    copyPublicDir: false, @__add__@
    ...
    rolldownOptions: {
      external, // computed external packages @_important_@
      output: {
        format: "es",
        entryFileNames: "[name].js",
        chunkFileNames: "[name]-[hash].js", @__remove__@
        chunkFileNames: "chunks/[name]-[hash].js", @__add__@
        assetFileNames: "assets/[name][extname]",
      },
    },
  },
  ...
})
```

Uložte súbor a v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` vykonajte príkaz 

```sh
npm run build
```

a následne skontrolujte obsah adresára `${WAC_ROOT}/<pfx>-clinic-office-webc/dist`. Bude obsahovať preložené súbory pre všetky vstupné body - _entries_ - vašej knižnice. Adresár `${WAC_ROOT}/<pfx>-clinic-office-webc/dist/chunks` potom obsahuje kód, ktorý je medzi jednotlivými vstupnými skriptami zdieľaný. 

Otvorte teraz súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/package.json` a upravte ho: 

```json
{
  "name": "<pfx>-clinic-office-webc",
  "private": true,  @__remove__@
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

Doplňte do projektu stručné info, vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/README.md`

```md
# <PFX> Clinic Office

Students sample app for cloud native deployment
```

Uložte všetky súbory a v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc`  vykonajte príkaz 


```sh
npm pack --dry-run
```

Skontrolujte výstup tohto príkazu či obsahuje práve tie súbory, ktoré majú byť súčasťou zverejnenej knižnice. 

Otvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.github/workflows/ci-cd.yml` a pridajte na jeho koniec úlohu pre zverejnenie knižnice v [npm registry GitHub Packages](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry). Podmienka `if: startsWith(github.ref, 'refs/tags/v')`  spolu s úvodnou sekciou `on.push.tags` zabezpečí, že sa táto úloha bude vykonávať len v prípadoch kedy kód v repozitárý označíme _tagom_ v tvare [sémantickej verzie](https://semver.org/)

```yaml
name: Clinical Office CI/CD

on:
  push:
    branches: ["main"]
    tags:       @__important__@
      - 'v[0-9]+.[0-9]+.[0-9]+*'        @__important__@
  pull_request:
    branches: ["main"]

env:
  NODE_VERSION: '24.x'

jobs:
  build-and-test:
    ...

  publish-package:      @__add__@
    needs: build-and-test       @__add__@
    runs-on: ubuntu-latest      @__add__@
    if: startsWith(github.ref, 'refs/tags/v') # Only run this job for version tags      @__add__@
    permissions:        @__add__@
      contents: read        @__add__@
      packages: write       @__add__@
      id-token: write       @__add__@
        @__add__@
    steps:      @__add__@
      - uses: actions/checkout@v4       @__add__@
        @__add__@
      - name: Use Node.js ${{ env.NODE_VERSION }}       @__add__@
        uses: actions/setup-node@v4     @__add__@
        with:       @__add__@
          node-version: ${{ env.NODE_VERSION }}     @__add__@
          cache: 'npm'      @__add__@
          registry-url: 'https://npm.pkg.github.com'        @__add__@
          scope: '@${{ github.repository_owner }}'      @__add__@
        @__add__@
      - name: Install dependencies      @__add__@
        run: npm ci     @__add__@
        @__add__@
      - name: Extract version from tag and update package.json      @__add__@
        run: |      @__add__@
          VERSION="${GITHUB_REF_NAME#v}"        @__add__@
          echo "Publishing version: $VERSION"       @__add__@
          npm version "$VERSION" --no-git-tag-version --allow-same-version      @__add__@
        @__add__@
      - name: Ensure scoped package name for GitHub Packages        @__add__@
        run: |      @__add__@
          OWNER="$(echo '${{ github.repository_owner }}' | tr '[:upper:]' '[:lower:]')"     @__add__@
          PKG_NAME="$(node -p "require('./package.json').name")"        @__add__@
          if [[ "$PKG_NAME" != @* ]]; then      @__add__@
            npm pkg set name="@${OWNER}/${PKG_NAME}"        @__add__@
            echo "Renamed package to @${OWNER}/${PKG_NAME} for GitHub Packages"     @__add__@
          fi        @__add__@
        @__add__@
      - name: Analyze & Build       @__add__@
        run: |      @__add__@
          npm run analyze       @__add__@
          npm run build     @__add__@
        @__add__@
      - name: Publish to GitHub Packages        @__add__@
        run: npm publish        @__add__@
        env:        @__add__@
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}      @__add__@
```

Samotné zverejnenie knižnice si ukážeme na konci tejto kapitoly

## Kontajner Backend For Frontend

Cieľom tejto aplikácie je demonštrovasť jej nasadenie formou (_cloude native_)[https://cloud.google.com/learn/what-is-cloud-native] a [micro front-end](https://micro-frontends.org/) architektúry v klastri [Kubernetes]. Aby ste mohli používateľske rozhranie takýmto spôsobom nasadiť, je vhodné aplikovať návrhový vzor [_Backend For FrontEnd](https://samnewman.io/patterns/architectural/bff/) pre každú vertikálnu funkcionalitu v rámci aplikácie. Toho sdosiahnete tým, že pre implementované aplikačné rozhranie vytvoríte kontajnerizovaný obraz - _docker image_. 

>local_library:> Ďalší postup vyžaduje aby ste mali na svojom počítači nainštalovaný subsystém pre vytváranie kontajnerizovaných obrazov. Odporúčame nainštalovať aplikáciu [Docker Desktop](https://docs.docker.com/desktop/) prípadne alternatívne aplikácie, napríklad [Podman Desktop](https://podman-desktop.io/) alebo [Rancher Desktop](https://rancherdesktop.io/), prípadne samostatný runtime založený na [containerd](https://containerd.io/)

Vytvorte adresár `${WAC_ROOT}/<pfx>-clinic-office-webc/build/container` a v ňom súbor `${WAC_ROOT}/<pfx>-clinic-office-webc//home/milung/00/wac/WAC_ROOT/<pfx>-ambulance-ufe/build/container/Dockerfile` s obsahom 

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

Ide o viacfázový predpis pre vytvorenie obrazu kontajnerovej aplikácie, kde predvoľbou `--target production` respektíve `--target storybook` možete vytvoriť buď obraz so serverom poskytujúcim artefakty vašej knižnice alebo server poskytujúci [Storybook] dokumentáciu k elementom tejto knižnice. 

Vytvorte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.dockerignore` s obsahom

```
node_modules
api/node_modules
dist
storybook-static
.git
.vscode
*.log
```

Počas vytvárania obrazu sa do prostredia containerd kopíruje obsah pracovného priečinka, súbor `.dockerignore` špecifikuje ktoré súbory sa kopírovať nemajú, čo môže značne urýchliť samotný proces, napríklad ignorovaním rozsiahlych priečinkov ako je napríklad priečinok `node_modules`. 

Pre ukážku vykonajte v priečinku `${WAC_ROOT}/<pfx>-clinic-office-webc` príkaz

```
docker build --target storybook --tag <pfx>-clinic-office-webc:storybook --file build/container/Dockerfile .
```

Následne vykonajte príkaz 

```sh
docker run --rm -p 8080:8080 <pfx>-clinic-office-webc:storybook
```

a v prehliadači otvorte stránku [http://localhost:8080](http://localhost:8080), kde by ste mali vidieť bežiaci server Storybook s opisom Vašich web komponentov. 

Upravte súbor `${WAC_ROOT}/<pfx>-clinic-office-webc/.github/workflows/ci-cd.yml` a dopl\te úlohy pre generovanie uvedených obrazov

```yaml
name: Clinical Office CI/CD

on:
  ...

env:
  NODE_VERSION: '24.x'
  REGISTRY: ghcr.io   @__add__@
  IMAGE_NAME: ${{ github.repository_owner }}/<pfx>-clinic-office #account name must be lowercase    @__add__@
  STORYBOOK_IMAGE_NAME: ${{ github.repository_owner }}/<pfx>-clinic-office-storybook #account name must be lowercase    @__add__@
  DOCKERFILE_PATH: ./build/container/Dockerfile   @__add__@

jobs:
  build-and-test:
    ...
  publish-package:
    ...
  docker:     @__add__@
    needs: build-and-test     @__add__@
    runs-on: ubuntu-latest      @__add__@
    if: github.event_name != 'pull_request'     @__add__@
    permissions:      @__add__@
      contents: read      @__add__@
      packages: write     @__add__@
      id-token: write     @__add__@
      @__add__@
    steps:      @__add__@
      - uses: actions/checkout@v4     @__add__@
      @__add__@
      - name: Set up QEMU     @__add__@
        uses: docker/setup-qemu-action@v3     @__add__@
      @__add__@
      - name: Set up Docker Buildx      @__add__@
        uses: docker/setup-buildx-action@v3     @__add__@
      @__add__@
      - name: Login to GitHub Container Registry      @__add__@
        uses: docker/login-action@v3      @__add__@
        with:     @__add__@
          registry: ${{ env.REGISTRY }}     @__add__@
          username: ${{ github.actor }}     @__add__@
          password: ${{ secrets.GITHUB_TOKEN }}     @__add__@
      @__add__@
      - name: Docker meta (production)      @__add__@
        id: meta      @__add__@
        uses: docker/metadata-action@v5     @__add__@
        with:     @__add__@
          images: |     @__add__@
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}     @__add__@
          tags: |     @__add__@
            type=ref,event=branch     @__add__@
            type=ref,event=branch,suffix={{date 'YYYYMMDD.HHmm'}}     @__add__@
            type=ref,event=tag      @__add__@
            type=semver,pattern={{version}}     @__add__@
            type=semver,pattern={{major}}.{{minor}}     @__add__@
            type=semver,pattern={{major}}     @__add__@
            type=raw,value=latest,enable={{is_default_branch}}      @__add__@
      @__add__@
      - name: Build and push Docker image (production)      @__add__@
        uses: docker/build-push-action@v6     @__add__@
        with:     @__add__@
          context: .      @__add__@
          file: ${{ env.DOCKERFILE_PATH }}      @__add__@
          target: production      @__add__@
          platforms: linux/amd64,linux/arm64/v8     @__add__@
          push: true      @__add__@
          tags: ${{ steps.meta.outputs.tags }}      @__add__@
          labels: ${{ steps.meta.outputs.labels }}      @__add__@
          cache-from: type=gha      @__add__@
          cache-to: type=gha,mode=max     @__add__@
      @__add__@
      - name: Docker meta (storybook)     @__add__@
        id: meta-storybook      @__add__@
        uses: docker/metadata-action@v5     @__add__@
        with:     @__add__@
          images: |     @__add__@
            ${{ env.REGISTRY }}/${{ env.STORYBOOK_IMAGE_NAME }}-storybook     @__add__@
          tags: |     @__add__@
            type=ref,event=branch     @__add__@
            type=ref,event=branch,suffix={{date 'YYYYMMDD.HHmm'}}     @__add__@
            type=ref,event=tag      @__add__@
            type=semver,pattern={{version}}     @__add__@
            type=semver,pattern={{major}}.{{minor}}     @__add__@
            type=semver,pattern={{major}}     @__add__@
            type=raw,value=latest,enable={{is_default_branch}}      @__add__@
      @__add__@
      - name: Build and push Docker image (storybook)     @__add__@
        uses: docker/build-push-action@v6     @__add__@
        with:     @__add__@
          context: .      @__add__@
          file: ${{ env.DOCKERFILE_PATH }}      @__add__@
          target: storybook     @__add__@
          platforms: linux/amd64,linux/arm64/v8     @__add__@
          push: true      @__add__@
          tags: ${{ steps.meta-storybook.outputs.tags }}      @__add__@
          labels: ${{ steps.meta-storybook.outputs.labels }}      @__add__@
          cache-from: type=gha      @__add__@
          cache-to: type=gha,mode=max     @__add__@
```

Uložte všetky súbory a archivujte repozitár: 

```sh
git add .
git commit -m "publishing"
git push
```

Prejdite na stránku Vášho repozitára `https://github.com/<github-account>/<pfx>-clinic-office-webc`, pod názvom repozitára stlačte na tlačidlo označené _0 Tags_ a na ďalšej stránke stlačte na tlačidlo _Create a new release_. V poli _Tag: Select Tag_ zvoľte _Create new tag_, zadajte `v1.0.0` a stlačte _Create_. Do poľa _Release title_ zadajte `v1.0.0` a do poľa _Release notes_ zadajte text `Initial release`. Nakoniec stlačte tlačidlo _Publish release_. 

![Zverejennie novej verzie](07-01-publish-release.png)

Prejdite do záložky _Actions_ a počkajte kým sa úspešne neukončí integrácia projektu. 

