# Parlo — Design System

> Source : projet Stitch **« Parlo Language Coach App »** (ID `5803335271196433597`), 7 écrans mobiles en 390 px de large, lus via le MCP `stitch` le 2026-12-03.
> Les valeurs ci-dessous proviennent du `tailwind.config` embarqué dans le HTML Stitch, identique sur les 7 écrans, et des classes réellement utilisées.
> Les arbitrages V1 sont regroupés dans la section **Décisions (V1)** (§8). En cas de conflit, ils priment sur les maquettes Stitch.

---

## 1. Direction artistique — « Warm Confidence »

Parlo s'adresse à des adultes qui veulent parler anglais au travail et en voyage. L'interface doit donc paraître sérieuse et rassurante, sans infantiliser l'utilisateur. Le fond crème chaud (`#F8F6F2`), les cartes blanches à fine bordure beige et le Deep Teal donnent une base calme et professionnelle. Le Terracotta est réservé à l'action de parler (micro, CTA). Le design est plat : aucune ombre, de grands rayons, des icônes au trait et une typographie Plus Jakarta Sans / Inter. Le feedback est bienveillant : on surligne en vert ce qui est réussi et en ambre ce qui reste à améliorer. Le rouge n'apparaît jamais dans le feedback pédagogique : il est réservé aux erreurs techniques (token `error`).

---

## 2. Tokens de couleur

Les noms de tokens sont ceux de Stitch. La colonne « Réf. » indique le rôle correspondant dans la palette de référence.

### 2.1 Base & neutres

| Token Stitch | Hex | Réf. | Usage observé |
|---|---|---|---|
| `surface` | `#F8F6F2` | background | Fond de tous les écrans, top bar et dock de Discussion libre |
| `surface-card` | `#FFFFFF` | surface/card | Cartes, tab bar, boutons icône, chips neutres |
| `surface-subtle` | `#F7EFEB` | — | Fond des icônes verrouillées, tag source flashcard, phrase de contexte, hover des boutons icône, jours à venir |
| `surface-tip` | `#FDF8F3` | — | Carte « Astuce » du coach (Leçon guidée) |
| `surface-user-bubble` | `#EDF4F3` | — | Bulle utilisateur (chat), bannière de révision (Mots) |
| `on-surface` | `#1C1917` | text | Texte principal. Sert aussi de fond au popover sombre de définition |
| `on-surface-muted` | `#625D5B` | — | Texte secondaire : sous-titres, phonétique, onglets inactifs, placeholders |
| `outline-variant` | `#E8E2D9` | border | Bordure par défaut des cartes, séparateurs, piste des barres de progression |
| `outline` | `#CCC5C2` | — | **Réservé** (non utilisé dans les 7 écrans) |

### 2.2 Marque

| Token Stitch | Hex | Réf. | Usage observé |
|---|---|---|---|
| `primary` | `#115E59` | primary (Deep Teal) | Onglet actif, remplissage des barres de progression, chip de filtre actif, bouton « Maîtrisé », switch actif, anneau de focus, spinner du micro |
| `on-primary` | `#FFFFFF` | — | Texte et icônes posés sur `primary` |
| `primary-container` | `#E9F3F1` | — | Badge de niveau, boutons « écouter », fond d'icône, avatar, mot surligné |
| `on-primary-container` | `#003734` | — | Texte posé sur `primary-container` |
| `primary-border` | `#8FD3CC` | — | Bordure des éléments actifs ou mis en avant (carte hero, module en cours, bulle utilisateur, hover) |
| `terracotta` | `#E86A33` | accent voix/CTA | Bouton micro, CTA principaux (« Commencer à parler », « Réviser », « Continuer… »), icône de flamme de la série |
| `on-terracotta` | `#1C1917` | — | Texte et icônes posés sur terracotta (**sombre**, pas blanc) |
| `terracotta-container` | `#FFEDE7` | — | Fond d'icône (Discussion libre, astuce, série), anneau externe du micro |
| `on-terracotta-container` | `#5A1C00` | — | **Réservé** |

### 2.3 Feedback & erreur

| Token Stitch | Hex | Réf. | Usage |
|---|---|---|---|
| `success` | `#166534` | success texte | Mots réussis (Leçon), coche de module terminé, flèche de correction, point « Maîtrisé », chip « + Ajoutés » |
| `success-container` | `#DCFCE7` | success fond | Fond des mots réussis et des pastilles de succès |
| `on-success-container` | `#14532D` | — | **Réservé** |
| `on-success` | `#FFFFFF` | — | **Réservé** |
| `on-warning-container` | `#92400E` | improve texte | Mot à améliorer, alerte « Faux ami », chip « À retravailler », bouton « À revoir » |
| `warning-container` | `#FEF3C7` | improve fond | Fond des éléments ci-dessus |
| `warning-border` | `#F59E0B` | improve bordure | Bordure du bouton « À revoir », points ambre « À revoir » |
| `error` | `#B91C1C` | error texte | **Nouveau token** (absent de Stitch). Erreurs techniques : réseau, STT indisponible, permission micro refusée, réponse IA invalide, état erreur du micro |
| `error-container` | `#FEE2E2` | error fond | Fond des messages et bannières d'erreur |

---

## 3. Typographie

- **Titres** : Plus Jakarta Sans. Seules les graisses 600 et 700 sont chargées.
- **Texte** : Inter. Seules les graisses 400, 500 et 600 sont chargées.
- Familles : `display`, `headline`, `title` et `label-lg` utilisent Plus Jakarta Sans ; `body` et les autres `label` utilisent Inter.
- Chargement : `@expo-google-fonts/plus-jakarta-sans` et `@expo-google-fonts/inter` (noms exacts des familles fixés à l'init).

| Rôle demandé | Token Stitch | Taille / interligne | Graisse | Letter-spacing | Famille | Exemple observé |
|---|---|---|---|---|---|---|
| display | `display-lg` | 36 / 42 | 700 | -0.5px | Plus Jakarta | **Réservé** |
| display (mobile) | `display-lg-mobile` | 26 / 32 | 700 | -0.4px | Plus Jakarta | « Session terminée ! », mot de la flashcard |
| h1 | `headline-lg` | 24 / 30 | 700 | -0.3px | Plus Jakarta | « Bonjour, Alex », « Mon vocabulaire », phrase cible de la leçon |
| h2 | `headline-md` | 20 / 26 | 700 | -0.2px | Plus Jakarta | Titre de la carte hero, traduction de la flashcard, métriques |
| h3 / section | `headline-sm` | 17 / 22 | 700 | -0.1px | Plus Jakarta | Titres de section, question du tuteur, mot dans la liste |
| title | `title-md` | 15 / 20 | 600 | 0 | Plus Jakarta | Titres de carte, items de liste, nom « Maya » |
| body | `body-md` | 14 / 20 | 400 | 0 | Inter | Bulles de chat, traductions, lignes de préférences |
| caption | `body-sm` | 13 / 18 | 400 | 0 | Inter | Sous-titres et métadonnées |
| label (bouton) | `label-lg` | 15 / 20 | 600 | 0 | **Plus Jakarta** | Texte des CTA |
| label | `label-md` | 12 / 16 | 600 | 0.2px | Inter | Badges, chips, onglets |
| label (overline) | `label-sm` | 11 / 14 | 600 | 0.6px | Inter, en MAJUSCULES | « PROCHAINE SESSION » |

Les nombres utilisent `tabular-nums` (compteurs, durées, scores). Le texte en anglais est balisé `lang="en"`.

---

## 4. Espacements, rayons, ombres, mouvement

### 4.1 Espacement (grille de 4px)

| Token | xs | sm | md | lg | xl | 2xl | 3xl |
|---|---|---|---|---|---|---|---|
| Valeur | 4px | 8px | 12px | 16px | 20px | 24px | 32px |

- Marge latérale des écrans : `xl` (20px). Espace vertical entre sections : `xl` (20px).
- Padding des cartes : `xl` (20px) pour les cartes principales, `lg` (16px) pour les cartes secondaires et les items, `md` (12px) pour les tuiles de métriques.
- Conteneur : `max-w-md` (448px), centré. Les maquettes font 390px de large.

### 4.2 Rayons

| Token | Valeur | Ancien nom Stitch | Usage |
|---|---|---|---|
| `radius-xs` | 8px | `sm` | Surlignage de mots (feedback), mot surligné dans le chat |
| `radius-sm` | 12px | `md` | Carrés d'icône, alerte « Faux ami », onglets (zone de focus) |
| `radius-md` | 16px | `lg` | Éléments de liste (items Mots), popover de définition, phrase de contexte |
| `radius-lg` | 20px | `card` | Cartes, bulles de chat, barre de recherche, boutons d'évaluation |
| `radius-xl` | 24px | `flashcard` | Flashcard et les cartes empilées dessous |
| `radius-full` | 9999px | `full` | Boutons, chips, badges, avatars, barres de progression, switch |

En NativeWind, `radius-md` s'écrit `rounded-md`, etc.

### 4.3 Ombres

**Aucune ombre.** Le design est plat : la hiérarchie repose sur les bordures 1px (`outline-variant`, ou `primary-border` pour les éléments mis en avant) et sur les contrastes de fond.

### 4.4 Mouvement & interaction

| Token | Durée | Easing | Usage |
|---|---|---|---|
| `tap-feedback` | 120ms | ease-out | Pression (`active:scale-[0.96–0.98]`), changements de couleur |
| `surface-enter` | 220ms | cubic-bezier(0.2, 0, 0, 1) | **Réservé** |

- Focus : anneau de 2px `primary`, avec un décalage de 2 à 4px sur les CTA.
- Désactivé : opacité 40 %, aucune interaction (boutons, switch, inputs).
- Icônes : `lucide-react-native`, en recréant l'équivalent visuel des icônes Stitch (trait de 1.75).

---

## 5. Composants récurrents

### Boutons
| Variante | Style | États observés |
|---|---|---|
| **CTA voix / primaire** (`button-with-icon`) | `rounded-full`, fond `terracotta`, texte `on-terracotta`, `label-lg`, padding `2xl`/`md`, pleine largeur, icône micro (et une onde sonore dans Discussion libre) | hover opacity 95 %, active scale 0.98, focus ring |
| **CTA compact** | Même style en `px-lg py-sm` (« Réviser ») | active scale 0.97 |
| **Primary teal (plein)** | `rounded-lg`, fond `primary`, texte `on-primary` (« Maîtrisé ») | active scale 0.97 |
| **Secondary (contour)** | `surface-card` avec bordure `outline-variant` (« Presque ») ou `warning-border` (« À revoir ») | active scale 0.97 |
| **Bouton texte** | Sans fond, `on-surface-muted`, `label-md` (« Refaire cette session ») | hover vers `on-surface` |
| **Bouton icône** (`button-icon`) | Cercle de 40px, `surface-card`, bordure `outline-variant` (fermer, retour, aide) | hover `surface-subtle` |
| **Bouton écouter** | Cercle de 36px, fond `primary-container`, icône `primary`. Variante pill avec le libellé « Écouter » | hover opacity 90 % |
| **Action de bulle** | Cercle de 28px transparent, icône `on-surface-muted` (réécouter, traduire) | hover `surface-subtle` et `primary` |
| Désactivé | Opacité 40 %, aucune interaction | — |

### Bouton micro (Leçon guidée)
Cercle de 80px, fond `terracotta`, icône de 32px, entouré de 2 anneaux concentriques (`terracotta-container`, puis `terracotta` à 30 %). Deux boutons secondaires l'encadrent : « Écouter modèle » et « Passer ».

| État | Rendu |
|---|---|
| idle | `terracotta` (hover, active scale 0.96) |
| recording | `terracotta` + anneau pulsé |
| processing | Spinner `primary` |
| error | Token `error` (`error` / `error-container`) |

### Cartes
- **Action / hero** (`card-action`) : `rounded-lg`, bordure `primary-border`, padding `xl`, avec overline, titre, méta et CTA.
- **Interactive** (`card-interactive`) : carrée, bordure `outline-variant`, passe à `primary-border` au survol, avec un carré d'icône de 44px.
- **Standard / « elevated »** : `rounded-lg`, bordure `outline-variant`, **sans ombre** (identique à la carte standard).
- **Tip** : fond `surface-tip`, icône ampoule sur `terracotta-container`.
- **Métrique** : grille de 3 colonnes, valeur en `headline-sm/md` et libellé en `body-sm`.
- **Liste groupée** : une carte avec des séparateurs `divide-outline-variant` (préférences du Profil).

### Bulles de chat (Discussion libre)
- **IA (gauche)** : `surface-card`, bordure `outline-variant`, `rounded-lg`, largeur max 85–88 %, avec les actions réécouter et traduire.
- **Utilisateur (droite)** : fond `surface-user-bubble`, bordure `primary-border`. Un mot peut y être tapé : il est alors surligné en `primary-container` et souligné.
- **Popover de définition** : fond `on-surface`, texte blanc, `rounded-md`, flèche, bouton terracotta « + Sauvegarder ».

### Feedback (chips et surlignage)
- **Mot réussi** : `success-container` / `success`, `rounded-xs`.
- **Mot à améliorer** : `warning-container` / `on-warning-container`, souligné en pointillés `warning-border`.
- **Correction** : phrase fautive barrée (fond warning), puis une flèche `success`, puis la phrase corrigée en `primary`.
- **Chip de statut** : « À retravailler » (warning), « + Ajoutés » (success), « Faux ami » (warning).

### Badges & chips
- `badge-numeric` : série (flamme terracotta et « 5 jours »), sur `surface-card` avec bordure.
- `badge-level` : « Niveau A2 », « Scénario : … » sur `primary-container`.
- `badge-dot` : point de 8px `primary`.
- **Chips de filtre** (Mots) : actif = `primary` plein ; inactif = `surface-card` avec bordure. Une variante porte un point ambre.
- **Chip de mot** : pill avec bordure, `label-md` (Résumé).
- **Bascule FR / EN** : pill avec bordure (Discussion libre).

### Tab bar
4 entrées : **Parcours · Parler · Mots · Profil**. « Parler » est un bouton d'action qui ouvre la Discussion libre, pas un onglet (§8.22). Fixée en bas, fond `surface-card`, bordure haute `outline-variant`, icône de 24px et `label-md`. Onglet actif en `primary` (icône plus opaque), inactif en `on-surface-muted`. Elle n'apparaît que sur Accueil, Mots et Profil.

### Barres de progression
- **Linéaire** : piste `outline-variant`, remplissage `primary`, `rounded-full`. Hauteur 8px (Leçon, objectif du Profil) ou 6px (Flashcards).
- **Maîtrise à 3 barres** : barres verticales `primary` ou `outline-variant` (Mots).
- **Points de maîtrise** : `success` = maîtrisé, `warning-border` = à revoir.
- **Semaine (L à D)** : cercles de 28px. Fait = `primary` avec coche ; en cours = `primary-container` avec un point ; à venir = `surface-subtle`.

### Parcours (liste de modules)
3 états : **terminé** (coche `success`), **en cours** (bordure `primary-border`, point `primary`, chevron), **verrouillé** (`opacity-70`, cadenas sur `surface-subtle`).

### Formulaires
- **Recherche** : `rounded-lg`, icône loupe ; le focus passe la bordure en `primary-border`.
- **Switch** : 48×28, `primary` quand il est activé, pastille blanche de 20px. Désactivé : opacité 40 %.

### Flashcard
Carte `rounded-xl` avec 2 cartes empilées dessous (`surface-subtle`, `surface-card`). Contenu : tag source, mot (`display-lg-mobile`), phonétique (francisée), bouton Écouter, séparateur, traduction (`primary`), alerte faux ami, phrase de contexte (mot surligné).

---

## 6. Inventaire par écran

| # | Écran | Rôle | Composants | Vient de | Va vers |
|---|---|---|---|---|---|
| 1 | **Accueil** (tab Parcours) | Hub quotidien : prochaine session, accès libre, progression du parcours | Header (salutation, badge série, badge niveau), carte hero et CTA voix, 2 cartes interactives, liste des modules (3 états), tab bar | Résumé (« Continuer vers le parcours »), tab bar, abandon de leçon sans exercice fait | Leçon guidée (CTA, module en cours ou module terminé ; les modules verrouillés ne sont pas cliquables), Discussion libre, Mes Flashcards, onglets Mots et Profil |
| 2 | **Leçon guidée** | Exercice oral guidé par scénario, avec feedback mot à mot | Bouton fermer, barre de progression, badge scénario, carte question (vitesse 0.8x, réécouter), carte phrase cible avec surlignage de feedback, carte astuce, micro 80px, « Écouter modèle », « Passer ». Bouton aide masqué en V1 (§8.26) | Accueil (CTA ou module), Résumé (« Refaire cette session ») | Résumé de session (fin de leçon). Bouton fermer et retour Android : modale de confirmation stylée (§8.21, §8.28). Plein écran, sans tab bar |
| 3 | **Discussion libre** (bouton Parler) | Conversation libre avec l'IA Maya | Top bar sticky (retour, avatar Maya et statut, bascule FR/EN), bulles IA et utilisateur, popover de définition « + Sauvegarder », « Expliquer en français », bouton mode clavier, CTA voix « Appuyer pour parler » | Accueil (carte), bouton Parler de la tab bar, Résumé (« Nouvelle discussion ») | Résumé de session (retour = « Terminer et voir le résumé »). Retour Android : Résumé si ≥ 1 échange, sinon écran précédent (§8.27). Sans tab bar. Mode clavier : bascule dans l'écran |
| 4 | **Mes Flashcards** | Révision par répétition espacée | Bouton retour, titre « Révision du jour • 4 / 12 », barre de progression fine, flashcard empilée, 3 boutons d'évaluation (À revoir 1 min / Presque 1 jour / Maîtrisé 4 jours) | Accueil (carte), Mots (« Réviser ») | Écran d'origine (retour = `back()`, §8.23). Sans tab bar |
| 5 | **Mots** (tab Mots) | Bibliothèque de vocabulaire sauvegardé | Header et compteur, bannière de révision et CTA, recherche, chips de filtre (Tous / À revoir / Maîtrisés / Faux amis), liste de mots (écouter, indicateur de maîtrise), tab bar | Tab bar, Flashcards (retour) | Mes Flashcards (« Réviser »), bottom sheet de détail d'un mot (contenu : §8.29), autres onglets |
| 6 | **Profil** (tab Profil) | Stats, objectif hebdo, préférences de Maya | Avatar initiales, 3 cartes de stats, carte objectif (barre et semaine), liste des préférences (accent, vitesse, niveau de correction, switch hors-ligne), tab bar | Tab bar | Autres onglets. Lignes de préférences non cliquables en V1 |
| 7 | **Résumé de session** | Bilan après une leçon ou une discussion (complet ou partiel) | Médaillon de succès, titre display, 3 métriques (mots parlés, clarté, XP/série), 2 cartes d'amélioration (correction, prononciation), chips des mots ajoutés, CTA « Continuer vers le parcours », bouton texte « Refaire cette session » (« Nouvelle discussion » après une Discussion libre) | Leçon guidée (fin ou abandon avec ≥ 1 exercice), Discussion libre | Accueil (CTA), Leçon guidée (« Refaire cette session ») ou Discussion libre (« Nouvelle discussion », §8.24). Sans tab bar |

---

## 7. Mapping NativeWind (exemple)

> Ceci est un exemple, aligné sur la section **Décisions (V1)** (§8). Pas de `darkMode` en V1.

```js
// tailwind.config.js — extrait proposé, NON créé
module.exports = {
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#F8F6F2',     // background
          card: '#FFFFFF',
          subtle: '#F7EFEB',
          tip: '#FDF8F3',
          'user-bubble': '#EDF4F3',
        },
        'on-surface': {
          DEFAULT: '#1C1917',     // text
          muted: '#625D5B',
        },
        outline: {
          DEFAULT: '#CCC5C2',     // reserved
          variant: '#E8E2D9',     // border
        },
        primary: {
          DEFAULT: '#115E59',     // Deep Teal
          container: '#E9F3F1',
          border: '#8FD3CC',
        },
        'on-primary': {
          DEFAULT: '#FFFFFF',
          container: '#003734',
        },
        terracotta: {
          DEFAULT: '#E86A33',     // voice / CTA
          container: '#FFEDE7',
        },
        'on-terracotta': {
          DEFAULT: '#1C1917',
          container: '#5A1C00',   // reserved
        },
        success: {
          DEFAULT: '#166534',     // success text (WCAG AA on container)
          container: '#DCFCE7',
        },
        'on-success': '#FFFFFF',            // reserved
        'on-success-container': '#14532D',  // reserved
        warning: {
          container: '#FEF3C7',   // improve background
          border: '#F59E0B',      // improve borders and dots
        },
        'on-warning-container': '#92400E',  // improve text (WCAG AA)
        error: {
          DEFAULT: '#B91C1C',     // error text (new, not in Stitch)
          container: '#FEE2E2',
        },
      },
      fontFamily: {
        // React Native needs one family per weight. Loaded from
        // @expo-google-fonts/plus-jakarta-sans and @expo-google-fonts/inter;
        // exact family names are fixed at init.
        display: ['PlusJakartaSans_700Bold'],
        headline: ['PlusJakartaSans_700Bold'],
        title: ['PlusJakartaSans_600SemiBold'],
        'label-lg': ['PlusJakartaSans_600SemiBold'], // CTA labels
        body: ['Inter_400Regular'],
        'body-medium': ['Inter_500Medium'],
        label: ['Inter_600SemiBold'],
      },
      fontSize: {
        caption: ['13px', { lineHeight: '18px' }], // = body-sm
      },
      borderRadius: {
        xs: '8px',
        sm: '12px',
        md: '16px',     // list items
        lg: '20px',     // cards
        xl: '24px',     // flashcard
        full: '9999px',
      },
      opacity: {
        disabled: '0.4',
      },
      // No boxShadow tokens: flat design, separation by borders only.
    },
  },
};
```

Les tokens `spacing` (xs à 3xl) et le reste de `fontSize` (§3, §4.1) peuvent être ajoutés tels quels dans `extend`.

---

## 8. Décisions (V1)

Ces arbitrages priment sur les maquettes Stitch en cas de conflit.

### Couleurs
1. **Feedback success** : texte `#166534` sur `#DCFCE7`.
2. **Feedback improve** : texte `#92400E` sur `#FEF3C7`, bordures et points `#F59E0B`. Raison : contraste WCAG AA (les valeurs de référence `#15803D` et `#D97706` sont abandonnées).
3. **Error (nouveau token)** : texte `#B91C1C` sur `#FEE2E2`.
4. **Noms des tokens** : on conserve les noms Stitch (`surface`, `surface-card`, `outline-variant`…).
5. **Pas de mode sombre en V1** : aucune déclaration `darkMode`.

### Formes & surfaces
6. **Rayons** : `radius-md` 16 (éléments de liste), `radius-lg` 20 (cartes), `radius-xl` 24 (flashcard). Les rayons 8 et 12 deviennent `radius-xs` et `radius-sm` (§4.2).
7. **Design plat** : aucune ombre, la séparation se fait par bordures. La carte « elevated » n'a donc pas d'ombre.

### États
8. **Désactivé** : opacité 40 %, aucune interaction.
9. **Micro** : idle = `terracotta` ; recording = `terracotta` + anneau pulsé ; processing = spinner `primary` ; error = token `error`.

### Typographie & icônes
10. **Caption** = `body-sm` 13 px.
11. **Label des CTA** (`label-lg`) : Plus Jakarta Sans.
12. **Polices** : `@expo-google-fonts/plus-jakarta-sans` et `@expo-google-fonts/inter` (noms exacts fixés à l'init).
13. **Icônes** : `lucide-react-native`, en recréant l'équivalent visuel des icônes Stitch.
14. **Phonétique** : notation francisée par défaut, API affichée dans le détail du mot.

### Navigation
15. Module du parcours → **Leçon guidée**.
16. Détail d'un mot = **bottom sheet**.
17. Préférences du Profil = **V2** (lignes non cliquables en V1).
18. Mode clavier = **bascule dans l'écran courant**, pas d'écran dédié.
19. « FR / EN » = **traduction affichée sur place**.
20. « Expliquer en français » = **requête à Maya**.
21. **Abandon d'une leçon** : dialogue de confirmation, puis Résumé partiel si au moins 1 exercice est fait, sinon retour à l'Accueil.
22. **« Parler » dans la tab bar** = bouton d'action, pas un onglet : `router.push('/free-speak')`. La Discussion libre n'a pas de tab bar.
23. **Retour depuis Mes Flashcards** = `router.back()` : on revient à l'écran d'origine (Accueil ou Mots).
24. **Résumé après une Discussion libre** : « Refaire cette session » devient « Nouvelle discussion » et fait `router.replace('/free-speak')`. Après une leçon, « Refaire cette session » fait `router.replace('/lesson/:id')`.
25. **Modules du parcours** : les modules terminés sont cliquables (refaire la leçon) ; les modules verrouillés ne le sont pas.
26. **Bouton « aide » de la Leçon guidée** : masqué en V1.
27. **Retour matériel Android dans la Discussion libre** : Résumé s'il y a eu au moins 1 échange, sinon `router.back()`.
28. **Dialogue d'abandon de leçon** : modale stylée avec les tokens (pas d'`Alert` natif). Elle se code avec l'écran Leçon guidée.
29. **Détail d'un mot (contenu V1)** : mot, traduction, phonétique francisée + API, phrase d'exemple, bouton « Écouter » (TTS), « Ajouter aux flashcards » / « Supprimer ».
30. **Bottom sheet** : route `/word/[wordId]` présentée en `formSheet` (react-native-screens), sans dépendance supplémentaire.

### Tokens non utilisés
31. Conservés et marqués **« Réservé »** : `display-lg`, `outline`, `on-success`, `on-success-container`, `on-terracotta-container`, `surface-enter`.

> Note : le canevas Stitch « Parlo - Design System » (nœud `node_16521397379052261916`) n'est pas exposé comme écran par le MCP ; son contenu n'a pas pu être lu.
