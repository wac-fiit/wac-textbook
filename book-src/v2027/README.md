# Ukážková aplikácia

Ukážková aplikácia demonštruje vývoj webových aplikácii v architektúrach cloud-native mikroslužbách a mikro front-end. V tejto ukážke budete používať systémy:

* [vite] + [lit] + [Typescript] - pre vytvorenie používateľského rozhrania pomocou web komponentov
* [Golang] - pre implementáciu aplikačného rozhrania (webapi)
* [kubernetes] a docker ako platformu pre nasadzovanie a integráciu jednotlivých mikroslužieb
* [FluxCD] gitops ako spôsob konzistentného nasadenia aplikácie

## <a name="priprava"></a>Príprava na cvičenie

* Inštalácia [Node JS][nodejs], latest version
  * Odporúčame pozrieť nástroj **nvm** na správu verzií NodeJS (v praxi sa môžete stretnúť s projektami vyžadujúcimi rôzne verzie)
* Inštalácia [Visual Studio Code][vscode]
* Nainštalované rozšírenia vo Visual Studio Code:
  * [ESLint (dbaeumer.vscode-eslint)](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
  * [lit-html](https://marketplace.visualstudio.com/items?itemName=bierner.lit-html)
  * [vscode-styled-components](https://marketplace.visualstudio.com/items?itemName=styled-components.vscode-styled-components)
* Inštalácia [Git][git]
* Vytvorený účet na [GitHub]
* Predbežné zoznámenie sa s jazykom [TypeScript][typescript]
  a s knižnicou [Stencil JS][stencil]
* Nainštalovaný systém [Docker Desktop][docker-desktop] s aktivovaným subsystémom [kubernetes][kubernetes], prípadne funkčná inštalácia balíčka docker a minikube na systéme Linux.

## Pracovné prostredie

V cvičeniach sa predpokladá, že všetky aktivity budete realizovať pod jedným priečinkom, ktorý je v texte označený ako `${WAC_ROOT}`. V tomto adresári budú vytvorené všetky repozitáre, ktoré budú vytvorené počas cvičenia a budú do neho umiestňované aj pomocné súbory. Odporúča sa mať v tomto priečinku aj uložený [workspace pre Visual Studio Code](https://code.visualstudio.com/docs/editing/workspaces/workspaces).

Príkazy, ktoré sa používajú na príkazovom riadku predpokladajú použitie [PowerShell] prostredia, ktoré je štandardne dostupné na platforme Windows. Hoci väčšina príkazov je funkčná bez zmeny aj v prostredí [Bash], odporúča sa používať [PowerShell] prostredie aj na platforme Linux a MacOS. Postup inštalácie je popísaný na stránke [Install PowerShell](https://learn.microsoft.com/en-us/powershell/scripting/install/installing-powershell). V mnohých prípadoch sú v texte uvedené aj varianty príkazov pre prostredie bash.

V texte je použitá značka `<pfx>`, ktorú je potrebné nahradiť vlastným prefixom - napr skratka mena a priezviska. Jednotlivé prefixy sa počas semestra musia odlišovať aby pri nasadzovaní do spoločného klastra nedošlo ku konfliktom a nešpecifikovanému správaniu aplikácie.
