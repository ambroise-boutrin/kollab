/**
 * Textes du site vitrine en français et en anglais.
 * Les pages anglaises vivent sous /en, avec des adresses en anglais.
 */
export type Lang = 'fr' | 'en'

export type PageKey = 'home' | 'features' | 'audience' | 'compare' | 'pricing' | 'download' | 'news' | 'faq'

/** Adresse de chaque page dans chaque langue. */
export const ROUTES: Record<PageKey, Record<Lang, string>> = {
  home: { fr: '/', en: '/en' },
  features: { fr: '/fonctionnalites', en: '/en/features' },
  audience: { fr: '/pour-qui', en: '/en/who-its-for' },
  compare: { fr: '/comparatif', en: '/en/compare' },
  pricing: { fr: '/tarifs', en: '/en/pricing' },
  download: { fr: '/telecharger', en: '/en/download' },
  news: { fr: '/nouveautes', en: '/en/changelog' },
  faq: { fr: '/faq', en: '/en/faq' },
}

/** Retrouve la page et la langue à partir d'une adresse (sans barre finale). */
export function matchRoute(path: string): { key: PageKey; lang: Lang } | null {
  const p = path === '' ? '/' : path
  for (const key of Object.keys(ROUTES) as PageKey[]) {
    for (const lang of ['fr', 'en'] as Lang[]) {
      if (ROUTES[key][lang] === p) return { key, lang }
    }
  }
  return null
}

export const langOf = (path: string): Lang => (path === '/en' || path.startsWith('/en/') ? 'en' : 'fr')

type Cell = boolean | 'soon' | 'part'

const fr = {
  nav: { features: 'Fonctionnalités', audience: 'Pour qui', compare: 'Comparatif', pricing: 'Tarifs', download: 'Télécharger', faq: 'FAQ' },
  langSwitch: { label: 'EN', title: 'Read this page in English' },
  header: { home: 'Kollab, accueil', login: 'Connexion', try: 'Essayer', trySuffix: 'gratuitement', menu: 'Menu', close: 'Fermer', prices: 'Tarifs', pricesFrom: 'dès 0 €' },
  promo: { text: 'Offre Fondateur : 3,99 € par mois, prix bloqué. 20 places, jusqu’au 30 avril 2027.', short: 'Fondateur : 3,99 € par mois, prix bloqué.', cta: 'Devenir fondateur' },
  footer: {
    tag: "Le code, les sprints et l'équipe au même endroit.",
    product: 'Produit',
    openApp: "Ouvrir l'app",
    demo: 'Démo sans compte',
    news: 'Nouveautés',
    faq: 'Questions fréquentes',
    legal: 'Légal',
    legalNote: '',
  },
  soon: 'Bientôt',
  hero: {
    titleA: 'De la tâche ',
    titleHl: 'à la PR fusionnée.',
    titleB: ' Sans rien recopier.',
    lead: 'Chaque tâche a sa branche et sa PR. Kollab suit les tests et la passe en Terminé à la fusion. Le sprint et le chat sont autour. Gratuit jusqu’à 5 membres, sur web, téléphone et ordinateur.',
    signup: 'Créer mon compte',
    prices: 'Gratuit jusqu’à 5 · Équipe 9,99 €/mois',
    demo: "Essayer sans s'inscrire",
    video: 'Démonstration : une tâche glissée de colonne en colonne, puis attribuée à Léa',
    you: 'Toi',
  },
  product: {
    kicker: 'Le produit',
    title: 'Fait pour les équipes qui livrent du code ensemble.',
    board: {
      title: "Le sprint, visible d'un coup d'œil.",
      text: 'Glisse les tâches, estime en points, vois la charge de chacun. Kollab prévient si le sprint déborde.',
      alt: "Attribution d'une tâche avec la charge de chaque membre",
    },
    chat: {
      title: 'Une discussion qui reste liée au travail.',
      textA: 'Salons, fichiers, mentions et commande ',
      code: '/tache',
      textB: '. Tes salons Discord arrivent dans le chat, dans les deux sens.',
      video: 'Démonstration : un message avec une mention, puis une tâche créée avec /tache',
    },
    phone: {
      title: 'Dans ta poche aussi.',
      text: 'Réponds, avance une tâche ou note un bug en quelques gestes. Hors ligne, tout part au retour du réseau.',
      video: 'Démonstration sur téléphone : une réponse depuis une notification, le sprint en une seule liste, puis un bug noté',
    },
    docs: {
      title: 'Des documents qui font pro.',
      text: 'Comptes rendus, specs et rétros mis en page, rangés dans des dossiers colorés. Tape / pour un tableau, une image, une liste. Export PDF en un clic.',
      video: 'Démonstration : un compte rendu, le menu /, puis un tableau rempli',
    },
    calls: {
      title: 'Ça sonne, on décroche.',
      text: "Appels et visio depuis le chat, partage d'écran. Ta présence : Disponible, Occupé, Ne pas déranger.",
      video: "Démonstration : un appel au salon, Léa et Sami décrochent, puis on raccroche",
    },
    home: {
      title: 'Ton accueil, rangé comme tu veux.',
      text: 'Tes tâches, les échéances et l’activité. Déplace et agrandis les blocs.',
      video: "Démonstration : le bloc Échéances déplacé puis agrandi sur l'accueil",
    },
    pr: {
      title: 'Une tâche, sa branche, sa PR.',
      text: 'Branche créée en un clic, tests suivis, diff commenté. Approuve et fusionne sans quitter Kollab : la tâche passe en Terminé.',
      video: 'Démonstration : une PR, ses tests, puis Approuver et Fusionner. La tâche passe en Terminé',
    },
  },
  more: {
    kicker: 'Et aussi',
    items: [
      { title: 'Lien client', text: 'Ton client suit l’avancement, sans compte.' },
      { title: 'Poker planning', text: 'Tout le monde vote, les cartes se retournent ensemble.' },
      { title: 'Feuille de route', text: 'Sprints et grosses tâches sur une frise.' },
      { title: 'Planning', text: 'Échéances et sprints au mois, avec tes rendez-vous Google, Outlook ou Apple.' },
      { title: 'Export PDF', text: 'Sprints et documents, prêts à envoyer.' },
      { title: 'Écrire à plusieurs', text: 'Chacun voit le curseur des autres.' },
      { title: 'Résumé du lundi', text: 'Ta semaine par email.' },
      { title: 'Recherche Ctrl+K', text: 'Tâches, messages et docs, avec aperçu.' },
      { title: 'Corbeille', text: 'Rien n’est perdu pendant 30 jours.' },
    ] as { title: string; text: string; soon?: boolean }[],
  },
  integrations: {
    kicker: 'Intégrations',
    title: 'Branché sur les outils que tu utilises déjà.',
    items: [
      { name: 'GitHub', text: 'Relire, approuver, fusionner. La tâche se ferme seule.', color: '#0F0F14' },
      { name: 'Discord', text: 'Tes salons reliés au chat, fichiers compris.', color: '#5865F2' },
      { name: 'Google', text: 'Connexion en un clic. Ton agenda dans le Planning.', color: '#1F5FC4' },
      { name: 'Trello', text: 'Ton tableau importé, colonnes et commentaires compris.', color: '#1868DB' },
      { name: 'Notion', text: 'Tes bases deviennent des tâches, tes pages des documents.', color: '#191919' },
      { name: 'Jira', text: 'Tes tickets importés depuis un simple CSV.', color: '#0C66E4' },
    ],
  },
  download: {
    kicker: 'Installer',
    title: 'Kollab en un clic.',
    lead: 'Rien à télécharger. Mises à jour automatiques.',
    open: 'Ouvrir dans le navigateur',
    install: 'Installer l’app',
    installed: 'Installé. Kollab est dans tes apps.',
    desktop: 'Ou l’app de bureau',
    ready: 'Raccourcis, notifications, mises à jour auto.',
    notReady: 'Bientôt. En attendant, Kollab marche dans le navigateur.',
    mine: 'Ton système',
    go: 'Télécharger ↓',
    os: {
      windows: 'Windows 10 et 11 · .exe',
      mac: 'Puces Apple et Intel · .dmg',
      linux: 'AppImage',
    },
    alerts: [
      { os: 'Windows', t: 'alerte au lancement ? « Informations complémentaires », puis « Exécuter quand même ».' },
      { os: 'macOS', t: 'bloqué ? Réglages, Confidentialité et sécurité, « Ouvrir quand même ».' },
    ],
    help: {
      title: 'Installer Kollab',
      ios: ['Touche Partager', 'Puis « Sur l’écran d’accueil »'],
      safari: ['Menu Fichier', 'Puis « Ajouter au Dock »'],
      android: ['Menu ⋮ du navigateur', 'Puis « Installer l’application »'],
      chrome: ['Icône d’installation dans la barre d’adresse', 'Ou menu ⋮, puis « Installer Kollab »'],
      other: ['Ton navigateur n’installe pas les apps web', 'Ouvre ce site dans Chrome, Edge ou Safari'],
      close: 'Compris',
    },
  },
  steps: {
    kicker: 'Démarrer',
    items: [
      { b: 'Connecte-toi', t: ' avec GitHub, Google, Discord ou un email.' },
      { b: 'Invite ton équipe', t: ' avec le lien du groupe.' },
      { b: 'Lance le sprint', t: '.' },
    ],
  },
  pricing: {
    kicker: 'Tarifs',
    title: 'Un prix par équipe, pas par personne.',
    titleA: 'Un prix par équipe.',
    titleB: 'Pas par personne.',
    sub: 'Un seul outil au lieu de cinq.',
    foot: 'Prix TTC, TVA non applicable. Renouvellement automatique, résiliable en un clic.',
    monthly: 'Par mois',
    yearly: 'Par an',
    yearlyNote: '-20 % à l’année',
    compare: 'Comparer les offres →',
    steps: ['Crée ton compte en 30 secondes.', 'Nomme ton groupe.', 'Paie par carte. Tu arrêtes quand tu veux.'],
    stepsLabel: 'Comment ça marche',
    plans: [
      { name: 'Gratuit', price: '0 €', per: '', priceYear: '0 €', perYear: '', was: '', bill: 'Pour toujours', billYear: 'Pour toujours', tag: '', cta: 'Créer mon groupe', tone: 'free', list: ['Jusqu’à 5 membres', '1 Go de fichiers', 'Tableau, sprints, chat, documents', 'Appels à deux, sans Discord'] },
      { name: 'Équipe', price: '9,99 €', per: 'par mois', priceYear: '7,99 €', perYear: 'par mois', was: '9,99 €', bill: 'Sans engagement', billYear: 'Facturé 95,88 € par an', tag: '30 jours offerts, résiliable en un clic', cta: 'Essayer 30 jours', tone: 'team', list: ['Jusqu’à 25 membres', '20 Go de fichiers', 'Discord relié au chat', 'Appels et visio à plusieurs'] },
      { name: 'Fondateur', price: '3,99 €', per: 'par mois, prix bloqué', priceYear: '3,99 €', perYear: 'par mois, prix bloqué', was: '', bill: 'Facturé 47,88 € par an · annuel uniquement', billYear: 'Facturé 47,88 € par an · annuel uniquement', tag: '20 places', cta: 'Devenir fondateur', tone: 'founder', list: ['Tout ce qu’a Équipe', 'Pour les 20 premières équipes', 'Jusqu’au 30 avril 2027', 'Ton avis compte pour la suite'] },
    ],
  },
  roadmap: {
    kicker: 'Feuille de route',
    title: 'Ce qui arrive dans Kollab.',
    cols: [
      { when: 'Disponible', color: 'k-bg-mint', items: ['Tableau, sprints et poker planning', 'Revues de PR : approuver, fusionner', 'Chat relié aux salons Discord', 'Appels, visio et présence', 'Documents mis en page, dossiers, export PDF', 'Accueil à ranger, hors ligne', 'Import Trello, Notion et Jira', 'Lien client en lecture seule', 'Planning relié à Google, Outlook et Apple'] },
      { when: 'Ensuite', color: 'k-bg-yellow', items: ['Versions des documents', 'Commentaires sur un passage'] },
      { when: 'Plus tard', color: 'k-bg-lilac', items: ['PDF annotés ensemble', 'Tableaux blancs'] },
    ],
    history: "Voir l'historique des versions →",
  },
  faq: {
    kicker: 'Questions fréquentes',
    title: 'Tu te demandes peut-être…',
    items: [
      { q: 'Kollab est-il gratuit ?', a: 'Oui, jusqu’à 5 membres. Au-delà, l’offre Équipe coûte 9,99 € par mois pour tout le groupe, avec 30 jours d’essai.' },
      { q: 'Faut-il installer quelque chose ?', a: "Non, Kollab marche dans le navigateur. Il existe aussi en app pour téléphone et ordinateur." },
      { q: 'Puis-je essayer sans créer de compte ?', a: 'Oui. La démo ouvre une équipe d’exemple avec une visite guidée. Rien n’est enregistré.' },
      { q: 'Combien de personnes dans un groupe ?', a: '5 en Gratuit, 25 avec l’offre Équipe. Kollab est pensé pour 2 à 15 personnes.' },
      { q: 'Où sont stockées mes données ?', a: 'À Paris, chez Supabase. Chaque groupe ne voit que ses données.' },
      { q: 'Faut-il un compte GitHub ?', a: "Non. Google, Discord ou un email suffisent. GitHub sert seulement pour les PR." },
      { q: 'Et sans réseau ?', a: 'Tu continues. Tout part au retour du réseau.' },
      { q: 'Je suis sur Trello, Notion ou Jira. Je dois tout refaire ?', a: 'Non. Exporte ton projet, dépose le fichier dans Tableau › Importer : tâches, colonnes, personnes et commentaires arrivent en 2 minutes.' },
      { q: 'Comment inviter mon équipe ?', a: "Page Groupe : crée un lien d'invitation, choisis le rôle, partage-le." },
    ],
    /** Questions en plus, seulement sur la page FAQ (l'accueil garde les 9 premières). */
    more: [
      { title: 'Prix et abonnement', items: [
        { q: 'Le prix est-il par personne ?', a: 'Non, par équipe. L’offre Équipe coûte 9,99 € par mois pour tout le groupe, jusqu’à 25 membres, ou 7,99 € par mois à l’année (95,88 € par an).' },
        { q: 'C’est quoi l’offre Fondateur ?', a: 'Tout ce qu’a Équipe pour 3,99 € par mois, facturé 47,88 € par an, prix bloqué. Réservée aux 20 premières équipes, jusqu’au 30 avril 2027.' },
        { q: 'Comment marche l’essai de 30 jours ?', a: 'L’offre Équipe est offerte 30 jours. Tu peux résilier en un clic avant la fin.' },
        { q: 'Puis-je arrêter quand je veux ?', a: 'Oui. L’abonnement se renouvelle tout seul et se résilie en un clic, sans engagement au mois.' },
        { q: 'Que change l’offre Équipe ?', a: '25 membres au lieu de 5, 20 Go de fichiers au lieu de 1 Go, Discord relié au chat, appels et visio à plusieurs.' },
      ] },
      { title: 'GitHub et le code', items: [
        { q: 'Comment une tâche est-elle liée à GitHub ?', a: 'Chaque tâche a sa branche et sa PR. Tu crées la branche en un clic depuis la tâche.' },
        { q: 'Peut-on relire une PR dans Kollab ?', a: 'Oui. Tu vois les tests et le diff, tu commentes, tu approuves et tu fusionnes. La tâche passe en Terminé à la fusion.' },
        { q: 'Kollab marche-t-il sans code ?', a: 'Oui. Tableau, sprints, chat, documents et appels marchent sans GitHub. Kollab sert aussi aux équipes qui ne codent pas.' },
      ] },
      { title: 'Équipe et outils', items: [
        { q: 'Peut-on relier Discord ?', a: 'Oui, avec l’offre Équipe. Tes salons Discord arrivent dans le chat de Kollab, dans les deux sens, fichiers compris.' },
        { q: 'Peut-on s’appeler dans Kollab ?', a: 'Oui. Appels et visio depuis le chat, avec partage d’écran. À deux en Gratuit, à plusieurs avec l’offre Équipe.' },
        { q: 'Un client peut-il suivre le projet ?', a: 'Oui. Partage-lui un lien : il suit l’avancement sans créer de compte.' },
        { q: 'Les documents s’exportent-ils ?', a: 'Oui, en PDF en un clic. Les sprints aussi.' },
        { q: 'Mon agenda apparaît-il dans Kollab ?', a: 'Oui. Le Planning montre tes rendez-vous Google, Outlook ou Apple à côté des échéances et des sprints.' },
      ] },
      { title: 'Installation et données', items: [
        { q: 'Sur quels appareils ?', a: 'Dans le navigateur, sur iPhone et Android, et en app de bureau pour Windows, macOS et Linux.' },
        { q: 'Pourquoi une alerte au lancement de l’app de bureau ?', a: 'L’app n’est pas encore signée. Sur Windows : « Informations complémentaires », puis « Exécuter quand même ». Ou installe Kollab depuis le navigateur, sans alerte.' },
        { q: 'Et si je supprime quelque chose par erreur ?', a: 'Tout passe par la corbeille et reste récupérable pendant 30 jours.' },
      ] },
    ],
  },
  final: { sub: 'Gratuit jusqu’à 5 membres.', title: 'Lance ton prochain sprint sur Kollab.', try: 'Essayer gratuitement', demo: 'Voir la démo', discord: 'Rejoindre le Discord' },
  home: {
    tabsKicker: 'Le produit',
    tabsTitle: 'De la tâche à la fusion.',
    tabsSub: 'Un seul outil au lieu de cinq : tableau, PR, chat, docs et appels.',
    tabs: ['Tâche et PR', 'Tableau', 'Chat', 'Documents', 'Appels', 'Téléphone'],
    marquee: ['Tâche ↔ PR', 'Kanban', 'Revues de PR', 'Sprints', 'Poker planning', 'Chat', 'Discord', 'Appels', 'Documents', 'Export PDF', 'Lien client', 'Planning', 'Feuille de route', 'Ctrl+K', 'Hors ligne'],
    marqueeLabel: 'Ce que fait Kollab',
    statementA: 'Moins d’onglets.',
    statementB: 'Plus de code livré.',
    pause: 'Mettre en pause',
    play: 'Relancer',
    stats: [
      { n: '9,99 €', l: 'par mois pour toute l’équipe' },
      { n: '2 à 15', l: 'personnes par équipe' },
      { n: '3', l: 'web, téléphone, ordinateur' },
    ],
    casesKicker: 'Pour qui',
    casesTitle: 'Pour les équipes qui codent.',
    casesSub: 'Projets étudiants, startups, associations.',
    casesMore: 'Voir les exemples →',
    prev: 'Précédent',
    next: 'Suivant',
    explore: 'Voir les fonctionnalités →',
  },
  pages: {
    features: { kicker: 'Fonctionnalités', title: "Tout ce qu'il faut pour livrer à plusieurs.", lead: 'Ce qui marche déjà, et ce qui arrive.' },
    pricing: { kicker: 'Tarifs', title: 'Gratuit pour commencer, 9,99\u00a0€ pour grandir.', lead: 'Un prix par équipe. 30 jours d’essai sur l’offre Équipe.' },
    download: { kicker: 'Télécharger', title: 'Kollab, partout où tu travailles.', lead: 'Navigateur, téléphone, Windows, macOS et Linux.' },
    faq: { kicker: 'Questions fréquentes', title: "Les réponses aux questions qu'on nous pose." },
    audience: { kicker: 'Pour qui', title: 'Pensé pour les équipes qui codent ensemble.', lead: 'De 2 à 15 personnes. Trois exemples.' },
    compare: { kicker: 'Comparatif', title: 'Un seul outil au lieu de cinq.', lead: 'Tableau, revues de PR, chat, documents et appels au même endroit.' },
  },
  audiences: [
    {
      bg: 'k-bg-yellow',
      who: 'Projets étudiants',
      title: "Le projet de fin d'année, sans le chaos.",
      story: 'Quatre étudiants, six semaines, un rendu. Chacun sait qui fait quoi.',
      points: ['Invitations par lien en 10 secondes', 'Charge visible pour éviter qu’un seul fasse tout', 'Comptes rendus exportés en PDF'],
    },
    {
      bg: 'k-bg-coral',
      who: 'Petites équipes de dev',
      title: 'Le sprint et les PR au même endroit.',
      story: 'Cinq devs qui jonglaient entre Trello, GitHub et Discord. Tout est maintenant au même endroit.',
      points: ['PR approuvée et fusionnée dans Kollab', 'Salons Discord reliés au chat', 'Appels et partage d’écran'],
    },
    {
      bg: 'k-bg-mint',
      who: 'Associations tech',
      title: 'Des bénévoles qui avancent ensemble.',
      story: "Des bénévoles qui changent chaque année. Les nouveaux retrouvent tout dans l'historique.",
      points: ['Rôles et invités en lecture seule', 'Salons par sujet', 'Liens importants épinglés'],
    },
  ],
  compare: {
    head: 'Fonction',
    yes: 'Oui',
    no: 'Non',
    part: 'En partie',
    rows: [
      'Tableau kanban',
      'Attribution avec la charge de chacun',
      'Chat d’équipe en direct',
      'Cartes de PR GitHub dans le chat',
      'Relecture des PR',
      'Sprints et poker planning',
      'Documents à plusieurs',
      'Appels audio et vidéo',
      'Gratuit pour les petites équipes',
    ],
    note: '« En partie » : via une extension, une offre payante ou de façon limitée. Offres gratuites, novembre 2026. Les marques citées appartiennent à leurs propriétaires.',
  },
  news: { kicker: 'Nouveautés', title: 'Ce qui a changé dans Kollab.', next: 'Voir ce qui arrive ensuite →', locale: 'fr-FR' },
  waitlist: {
    title: 'Reçois les nouveautés.',
    text: 'Un email par grosse nouveauté. Un par mois au plus.',
    label: 'Adresse email',
    placeholder: 'toi@exemple.fr',
    submit: "M'inscrire",
    sending: 'Envoi…',
    done: "C'est noté.",
    error: 'Échec. Réessaie dans un instant.',
    legal: 'Uniquement pour ces emails. Désinscription à tout moment.',
    privacy: 'Confidentialité',
  },
}

export type Copy = typeof fr

const en: Copy = {
  nav: { features: 'Features', audience: "Who it's for", compare: 'Compare', pricing: 'Pricing', download: 'Download', faq: 'FAQ' },
  langSwitch: { label: 'FR', title: 'Lire cette page en français' },
  header: { home: 'Kollab, home', login: 'Log in', try: 'Try it', trySuffix: 'free', menu: 'Menu', close: 'Close', prices: 'Pricing', pricesFrom: 'from €0' },
  promo: { text: 'Founder offer: €3.99 a month, price locked. 20 spots, until April 30, 2027.', short: 'Founder: €3.99 a month, price locked.', cta: 'Become a founder' },
  footer: {
    tag: 'Code, sprints and your team in one place.',
    product: 'Product',
    openApp: 'Open the app',
    demo: 'Demo, no account',
    news: 'Changelog',
    faq: 'FAQ',
    legal: 'Legal',
    legalNote: '',
  },
  soon: 'Soon',
  hero: {
    titleA: 'From task ',
    titleHl: 'to merged PR.',
    titleB: ' Nothing to copy.',
    lead: 'Every task gets its branch and its PR. Kollab tracks the checks and moves it to Done when it merges. Sprint and chat built in. Free up to 5 members, on web, phone and desktop.',
    signup: 'Create my account',
    prices: 'Free up to 5 · Team €9.99/month',
    demo: 'Try it without signing up',
    video: 'Demo: a task dragged from column to column, then assigned to Léa',
    you: 'You',
  },
  product: {
    kicker: 'The product',
    title: 'Built for teams that ship code together.',
    board: {
      title: 'Your sprint at a glance.',
      text: "Drag tasks, estimate in points, see everyone's workload. Kollab warns you when the sprint is overloaded.",
      alt: "Assigning a task while seeing each member's workload",
    },
    chat: {
      title: 'Conversations that stay tied to the work.',
      textA: 'Channels, files, mentions and the ',
      code: '/tache',
      textB: ' command. Your Discord channels show up in the chat, both ways.',
      video: 'Demo: a message with a mention, then a task created with /tache',
    },
    phone: {
      title: 'In your pocket too.',
      text: 'Reply, move a task or log a bug in a few taps. Offline, everything syncs when you are back.',
      video: 'Phone demo: a reply from a notification, the sprint in a single list, then a bug logged',
    },
    docs: {
      title: 'Documents that look professional.',
      text: 'Meeting notes, specs and retros, nicely laid out and sorted into colored folders. Type / for a table, an image, a list. PDF export in one click.',
      video: 'Demo: meeting notes, the / menu, then a table filled in',
    },
    calls: {
      title: 'It rings, you pick up.',
      text: 'Voice and video calls from the chat, screen sharing. Your presence: Available, Busy, Do not disturb.',
      video: 'Demo: a channel call, Léa and Sami pick up, then we hang up',
    },
    home: {
      title: 'Your home page, arranged your way.',
      text: 'Your tasks, due dates and activity. Move and resize the blocks.',
      video: 'Demo: the Due dates block moved, then resized on the home page',
    },
    pr: {
      title: 'One task, its branch, its PR.',
      text: 'Branch created in one click, checks tracked, diff with comments. Approve and merge without leaving Kollab: the task moves to Done.',
      video: 'Demo: a PR, its checks, then Approve and Merge. The task moves to Done',
    },
  },
  more: {
    kicker: 'And also',
    items: [
      { title: 'Client link', text: 'Your client follows progress, no account needed.' },
      { title: 'Planning poker', text: 'Everyone votes, the cards flip together.' },
      { title: 'Roadmap', text: 'Sprints and big tasks on a timeline.' },
      { title: 'Planning', text: 'Due dates and sprints by month, with your Google, Outlook or Apple events.' },
      { title: 'PDF export', text: 'Sprints and documents, ready to send.' },
      { title: 'Write together', text: "Everyone sees each other's cursor." },
      { title: 'Monday summary', text: 'Your week by email.' },
      { title: 'Ctrl+K search', text: 'Tasks, messages and docs, with preview.' },
      { title: 'Trash', text: 'Nothing is lost for 30 days.' },
    ],
  },
  integrations: {
    kicker: 'Integrations',
    title: 'Plugged into the tools you already use.',
    items: [
      { name: 'GitHub', text: 'Review, approve, merge. The task closes on its own.', color: '#0F0F14' },
      { name: 'Discord', text: 'Your channels linked to the chat, files included.', color: '#5865F2' },
      { name: 'Google', text: 'One-click sign-in. Your calendar in Planning.', color: '#1F5FC4' },
      { name: 'Trello', text: 'Your board imported, lists and comments included.', color: '#1868DB' },
      { name: 'Notion', text: 'Databases become tasks, pages become documents.', color: '#191919' },
      { name: 'Jira', text: 'Your tickets imported from a plain CSV.', color: '#0C66E4' },
    ],
  },
  download: {
    kicker: 'Install',
    title: 'Kollab in one click.',
    lead: 'Nothing to download. Automatic updates.',
    open: 'Open in your browser',
    install: 'Install the app',
    installed: 'Installed. Kollab is in your apps.',
    desktop: 'Or the desktop app',
    ready: 'Shortcuts, notifications, auto updates.',
    notReady: 'Soon. Meanwhile, Kollab works in your browser.',
    mine: 'Your system',
    go: 'Download ↓',
    os: {
      windows: 'Windows 10 and 11 · .exe',
      mac: 'Apple silicon and Intel · .dmg',
      linux: 'AppImage',
    },
    alerts: [
      { os: 'Windows', t: 'warning on launch? “More info”, then “Run anyway”.' },
      { os: 'macOS', t: 'blocked? Settings, Privacy & Security, “Open Anyway”.' },
    ],
    help: {
      title: 'Install Kollab',
      ios: ['Tap Share', 'Then “Add to Home Screen”'],
      safari: ['File menu', 'Then “Add to Dock”'],
      android: ['Browser menu ⋮', 'Then “Install app”'],
      chrome: ['Install icon in the address bar', 'Or menu ⋮, then “Install Kollab”'],
      other: ['Your browser can’t install web apps', 'Open this site in Chrome, Edge or Safari'],
      close: 'Got it',
    },
  },
  steps: {
    kicker: 'Get started',
    items: [
      { b: 'Sign in', t: ' with GitHub, Google, Discord or an email.' },
      { b: 'Invite your team', t: ' with the group link.' },
      { b: 'Start the sprint', t: '.' },
    ],
  },
  pricing: {
    kicker: 'Pricing',
    title: 'One price per team, not per person.',
    titleA: 'One price per team.',
    titleB: 'Not per person.',
    sub: 'One tool instead of five.',
    foot: 'Prices include tax (VAT not applicable). Renews automatically, cancel in one click.',
    monthly: 'Monthly',
    yearly: 'Yearly',
    yearlyNote: '20% off yearly',
    compare: 'Compare plans →',
    steps: ['Create your account in 30 seconds.', 'Name your team.', 'Pay by card. Stop whenever you want.'],
    stepsLabel: 'How it works',
    plans: [
      { name: 'Free', price: '€0', per: '', priceYear: '€0', perYear: '', was: '', bill: 'Forever', billYear: 'Forever', tag: '', cta: 'Create my team', tone: 'free', list: ['Up to 5 members', '1 GB of files', 'Board, sprints, chat, docs', 'One-to-one calls, no Discord'] },
      { name: 'Team', price: '€9.99', per: 'per month', priceYear: '€7.99', perYear: 'per month', was: '€9.99', bill: 'No commitment', billYear: 'Billed €95.88 a year', tag: '30 days free, cancel in one click', cta: 'Try 30 days', tone: 'team', list: ['Up to 25 members', '20 GB of files', 'Discord linked to chat', 'Group calls and video'] },
      { name: 'Founder', price: '€3.99', per: 'per month, price locked', priceYear: '€3.99', perYear: 'per month, price locked', was: '', bill: 'Billed €47.88 a year · yearly only', billYear: 'Billed €47.88 a year · yearly only', tag: '20 spots', cta: 'Become a founder', tone: 'founder', list: ['Everything in Team', 'For the first 20 teams', 'Until April 30, 2027', 'Your feedback shapes Kollab'] },
    ],
  },
  roadmap: {
    kicker: 'Roadmap',
    title: "What's coming to Kollab.",
    cols: [
      { when: 'Available', color: 'k-bg-mint', items: ['Board, sprints and planning poker', 'PR reviews: approve, merge', 'Chat linked to Discord channels', 'Calls, video and presence', 'Laid-out documents, folders, PDF export', 'Arrangeable home, offline mode', 'Import from Trello, Notion and Jira', 'Read-only client link', 'Planning linked to Google, Outlook and Apple'] },
      { when: 'Next', color: 'k-bg-yellow', items: ['Document versions', 'Comments on a passage'] },
      { when: 'Later', color: 'k-bg-lilac', items: ['PDFs annotated together', 'Whiteboards'] },
    ],
    history: 'See the release history →',
  },
  faq: {
    kicker: 'FAQ',
    title: 'You might be wondering…',
    items: [
      { q: 'Is Kollab free?', a: 'Yes, up to 5 members. Beyond that, the Team plan is €9.99 a month for the whole team, with a 30-day trial.' },
      { q: 'Do I need to install anything?', a: 'No, Kollab works in the browser. There are also phone and desktop apps.' },
      { q: 'Can I try it without an account?', a: 'Yes. The demo opens a sample team with a guided tour. Nothing is saved.' },
      { q: 'How many people per group?', a: '5 on Free, 25 on Team. Kollab is built for 2 to 15 people.' },
      { q: 'Where is my data stored?', a: 'In Paris, with Supabase. Each group only sees its own data.' },
      { q: 'Do I need a GitHub account?', a: 'No. Google, Discord or an email works. GitHub is only for PRs.' },
      { q: 'What if I lose my connection?', a: 'Keep working. Everything syncs when you are back online.' },
      { q: 'I use Trello, Notion or Jira. Do I start over?', a: 'No. Export your project and drop the file in Board › Import: tasks, lists, people and comments arrive in 2 minutes.' },
      { q: 'How do I invite my team?', a: 'Group page: create an invite link, pick a role, share it.' },
    ],
    more: [
      { title: 'Pricing and plans', items: [
        { q: 'Is the price per person?', a: 'No, per team. The Team plan is €9.99 a month for the whole group, up to 25 members, or €7.99 a month billed yearly (€95.88 a year).' },
        { q: 'What is the Founder offer?', a: 'Everything in Team for €3.99 a month, billed €47.88 a year, price locked. For the first 20 teams, until April 30, 2027.' },
        { q: 'How does the 30-day trial work?', a: 'The Team plan is free for 30 days. You can cancel in one click before it ends.' },
        { q: 'Can I stop whenever I want?', a: 'Yes. Your plan renews automatically and cancels in one click, with no monthly commitment.' },
        { q: 'What does the Team plan add?', a: '25 members instead of 5, 20 GB of files instead of 1 GB, Discord linked to chat, group calls and video.' },
      ] },
      { title: 'GitHub and code', items: [
        { q: 'How is a task linked to GitHub?', a: 'Every task gets its branch and its PR. You create the branch in one click from the task.' },
        { q: 'Can I review a PR in Kollab?', a: 'Yes. See the checks and the diff, comment, approve and merge. The task moves to Done when it merges.' },
        { q: 'Does Kollab work without code?', a: 'Yes. Board, sprints, chat, docs and calls work without GitHub. Teams that do not code use it too.' },
      ] },
      { title: 'Team and tools', items: [
        { q: 'Can I link Discord?', a: 'Yes, on the Team plan. Your Discord channels show up in Kollab chat, both ways, files included.' },
        { q: 'Can we call each other in Kollab?', a: 'Yes. Calls and video from the chat, with screen sharing. One-to-one on Free, groups on Team.' },
        { q: 'Can a client follow the project?', a: 'Yes. Share a link: they follow progress without an account.' },
        { q: 'Can I export documents?', a: 'Yes, to PDF in one click. Sprints too.' },
        { q: 'Does my calendar show up in Kollab?', a: 'Yes. The Planning view shows your Google, Outlook or Apple events next to deadlines and sprints.' },
      ] },
      { title: 'Setup and data', items: [
        { q: 'Which devices?', a: 'In the browser, on iPhone and Android, and as a desktop app for Windows, macOS and Linux.' },
        { q: 'Why a warning when I open the desktop app?', a: 'The app is not signed yet. On Windows: "More info", then "Run anyway". Or install Kollab from the browser, with no warning.' },
        { q: 'What if I delete something by mistake?', a: 'Everything goes to the trash and can be restored for 30 days.' },
      ] },
    ],
  },
  final: { sub: 'Free up to 5 members.', title: 'Run your next sprint on Kollab.', try: 'Try it free', demo: 'See the demo', discord: 'Join the Discord' },
  home: {
    tabsKicker: 'The product',
    tabsTitle: 'From task to merge.',
    tabsSub: 'One tool instead of five: board, PRs, chat, docs and calls.',
    tabs: ['Task and PR', 'Board', 'Chat', 'Documents', 'Calls', 'Phone'],
    marquee: ['Task ↔ PR', 'Kanban', 'PR reviews', 'Sprints', 'Planning poker', 'Chat', 'Discord', 'Calls', 'Documents', 'PDF export', 'Client link', 'Planning', 'Roadmap', 'Ctrl+K', 'Offline'],
    marqueeLabel: 'What Kollab does',
    statementA: 'Fewer tabs.',
    statementB: 'More shipped code.',
    pause: 'Pause',
    play: 'Play',
    stats: [
      { n: '€9.99', l: 'a month for the whole team' },
      { n: '2 to 15', l: 'people per team' },
      { n: '3', l: 'web, phone, desktop' },
    ],
    casesKicker: "Who it's for",
    casesTitle: 'For teams that code.',
    casesSub: 'Student projects, startups, nonprofits.',
    casesMore: 'See examples →',
    prev: 'Previous',
    next: 'Next',
    explore: 'See all features →',
  },
  pages: {
    features: { kicker: 'Features', title: 'Everything you need to ship together.', lead: "What works today, and what's next." },
    pricing: { kicker: 'Pricing', title: 'Free to start, €9.99 to grow.', lead: 'One price per team. 30-day trial on the Team plan.' },
    download: { kicker: 'Download', title: 'Kollab, wherever you work.', lead: 'Browser, phone, Windows, macOS and Linux.' },
    faq: { kicker: 'FAQ', title: 'Answers to the questions we get.' },
    audience: { kicker: "Who it's for", title: 'Made for teams that code together.', lead: 'From 2 to 15 people. Three examples.' },
    compare: { kicker: 'Compare', title: 'One tool instead of five.', lead: 'Board, PR reviews, chat, documents and calls in one place.' },
  },
  audiences: [
    {
      bg: 'k-bg-yellow',
      who: 'Student projects',
      title: 'The final-year project, without the chaos.',
      story: 'Four students, six weeks, one deliverable. Everyone knows who does what.',
      points: ['Invite links in 10 seconds', 'Visible workload so one person doesn’t do it all', 'Meeting notes exported to PDF'],
    },
    {
      bg: 'k-bg-coral',
      who: 'Small dev teams',
      title: 'Sprints and PRs in one place.',
      story: 'Five devs who juggled Trello, GitHub and Discord. Now it’s all in one place.',
      points: ['PRs approved and merged in Kollab', 'Discord channels linked to the chat', 'Calls and screen sharing'],
    },
    {
      bg: 'k-bg-mint',
      who: 'Tech nonprofits',
      title: 'Volunteers moving forward together.',
      story: 'Volunteers who change every year. Newcomers find everything in the history.',
      points: ['Roles and read-only guests', 'Channels by topic', 'Pinned key links'],
    },
  ],
  compare: {
    head: 'Feature',
    yes: 'Yes',
    no: 'No',
    part: 'Partly',
    rows: [
      'Kanban board',
      "Assignment with everyone's workload",
      'Live team chat',
      'GitHub PR cards in the chat',
      'PR reviews',
      'Sprints and planning poker',
      'Collaborative documents',
      'Voice and video calls',
      'Free for small teams',
    ],
    note: '“Partly”: via an add-on, a paid plan or limited. Free plans, November 2026. Trademarks belong to their owners.',
  },
  news: { kicker: 'Changelog', title: "What's new in Kollab.", next: "See what's coming next →", locale: 'en-GB' },
  waitlist: {
    title: 'Get the news.',
    text: 'One email per big feature. One a month at most.',
    label: 'Email address',
    placeholder: 'you@example.com',
    submit: 'Sign me up',
    sending: 'Sending…',
    done: "You're on the list.",
    error: 'Failed. Try again in a moment.',
    legal: 'Only for these emails. Unsubscribe anytime.',
    privacy: 'Privacy (in French)',
  },
}

export const COPY: Record<Lang, Copy> = { fr, en }

/** Valeurs du comparatif, dans l'ordre des lignes de copy.compare.rows. */
export const COMPARE_CELLS: { kollab: Cell; trello: Cell; jira: Cell; notion: Cell; discord: Cell }[] = [
  { kollab: true, trello: true, jira: true, notion: true, discord: false },
  { kollab: true, trello: false, jira: 'part', notion: false, discord: false },
  { kollab: true, trello: false, jira: false, notion: 'part', discord: true },
  { kollab: true, trello: false, jira: false, notion: false, discord: 'part' },
  { kollab: true, trello: false, jira: false, notion: false, discord: false },
  { kollab: true, trello: false, jira: 'part', notion: false, discord: false },
  { kollab: true, trello: false, jira: false, notion: true, discord: false },
  { kollab: true, trello: false, jira: false, notion: false, discord: true },
  { kollab: true, trello: 'part', jira: 'part', notion: 'part', discord: true },
]
export type { Cell }

/** Traductions anglaises de l'historique des versions (src/changelog.json reste en français). */
export const CHANGELOG_EN: Record<string, { title: string; items: string[] }> = {
  '0.6.33': {
    title: 'Clearer, and safer to use',
    items: [
      'Desktop: a task you started is no longer lost when you close the window',
      'Desktop: dropping a card in Done can be undone, and Discord waits',
      'Tiles on Home open the board already filtered',
      'Phone: a PR opens full screen, and the app stays readable in landscape',
      'One color per status, and easier-to-read text, especially in dark mode',
      'Everything works from the keyboard: Enter opens a card, Space moves it',
    ],
  },
  '0.6.32': {
    title: 'Four fixes on desktop',
    items: [
      '“Finish” from Home tells you, and can be undone',
      'A notification opens the message itself, highlighted',
      'A linked task reads as plain text in notifications',
      'A task with comments opens at the top, not halfway down',
    ],
  },
  '0.6.31': {
    title: 'Fewer taps on phone',
    items: [
      'Reply to a mention from the bell, without opening the chat',
      'Board: the whole sprint in a single list, grouped by status',
      'A + button on every screen, to log a task or a bug',
      'Tapping a notification opens the message itself, highlighted',
      'Home tiles open what they count, and “Finish” can be undone',
      'Buttons that are easier to tap',
    ],
  },
  '0.6.30': {
    title: 'A real iPhone app',
    items: [
      'Phone: iPhone app look, with grey background, grouped white lists and large titles',
      'Home: Reminders-style tiles and status rings that fill up',
      'Board: iOS-style status picker, tasks as a list',
      'Task sheet laid out like Settings, chat like Messages',
      'No more dots, pills or big purple blocks on phone',
    ],
  },
  '0.6.29': {
    title: 'Planning and your calendars',
    items: [
      'New Planning tab: due dates, sprints and events on one calendar, by month or week',
      'On the right, what is due in the next 7 days, late tasks in red',
      'Link Google Calendar or Outlook in a small window, once, or Apple with its iCal link',
      'Your due dates and sprints sent to a “Kollab” calendar, or through an iCal link you can add anywhere',
    ],
  },
  '0.6.28': {
    title: 'Share a project with a client',
    items: [
      '“Share with a client” on the home page: a secret, read-only link, no account needed',
      'Your client sees sprint progress, what was delivered, what is in progress and the next steps',
      'You choose what they see: tasks, next steps, documents. Never the chat or the team',
      'Cut the link in one click: the old address stops working',
    ],
  },
  '0.6.27': {
    title: 'Clear prices everywhere',
    items: [
      'New prices: Team €9.99/month or €7.99/month yearly, Founder €3.99/month (billed yearly)',
      'Every price shown per month, with the yearly total right below',
      'New plans window: pick a plan, a summary shows what you pay today and on which date',
      'Terms of sale: prices, the 30-day trial and the Founder offer rules written out',
      'Terms of sale: unpaid plans suspended after 7 days, as in the app',
      'Website: the Free card says one-to-one calls, no Discord',
    ],
  },
  '0.6.26': {
    title: 'Plans in plain sight',
    items: [
      'Website: pricing on the home page, “Pricing from €0” in the menu and a banner for the Founder offer',
      'Pricing page: monthly or yearly prices, and the 3 steps to payment',
      'The plan you click on the website follows you: once you sign up and create your team, the payment window opens already set',
    ],
  },
  '0.6.25': {
    title: 'Plans one click away',
    items: [
      '“Plan and billing” in your menu at the bottom left and in Cmd+K search',
      'Stripe checkout: 30-day trial on Team, then automatic renewal',
      'A quiet reminder when a Free plan limit gets in the way, and 3 days before the trial ends. Members can ping their admin',
    ],
  },
  '0.6.24': {
    title: 'File without waiting',
    items: [
      'A document moved into a folder goes there instantly',
      'If saving fails, it goes back where it was and you are told',
    ],
  },
  '0.6.23': {
    title: 'Clearer updates',
    items: [
      'If the desktop app update fails, you see the real reason',
      'A link to download the installer directly',
    ],
  },
  '0.6.22': {
    title: 'Folders for your documents',
    items: [
      'Sort documents and files into colored folders, with subfolders',
      'On a computer, drag a document onto a folder to file it',
      '“Move to…” everywhere, phone included. Deleting a folder deletes nothing inside',
    ],
  },
  '0.6.21': {
    title: 'Bring your project',
    items: [
      'Import from Trello, Notion or Jira: drop the export file and your Kollab board fills up before your eyes',
      'Columns, people, due dates, points and comments carried over; Notion pages become documents',
      'You choose where each column goes before importing. The file never leaves your device',
    ],
  },
  '0.6.20': {
    title: 'Find anything, act right away',
    items: [
      'Ctrl+K search now covers chat messages and the full text of documents',
      'Preview on the right: change a status, take a task, call someone without leaving the search',
      'On phone, a Search tab in the bottom bar with quick actions and your tasks',
    ],
  },
  '0.6.19': {
    title: 'Emails that arrive',
    items: [
      'Every email redesigned in one style: activation, password, invitations, security, billing',
      'An email alert when your password, address or a linked account changes',
      '“While you were away”: one email when a mention or task stays unread, can be turned off in Settings',
    ],
  },
  '0.6.18': {
    title: 'Plans are here',
    items: [
      'Three plans per team: Free up to 5 members, Team at €10 a month with a 30-day trial, Founder at €49 a year',
      'Pay with Stripe in a small window, automatic renewal, cancel in one click',
      'A team over its plan becomes read-only: nothing is deleted, everything comes back once paid',
    ],
  },
  '0.6.15': {
    title: 'Documents that look professional',
    items: [
      'New layout: large title, summary up top, numbered sections in the margin',
      'Redesigned templates, with a grey hint in each empty section',
      'Tables, images (paste or drop), highlighting and text colors',
      'Type / to insert a table, a checklist, an image…',
      'The PDF uses the same layout',
    ],
  },
  '0.6.8': {
    title: 'Channels, files and your Discord account',
    items: [
      'Create, rename and delete channels; a deleted channel can be restored from the bin',
      'Attach files and images in chat: paperclip, drag and drop or paste',
      'Link your Discord account: your Discord messages show on your side',
      'Discord channel history comes into Kollab, files included',
    ],
  },
  '0.6.2': {
    title: 'Tester feedback',
    items: [
      'Due dates on tasks, with a calendar and late tasks in red',
      'Due dates block on the home page: late and this week',
      'Comments on tasks, with @mentions',
      'PR state on cards: checks, merged, draft',
      'Same numbers everywhere, with what they count',
      'Student project template: tasks land in sprint 1',
    ],
  },
  '0.6.1': {
    title: 'GitHub linked once and for all',
    items: [
      'GitHub, Google or Discord sign-in in a small window, without leaving Kollab',
      'On desktop, sign-in opens in the browser and the app picks up on its own',
      'Your GitHub account on every device, no need to link it again',
    ],
  },
  '0.6.0': {
    title: 'Your week at a glance',
    items: [
      'Roadmap: sprints and big tasks on a timeline',
      'Personal status with a duration: In a meeting, Focus, or your own message',
      'Pick your main color, light, dark or auto',
      'Edit mode for the home page: drag, resize, hide',
      'A task closes on its own when its PR merges',
      'Offline: keep working, everything syncs when you are back',
      'Monday summary by email',
    ],
  },
  '0.5.3': {
    title: 'A project off to a good start',
    items: [
      'Six-step project setup: name, template, GitHub repo, team, rhythm, Discord',
      'Project color and role set right in the invitation',
      'First sprint created with the length you chose',
      'Full-screen task view on phone',
      'Your projects as big cards, cleaner phone home',
    ],
  },
  '0.5.2': {
    title: 'Every project has its own face',
    items: [
      'Project logo, or a visual of its own for each project',
      'Team activity history',
      'Team roles assigned by admins',
      'Inputs in a centered window, above the keyboard',
      'More colorful task view, documents with templates and checkboxes',
      'Redesigned phone home, mobile-style profile',
    ],
  },
  '0.5.1': {
    title: 'Nicer under your thumb',
    items: [
      'Polished phone layout everywhere: header, windows, bottom bar',
      'Board: swipe to scroll, long press to move',
      'Chat: the message box always stays visible',
      '“Undo” right after a deletion',
      'Dark theme fixed in sprints',
    ],
  },
  '0.5.0': {
    title: 'The whole team in one place',
    items: [
      'Sprints: backlog, burndown and velocity',
      'Live planning poker',
      'Documents: PDFs and images, with preview',
      'Write together in the same document',
      'Calls that ring, video, screen sharing and Do not disturb',
      'Search everything with Ctrl+K',
      'Chat next to any page, home you can arrange',
      'Notifications on phone',
    ],
  },
  '0.4.0': {
    title: 'More alive',
    items: [
      'Centered task window, more visual',
      'Branch and PR created for you (feature/, fix/) with a branch picker',
      'Chat: reactions, task and PR references, edit and delete your messages',
      'Invitations redone: role, link ready to copy, emails',
      'Detailed project settings: GitHub, integrations, data',
      'Ten project templates',
      'Home: my day and activity',
      'Trash: nothing is lost for 30 days',
    ],
  },
  '0.3.0': {
    title: 'Team and reviews',
    items: [
      'A task can be assigned to several people',
      '“My tasks” filter on the board',
      'Notifications with a badge: assignment, mention, invitation, new member',
      'Email invitation for existing accounts',
      'Everything updates live: tasks, chat, members, links, PRs',
      'Reviews page: colored diff, comments, checks and CI re-runs',
      'Task linked to a real PR, closed when it merges',
      'Custom themes',
    ],
  },
  '0.2.0': {
    title: 'Several projects',
    items: [
      'Several projects per account, with a switcher at the top left',
      'Templates at creation: Scrum, Simple kanban, Student project',
      'Intro on first launch and guided tour',
      'Profile menu, account settings and project settings',
      'Online members at the top right',
      'Kollab menu on Mac',
      'Cleaner design',
    ],
  },
  '0.1.0': {
    title: 'First release',
    items: [
      'Kanban board with drag and drop and task assignment',
      'Group chat with channels, mentions, PR links and /tache',
      'Invitations with permissions (Admin, Member, Guest)',
      'Editable profile: photo, name, role, status and color',
      'Sign in with GitHub, Google, Discord or a Kollab account',
      'Themes, Discord notifications and desktop app for Windows, Mac and Linux',
    ],
  },
  // Versions plus récentes : l'ordre d'affichage vient de src/changelog.json.
  '0.6.16': {
    title: 'A home page you can arrange',
    items: [
      'Arrange the home page: grab a block and drop it where you want, in the desktop app too',
      'Drag the corner of a block to change its height, or make it wide or narrow',
      'An empty column leaves all the room to the other one',
    ],
  },
  '0.6.12': {
    title: 'Documents you can tell apart',
    items: [
      'Each document has a type and its color: meeting notes, daily, spec, retro, requirements',
      'New document: pick a template, it opens already filled in (date, attendees, sprint, everyone’s tasks)',
      'Pin key documents for the whole team',
      'To-do boxes become board tasks in one click, and tick themselves when the task is done',
      'Outline next to the document, toolbar with words',
    ],
  },
  '0.6.11': {
    title: 'Merge without leaving Kollab',
    items: [
      'Reviews: Approve, Request changes and Merge, without going to GitHub',
      'After the merge, the linked task moves to Done and the branch can be deleted',
      'Sprints: a warning when a sprint goes beyond the team’s usual pace',
      'Documents: PDF export, ready to send',
      'Task view: same words and same order on desktop and phone',
    ],
  },
  '0.6.10': {
    title: 'Made for your thumb',
    items: [
      'Edge-to-edge chat: the message box fits on one line',
      'Keyboard open: the last message and the message box stay visible',
      'Smoother scrolling everywhere, no zoom or bounce',
      'Board: a resting finger no longer blocks scrolling',
      'Short messages show at the top and no longer hide the buttons',
    ],
  },
  '0.6.9': {
    title: 'Your presence, like in Teams',
    items: [
      'Available, Busy, Do not disturb, Away or Invisible, from the menu at the bottom left',
      'Pick a duration, then back to Available',
      'Do not disturb: no ringing or notification, the call shows as missed',
      'Invisible: you look offline to the team',
      'Crossed or hollow dot on profile photos',
    ],
  },
  '0.6.7': {
    title: 'Real calls',
    items: [
      'Call and video icons at the top of the chat',
      'Call someone from the list of online members',
      'It rings for the others: Answer, Decline or With video',
      'Full-screen call, can shrink to a small window',
      'Screen sharing in large, faces on the side',
      'No answer after 30 s: missed call in the chat',
    ],
  },
  '0.6.6': {
    title: 'The phone, like the desktop',
    items: [
      'Phone home with the same blocks as desktop: tiles, My day, Late, Activity',
      'Board: one column at a time, colored tabs, next step in one gesture',
      'Full-screen chat, channels in a window',
      'Header with the logo, the project and online members',
      'Reviews in the bottom bar, Team and My account under More',
    ],
  },
  '0.6.5': {
    title: 'The task and its PR, first',
    items: [
      'My day shows the PR state of each task',
      'Paste a PR link or number to link it',
      'Board filtered by person',
      'Pending invitations visible in Team',
      'Editable sprints, start date of your choice, summary of finished sprints',
      'Invite link: direct sign-up and a tour for guests',
    ],
  },
  '0.6.4': {
    title: 'Discord in the chat',
    items: [
      'Link your Discord server once, in a small window',
      'All Discord channels come into the chat, those with the same name are merged',
      'Messages go both ways, with everyone’s name and photo',
      '“Link to Discord” button at the top of each channel',
    ],
  },
  '0.6.3': {
    title: 'Your projects, every time you sign in',
    items: [
      'No more intro or project to redo when you sign back in',
      'The app tour no longer comes back on every device',
      'Chat bubble at the bottom right',
      'Suggest your role in Team, an admin approves it',
    ],
  },
}
