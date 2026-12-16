# Guilhem Albus · Réfraction

Le portfolio bilingue utilise Next.js App Router. Les pages françaises commencent à [guilhem-albus.com](https://guilhem-albus.com) et leurs équivalents anglais à [/en](https://guilhem-albus.com/en).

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
- Les trois projets sont définis dans `lib/projects.ts`. Les coordonnées et les métadonnées sont dans `lib/site.ts`.
- Le [CV](https://guilhem-albus.com/Guilhem%20Albus%20%E2%80%94%20CV.pdf) garde son nom et son adresse pour les QR codes imprimés.
- Les images sont servies en WebP et les polices sont locales. Le portrait de couverture est une interprétation photographique du portrait actuel de Guilhem créée avec l’aide de l’IA. La couverture du mémoire est une illustration.
- Les effets de lumière utilisent des courbes et des surfaces projetées sur deux canvas. Ils s’arrêtent hors champ, si la page est masquée ou si le navigateur demande une réduction du mouvement.

## Vérification manuelle

Parcourir les quatre chapitres sur ordinateur et téléphone. Tester la navigation clavier, le choix de langue après défilement, l’ordre des projets, le CV et l’aperçu de partage. Les pages de détail conservent les anciennes adresses françaises.
