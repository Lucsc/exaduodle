# Exaduodle

Le jeu quotidien d'Exaduo : devine ton collègue du jour en 8 essais, puis enchaîne trois défis bonus (image zoomée, emojis, « Qui a dit ça ? »).

👉 https://lucsc.github.io/exaduodle/

## Lancer en local

```bash
npm install
npm run dev          # http://localhost:5173/exaduodle/
```

| Commande             | Rôle                                                        |
| -------------------- | ----------------------------------------------------------- |
| `npm run dev`        | Serveur de développement                                    |
| `npm run lint`       | ESLint                                                      |
| `npm run check:data` | Vérifie les données (ids, noms, photos, emojis…)            |
| `npm run build`      | Build de production dans `dist/`                            |

## Ajouter un collègue

1. **Photo** : dépose `public/colleagues/<prenom>.png` (carré, ~200 px suffit).
2. **Fiche** : ajoute une entrée à la fin de `ENTITIES` dans `src/data/entities.js` avec un `id` nouveau (jamais réutilisé) et tous les attributs : `size`, `team`, `age`, `eyeColor`, `joinYear`, `gender`, `salary` (`+` à `++++`), `role`, `photo`.
   - `secret: true` : le personnage peut être proposé mais n'est jamais la réponse du jour (Kirby, Nunu & Willump, Ludovier…).
3. **Défi zoom** (optionnel) : ajoute ses images `dark` / `clear` dans `public/zoom/<prenom>/` et une entrée dans `PICTURES` (`src/data/zoom.js`) avec le **même `entityId`**.
4. **Défi emojis** (optionnel) : ajoute une entrée dans `src/data/emojis.js` avec le **même `id`**. Colle les emojis directement (pas d'entités HTML comme `&#x1F1F5;`).
5. **Citations** (optionnel) : ajoute une entrée dans `src/data/citations.js` avec le **même `id`** et au moins 3 phrases tirées de Teams, chacune avec sa date (`JJ/MM/AAAA`) et sa conversation (`"privé"` pour un 1:1). Des phrases qu'un autre collègue aurait pu écrire, mais pas des banalités (« bonjour »), sans le prénom de l'auteur et sans rien de confidentiel (clients, montants, vie perso, sécurité) : le site est public. 90 caractères maximum : coupe avec « … » et remplace un prénom par « […] ».
6. Lance `npm run check:data` : il signale un id qui ne correspond pas au bon nom, une image manquante, une citation en double, etc.

> Ajouter quelqu'un à `ENTITIES` change l'ordre du tirage des jours suivants (pas celui du jour même déjà joué).

## Comment la réponse du jour est tirée

`getDailyEntity()` (`src/data/entities.js`) : à chaque « cycle », les collègues non `secret` sont mélangés avec une graine fixe, puis on en prend un par jour. Chacun passe une fois par cycle, jamais deux jours de suite, et l'ordre n'est plus prévisible (avant, c'était l'ordre de la liste).
Le jour change à **minuit heure locale**.

## Comment les défis bonus sont tirés

`getBonusDraws()` (`src/data/bonusDraw.js`) rejoue les jours depuis le 8 décembre 2026 et compte, pour chaque bonus (zoom, emojis, citation), combien de fois chacun est passé. Chaque jour, on tire au hasard l'un des moins passés, sans reprendre celui de la veille ni quelqu'un déjà pris ce jour-là. Tout le monde passe donc autant, jamais deux jours de suite, et sans cycle repérable. Le résultat ne dépend que de la date : même tirage pour tout le monde. Avant `BONUS_DRAW_START`, le zoom et les emojis gardent l'ancienne formule (qui faisait revenir la même personne tous les 6 ou 17 jours) pour ne pas changer des défis déjà joués.
`npm run check:data` simule un an de tirages et échoue si deux défis du même jour tombent sur la même personne, ou si quelqu'un revient deux jours de suite.

## Défi « Qui a dit ça ? »

Une citation Teams par jour (`src/data/citationChallenge.js`), 5 essais. Chaque erreur débloque un indice : équipe, poste, année d'arrivée, puis initiale. Les indices débloqués restent cachés tant qu'on ne clique pas dessus. À la fin, la carte révèle l'auteur, la date et la conversation.
Chaque collègue avance d'une citation à chaque passage : une phrase ne revient qu'après toutes les autres de la même personne. De même, le zoom passe à la photo suivante du collègue.

## Idées en attente

- **Défi CV** : le code existe (`src/components/CVChallengePage.jsx`, `src/data/cvChallenge.js`) mais il est débranché tant qu'on n'a pas de vrais CV à mettre dedans (pour l'instant, 4 profils d'exemple). Pour le rebrancher : le remettre dans `useGame.js`, `App.jsx`, `BonusSelector.jsx`, `ActionFooter.jsx` et `share.js`, à la place ou en plus du défi citation.

## Déploiement

Chaque push sur `main` déclenche `.github/workflows/deploy.yml` : `npm ci` → lint → `check:data` → build → GitHub Pages. Si les données sont incohérentes, le déploiement s'arrête.
