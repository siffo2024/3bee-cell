# 3BEE CELL — Bechar's Builders of Bio-Ecologic Equating Cell Club

> **« كن عالي الهمة ولا ترضى بغير القمة »**  
> *Vise toujours plus haut, ne te contente que du sommet — Aim high and settle for nothing less than the summit.*

Plateforme web officielle trilingue (**AR | FR | EN**, RTL/LTR automatique), mobile-first et **100 % hébergeable en statique sur GitHub Pages** (`HashRouter` + `base: './'`).

---

## 1. Mise à niveau Supabase v2 (Sans perte de données)

Si vous avez déjà exécuté [`supabase_schema.sql`](./supabase_schema.sql), exécutez simplement le script incrémental [`supabase_upgrade_v2.sql`](./supabase_upgrade_v2.sql) dans **Supabase Dashboard → SQL Editor → New Query** :
1. Ajoute la colonne `skills` (`مهاراتك / Vos compétences`) sur `public.profiles`.
2. Met à jour le trigger `handle_new_user()` et la fonction `get_public_members()`.
3. Met à jour / insère les **6 cellules officielles de 3BEE CELL** (`scientifique-recherche`, `formation`, `communication-media`, `evenementielle`, `environnement-terrain`, `organisation`) et migre en douceur tout profil existant.

*(Pour une installation vierge, exécutez `supabase_schema.sql` puis `supabase_upgrade_v2.sql`.)*

---

## 2. Nouveautés de la v2

- **Identité officielle 3BEE CELL :** Logo officiel (`public/logo.jpg`), thème Vert Émeraude + Or Miel (`#ca8a04` / `#eab308`) et slogan trilingue.
- **Support Trilingue complet (`AR | FR | EN`) :** Sélecteur de langue dans la barre de navigation persisté dans `localStorage`, bascule automatique `dir="rtl"` (`Cairo` / `Tajawal`) pour l'arabe et `dir="ltr"` pour FR/EN.
- **Structure officielle complète :** Page Présentation + Direction (Présidente & Vice-Présidente), Conseil Exécutif (7 postes) et les 6 Cellules officielles avec responsables, adjoints et coordinateurs.
- **Champ Compétences (`skills / مهاراتك`) :** Puces rapides cliquables + texte libre à l'inscription, affichées et recherchables dans le Dashboard Admin (*Demandes d'adhésion* & *Suivi & Discipline*).
- **Hub de Liens protégé & Groupes Instagram :** Les groupes privés (`3bee cell` et groupes des cellules) sont verrouillés (🔒) pour les visiteurs non approuvés et redirigent vers `/#/register` avec notification ; ils se débloquent automatiquement dès validation (`status === 'approved'`).

---

## 3. Personnalisation & Build

- **Liens officiels & Groupe Instagram général `3bee cell` :** modifiez [`src/config/clubConfig.js`](./src/config/clubConfig.js).
- **Liens privés des groupes Instagram des 6 cellules :** modifiez-les directement dans le **Dashboard Admin → Gestion des Événements**.

```bash
npm install
npm run dev      # Développement local
npm run build    # Build statique dans dist/ pour GitHub Pages
```
"# 3bee-cell" 
