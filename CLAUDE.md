# CLAUDE.md — Parlo

## Projet

**Parlo** est un coach d'anglais **oral**, conçu *speaking-first*, pour les francophones. C'est une alternative gratuite à Duolingo et Comigo.

- Cible : adultes (A1 à B1) qui veulent parler anglais au travail et en voyage.
- **Budget serveur/API : 0 €.** Aucun service payant, aucune API sans free tier.
- L'app fonctionne hors-ligne par défaut. Seule la Discussion libre avec Maya nécessite le réseau.

## Stack

| Domaine | Choix |
|---|---|
| Framework | React Native + Expo (SDK stable récent) + **Expo Router** |
| Langage | TypeScript **strict** (`strict: true`) : **aucun `any`**, **aucun `@ts-ignore`** / `@ts-expect-error` |
| Styles | **NativeWind** (Tailwind), avec uniquement les tokens de [DESIGN.md](DESIGN.md). **Aucune couleur hex en dur** dans les composants |
| Stockage | **expo-sqlite** pour les données utilisateur (mots, flashcards, sessions, progression, profil). Le contenu des leçons est du **JSON embarqué** validé par Zod |
| Révision | Répétition espacée **FSRS** via **ts-fsrs**, encapsulé dans `src/lib/srs/` |
| Tests | **jest-expo** (`npm test`) |
| Voix (TTS) | **expo-speech** (voix en-US / en-GB) |
| Voix (STT) | **expo-speech-recognition** + **mode saisie clavier** de secours, toujours disponible |
| Feedback des leçons | Algorithme **local** : Levenshtein / diff mot à mot, en TS pur, sans IA |
| Tuteur IA « Maya » | `src/services/ai/` : une interface commune et des providers interchangeables (**Groq**, **Gemini free tier**) |
| Validation | **Zod** pour toute donnée externe |

### Maya (service IA)
- Interface unique, par exemple `AiTutor` avec `reply(conversation, options)`. Chaque provider l'implémente.
- Le provider est choisi par configuration (variable d'env), jamais en dur dans l'UI.
- Les réponses sont en **JSON strict** et validées par un schéma Zod. En cas d'échec de validation, on applique un fallback propre (message d'erreur UI) : jamais de crash.
- **Clés API uniquement via variables d'environnement** (`.env`, ignoré par git). Seul `.env.example`, sans valeur réelle, est commité.
- Les appels IA ne passent jamais dans un composant : ils passent par le service.

## Architecture cible

À respecter quand on la créera. **Ne pas créer un dossier tant que ce n'est pas demandé.**

**Modèle de données : [docs/DATA-MODEL.md](docs/DATA-MODEL.md) est la source de vérité** (entités, règles métier V1, écran → données, repositories, seuils). Le lire avant de toucher à `domain/`, `content/`, `data/` ou `lib/`, et le mettre à jour dans le même changement.

```
app/                 # Expo Router routes only (thin screens)
src/
  components/        # Reusable UI (Button, Card, MicButton, ChatBubble…)
  features/          # Feature modules (lesson, free-speak, flashcards, words, profile)
  domain/            # Zod schemas + inferred types + named thresholds (imports zod only)
  content/           # Lesson JSON (modules.json, lessons/*.json) + registry, validation, cache
  data/              # Repository interfaces, DataProvider + useRepositories()
    mock/            # In-memory implementations + seed
    sqlite/          # expo-sqlite implementations + migrations (later)
  services/
    ai/              # AiTutor interface + providers (groq, gemini) + Zod schemas
    speech/          # TTS / STT wrappers + keyboard fallback
  lib/               # Pure logic: levenshtein, word diff, SRS (ts-fsrs wrapper), streak, utils
  theme/             # Design tokens (mirrors DESIGN.md)
```

- `app/` contient des écrans fins : ils composent `features/` et `components/` et ne portent aucune logique métier.
- La logique pure (`src/lib/`) et `src/domain/` n'importent ni React ni Expo, ce qui les rend testables sans mock.
- Les types partagés sont les types inférés des schémas Zod de `src/domain/` (pas de dossier `types/`).
- L'accès aux données passe uniquement par les repositories de `src/data/`, obtenus via `useRepositories()`. Les repositories ne portent aucune règle métier.

## Conventions

- **Code, identifiants et commentaires en anglais.**
- **Textes UI en français.** Le contenu pédagogique (phrases, mots, dialogues) est **en anglais**.
- Composants **fonctionnels et typés** (props typées explicitement). Pas de composants de classe.
- **La logique métier reste hors des composants** : on utilise des hooks dans `features/` et des fonctions pures dans `lib/`.
- **Toute donnée externe** (réponse IA, JSON importé, contenu de leçon) est **validée par Zod** avant usage.
- Couleurs, rayons, polices et espacements viennent **exclusivement** des tokens NativeWind définis d'après DESIGN.md.
- En cas de conflit, la section Décisions de DESIGN.md prime sur les maquettes Stitch.
- Accessibilité : `accessibilityLabel` sur les boutons icône. Le texte anglais est identifiable pour le TTS.
- Pas de dépendance ajoutée « au cas où ».

## UI & design

- **Avant de coder une UI** : lire [DESIGN.md](DESIGN.md) **et** consulter l'écran correspondant via le MCP `stitch` (projet `5803335271196433597`).
- Les 7 écrans de référence sont : Accueil, Leçon guidée, Discussion libre, Mes Flashcards, Mots, Profil, Résumé de session.
- Les points marqués **« À confirmer »** dans DESIGN.md se tranchent avec l'utilisateur. Ne jamais les deviner.
- En cas d'écart entre Stitch et la palette de référence (voir la section « Décisions (V1) » de [DESIGN.md](DESIGN.md)), demander avant de choisir.
- **Tout élément pressable passe par `PressableScale`** (`src/components/ui`), jamais par `Pressable` ou un composant Reanimated nu. Ne jamais mettre `className` et un style Reanimated (`useAnimatedStyle`) sur le même composant : sur natif, NativeWind les fusionne en un seul objet, que Reanimated traite comme un style animé, et toutes les classes sont perdues.
- **Le rendu se valide sur Android** (appareil principal), pas seulement sur le web : le web n'utilise pas le même moteur de styles et masque ce genre de bug.

## Environnement & workflow

- **Windows 11 + VS Code.** Les commandes shell sont écrites pour **PowerShell**.
- Appareils de test : Android = appareil principal (development build) ; iPhone = Expo Go pour les vérifications visuelles.
- **C'est Claude qui exécute ou propose les commandes** : l'utilisateur ne tape rien à la main.
- **Une étape à la fois** : faire uniquement ce qui est demandé, puis **résumer ce qui a été fait et s'arrêter**.
- **Demander avant d'installer** toute dépendance absente de la stack ci-dessus.
- **Aucun service payant**, aucune API sans free tier.
- Ne jamais commiter de secrets (`.env`, `.mcp.json`, clés, keystores). Ils sont déjà couverts par `.gitignore`.
- `/ios` et `/android` ne sont pas versionnés (Continuous Native Generation d'Expo).
- Git : ne jamais exécuter git init / add / commit / push. L'utilisateur gère lui-même le versioning.

## Qualité

- Le typecheck (`tsc --noEmit`) doit passer, sans erreur et sans contournement.
- La logique pure (`src/lib/`, schémas Zod, algorithme SRS, diff de prononciation) est couverte par des tests unitaires.
- Les erreurs (réseau, STT indisponible, permission micro refusée, JSON IA invalide) ont toujours un état UI prévu.
