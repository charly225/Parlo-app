# DATA-MODEL — Parlo

**Source de vérité du modèle de données.** Les schémas Zod de `src/domain/` en sont l'implémentation : si ce document et le code divergent, on corrige l'un ou l'autre dans le même changement.

Sommaire : 1. Entités · 2. Règles métier (décisions V1) · 3. Écran → données · 4. Repositories · 5. Format du contenu · 6. Seuils · 7. Arborescence · 8. Répétition espacée · 9. Points à confirmer

---

## 1. Entités

| Entité | Stockage | Fichier | Rôle |
|---|---|---|---|
| `Module` | JSON (`modules.json`) | `domain/content.ts` | Étape du parcours, contient N leçons (ordre = ordre du tableau) |
| `Lesson` | JSON (1 fichier par leçon) | `domain/content.ts` | Scénario, exercices, vocabulaire, accent |
| `Exercise` | JSON (dans `Lesson`) | `domain/content.ts` | Union discriminée `repeat` / `respond` / `complete` |
| `VocabItem` | JSON (dans `Lesson`) | `domain/content.ts` | Mot proposé au Résumé (« Ajouter »), copié en `Word` |
| `Word` | SQLite | `domain/word.ts` | Mot sauvegardé (depuis une leçon ou Discussion libre) |
| `Flashcard` | SQLite | `domain/flashcard.ts` | 1 carte par mot, état FSRS (`SrsState`) |
| `ReviewLog` | SQLite | `domain/flashcard.ts` | Historique des notes (stats, réglage FSRS plus tard) |
| `WordDefinition` | SQLite | `domain/definition.ts` | Cache local des définitions demandées à Maya |
| `LessonProgress` | SQLite | `domain/progress.ts` | Leçon terminée : 1re/dernière date, meilleur score, nombre |
| `Session` | SQLite | `domain/session.ts` | `lesson` (résultats d'exercices) ou `free-speak` (échanges) |
| `UserProfile` | SQLite (1 ligne) | `domain/profile.ts` | Nom, niveau, objectif, objectif hebdo, préférences |
| Streak, stats, statut des modules, niveau de maîtrise, prochaine leçon | **Dérivés**, jamais stockés | `src/lib/` (étape suivante) | Fonctions pures calculées depuis Sessions, Progress et Flashcards |

Conventions :
- Dates en **epoch ms** (`number`, → `INTEGER` SQLite).
- Chaque schéma Zod exporte un type du même nom (`export type Lesson = z.infer<typeof Lesson>`).
- Toute donnée externe (JSON de contenu, réponse de Maya) passe par `Schema.parse/safeParse` avant usage.

### Contenu
- **`Utterance`** : `{ text, translationFr }`.
- **`Exercise`** (champs communs : `id`, `instructionFr?`, `tipFr?` = carte « Astuce ») :
  - `repeat` : `target: Utterance`. La phrase est visible ; on l'écoute puis on la répète.
  - `respond` : `prompt: Utterance`, `target: Utterance`, `accepted: string[]`. Cible **masquée** (voir §2).
  - `complete` : `prompt?: Utterance`, `template` (contient exactement un `___`), `answer`, `translationFr` (de la phrase complète), `accepted: string[]` (autres mots acceptés pour le blanc). On dit la phrase entière.
- **`VocabItem`** : `id`, `text`, `translationFr`, `phoneticFr` (ex. `/ak-tchou-li/`), `ipa`, `example`, `falseFriendNoteFr?` (présent ⇒ faux ami).
- **`Lesson`** : `schemaVersion: 1`, `id`, `moduleId`, `title`, `scenarioLabel` (badge), `level`, `accent`, `estimatedMinutes`, `exercises` (≥ 1, ids uniques), `vocabulary` (ids uniques). Pas de champ `order` : l'ordre vient de `Module.lessonIds`.
- **`Module`** : `id`, `title`, `level`, `lessonIds` (ordonnés ; vide tant que le contenu n'est pas écrit).

### Données utilisateur
- **`Word`** : `id`, `text`, `translationFr`, `phoneticFr?`, `ipa?`, `example?`, `falseFriendNoteFr?`, `source` (`{ kind: 'lesson', lessonId }` | `{ kind: 'free-speak', sessionId }`), `createdAt`.
- **`SrsState`** (miroir de `Card` de ts-fsrs, sans le champ déprécié `elapsed_days`) : `state` (`new` / `learning` / `review` / `relearning`), `due`, `stability` (jours), `difficulty`, `scheduledDays`, `learningSteps`, `reps`, `lapses`, `lastReview | null`. `createInitialSrsState(now)` = `createEmptyCard(now)`.
- **`Flashcard`** : `id`, `wordId`, `srs`, `createdAt`.
- **`ReviewRating`** : `again` (« À revoir ») / `hard` (« Presque ») / `good` (« Maîtrisé »). Pas de `easy`.
- **`ReviewLog`** (miroir de `ReviewLog` de ts-fsrs ; état de la carte **avant** la note) : `id`, `cardId`, `rating`, `state`, `due`, `stability`, `difficulty`, `scheduledDays`, `learningSteps`, `reviewedAt`.
- **`MasteryLevel`** : `learning` (1 barre) / `familiar` (2) / `mastered` (3). Dérivé de la stabilité.
- **`WordDefinition`** : `term` (clé = `normalizeTerm(text)`), `text`, `translationFr`, `phoneticFr`, `ipa?`, `example?`, `falseFriendNoteFr?`, `fetchedAt`.
- **`ExerciseResult`** : `exerciseId`, `status` (`passed` / `needs-work` / `skipped`), `attempts`, `transcript | null`, `inputMode | null`, `score` (0–1 ; `skipped` ⇒ 0, imposé par le schéma), `words: WordFeedback[]`, `answerRevealed`.
- **`WordFeedback`** : `{ word, status: 'correct' | 'improve' | 'missing' }`.
- **`Improvement`** : `phrasing` (`wrong`, `right`, `explanationFr`, fourni par Maya) | `pronunciation` (`word`, `ipa?` ; libellé UI « Mot mal reconnu, à retravailler »).
- **`Exchange`** : `user` (`text`, `inputMode`, `correction?: PhrasingImprovement`, `at`) | `maya` (`text`, `translationFr`, `at`).
- **`Session`** : champs communs `id`, `startedAt`, `endedAt | null`, `status` (`in-progress` / `completed` / `partial`), `speakingMs`, `wordsSpoken`, `improvements` (≤ 2), `addedWordIds`.
  - `lesson` : `lessonId`, `clarity: number | null`, `results: ExerciseResult[]`.
  - `free-speak` : `clarity: null` (imposé), `exchanges: Exchange[]`.
  - **Pas d'XP** : supprimé du modèle et du Résumé.
- **`LessonProgress`** : `lessonId`, `firstCompletedAt`, `lastCompletedAt`, `bestScore`, `completions`.
- **`UserProfile`** : `displayName` (vide ⇒ « Bonjour ! »), `level`, `goal` (`work` / `travel` / `both`), `weeklyGoal: { sessionsPerWeek }`, `preferences: { accent, speechRate, correctionLevel, offlineVoice }` (lecture seule en V1). Valeurs par défaut : `DEFAULT_PROFILE`.

---

## 2. Règles métier (décisions V1)

Ces règles seront implémentées en fonctions pures dans `src/lib/` (étape suivante). Les seuils sont dans `src/domain/thresholds.ts` (§6).

**Parcours**
1. Un module contient N leçons. La carte hero affiche la **prochaine leçon non faite du module actif**.
2. Un module se déverrouille quand **toutes les leçons du module précédent** sont terminées (sans score minimum). Dans un module débloqué, les leçons sont libres.
3. Statuts de module (terminé / en cours / verrouillé) dérivés de `LessonProgress`.

**Leçon**

4. Types d'exercice : `repeat`, `respond`, `complete`.
5. `respond` : cible masquée, bouton « Voir la réponse », affichage automatique après un échec (`answerRevealed`).
6. Réussite si score ≥ `PASS_SCORE_THRESHOLD` (0,8). Après `MAX_EXERCISE_ATTEMPTS` (2) essais ratés ⇒ `needs-work`, on continue. « Passer » ⇒ `skipped`, score 0.
7. **Score de la leçon** = moyenne des scores de tous les exercices (les `skipped` comptent 0). Sert à `LessonProgress.bestScore`.
8. **Accent** : l'accent de la leçon prime pour son contenu ; l'accent du profil sert pour Maya et par défaut.

**Résumé et Profil**

9. **Clarté** = moyenne des scores du diff des exercices tentés. Discussion libre ⇒ `null`, affiché « — ».
10. Tuile « Temps parlé » (remplace +XP) = `speakingMs`.
11. **Streak** : un jour compte s'il a au moins 1 session `completed`, ou `partial` avec ≥ 1 exercice ou ≥ 1 échange.
12. **Objectif hebdo** = `sessionsPerWeek` uniquement. Un jour de la semaine est coché selon la règle 11.
13. « Mots maîtrisés » (ex-« Mots appris ») = mots dont la stabilité ≥ `MASTERED_STABILITY_DAYS` (21 j).
14. **Améliorations** : au maximum `MAX_SUMMARY_IMPROVEMENTS` (2). D'abord les corrections de formulation de Maya, puis les mots au plus bas score (proxy de prononciation). Aucune ⇒ message positif.

**Mots et flashcards**

15. **Maîtrise** à 3 niveaux selon la stabilité FSRS : < 7 j ⇒ 1 barre ; 7 à < 21 j ⇒ 2 barres ; ≥ 21 j ⇒ 3 barres. Affichage en 3 barres partout.
16. **Filtres** : `due` = `due ≤ now` ; `mastered` = stabilité ≥ 21 j ; `false-friends` = `falseFriendNoteFr` présent.
17. Notes : Again / Hard / Good (pas de Easy).
18. Flashcard : un tap la retourne. Recto EN + Écouter ; verso FR + phonétique + exemple. Sens EN→FR uniquement.
19. **Sauvegarder un mot crée sa flashcard** (atomique, dans `WordRepository.save`). « Supprimer » supprime le mot, la carte et ses `ReviewLog`. Un terme déjà sauvegardé n'est pas dupliqué.
20. Le vocabulaire d'une leçon **n'est pas ajouté automatiquement** : il est proposé au Résumé avec « Ajouter » par mot.
21. Tags de source en français : « Depuis Discussion libre » / « Depuis la leçon : <titre> ».

**Maya**

22. Définition d'un mot = appel à Maya à la demande, mis en cache (`WordDefinition`). Hors-ligne et pas en cache ⇒ « indisponible ».
23. Chaque réponse de Maya contient `translationFr` (bascule FR/EN sans appel supplémentaire).

**Profil**

24. Pas d'onboarding en V1 (backlog) : `DEFAULT_PROFILE`, `displayName` vide ⇒ « Bonjour ! ».

---

## 3. Écran → données

| Écran | Donnée affichée | Source |
|---|---|---|
| **Accueil** | « Bonjour[, nom] ! », « Niveau A2 » | `profile.get()` |
| | Badge série | dérivé : streak (règle 11) sur `sessions.listBetween` |
| | Carte hero : titre, « Scénario réel • N min d'oral » | `Lesson` choisie par « prochaine leçon » (règle 1) |
| | « N mots à revoir » | `flashcards.countDue(now)` |
| | Modules + statut | `content.listModules()` + `progress.listAll()` (règles 2–3) |
| **Leçon guidée** | Progression, badge scénario | index local / `exercises.length`, `Lesson.scenarioLabel` |
| | Question, 0,8x, réécouter | `Exercise.prompt` (TTS avec `Lesson.accent`) |
| | Phrase cible + surlignage | `target` / `template` + diff ⇒ `WordFeedback[]` |
| | Astuce | `Exercise.tipFr` |
| | *(écriture)* | `sessions.start` → `addExerciseResult` → `finish` ; `progress.recordCompletion` |
| **Discussion libre** | « Maya • Niveau A2 » | `UserProfile.level` |
| | Bulles, FR/EN | `Session.exchanges` (`translationFr` de Maya) |
| | Popover de définition + Sauvegarder | `definitions.get` ou Maya ⇒ `definitions.put` ; `words.save` + `sessions.addWord` |
| **Flashcards** | « 4 / 12 », barre | `flashcards.getDueQueue(now)` chargé au démarrage, index local |
| | Tag source, mot, phonétique, traduction, faux ami, exemple | `WordEntry` (mot + carte) |
| | Intervalles sous les 3 boutons | lib SRS (prévisualisation ts-fsrs) |
| | *(écriture)* | lib SRS ⇒ `flashcards.saveReview(cardId, next, log)` |
| **Mots** | « N mots », « N mots prêts » | `words.count({ filter: 'all' })`, `flashcards.countDue` |
| | Recherche + filtres | `words.list({ filter, query, now })` |
| | Item : texte, phonétique, faux ami, traduction, maîtrise | `WordEntry` + niveau de maîtrise dérivé (règle 15) |
| **Détail d'un mot** | Fiche + « Supprimer » | `words.get(id)`, `words.delete(id)` |
| **Profil** | Initiales, objectif, niveau | `profile.get()` |
| | Série / Temps parlé / Mots maîtrisés | streak ; `sessions.totalSpeakingMs()` ; `words.count({ filter: 'mastered' })` |
| | « N / M sessions » + semaine L→D | `weeklyGoal.sessionsPerWeek` + `sessions.listBetween(début, fin de semaine)` (règle 12) |
| | Préférences de Maya | `UserProfile.preferences` |
| **Résumé** | Titre, scénario, durée | `Session` (+ `Lesson` si `kind = lesson`) |
| | Mots parlés / Clarté / Temps parlé, Série | `wordsSpoken`, `clarity` (« — » si null), `speakingMs`, streak |
| | Points d'amélioration (≤ 2) | `Session.improvements` (règle 14) |
| | Mots ajoutés | `words.getMany(addedWordIds)` |
| | Vocabulaire de la leçon + « Ajouter » | `Lesson.vocabulary` ; déjà ajouté ? `words.findByText` |

---

## 4. Repositories (`src/data/`)

Interfaces dans `src/data/repositories.ts`. Elles **ne contiennent aucune règle métier** : SRS, diff, streak et statut des modules vivent dans `src/lib/` et sont orchestrés par les hooks de `src/features/`. `now` est passé en paramètre partout (tests déterministes).

| Repository | Méthodes |
|---|---|
| `ContentRepository` | `listModules`, `getModule`, `getLesson`, `listLessonsByModule` |
| `ProgressRepository` | `listAll`, `get`, `recordCompletion(lessonId, score, at)` |
| `WordRepository` | `list({ filter, now, query? })`, `count({ filter, now })`, `get`, `getMany`, `findByText`, `save(input, now)` ⇒ `{ word, card, created }`, `delete` (cascade) |
| `FlashcardRepository` | `get`, `getByWordId`, `getDueQueue(now, limit?)`, `countDue(now)`, `saveReview(cardId, next, log)`, `listReviewLogs` — pas de `create`/`delete` publics (1 mot = 1 carte) |
| `SessionRepository` | `start`, `get`, `addExerciseResult`, `addExchange`, `addWord`, `finish(id, summary, now)`, `listBetween(from, to)`, `totalSpeakingMs` |
| `ProfileRepository` | `get`, `update(patch)` (fusion + validation Zod) |
| `DefinitionRepository` | `get(text)`, `put(definition)` |

- `WordEntry = { word, card }` : les listes de mots renvoient toujours la carte (nécessaire pour la maîtrise et les filtres).
- Les implémentations renvoient des **copies** : modifier un objet reçu n'altère jamais le stockage.
- Id inconnu ⇒ `NotFoundError` pour les écritures, `null` pour les lectures.
- **Injection** : `DataProvider` (contexte React, branché dans `app/_layout.tsx`) et `useRepositories()`. Aujourd'hui `createMockRepositories(createSeed(Date.now()))` ; plus tard `createSqliteRepositories(db)` sans changer les écrans.
- `ContentRepository` a une seule implémentation (`createContentRepository`), partagée par mock et SQLite : le contenu est toujours du JSON embarqué.

---

## 5. Format du contenu (`src/content/`)

- `modules.json` : `{ schemaVersion: 1, modules: Module[] }`.
- `lessons/<moduleNo>-<lessonNo>-<slug>.json` : une `Lesson` par fichier. Exemple de référence : `lessons/m01-l01-cafe-london.json`.
- `index.ts` : **registre statique** (Metro n'importe pas de fichiers dynamiquement : chaque nouvelle leçon doit y être importée), validation Zod, cache.
- `validateContent(rawModules, rawLessons)` (pure) vérifie en plus : ids de leçon uniques, chaque `lessonIds` pointe vers une leçon valide, `lesson.moduleId` = module qui la liste, une leçon n'est listée qu'une fois, aucune leçon orpheline.
- `getContentCatalog()` : en **dev**, toute erreur lève une exception explicite ; en **prod**, les leçons invalides sont exclues et l'UI affiche « contenu indisponible ».
- Un test unitaire valide tous les JSON (`src/content/__tests__/content.test.ts`).

---

## 6. Seuils (`src/domain/thresholds.ts`)

| Constante | Valeur | Usage |
|---|---|---|
| `PASS_SCORE_THRESHOLD` | 0,8 | Réussite d'un exercice |
| `MAX_EXERCISE_ATTEMPTS` | 2 | Essais avant `needs-work` |
| `SKIPPED_EXERCISE_SCORE` | 0 | Score d'un exercice passé |
| `FAMILIAR_STABILITY_DAYS` | 7 | Maîtrise : 2 barres |
| `MASTERED_STABILITY_DAYS` | 21 | Maîtrise : 3 barres, filtre « Maîtrisés », « Mots maîtrisés » |
| `MAX_SUMMARY_IMPROVEMENTS` | 2 | Points d'amélioration au Résumé |

---

## 7. Arborescence

```
src/
  domain/          # Zod schemas + z.infer types + thresholds (imports zod only)
  content/         # modules.json, lessons/*.json, index.ts (registry + validation + cache)
  data/            # repositories.ts (interfaces), DataProvider.tsx, contentRepository.ts
    mock/          # in-memory implementations + seed.ts
    sqlite/        # later: migrations + implementations
  lib/             # pure logic (next step): srs/, speech-feedback/, progress/
  services/        # ai/ (Maya) and speech/ (TTS/STT) only
```

---

## 8. Répétition espacée

**ts-fsrs** (v5), encapsulé dans `src/lib/srs/` : la lib convertit `SrsState` ⇄ `Card` (dates ⇄ epoch ms, `elapsed_days` recalculé), mappe `again/hard/good` ⇄ `Rating`, et fournit la prévisualisation des intervalles des 3 boutons. Aucun autre module n'importe ts-fsrs.

---

## 9. Points à confirmer

- **Modules sans leçon** : « Se présenter au travail » et « Donner son avis en réunion » n'ont pas encore de leçon (`lessonIds: []`). Avec la règle 2 telle quelle, un module vide serait « terminé » d'office et débloquerait le suivant. Proposition : un module vide n'est jamais terminé et s'affiche verrouillé (« Bientôt disponible »).
- **Valeurs de `DEFAULT_PROFILE`** reprises des maquettes : niveau A2, objectif « travail et voyage », 5 sessions/semaine, accent en-US, vitesse 1, corrections « standard », voix hors-ligne activée.
