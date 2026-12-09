import type {LanguageCode} from '../types/portal';

export interface TranslationDictionary {
  nav: {
    home: string;
    about: string;
    services: string;
    faq: string;
    contact: string;
    wifiAvailable: string;
    wifiGatewayPending: string;
    wifiChecking: string;
  };
  hero: {
    welcomeOverline: string;
    residenceSubtitle: string;
    sloganMain: string;
    sloganSecondary: string;
    description: string;
    benefits: [string, string, string];
  };
  card: {
    title: string;
    subtitle: string;
    modePassword: string;
    modeCredentials: string;
    modeQr: string;
    passwordPlaceholder: string;
    residentIdPlaceholder: string;
    accessCodePlaceholder: string;
    qrTokenPlaceholder: string;
    qrHint: string;
    qrUnsupported: string;
    showPassword: string;
    hidePassword: string;
    rememberDevice: string;
    acceptTermsPrefix: string;
    acceptTermsLink: string;
    connectButton: string;
    connectingButton: string;
    helpButton: string;
    unconfiguredNotice: string;
    configurePortalButton: string;
    successTitle: string;
    successBody1: string;
    successBody2: string;
    sandboxTag: string;
    sessionRemaining: string;
    continueToWeb: string;
    disconnectButton: string;
    disconnecting: string;
    unverifiedTitle: string;
    unverifiedRetry: string;
    networkArchitectureLink: string;
    retryButton: string;
    expiredMessage: string;
    termsError: string;
  };
  about: {
    eyebrow: string;
    title: string;
    description: string;
    points: Array<{title: string; desc: string}>;
  };
  services: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: Array<{title: string; description: string}>;
  };
  stats: {
    eyebrow: string;
    title: string;
    subtitle: string;
    unavailableBanner: string;
    labels: {
      devices: string;
      sessions: string;
      uptime: string;
      bandwidth: string;
      serviceState: string;
    };
    unavailableValue: string;
    stateLabels: {
      operational: string;
      native_router_managed: string;
      compatibility_mode: string;
      unavailable: string;
    };
  };
  faq: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: Array<{q: string; a: string}>;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    managerLabel: string;
    whatsappButtonTop: string;
    whatsappButtonBottom: string;
    whatsappPrefill: string;
  };
  robot: {
    title: string;
    messages: [string, string, string];
    askHelp: string;
    openHelp: string;
    openWhatsapp: string;
    close: string;
  };
  footer: {
    rights: string;
    terms: string;
    help: string;
    admin: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  fr: {
    nav: {
      home: 'Accueil',
      about: 'À propos',
      services: 'Services',
      faq: 'FAQ',
      contact: 'Contact',
      wifiAvailable: 'Portail en ligne',
      wifiGatewayPending: 'AX3000 · Sans portail externe',
      wifiChecking: 'Vérification...',
    },
    hero: {
      welcomeOverline: 'Bienvenue sur',
      residenceSubtitle: 'University Residence',
      sloganMain: 'YOUR CAMPUS, YOUR CONNECTION.',
      sloganSecondary: 'Stay Connected. Stay Productive.',
      description:
        'Bienvenue sur le réseau Wi-Fi de VIP CITY, votre espace numérique au cœur de la cité universitaire. Connectez-vous facilement pour accéder à Internet, travailler, étudier, effectuer vos recherches et rester en communication.',
      benefits: ['Connexion rapide', 'Réseau sécurisé', 'Accès facile'],
    },
    card: {
      title: 'CONNEXION WI-FI',
      subtitle: 'Entrez votre mot de passe pour accéder à Internet.',
      modePassword: 'Mot de passe',
      modeCredentials: 'Identifiant',
      modeQr: 'QR Code',
      passwordPlaceholder: 'Mot de passe Wi-Fi...',
      residentIdPlaceholder: 'Identifiant résident (ex: CH-204)',
      accessCodePlaceholder: 'Code d’accès personnel',
      qrTokenPlaceholder: 'Collez ou scannez le jeton QR résident',
      qrHint:
        'Scannez le QR code remis par Mr Adolph avec l’appareil photo de votre téléphone pour remplir automatiquement le jeton.',
      qrUnsupported:
        'La connexion par QR code n’est pas prise en charge par le firmware TP-Link Archer AX3000.',
      showPassword: 'Afficher le mot de passe',
      hidePassword: 'Masquer le mot de passe',
      rememberDevice: 'Mémoriser mon appareil sur ce réseau',
      acceptTermsPrefix: 'J’accepte les ',
      acceptTermsLink: 'conditions d’utilisation',
      connectButton: 'Connect to Wi-Fi',
      connectingButton: 'Vérification en cours...',
      helpButton: 'Besoin d’aide pour vous connecter ?',
      unconfiguredNotice:
        'Le portail attend la configuration initiale du mot de passe réseau par Mr Adolph.',
      configurePortalButton: 'Configurer le portail',
      successTitle: 'WELCOME TO VIP CITY!',
      successBody1: 'Votre authentification est acceptée.',
      successBody2: 'Votre accès Internet est maintenant autorisé.',
      sandboxTag: 'Passerelle de validation locale (Sandbox)',
      sessionRemaining: 'Temps de session restant',
      continueToWeb: 'Ouvrir la destination demandée',
      disconnectButton: 'Déconnecter cet appareil',
      disconnecting: 'Déconnexion...',
      unverifiedTitle: 'Identifiants portail vérifiés — Limitation du routeur TP-Link Archer AX3000',
      unverifiedRetry: 'Retour au formulaire',
      networkArchitectureLink: 'Voir les détails TP-Link AX3000',
      retryButton: 'Réessayer',
      expiredMessage: 'Votre session Wi-Fi a expiré. Veuillez vous reconnecter.',
      termsError: 'Veuillez accepter les conditions d’utilisation avant de continuer.',
    },
    about: {
      eyebrow: 'Infrastructure Universitaire',
      title: 'Un réseau pensé pour la réussite académique',
      description:
        'VIP CITY équipe la résidence universitaire d’une porte d’accès numérique claire, fiable et maîtrisée, adaptée aux smartphones Android, ordinateurs portables et tablettes des étudiants.',
      points: [
        {
          title: 'Transparence Matérielle AX3000',
          desc: 'Conçu pour refléter exactement les capacités réelles du routeur TP-Link Archer AX3000 sans simulation trompeuse.',
        },
        {
          title: 'Contrôle & Traçabilité',
          desc: 'Validation côté serveur, protection contre les tentatives répétées et gestion propre de l’expiration des sessions.',
        },
        {
          title: 'Priorité Mobile Android',
          desc: 'Interface légère et réactive conçue pour s’ouvrir instantanément dans le navigateur captif des smartphones.',
        },
      ],
    },
    services: {
      eyebrow: 'Nos Services',
      title: 'L’expérience VIP CITY au quotidien',
      subtitle:
        'Des services numériques essentiels dédiés aux résidents de la cité universitaire.',
      items: [
        {
          title: 'HIGH-SPEED INTERNET',
          description: 'Accès Internet pour les études, les recherches et les communications.',
        },
        {
          title: 'SECURE CONNECTION',
          description: 'Authentification et contrôle des accès.',
        },
        {
          title: 'STUDENT ACCESS',
          description: 'Une interface facile d’utilisation pour les résidents.',
        },
        {
          title: 'TECHNICAL SUPPORT',
          description: 'Assistance pour les problèmes de connexion.',
        },
      ],
    },
    stats: {
      eyebrow: 'Télémétrie Réseau',
      title: 'État du réseau et mesures disponibles',
      subtitle:
        'Les indicateurs ci-dessous reflètent uniquement les mesures réelles remontées par la passerelle active.',
      unavailableBanner: 'Statistiques momentanément indisponibles',
      labels: {
        devices: 'Appareils connectés',
        sessions: 'Sessions actives',
        uptime: 'Disponibilité du réseau',
        bandwidth: 'Débit disponible',
        serviceState: 'État du service',
      },
      unavailableValue: 'Indisponible',
      stateLabels: {
        operational: 'Opérationnel',
        native_router_managed: 'Mode Natif AX53 (192.168.0.1)',
        compatibility_mode: 'Mode Compatibilité',
        unavailable: 'Indisponible',
      },
    },
    faq: {
      eyebrow: 'Questions Fréquentes',
      title: 'Aide rapide à la connexion',
      subtitle: 'Les réponses essentielles pour connecter votre appareil sans difficulté.',
      items: [
        {
          q: 'Comment me connecter au Wi-Fi VIP CITY ?',
          a: 'Sélectionnez le réseau Wi-Fi VIP CITY sur votre téléphone ou ordinateur, ouvrez cette page, saisissez le mot de passe fourni par la résidence, cochez les conditions d’utilisation puis appuyez sur CONNECT TO VIP CITY.',
        },
        {
          q: 'Pourquoi mon mot de passe est-il refusé ?',
          a: 'Vérifiez les majuscules, minuscules et l’absence d’espace en fin de saisie avec le bouton Afficher. Après plusieurs essais erronés, une pause de sécurité s’applique. Contactez Mr Adolph si le code a été renouvelé.',
        },
        {
          q: 'Pourquoi Internet ne fonctionne-t-il pas après connexion ?',
          a: 'L’accès Internet dépend de la passerelle réseau de la résidence. Si votre appareil reste bloqué après validation ou si vous utilisez une adresse MAC aléatoire sur Android, désactivez le Wi-Fi quelques secondes puis reconnectez-vous.',
        },
        {
          q: 'Comment contacter l’administrateur ?',
          a: 'Cliquez sur le bouton WhatsApp flottant pour écrire directement à Mr Adolph au +261 38 97 915 54 avec un message déjà préparé.',
        },
        {
          q: 'Comment reconnecter mon appareil ?',
          a: 'Ouvrez le navigateur de votre téléphone et chargez une adresse HTTP ou ce portail, puis saisissez à nouveau votre mot de passe ou votre identifiant résident.',
        },
        {
          q: 'Pourquoi ma session a-t-elle expiré ?',
          a: 'Pour préserver la stabilité et la sécurité du réseau étudiant, chaque autorisation a une durée limitée définie par l’administrateur. Il suffit de vous authentifier de nouveau pour ouvrir une nouvelle session.',
        },
      ],
    },
    contact: {
      eyebrow: 'Support & Administration',
      title: 'Une équipe accessible à tout moment',
      subtitle:
        'Pour obtenir vos accès résident ou signaler une anomalie réseau, contactez directement le responsable de la cité universitaire.',
      managerLabel: 'Responsable réseau',
      whatsappButtonTop: 'BESOIN D’ASSISTANCE ?',
      whatsappButtonBottom: 'CONTACTEZ-NOUS SUR WHATSAPP',
      whatsappPrefill:
        'Bonjour Mr Adolph, je rencontre un problème avec ma connexion Wi-Fi VIP CITY. Pouvez-vous m\'aider ?',
    },
    robot: {
      title: 'Assistant VIP CITY',
      messages: [
        'Bonjour ! Bienvenue sur VIP CITY.',
        'Besoin d’aide pour vous connecter ?',
        'Vérifiez votre mot de passe Wi-Fi si la connexion échoue.',
      ],
      askHelp: 'Ouvrir l’assistant',
      openHelp: 'Guide de connexion & TP-Link AX3000',
      openWhatsapp: 'Écrire à Mr Adolph sur WhatsApp',
      close: 'Fermer',
    },
    footer: {
      rights: '© 2026 VIP CITY. Tous droits réservés.',
      terms: 'Conditions d’utilisation',
      help: 'Aide & Architecture réseau',
      admin: 'Administration réseau',
    },
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      services: 'Services',
      faq: 'FAQ',
      contact: 'Contact',
      wifiAvailable: 'Portal Online',
      wifiGatewayPending: 'AX3000 · No Captive API',
      wifiChecking: 'Checking...',
    },
    hero: {
      welcomeOverline: 'Welcome to',
      residenceSubtitle: 'University Residence',
      sloganMain: 'YOUR CAMPUS, YOUR CONNECTION.',
      sloganSecondary: 'Stay Connected. Stay Productive.',
      description:
        'Welcome to the VIP CITY Wi-Fi network, your digital hub in the heart of the university residence. Sign in easily to browse the web, study, conduct research, and stay connected.',
      benefits: ['Fast connection', 'Secured network', 'Easy access'],
    },
    card: {
      title: 'WI-FI SIGN IN',
      subtitle: 'Enter your password to access the Internet.',
      modePassword: 'Password',
      modeCredentials: 'Resident ID',
      modeQr: 'QR Code',
      passwordPlaceholder: 'Wi-Fi password...',
      residentIdPlaceholder: 'Resident ID (e.g. RM-204)',
      accessCodePlaceholder: 'Personal access code',
      qrTokenPlaceholder: 'Paste or scan resident QR token',
      qrHint:
        'Scan the QR pass provided by Mr Adolph with your phone camera to automatically populate the access token.',
      qrUnsupported:
        'QR Code authentication is not supported by TP-Link Archer AX3000 stock firmware.',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      rememberDevice: 'Remember my device on this network',
      acceptTermsPrefix: 'I accept the ',
      acceptTermsLink: 'terms of service',
      connectButton: 'Connect to Wi-Fi',
      connectingButton: 'Verifying...',
      helpButton: 'Need help connecting?',
      unconfiguredNotice:
        'The portal is awaiting initial Wi-Fi password setup by Mr Adolph.',
      configurePortalButton: 'Configure Portal',
      successTitle: 'WELCOME TO VIP CITY!',
      successBody1: 'Your authentication is accepted.',
      successBody2: 'Your Internet access is now authorized.',
      sandboxTag: 'Local Validation Gateway (Sandbox)',
      sessionRemaining: 'Remaining session time',
      continueToWeb: 'Continue to requested page',
      disconnectButton: 'Disconnect this device',
      disconnecting: 'Disconnecting...',
      unverifiedTitle: 'Portal credentials verified — TP-Link Archer AX3000 Limitation',
      unverifiedRetry: 'Back to form',
      networkArchitectureLink: 'View TP-Link AX3000 details',
      retryButton: 'Try again',
      expiredMessage: 'Your Wi-Fi session has expired. Please sign in again.',
      termsError: 'Please accept the terms of service before connecting.',
    },
    about: {
      eyebrow: 'Campus Infrastructure',
      title: 'A network engineered for academic focus',
      description:
        'VIP CITY equips the university residence with a clear, reliable, and well-governed captive access portal tailored for Android smartphones, laptops, and tablets.',
      points: [
        {
          title: 'AX3000 Hardware Transparency',
          desc: 'Accurately reflects the real capabilities of the TP-Link Archer AX3000 stock firmware without false authorization simulation.',
        },
        {
          title: 'Server-Side Security & Auditing',
          desc: 'Brute-force protection, hashed credentials, and clean session expiration enforcement.',
        },
        {
          title: 'Android Mobile First',
          desc: 'Fast-loading, zero-bloat layout built to render cleanly inside mobile captive portal browsers.',
        },
      ],
    },
    services: {
      eyebrow: 'Resident Services',
      title: 'The VIP CITY experience',
      subtitle: 'Essential connectivity services designed for university residence life.',
      items: [
        {
          title: 'HIGH-SPEED INTERNET',
          description: 'Internet access for studies, academic research, and daily communication.',
        },
        {
          title: 'SECURE CONNECTION',
          description: 'Verified authentication and network access control.',
        },
        {
          title: 'STUDENT ACCESS',
          description: 'An intuitive, effortless interface built for residents.',
        },
        {
          title: 'TECHNICAL SUPPORT',
          description: 'Direct assistance whenever you experience connection issues.',
        },
      ],
    },
    stats: {
      eyebrow: 'Network Telemetry',
      title: 'Live network status & measurements',
      subtitle:
        'Metrics displayed below come strictly from real measurements reported by the active gateway.',
      unavailableBanner: 'Statistics temporarily unavailable',
      labels: {
        devices: 'Connected devices',
        sessions: 'Active sessions',
        uptime: 'Network availability',
        bandwidth: 'Available bandwidth',
        serviceState: 'Service status',
      },
      unavailableValue: 'Unavailable',
      stateLabels: {
        operational: 'Operational',
        native_router_managed: 'Native AX53 Mode (192.168.0.1)',
        compatibility_mode: 'Compatibility Mode',
        unavailable: 'Unavailable',
      },
    },
    faq: {
      eyebrow: 'Frequently Asked Questions',
      title: 'Quick connection help',
      subtitle: 'Clear answers to get your device online smoothly.',
      items: [
        {
          q: 'How do I connect to VIP CITY Wi-Fi?',
          a: 'Join the VIP CITY Wi-Fi network on your phone or laptop, open this portal, enter the residence Wi-Fi password, accept the terms of service, and tap CONNECT TO VIP CITY.',
        },
        {
          q: 'Why is my password being rejected?',
          a: 'Check uppercase/lowercase letters and trailing spaces using the Show Password button. Repeated failed attempts trigger a brief security cooldown. Contact Mr Adolph if the password changed.',
        },
        {
          q: 'Why is Internet not working after signing in?',
          a: 'Actual Internet routing requires an active captive gateway on the residence network. If your phone still has no connectivity, toggle Wi-Fi off and on or check with Mr Adolph.',
        },
        {
          q: 'How do I contact the administrator?',
          a: 'Tap the floating WhatsApp button to message Mr Adolph directly at +261 38 97 915 54 with a pre-filled support request.',
        },
        {
          q: 'How do I reconnect my device?',
          a: 'Open your browser, visit an HTTP page or this portal URL, and enter your Wi-Fi password or resident credentials again.',
        },
        {
          q: 'Why did my session expire?',
          a: 'Sessions automatically expire after the administrator-configured duration to keep the student network secure and fair. Sign in again to open a fresh session.',
        },
      ],
    },
    contact: {
      eyebrow: 'Support & Administration',
      title: 'Direct assistance when you need it',
      subtitle:
        'Need resident credentials or experiencing a Wi-Fi issue? Reach the residence administrator directly.',
      managerLabel: 'Residence Administrator',
      whatsappButtonTop: 'NEED ASSISTANCE?',
      whatsappButtonBottom: 'CONTACT US ON WHATSAPP',
      whatsappPrefill:
        'Hello Mr Adolph, I am experiencing an issue with my VIP CITY Wi-Fi connection. Could you help me?',
    },
    robot: {
      title: 'VIP CITY Assistant',
      messages: [
        'Hello! Welcome to VIP CITY.',
        'Need help getting connected?',
        'Check your Wi-Fi password if authentication fails.',
      ],
      askHelp: 'Open assistant',
      openHelp: 'Connection Guide & TP-Link AX3000',
      openWhatsapp: 'Message Mr Adolph on WhatsApp',
      close: 'Close',
    },
    footer: {
      rights: '© 2026 VIP CITY. All rights reserved.',
      terms: 'Terms of Service',
      help: 'Help & Network Architecture',
      admin: 'Network Admin',
    },
  },
  mg: {
    nav: {
      home: 'Fandraisana',
      about: 'Momba ny tambajotra',
      services: 'Tolotra',
      faq: 'Fanontaniana',
      contact: 'Fifandraisana',
      wifiAvailable: 'Vavahady miasa',
      wifiGatewayPending: 'AX3000 · Tsy misy captive API',
      wifiChecking: 'Fanamarinana...',
    },
    hero: {
      welcomeOverline: 'Tongasoa eto amin’ny',
      residenceSubtitle: 'University Residence',
      sloganMain: 'YOUR CAMPUS, YOUR CONNECTION.',
      sloganSecondary: 'Stay Connected. Stay Productive.',
      description:
        'Tongasoa eto amin’ny tambajotra Wi-Fi VIP CITY, toerana nomerika ao am-pon’ny trano fonenan’ny mpianatra. Midira mora foana hahafahana mianatra, mikaroka ary mifandray.',
      benefits: ['Fifandraisana haingana', 'Tambajotra azo antoka', 'Fidirana mora'],
    },
    card: {
      title: 'FIDIRANA WI-FI',
      subtitle: 'Ampidiro ny tenimiafina raha te hiditra amin’ny Internet.',
      modePassword: 'Tenimiafina',
      modeCredentials: 'Kaody manokana',
      modeQr: 'QR Code',
      passwordPlaceholder: 'Tenimiafina Wi-Fi...',
      residentIdPlaceholder: 'Anarana na laharana (oh: Efitra-204)',
      accessCodePlaceholder: 'Kaody fidirana manokana',
      qrTokenPlaceholder: 'Ampidiro ny kaody QR avy amin’ny mpitantana',
      qrHint:
        'Alaivo sary amin’ny finday ny QR code nomen’i Mr Adolph mba hamenoana ho azy ny fidirana.',
      qrUnsupported:
        'Tsy manohana ny fidirana amin’ny QR code ny firmware TP-Link Archer AX3000.',
      showPassword: 'Aseho ny tenimiafina',
      hidePassword: 'Afeno ny tenimiafina',
      rememberDevice: 'Tadidio ity fitaovana ity eto amin’ny tambajotra',
      acceptTermsPrefix: 'Manaiky ny ',
      acceptTermsLink: 'fepetra fampiasana',
      connectButton: 'Connect to Wi-Fi',
      connectingButton: 'Eo am-panamarinana...',
      helpButton: 'Mila fanampiana ve ianao ?',
      unconfiguredNotice:
        'Mbola miandry ny fametrahana ny tenimiafina voalohany ataon’i Mr Adolph ny vavahady.',
      configurePortalButton: 'Handrindra ny vavahady',
      successTitle: 'WELCOME TO VIP CITY!',
      successBody1: 'Ekena ny fanamarinana nataonao.',
      successBody2: 'Misokatra izao ny fidiranao amin’ny Internet.',
      sandboxTag: 'Vavahady fitsapana eo an-toerana (Sandbox)',
      sessionRemaining: 'Fotoana sisa tavela',
      continueToWeb: 'Hanokatra ny pejy tadiavina',
      disconnectButton: 'Hiala amin’ny tambajotra',
      disconnecting: 'Eo am-pivoahana...',
      unverifiedTitle: 'Voamarina ny kaody — Fetran’ny routeur TP-Link Archer AX3000',
      unverifiedRetry: 'Hiverina',
      networkArchitectureLink: 'Hijery ny fanadihadiana TP-Link AX3000',
      retryButton: 'Andramo indray',
      expiredMessage: 'Tapitra ny fotoam-pidiranao. Midira indray azafady.',
      termsError: 'Ekeo aloha ny fepetra fampiasana vao afaka miditra.',
    },
    about: {
      eyebrow: 'Tambajotran’ny Oniversite',
      title: 'Tambajotra natao hanampiana ny fianarana',
      description:
        'Ny VIP CITY dia manome vavahady fidirana Wi-Fi mazava, haingana ary voaaro tsara ho an’ny finday Android, solosaina ary takelaka ao amin’ny cité.',
      points: [
        {
          title: 'Fangaraharana TP-Link AX3000',
          desc: 'Maneho marina ny tena fiasan’ny routeur TP-Link Archer AX3000 tsy misy hosoka na simulation.',
        },
        {
          title: 'Fiarovana voamarina',
          desc: 'Fiarovana amin’ny fanandramana maro diso sy fanaraha-maso ny fe-potoana fidirana.',
        },
        {
          title: 'Natao ho an’ny finday Android',
          desc: 'Maivana sy misokatra haingana avy hatrany ao amin’ny findain’ny mpianatra.',
        },
      ],
    },
    services: {
      eyebrow: 'Tolotra VIP CITY',
      title: 'Ny tolotra omenay ny mpianatra',
      subtitle: 'Fifandraisana nomerika matotra ho an’ny mponina ao amin’ny cité universitaire.',
      items: [
        {
          title: 'HIGH-SPEED INTERNET',
          description: 'Fidirana Internet ho an’ny fianarana, fikarohana ary fifandraisana.',
        },
        {
          title: 'SECURE CONNECTION',
          description: 'Fanamarinana sy fanaraha-maso ny fidirana amin’ny tambajotra.',
        },
        {
          title: 'STUDENT ACCESS',
          description: 'Pejy mora ampiasaina natao manokana ho an’ny mpianatra.',
        },
        {
          title: 'TECHNICAL SUPPORT',
          description: 'Fanampiana haingana raha sendra misy olana ny fifandraisana.',
        },
      ],
    },
    stats: {
      eyebrow: 'Fandrefesana Tambajotra',
      title: 'Tarehimarika sy toe-javatra misy ankehitriny',
      subtitle:
        'Ny tarehimarika eto ambany dia avy amin’ny fandrefesana marina avy amin’ny vavahady ihany.',
      unavailableBanner: 'Statistiques momentanément indisponibles',
      labels: {
        devices: 'Fitaovana mifandray',
        sessions: 'Fidirana mandeha',
        uptime: 'Fahafahana miasa',
        bandwidth: 'Hafainganam-pandeha',
        serviceState: 'Toetry ny tolotra',
      },
      unavailableValue: 'Tsy azo ambara',
      stateLabels: {
        operational: 'Miasa tsara',
        native_router_managed: 'Mode Natif AX53 (192.168.0.1)',
        compatibility_mode: 'Mode Compatibilité',
        unavailable: 'Tsy azo ambara',
      },
    },
    faq: {
      eyebrow: 'Fanontaniana Matetika',
      title: 'Fanampiana haingana',
      subtitle: 'Valiny fohy sy mazava hanampiana anao hiditra Wi-Fi.',
      items: [
        {
          q: 'Ahoana ny fidirana amin’ny Wi-Fi VIP CITY ?',
          a: 'Safidio ny Wi-Fi VIP CITY ao amin’ny findainao, sokafy ity pejy ity, ampidiro ny tenimiafina, tsindrio ny manaiky ny fepetra ary tsindrio ny CONNECT TO VIP CITY.',
        },
        {
          q: 'Nahoana no lavina ny tenimiafiko ?',
          a: 'Hamarino ny litera lehibe sy kely ary aza asiana elanelana. Raha diso matetika dia misy fiatoana kely ho fiarovana. Mifandraisa amin’i Mr Adolph raha niova ny tenimiafina.',
        },
        {
          q: 'Nahoana no tsy mandeha ny Internet rehefa tafiditra ?',
          a: 'Mila vavahady tambajotra mavitrika ny fidirana Internet. Raha mbola tsy mandeha, vonoy segondra vitsy ny Wi-Fi ary velomy indray.',
        },
        {
          q: 'Ahoana ny fifandraisana amin’ny mpitantana ?',
          a: 'Tsindrio ny bokotra WhatsApp mitsingevana hanoratana mivantana amin’i Mr Adolph amin’ny +261 38 97 915 54.',
        },
        {
          q: 'Ahoana ny fidirana indray amin’ny fitaovako ?',
          a: 'Sokafy ny navigateur, midira amin’ity pejy ity ary ampidiro indray ny tenimiafina na ny kaody manokana.',
        },
        {
          q: 'Nahoana no tapitra ny fotoam-pidirako ?',
          a: 'Ho fiarovana sy fitantanana ny tambajotra, manana fetra ny fotoana fidirana. Midira indray raha mbola hiasa.',
        },
      ],
    },
    contact: {
      eyebrow: 'Fanampiana & Fitantanana',
      title: 'Vonona hanampy anao hatrany',
      subtitle:
        'Raha mila kaody fidirana na manana olana amin’ny Wi-Fi, mifandraisa mivantana amin’ny tompon’andraikitra.',
      managerLabel: 'Tompon’andraikitra',
      whatsappButtonTop: 'BESOIN D’ASSISTANCE ?',
      whatsappButtonBottom: 'CONTACTEZ-NOUS SUR WHATSAPP',
      whatsappPrefill:
        'Manao ahoana Mr Adolph, manana olana amin’ny fifandraisana Wi-Fi VIP CITY aho. Afaka manampy ve ianao ?',
    },
    robot: {
      title: 'Mpanampy VIP CITY',
      messages: [
        'Manao ahoana ! Tongasoa eto amin’ny VIP CITY.',
        'Mila fanampiana hiditra ve ianao ?',
        'Hamarino ny tenimiafina Wi-Fi raha tsy tafiditra.',
      ],
      askHelp: 'Hanokatra mpanampy',
      openHelp: 'Torolàlana & TP-Link AX3000',
      openWhatsapp: 'Hanoratra amin’i Mr Adolph amin’ny WhatsApp',
      close: 'Hidio',
    },
    footer: {
      rights: '© 2026 VIP CITY. Zo rehetra voatokana.',
      terms: 'Fepetra fampiasana',
      help: 'Fanampiana & Tambajotra',
      admin: 'Fitantanana tambajotra',
    },
  },
};

export const WHATSAPP_NUMBER_DISPLAY = '+261 38 97 915 54';
export const WHATSAPP_BASE_URL = 'https://wa.me/261389791554';

export function buildWhatsappUrl(message: string, baseUrl = WHATSAPP_BASE_URL): string {
  try {
    const parsed = new URL(baseUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(message)}`;
    }
    parsed.searchParams.set('text', message);
    return parsed.toString();
  } catch {
    return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(message)}`;
  }
}

export function buildSupportWhatsappUrl(
  supportConfig: {whatsappUrl?: string; whatsappPrefill?: string} | undefined,
  fallbackMessage: string,
): string {
  const baseUrl = supportConfig?.whatsappUrl?.trim() || WHATSAPP_BASE_URL;
  const message = supportConfig?.whatsappPrefill?.trim() || fallbackMessage;
  return buildWhatsappUrl(message, baseUrl);
}

