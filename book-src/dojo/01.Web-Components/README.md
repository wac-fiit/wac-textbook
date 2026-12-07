# Webové rozhranie 

V tejto časti cvičení vytvoríme jednoduchú webovú aplikáciu - Ambulance FE. Vychádzame pritom z predpokladu, že náš systém je plne cloud native a náš _feature team_ je zodpovedný za túto funkcionalitu kompletne cez všetky vrstvy systému. To znamená že musí byť schopný samostatne a nezávisle od iných tímov dodať ako _front-end_ - webové používateľské rozhranie, tak aj _back-end_ - webovú službu implementujúcu potrebné aplikačné rozhrania, ako aj _persitency layer_ - systém pre ukladanie údajov. Zároveň musí byť táto funkcionalita ľahko nasaditeľná alebo odstraniteľná z celého systému bez ovplyvnenia iných funkcionalít nasadených v systéme. Tieto požiadavky sú typické pri vývoji formou produktovej rady, umožǔjú flexibilnú organizáciu práce pri vývoji komplexného softvérového systému, rýchle a flexibilné riadenie rôznych variantov produktu, ako aj efektívnu modernizáciu jednotlivých častí systému pri súčasnom zachovaní nízkej technickej erózie celého systému. 

## Architektonický kontext

Riešenie je určené pre systém s nasledujúcimi technickými vlastnosťami: 
* Systém je nasadený do kubernetes klastra. Každý tím spravuje vlastný repozitár s gitops manifestami pre nasadenie všetkých častí danej vertikálnuej funkcionality. Technológia gitops je FlexCD.
* Frontend je riešený ako mikrofrontend riešenie založený na technológii polyfea. V kubernetes klastri je nasadený radič - polyfea-controller - ktorý zabezpečí integráciu mikrofrontendu pre určenú vertikálnu funkcionalitu do spoločného používateľského rozhrania. Tím je zodpovedný za vytvorenie CRD manifestov pre nasadenie svojej funkcionality na frontend.
* každá vertikálna funkcionalita zverejňuje vlastné API vo forme webovej služby s REST rozhraním. Zároveň je špecifikácia API zverejnená a dostupná vývojarom systému príamo v testovacom alebo produkčnom riešení
* špecifikom riešenia je, že každá črta má vlastnú implementáciu škálovateľného úložiska údajov s eventuálnou konzistenciou údajov

![Architektonický kontext systému](context.svg)

## Použité technológie pre webé rozhranie

* **Vite-Lit-Typescript-Storybook** - používateľske rozhranie je vyvíjané technikou _webových komponentov_, ktoré sú potom integrované do spoločného mikro front-end riešenia. 
* **Material Design** - pre zachovanie jednotného vizuálneho dizajnu budeme používať spoločný _design framework_
* **Backend-For-Frontend** - funkcionalita - sada webových komponentov - je zapúzdrená do kontajnera, ktorý poskytuje statické assety pre daný mikrofrontend. Tento je potom nasadený do kubernetes klastra pomocou gitops manifestov, spolu s manifestami pre integráciu UI do polyfea micro front-end platformy
* **CI/CD** - integrácia a nasadenie sú automatizované, tak aby sa minimalizovala doba medzi odovzdaním - __commit__ - a nasadením zmien do cieľového prostredia. 

Na rozdiel od bežného postupu vývoja frontend/SPA aplikácii, nebude vytvárať jeden veľký optimalizovaný balík - bundle - ale budeme využívať modernejšie techniky založené na funkcionalite __import maps__ a HTTP/3. To umožní optimalizovať načítavanie jednotlivých modulov a zdieľať spoločné knižnice medzi jednotlivými vertikálnymi funkcionalitami bez zbytočného opätovného načítavania rovnakej funkcionality z roznych _bundle_.
