export const DEMO_DISHES = [
  { id: 'riz-gras', name: 'Riz gras', price: 1500 },
  { id: 'to-gombo', name: 'Tô sauce gombo', price: 1000 },
  { id: 'bissap', name: 'Bissap', price: 500 },
] as const

export const DEMO_TABLE = 4
export const FIRST_DEMO_ORDER = 12

export const NAV_LINKS = [
  { href: '/#comment-ca-marche', label: 'Comment ça marche' },
  { href: '/#avantages', label: 'Avantages' },
  { href: '/#tarifs', label: 'Tarifs' },
  { href: '/#questions', label: 'Questions' },
] as const

export const STEPS = [
  {
    title: 'Tu prépares ton restaurant',
    text: 'Tu ajoutes tes plats avec leur prix et leur photo, puis tes tables. Chaque table reçoit son QR code, prêt à imprimer.',
  },
  {
    title: 'Tes clients scannent et commandent',
    text: 'Ils ouvrent le menu depuis l’appareil photo de leur téléphone, choisissent leurs plats et envoient la commande.',
  },
  {
    title: 'Ta cuisine prépare, le client suit',
    text: 'La commande s’affiche tout de suite sur ton écran. À chaque étape, le client voit où en est son plat.',
  },
] as const

export const BENEFITS = [
  {
    title: 'Les commandes arrivent en direct',
    text: 'Un signal sonore prévient la cuisine dès qu’une commande tombe. Plus de papier qui se perd entre la salle et les fourneaux.',
  },
  {
    title: 'Sur place ou à emporter',
    text: 'Le même menu sert aux deux. Pour l’emporter, ton restaurant a son propre lien et son QR code à partager.',
  },
  {
    title: 'Un menu toujours à jour',
    text: 'Plus de tô ? Tu retires le plat en un geste, et tes clients ne peuvent plus le commander.',
  },
  {
    title: 'Appeler le serveur, demander l’addition',
    text: 'Le client le fait depuis son téléphone, tu vois l’appel apparaître sur ton écran.',
  },
  {
    title: 'Toute ton équipe a son accès',
    text: 'Tu crées un compte pour chaque membre du personnel et tu le désactives quand il part.',
  },
  {
    title: 'Rien à installer pour tes clients',
    text: 'Pas d’application, pas de compte à créer. Ils scannent, et le menu s’ouvre.',
  },
  {
    title: 'Tes clients paient comme d’habitude',
    text: 'Le paiement des plats se fait au restaurant, en espèces ou en Mobile Money. Resto Digital n’y touche pas.',
  },
] as const

export const FAQ = [
  {
    question: 'Mes clients doivent-ils installer une application ?',
    answer:
      'Non. Ils scannent le QR code avec l’appareil photo de leur téléphone et le menu s’ouvre dans le navigateur.',
  },
  {
    question: 'Mes clients doivent-ils créer un compte ?',
    answer:
      'Non. Ils commandent directement, sans inscription ni mot de passe.',
  },
  {
    question: 'Comment mes clients paient-ils ?',
    answer:
      'Au restaurant, comme avant. La commande sert à prévenir la cuisine, le paiement en ligne n’existe pas pour l’instant.',
  },
  {
    question: 'Comment je paie mon abonnement ?',
    answer:
      'Par Mobile Money. Une fois ton paiement reçu, ton abonnement est activé sur ton compte.',
  },
  {
    question: 'Que se passe-t-il à la fin des 30 jours gratuits ?',
    answer:
      'Tu es prévenu avant la fin par un bandeau dans ton tableau de bord. Si tu ne renouvelles pas, l’accès est suspendu et tes clients ne peuvent plus commander.',
  },
  {
    question: 'Faut-il une connexion internet ?',
    answer:
      'Oui, pour toi comme pour tes clients : les commandes passent par internet.',
  },
] as const
