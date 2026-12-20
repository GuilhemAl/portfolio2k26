# Guilhem Albus · Réfraction

Le portfolio bilingue utilise Next.js App Router. Les pages françaises commencent à [portfolio.guilhem-albus.com](https://portfolio.guilhem-albus.com) et leurs équivalents anglais à [/en](https://portfolio.guilhem-albus.com/en). L’adresse [guilhem-albus.com](https://guilhem-albus.com) est celle du site de mon activité, qui redirige les anciennes adresses du portfolio.

## Développement

Utiliser Node.js 24 et le fichier de verrouillage npm.

```sh
npm ci
npm run dev
```

Avant chaque publication, lancer les contrôles suivants.

```sh
npm run lint
npm test
npm run build
npm start
```

## Contenus

- Les deux versions partagent les mêmes composants. Les textes de l’accueil sont dans `components/Home.tsx` et les pages du parcours dans `components/BackgroundDetails.tsx`.
- Les trois projets sont définis dans `lib/projects.ts`. L’accueil en présente deux, suivis de l’entrée sur mon activité indépendante (`venture`, dans le même fichier). Les coordonnées et les métadonnées sont dans `lib/site.ts`.
- Le [CV](https://portfolio.guilhem-albus.com/Guilhem%20Albus%20%E2%80%94%20CV.pdf) garde son nom. Les QR codes imprimés pointent vers l’ancienne adresse à la racine, qui doit continuer à rediriger ici.
- Les images sont servies en WebP et les polices sont locales. Le portrait de couverture est une interprétation photographique du portrait actuel de Guilhem créée avec l’aide de l’IA. La couverture du mémoire est une illustration.
- Les scènes de lumière sont dans `lib/light` : le portrait éclairé et le faisceau de fibres sont dessinés en WebGL2 sans librairie, les couvertures des projets sont des plaques en CSS 3D. La classe `scenes`, posée sur `<html>` avant le premier affichage, décide de tout : sans elle (réduction du mouvement demandée, animations suspendues à l’arrivée, WebGL2 absent), la page garde sa composition fixe. Les scènes s’arrêtent hors champ et quand la page est masquée. Sur un écran rapide (120 Hz et plus), elles ne dessinent qu’une image sur deux ou trois, à cadence régulière : la lumière n’en demande pas plus et une carte graphique intégrée tient le rythme.

## Vérification manuelle

Parcourir les quatre chapitres sur ordinateur et téléphone. Tester la navigation clavier, le choix de langue après défilement, l’ordre des projets, le CV et l’aperçu de partage. Les pages de détail conservent les anciennes adresses françaises.
