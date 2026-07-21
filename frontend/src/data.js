// Données réalistes EasyJob — Cameroun
// Basé sur easyjob-specs.md / easyjob-fonctionnalites.md
// Mise en relation uniquement — contact final via WhatsApp (pas de paiement/chat in-app)

export const CATEGORIES = [
  { id: 'plomberie', label: 'Plomberie', priceRange: '5K–20K FCFA', icon: 'wrench' },
  { id: 'electricite', label: 'Électricité', priceRange: '8K–25K FCFA', icon: 'bolt' },
  { id: 'nettoyage', label: 'Nettoyage', priceRange: '10K–50K FCFA', icon: 'broom' },
  { id: 'menuiserie', label: 'Menuiserie', priceRange: '15K–100K FCFA', icon: 'hammer' },
  { id: 'peinture', label: 'Peinture', priceRange: '20K–80K FCFA', icon: 'palette' },
  { id: 'electromenager', label: 'Électroménager', priceRange: '10K–30K FCFA', icon: 'tv' },
  { id: 'couture', label: 'Couture', priceRange: '5K–15K FCFA', icon: 'needle' },
  { id: 'jardinage', label: 'Jardinage', priceRange: '10K–40K FCFA', icon: 'leaf' },
  { id: 'demenagement', label: 'Déménagement', priceRange: '30K–150K FCFA', icon: 'box' },
  { id: 'maconnerie', label: 'Maçonnerie', priceRange: '25K–100K FCFA', icon: 'brick' }
]

export const VILLES = [
  'Yaoundé', 'Douala', 'Bafoussam', 'Kumba', 'Buea', 'Garoua',
  'Bamenda', 'Edéa', 'Limbé', 'Dschang', 'Kribi', 'Ngaoundéré'
]

// Trust score détaillé — signature feature EasyJob (vs rating opaque concurrents)
function trustBreakdown(quality, speed, comm, honesty, clean) {
  const avg = (quality + speed + comm + honesty + clean) / 5
  return {
    quality, speed, comm, honesty, clean,
    total: Math.round(avg * 100) / 100
  }
}

export const ARTISANS = [
  {
    id: 'a1',
    name: 'Kamga Victor',
    metier: 'Plomberie',
    categorie: 'plomberie',
    ville: 'Douala',
    quartier: 'Akwa',
    distanceKm: 1.8,
    years: 7,
    bio: 'Plombier certifié, spécialisé en installation et dépannage d\'urgence. Disponible 24/7 dans la zone Akwa et Douala Centre.',
    avatar: 'https://source.unsplash.com/240x240/?african,plumber,portrait',
    cover: 'https://source.unsplash.com/800x500/?african,plumber,work',
    whatsapp: '237699112233',
    badges: ['verifie', 'top-note', 'rapide'],
    level: 'Maître',
    completedJobs: 127,
    responseTime: '< 2h',
    calloutFee: 8000,
    hourlyRate: 5000,
    horaires: 'Lun–Dim 7h–20h · Urgence 24/7',
    urgent247: true,
    trust: trustBreakdown(4.9, 4.6, 4.8, 4.9, 4.7),
    reviewCount: 42,
    portfolio: [
      { img: 'https://source.unsplash.com/600x500/?plumber,bathroom,africa', caption: 'Installation complète salle de bain' },
      { img: 'https://source.unsplash.com/600x500/?plumbing,pipes,repair', caption: 'Réparation tuyauterie restaurant' },
      { img: 'https://source.unsplash.com/600x500/?plumber,tools,repair', caption: 'Intervention urgence plomberie' }
    ],
    completude: 95
  },
  {
    id: 'a2',
    name: 'Mballa Joseph',
    metier: 'Électricité',
    categorie: 'electricite',
    ville: 'Yaoundé',
    quartier: 'Bastos',
    distanceKm: 3.2,
    years: 5,
    bio: 'Électricien agréé, installation et dépannage tous types de pannes électriques. Devis gratuit sur place.',
    avatar: 'https://source.unsplash.com/240x240/?african,electrician,portrait',
    cover: 'https://source.unsplash.com/800x500/?african,electrician,work',
    whatsapp: '237677445566',
    badges: ['verifie', 'top-note'],
    level: 'Compagnon',
    completedJobs: 64,
    responseTime: '< 3h',
    calloutFee: 6000,
    hourlyRate: 4500,
    horaires: 'Lun–Sam 8h–18h',
    urgent247: false,
    trust: trustBreakdown(4.7, 4.5, 4.6, 4.8, 4.5),
    reviewCount: 28,
    portfolio: [
      { img: 'https://source.unsplash.com/600x500/?electrician,wiring,africa', caption: 'Installation câblage neuf' },
      { img: 'https://source.unsplash.com/600x500/?electrician,panel,repair', caption: 'Réparation disjoncteur' }
    ],
    completude: 80
  },
  {
    id: 'a3',
    name: 'Nguemo Sandrine',
    metier: 'Nettoyage',
    categorie: 'nettoyage',
    ville: 'Douala',
    quartier: 'Bonapriso',
    distanceKm: 2.4,
    years: 4,
    bio: 'Service de nettoyage professionnel maison et bureau. Équipe fiable, produits écologiques disponibles.',
    avatar: 'https://source.unsplash.com/240x240/?african,cleaner,portrait',
    cover: 'https://source.unsplash.com/800x500/?african,cleaning,service',
    whatsapp: '237655778899',
    badges: ['verifie', 'nouveau'],
    level: 'Compagnon',
    completedJobs: 38,
    responseTime: '< 4h',
    calloutFee: 0,
    hourlyRate: 3000,
    horaires: 'Lun–Dim 7h–17h',
    urgent247: false,
    trust: trustBreakdown(4.8, 4.7, 4.9, 4.8, 4.9),
    reviewCount: 19,
    portfolio: [
      { img: 'https://source.unsplash.com/600x500/?cleaning,livingroom,africa', caption: 'Nettoyage salon complet' },
      { img: 'https://source.unsplash.com/600x500/?office,cleaning,service', caption: 'Nettoyage bureau post-chantier' }
    ],
    completude: 70
  },
  {
    id: 'a4',
    name: 'Fotso Emmanuel',
    metier: 'Menuiserie',
    categorie: 'menuiserie',
    ville: 'Bafoussam',
    quartier: 'Centre',
    distanceKm: 5.1,
    years: 12,
    bio: 'Menuisier artisanal, fabrication et réparation meubles, portes, fenêtres sur mesure. Bois local de qualité.',
    avatar: 'https://source.unsplash.com/240x240/?african,carpenter,portrait',
    cover: 'https://source.unsplash.com/800x500/?african,carpenter,workshop',
    whatsapp: '237699887766',
    badges: ['verifie', 'top-note'],
    level: 'Maître',
    completedJobs: 156,
    responseTime: '< 6h',
    calloutFee: 0,
    hourlyRate: 0,
    horaires: 'Lun–Sam 8h–18h',
    urgent247: false,
    trust: trustBreakdown(4.9, 4.4, 4.6, 4.9, 4.8),
    reviewCount: 51,
    portfolio: [
      { img: 'https://source.unsplash.com/600x500/?carpenter,wood,door', caption: 'Porte sur mesure bois massif' },
      { img: 'https://source.unsplash.com/600x500/?carpenter,furniture,workshop', caption: 'Meuble salon fabrication' }
    ],
    completude: 100
  },
  {
    id: 'a5',
    name: 'Biya Christelle',
    metier: 'Peinture',
    categorie: 'peinture',
    ville: 'Yaoundé',
    quartier: 'Mvan',
    distanceKm: 4.0,
    years: 3,
    bio: 'Peintre en bâtiment, intérieur et extérieur. Travail propre, finitions soignées, conseils couleur inclus.',
    avatar: 'https://source.unsplash.com/240x240/?african,painter,portrait',
    cover: 'https://source.unsplash.com/800x500/?african,painter,house',
    whatsapp: '237698112244',
    badges: ['nouveau'],
    level: 'Apprenti',
    completedJobs: 9,
    responseTime: '< 5h',
    calloutFee: 0,
    hourlyRate: 4000,
    horaires: 'Lun–Dim 8h–17h',
    urgent247: false,
    trust: trustBreakdown(4.6, 4.3, 4.7, 4.6, 4.5),
    reviewCount: 7,
    portfolio: [
      { img: 'https://source.unsplash.com/600x500/?house,painter,interior', caption: 'Peinture chambre couleur neutre' }
    ],
    completude: 55
  },
  {
    id: 'a6',
    name: 'Talla Patrick',
    metier: 'Électroménager',
    categorie: 'electromenager',
    ville: 'Douala',
    quartier: 'Deido',
    distanceKm: 2.9,
    years: 6,
    bio: 'Réparation TV, réfrigérateurs, machines à laver toutes marques. Diagnostic rapide, pièces garanties.',
    avatar: 'https://source.unsplash.com/240x240/?african,technician,portrait',
    cover: 'https://source.unsplash.com/800x500/?african,technician,appliance',
    whatsapp: '237677990011',
    badges: ['verifie'],
    level: 'Compagnon',
    completedJobs: 47,
    responseTime: '< 3h',
    calloutFee: 5000,
    hourlyRate: 0,
    horaires: 'Lun–Sam 9h–19h',
    urgent247: false,
    trust: trustBreakdown(4.5, 4.6, 4.4, 4.7, 4.5),
    reviewCount: 22,
    portfolio: [
      { img: 'https://source.unsplash.com/600x500/?refrigerator,repair,technician', caption: 'Réparation réfrigérateur' }
    ],
    completude: 75
  },
  {
    id: 'a7',
    name: 'Mendomo Alain',
    metier: 'Jardinage',
    categorie: 'jardinage',
    ville: 'Yaoundé',
    quartier: 'Nkolbisson',
    distanceKm: 6.4,
    years: 8,
    bio: 'Entretien jardins, élagage, aménagement paysager. Devis gratuit, matériel professionnel.',
    avatar: 'https://source.unsplash.com/240x240/?african,gardener,portrait',
    cover: 'https://source.unsplash.com/800x500/?african,gardener,work',
    whatsapp: '237655223344',
    badges: ['verifie', 'top-note'],
    level: 'Maître',
    completedJobs: 89,
    responseTime: '< 4h',
    calloutFee: 0,
    hourlyRate: 3500,
    horaires: 'Lun–Sam 7h–16h',
    urgent247: false,
    trust: trustBreakdown(4.8, 4.5, 4.6, 4.9, 4.7),
    reviewCount: 33,
    portfolio: [
      { img: 'https://source.unsplash.com/600x500/?garden,landscaping,africa', caption: 'Aménagement jardin villa' }
    ],
    completude: 90
  },
  {
    id: 'a8',
    name: 'Ndjock Rose',
    metier: 'Couture',
    categorie: 'couture',
    ville: 'Douala',
    quartier: 'Bonanjo',
    distanceKm: 3.5,
    years: 10,
    bio: 'Couturière professionnelle, retouches et créations sur mesure. Tissus locaux et importés.',
    avatar: 'https://source.unsplash.com/240x240/?african,seamstress,portrait',
    cover: 'https://source.unsplash.com/800x500/?african,tailor,sewing',
    whatsapp: '237699556677',
    badges: ['verifie', 'top-note'],
    level: 'Maître',
    completedJobs: 203,
    responseTime: '< 2h',
    calloutFee: 0,
    hourlyRate: 0,
    horaires: 'Lun–Sam 8h–19h',
    urgent247: false,
    trust: trustBreakdown(4.9, 4.7, 4.8, 4.9, 4.9),
    reviewCount: 67,
    portfolio: [
      { img: 'https://source.unsplash.com/600x500/?african,fashion,sewing', caption: 'Robe sur mesure tissu wax' }
    ],
    completude: 100
  }
]

export const REVIEWS = {
  a1: [
    { author: 'Mme Tchinda', date: '15 Juin 2026', rating: 5, title: 'Rapide et efficace', text: 'Kamga est venu le jour même, travail propre et prix honnête. Vraiment recommandé!' },
    { author: 'M. Nkomo', date: '8 Juin 2026', rating: 4, title: 'Bien fait mais un peu cher', text: 'Travail de bonne qualité. Juste trouvé les prix un peu élevés mais c\'est professionnel.' },
    { author: 'M. Njodzela', date: '25 Mai 2026', rating: 5, title: 'Dépannage urgence 23h30!', text: 'Plomberie cassée le soir, Kamga venu d\'urgence. Super service 24/7 confirmé.' }
  ],
  a2: [
    { author: 'Mme Essomba', date: '20 Juin 2026', rating: 5, title: 'Très professionnel', text: 'Installation propre, a tout expliqué clairement. Je referai appel à lui.' },
    { author: 'M. Abena', date: '2 Juin 2026', rating: 4, title: 'Bon travail', text: 'A résolu le problème de disjoncteur rapidement. Communication un peu lente au début.' }
  ],
  a3: [
    { author: 'Mme Ngo Bell', date: '22 Juin 2026', rating: 5, title: 'Maison impeccable', text: 'Équipe ponctuelle et minutieuse. Produits utilisés sentent bon, pas agressifs.' }
  ],
  a4: [
    { author: 'M. Donfack', date: '10 Juin 2026', rating: 5, title: 'Travail d\'orfèvre', text: 'Porte sur mesure magnifique, ajustée parfaitement. Fotso est un vrai artisan.' }
  ],
  a5: [
    { author: 'Mme Eyenga', date: '18 Juin 2026', rating: 4, title: 'Bonne première impression', text: 'Débutante mais sérieuse, finitions soignées pour le prix demandé.' }
  ],
  a6: [
    { author: 'M. Owona', date: '12 Juin 2026', rating: 4, title: 'Diagnostic rapide', text: 'A trouvé la panne du frigo en 20 minutes. Pièce commandée et posée le lendemain.' }
  ],
  a7: [
    { author: 'Mme Belinga', date: '5 Juin 2026', rating: 5, title: 'Jardin transformé', text: 'Alain a complètement réaménagé notre jardin, résultat magnifique et prix juste.' }
  ],
  a8: [
    { author: 'Mme Foning', date: '14 Juin 2026', rating: 5, title: 'Couturière exceptionnelle', text: 'Rose a réalisé ma robe de mariage, finitions parfaites, délais respectés.' }
  ]
}

export const DEMANDES_EXEMPLE = [
  {
    id: 'd1',
    titre: 'Robinet cuisine fuit depuis ce matin',
    categorie: 'plomberie',
    description: 'Robinet cuisine fuit depuis ce matin, besoin quelqu\'un aujourd\'hui si possible.',
    budget: 'Ouvert à devis',
    ville: 'Yaoundé',
    quartier: 'Bastos',
    urgence: 'urgent',
    status: 'devis_recus',
    devisCount: 3,
    createdAt: '2026-06-27T08:30:00',
    photos: ['https://source.unsplash.com/600x500/?leaking,faucet,repair']
  },
  {
    id: 'd2',
    titre: 'Rafraîchir peinture salon 30m²',
    categorie: 'peinture',
    description: 'Salon 30m² besoin coup de fraîcheur, couleur neutre. Travail propre important.',
    budget: '80K–150K FCFA',
    ville: 'Douala',
    quartier: 'Akwa',
    urgence: 'standard',
    status: 'en_cours',
    devisCount: 1,
    createdAt: '2026-06-20T14:00:00',
    photos: ['https://source.unsplash.com/600x500/?livingroom,painting,renovation']
  },
  {
    id: 'd3',
    titre: 'Changement de 2 portes style moderne',
    categorie: 'menuiserie',
    description: 'Besoin changement 2 portes, style moderne. Devis SVP.',
    budget: '300K–500K FCFA',
    ville: 'Yaoundé',
    quartier: 'Mvan',
    urgence: 'standard',
    status: 'publiee',
    devisCount: 0,
    createdAt: '2026-06-24T10:15:00',
    photos: []
  },
  {
    id: 'd4',
    titre: 'Nettoyage bureau post-chantier',
    categorie: 'nettoyage',
    description: 'Bureau de 50m² après travaux, beaucoup de poussière à nettoyer.',
    budget: '40K–60K FCFA',
    ville: 'Douala',
    quartier: 'Bonapriso',
    urgence: '24h',
    status: 'completee',
    devisCount: 2,
    createdAt: '2026-06-10T09:00:00',
    photos: []
  }
]

export const BADGE_LABELS = {
  verifie: { label: 'Vérifié', color: 'success' },
  identite: { label: 'Identité vérifiée', color: 'success' },
  'metier-verifie': { label: 'Métier vérifié', color: 'secondary' },
  'top-note': { label: 'Top-noté', color: 'gold' },
  nouveau: { label: 'Nouveau', color: 'newbadge' },
  rapide: { label: 'Rapide', color: 'secondary' },
  populaire: { label: 'Populaire', color: 'pink' }
}

export const VERIFICATION_LEVELS = {
  NON_VERIFIE: {
    label: 'Non vérifié',
    short: 'Non vérifié',
    cls: 'bg-surface-100 text-ink-600',
    desc: 'Profil créé, preuves non encore validées par EasyJob.'
  },
  IDENTITE_VERIFIEE: {
    label: 'Identité vérifiée',
    short: 'Identité',
    cls: 'bg-info/10 text-info',
    desc: 'Téléphone, pièce d’identité ou selfie contrôlé par l’équipe.'
  },
  METIER_VERIFIE: {
    label: 'Métier vérifié',
    short: 'Métier',
    cls: 'bg-secondary/10 text-secondary',
    desc: 'Identité et preuves de métier contrôlées.'
  },
  FIABLE_EASYJOB: {
    label: 'Fiable EasyJob',
    short: 'Fiable',
    cls: 'bg-success/10 text-success',
    desc: 'Identité, métier et historique client positifs.'
  },
  SUSPENDU: {
    label: 'Suspendu',
    short: 'Suspendu',
    cls: 'bg-danger/10 text-danger',
    desc: 'Profil temporairement retiré suite à une revue de sécurité.'
  }
}

// Niveau calculé par la plateforme (backend) à partir de plusieurs critères
// (missions complétées + note + nombre d'avis) — jamais choisi par
// l'artisan. cf. ArtisanMapper.computeLevel côté backend.
export const LEVEL_INFO = {
  Apprenti: { text: 'text-newbadge', bg: 'bg-newbadge/10', desc: 'Moins de 5 missions complétées' },
  Compagnon: { text: 'text-info', bg: 'bg-info/10', desc: '5+ missions, note correcte' },
  Maître: { text: 'text-gold', bg: 'bg-gold/15', desc: '25+ missions et 4.5+/5 sur 10 avis minimum' }
}

export const QUIZ_CLIENT = [
  {
    q: 'EasyJob gère les paiements entre client et artisan via l\'app.',
    options: ['Vrai', 'Faux'],
    correct: 1,
    explication: 'EasyJob n\'est qu\'une plateforme de mise en relation. Vous arrangez le paiement directement avec l\'artisan.'
  },
  {
    q: 'Quand puis-je contacter un artisan sur WhatsApp ?',
    options: ['Dès que je vois son profil', 'Seulement après avoir choisi sa candidature dans l\'app'],
    correct: 1,
    explication: 'Le contact WhatsApp n\'apparaît qu\'une fois la candidature choisie — cela protège tout le monde et garde une trace de l\'accord.'
  },
  {
    q: 'L\'artisan accepte ma demande mais ne vient pas. EasyJob me remboursera?',
    options: ['Oui, EasyJob paie ma perte', 'Non, je signale et évalue négatif'],
    correct: 1,
    explication: 'Aucun paiement ne passe par l\'app, donc aucun remboursement app. Signalez l\'absence.'
  },
  {
    q: 'Un artisan demande de payer d\'avance "pour réserver". C\'est normal?',
    options: ['Non, c\'est suspect', 'Oui, il doit être payé pour se déranger'],
    correct: 0,
    explication: 'Le paiement avant diagnostic est risqué. Demandez un diagnostic gratuit d\'abord.'
  },
  {
    q: 'Artisan finit le travail mais la qualité est mauvaise. Que faire?',
    options: ['Payer quand même pour éviter conflit', 'Refuser + signaler + mauvaise évaluation'],
    correct: 1,
    explication: 'C\'est votre droit d\'exiger la qualité convenue ou un remboursement.'
  }
]

export const QUIZ_ARTISAN = [
  {
    q: 'EasyJob prend 10–15% de commission sur chaque travail réalisé.',
    options: ['Vrai', 'Faux'],
    correct: 1,
    explication: 'Aucune commission. Le paiement est 100% entre vous et le client.'
  },
  {
    q: 'Si vous refusez une demande dans les 24h, que se passe-t-il?',
    options: ['Votre rating baisse', 'Aucune pénalité, demande reste ouverte'],
    correct: 1,
    explication: 'Refuser une demande n\'a aucun impact sur votre réputation.'
  },
  {
    q: 'Avez-vous besoin d\'un RCCM pour accepter des demandes?',
    options: ['Oui, obligatoire', 'Non, optionnel mais aide la réputation'],
    correct: 1,
    explication: 'La certification est optionnelle mais donne un badge "Vérifié" qui rassure les clients.'
  },
  {
    q: 'Un client vous envoie des messages personnels bizarres. Action?',
    options: ['Répondre pour calmer la situation', 'Bloquer + signaler harcèlement'],
    correct: 1,
    explication: 'Engager peut encourager le comportement. Bloquez et signalez directement.'
  }
]
