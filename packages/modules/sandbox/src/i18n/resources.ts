/**
 * Strings of the demo tour, one bundle per locale the app ships (en, fr, ar). They live in their own
 * `sandbox` namespace and are added to the app's i18next instance at runtime (see `registerSandboxI18n`):
 * the module is loaded only on the sandbox deployment, so its strings must not sit in the app's dictionaries.
 */
export const SANDBOX_NAMESPACE = 'sandbox'

export interface SandboxStrings {
  banner: {
    label: string
    remaining: string
    expired: string
    newSandbox: string
    signUp: string
  }
  launch: {
    title: string
    body: string
    start: string
    starting: string
    unavailable: string
    rate_limited: string
    failed: string
  }
  widget: {
    title: string
    open: string
    collapse: string
    tabs: { missions: string; terminal: string }
    run: string
    rerun: string
    running: string
    cliOnly: string
  }
  missions: Record<
    'blastRadius' | 'shadowAi' | 'agentIdentity',
    { title: string; description: string }
  >
  steps: {
    inspect: { running: string; done: string }
    simulate: { running: string; done: string }
    apply: { running: string; done: string; staged: string }
    listApps: { running: string; done: string }
    quarantine: { running: string; done: string }
    introspect: { running: string; done: string }
    roles: { running: string; done: string }
  }
  outcome: {
    pendingApproval: string
    approvalId: string
    done: string
  }
  failures: {
    network: string
    unauthorized: string
    forbidden: string
    rate_limited: string
    rejected: string
    unexpected: string
  }
  terminal: {
    intro: string
    stepInit: string
    stepDid: string
    didPlaceholder: string
    didInvalid: string
    generate: string
    generating: string
    stepAdd: string
    copy: string
    copied: string
    tokenNote: string
    unsupported: string
    renewFailed: string
  }
}

const en: SandboxStrings = {
  banner: {
    label: 'Demo sandbox',
    remaining: '{{time}} left',
    expired: 'This sandbox has expired',
    newSandbox: 'New sandbox',
    signUp: 'Create a real account',
  },
  launch: {
    title: 'Try Serafort with a throwaway workspace',
    body: 'We create a private demo organization for you, pre-filled with members, a policy and an AI agent. It is deleted automatically in a few hours.',
    start: 'Start the demo',
    starting: 'Preparing your sandbox…',
    unavailable: 'The demo is not available on this site.',
    rate_limited: 'Too many sandboxes were started from your network. Try again in a few minutes.',
    failed: 'The sandbox could not be created. Try again.',
  },
  widget: {
    title: 'Guided tour',
    open: 'Open the guided tour',
    collapse: 'Collapse the guided tour',
    tabs: { missions: 'Missions', terminal: 'From your terminal' },
    run: 'Run',
    rerun: 'Run again',
    running: 'Running…',
    cliOnly: 'Your browser cannot sign agent requests. Use the terminal tab to drive the agent from your machine.',
  },
  missions: {
    blastRadius: {
      title: 'Simulate, then change production',
      description:
        'The agent measures who a new access rule would affect, then asks to apply it. Production changes wait for a human.',
    },
    shadowAi: {
      title: 'Quarantine a shadow-AI app',
      description: 'Take the riskiest unsanctioned app found in your organization out of use.',
    },
    agentIdentity: {
      title: 'Who is this agent?',
      description: 'Read back the agent’s own token and what it can see in your tenant.',
    },
  },
  steps: {
    inspect: {
      running: 'Reading roles and policies…',
      done: '{{roles}} roles, {{policies}} policy found',
    },
    simulate: {
      running: 'Simulating the change…',
      done: '{{affected}} of {{total}} members affected · severity {{severity}}',
    },
    apply: {
      running: 'Asking to apply it to production…',
      done: 'Applied',
      staged: 'Staged: waiting for an administrator’s approval (HTTP 202)',
    },
    listApps: {
      running: 'Listing discovered apps…',
      done: '{{apps}} apps found ({{ai}} AI) · riskiest: {{name}}',
    },
    quarantine: {
      running: 'Quarantining…',
      done: '{{name}} is quarantined',
    },
    introspect: {
      running: 'Reading the agent token…',
      done: '{{name}} · {{minutes}} min left · {{intents}} intents',
    },
    roles: {
      running: 'Reading the access map…',
      done: '{{roles}} roles, {{policies}} policy visible to the agent',
    },
  },
  outcome: {
    pendingApproval: 'Pending approval. Nothing changed in production.',
    approvalId: 'Approval {{id}}',
    done: 'Done',
  },
  failures: {
    network: 'The agent gateway could not be reached.',
    unauthorized: 'The agent token was refused. Run the mission again.',
    forbidden: 'Not allowed for this agent.',
    rate_limited: 'Slow down: the agent hit its rate limit.',
    rejected: 'The request was rejected.',
    unexpected: 'Something went wrong.',
  },
  terminal: {
    intro: 'Drive the same agent from Claude Code on your machine. The key is made locally and never leaves it.',
    stepInit: '1. Create a local agent identity',
    stepDid: '2. Paste the did:key it prints',
    didPlaceholder: 'did:key:z6Mk…',
    didInvalid: 'That does not look like a did:key.',
    generate: 'Get my token',
    generating: 'Issuing…',
    stepAdd: '3. Register the server with Claude Code',
    copy: 'Copy',
    copied: 'Copied',
    tokenNote: 'The token works for one hour and is shown only here.',
    unsupported: 'This browser cannot sign requests itself, so the terminal path is the way to try the agent.',
    renewFailed: 'The token could not be issued. Check the did:key and try again.',
  },
}

const fr: SandboxStrings = {
  banner: {
    label: 'Bac à sable de démo',
    remaining: 'Il reste {{time}}',
    expired: 'Ce bac à sable a expiré',
    newSandbox: 'Nouveau bac à sable',
    signUp: 'Créer un vrai compte',
  },
  launch: {
    title: 'Essayez Serafort avec un espace jetable',
    body: 'Nous créons pour vous une organisation de démo privée, déjà remplie de membres, d’une politique et d’un agent IA. Elle est supprimée automatiquement dans quelques heures.',
    start: 'Lancer la démo',
    starting: 'Préparation de votre bac à sable…',
    unavailable: 'La démo n’est pas disponible sur ce site.',
    rate_limited: 'Trop de bacs à sable ont été lancés depuis votre réseau. Réessayez dans quelques minutes.',
    failed: 'Le bac à sable n’a pas pu être créé. Réessayez.',
  },
  widget: {
    title: 'Visite guidée',
    open: 'Ouvrir la visite guidée',
    collapse: 'Réduire la visite guidée',
    tabs: { missions: 'Missions', terminal: 'Depuis votre terminal' },
    run: 'Lancer',
    rerun: 'Relancer',
    running: 'En cours…',
    cliOnly:
      'Votre navigateur ne peut pas signer les requêtes de l’agent. Utilisez l’onglet terminal pour piloter l’agent depuis votre machine.',
  },
  missions: {
    blastRadius: {
      title: 'Simuler, puis modifier la production',
      description:
        'L’agent mesure qui une nouvelle règle d’accès toucherait, puis demande à l’appliquer. Un changement en production attend un humain.',
    },
    shadowAi: {
      title: 'Mettre en quarantaine une IA fantôme',
      description: 'Mettez hors service l’application non validée la plus risquée découverte dans votre organisation.',
    },
    agentIdentity: {
      title: 'Qui est cet agent ?',
      description: 'Relisez le jeton de l’agent et ce qu’il voit dans votre tenant.',
    },
  },
  steps: {
    inspect: {
      running: 'Lecture des rôles et des politiques…',
      done: '{{roles}} rôles, {{policies}} politique trouvés',
    },
    simulate: {
      running: 'Simulation du changement…',
      done: '{{affected}} membres sur {{total}} concernés · gravité {{severity}}',
    },
    apply: {
      running: 'Demande d’application en production…',
      done: 'Appliqué',
      staged: 'En attente : l’approbation d’un administrateur est requise (HTTP 202)',
    },
    listApps: {
      running: 'Liste des applications découvertes…',
      done: '{{apps}} applications trouvées ({{ai}} IA) · la plus risquée : {{name}}',
    },
    quarantine: {
      running: 'Mise en quarantaine…',
      done: '{{name}} est en quarantaine',
    },
    introspect: {
      running: 'Lecture du jeton de l’agent…',
      done: '{{name}} · {{minutes}} min restantes · {{intents}} intentions',
    },
    roles: {
      running: 'Lecture de la carte des accès…',
      done: '{{roles}} rôles, {{policies}} politique visibles par l’agent',
    },
  },
  outcome: {
    pendingApproval: 'En attente d’approbation. Rien n’a changé en production.',
    approvalId: 'Approbation {{id}}',
    done: 'Terminé',
  },
  failures: {
    network: 'La passerelle de l’agent est injoignable.',
    unauthorized: 'Le jeton de l’agent a été refusé. Relancez la mission.',
    forbidden: 'Non autorisé pour cet agent.',
    rate_limited: 'Doucement : l’agent a atteint sa limite de débit.',
    rejected: 'La requête a été rejetée.',
    unexpected: 'Une erreur est survenue.',
  },
  terminal: {
    intro: 'Pilotez le même agent depuis Claude Code sur votre machine. La clé est créée en local et n’en sort jamais.',
    stepInit: '1. Créez une identité d’agent locale',
    stepDid: '2. Collez le did:key qu’elle affiche',
    didPlaceholder: 'did:key:z6Mk…',
    didInvalid: 'Ceci ne ressemble pas à un did:key.',
    generate: 'Obtenir mon jeton',
    generating: 'Émission…',
    stepAdd: '3. Enregistrez le serveur dans Claude Code',
    copy: 'Copier',
    copied: 'Copié',
    tokenNote: 'Le jeton est valable une heure et n’est affiché qu’ici.',
    unsupported:
      'Ce navigateur ne peut pas signer lui-même les requêtes : le terminal est la voie pour essayer l’agent.',
    renewFailed: 'Le jeton n’a pas pu être émis. Vérifiez le did:key et réessayez.',
  },
}

const ar: SandboxStrings = {
  banner: {
    label: 'بيئة تجريبية',
    remaining: 'المتبقي {{time}}',
    expired: 'انتهت صلاحية هذه البيئة التجريبية',
    newSandbox: 'بيئة تجريبية جديدة',
    signUp: 'أنشئ حسابًا حقيقيًا',
  },
  launch: {
    title: 'جرّب Serafort في مساحة مؤقتة',
    body: 'ننشئ لك مؤسسة تجريبية خاصة مليئة بالأعضاء وسياسة ووكيل ذكاء اصطناعي. تُحذف تلقائيًا بعد ساعات قليلة.',
    start: 'ابدأ العرض التجريبي',
    starting: 'جارٍ تجهيز البيئة التجريبية…',
    unavailable: 'العرض التجريبي غير متاح على هذا الموقع.',
    rate_limited: 'أُنشئت بيئات تجريبية كثيرة من شبكتك. حاول مجددًا بعد دقائق.',
    failed: 'تعذّر إنشاء البيئة التجريبية. حاول مجددًا.',
  },
  widget: {
    title: 'جولة إرشادية',
    open: 'افتح الجولة الإرشادية',
    collapse: 'طيّ الجولة الإرشادية',
    tabs: { missions: 'المهام', terminal: 'من الطرفية لديك' },
    run: 'تشغيل',
    rerun: 'تشغيل مجددًا',
    running: 'قيد التنفيذ…',
    cliOnly: 'لا يستطيع متصفحك توقيع طلبات الوكيل. استخدم تبويب الطرفية لتشغيل الوكيل من جهازك.',
  },
  missions: {
    blastRadius: {
      title: 'حاكِ ثم غيّر الإنتاج',
      description: 'يقيس الوكيل من ستطاله قاعدة وصول جديدة، ثم يطلب تطبيقها. تغييرات الإنتاج تنتظر موافقة بشرية.',
    },
    shadowAi: {
      title: 'عزل تطبيق ذكاء اصطناعي خفي',
      description: 'أوقف استخدام أخطر تطبيق غير معتمد اكتُشف في مؤسستك.',
    },
    agentIdentity: {
      title: 'من هو هذا الوكيل؟',
      description: 'اقرأ رمز الوكيل وما يراه داخل مستأجرك.',
    },
  },
  steps: {
    inspect: {
      running: 'قراءة الأدوار والسياسات…',
      done: '{{roles}} أدوار، {{policies}} سياسة',
    },
    simulate: {
      running: 'محاكاة التغيير…',
      done: 'تأثّر {{affected}} من {{total}} عضوًا · الخطورة {{severity}}',
    },
    apply: {
      running: 'طلب التطبيق في الإنتاج…',
      done: 'تم التطبيق',
      staged: 'معلّق: بانتظار موافقة المسؤول (HTTP 202)',
    },
    listApps: {
      running: 'سرد التطبيقات المكتشفة…',
      done: 'عُثر على {{apps}} تطبيقًا ({{ai}} ذكاء اصطناعي) · الأخطر: {{name}}',
    },
    quarantine: {
      running: 'جارٍ العزل…',
      done: 'تم عزل {{name}}',
    },
    introspect: {
      running: 'قراءة رمز الوكيل…',
      done: '{{name}} · متبقٍ {{minutes}} دقيقة · {{intents}} نوايا',
    },
    roles: {
      running: 'قراءة خريطة الوصول…',
      done: '{{roles}} أدوار، {{policies}} سياسة مرئية للوكيل',
    },
  },
  outcome: {
    pendingApproval: 'بانتظار الموافقة. لم يتغير شيء في الإنتاج.',
    approvalId: 'الموافقة {{id}}',
    done: 'تم',
  },
  failures: {
    network: 'تعذّر الوصول إلى بوابة الوكيل.',
    unauthorized: 'رُفض رمز الوكيل. شغّل المهمة مجددًا.',
    forbidden: 'غير مسموح لهذا الوكيل.',
    rate_limited: 'مهلًا: بلغ الوكيل حدّ المعدل.',
    rejected: 'رُفض الطلب.',
    unexpected: 'حدث خطأ ما.',
  },
  terminal: {
    intro: 'شغّل الوكيل نفسه من Claude Code على جهازك. يُنشأ المفتاح محليًا ولا يغادره.',
    stepInit: '1. أنشئ هوية وكيل محلية',
    stepDid: '2. الصق did:key الذي تعرضه',
    didPlaceholder: 'did:key:z6Mk…',
    didInvalid: 'لا يبدو هذا did:key.',
    generate: 'احصل على الرمز',
    generating: 'جارٍ الإصدار…',
    stepAdd: '3. سجّل الخادم في Claude Code',
    copy: 'نسخ',
    copied: 'تم النسخ',
    tokenNote: 'الرمز صالح لساعة واحدة ويظهر هنا فقط.',
    unsupported: 'لا يستطيع هذا المتصفح توقيع الطلبات بنفسه، لذا فالطرفية هي الطريق لتجربة الوكيل.',
    renewFailed: 'تعذّر إصدار الرمز. تحقق من did:key وحاول مجددًا.',
  },
}

export const sandboxResources: Record<'en' | 'fr' | 'ar', SandboxStrings> = { en, fr, ar }

/** The slice of an i18next instance this needs; keeps the module free of a direct `i18next` dependency. */
interface BundleHost {
  addResourceBundle: (lng: string, ns: string, resources: object, deep?: boolean, overwrite?: boolean) => unknown
}

/** Adds the tour's strings to the app's i18n instance. Idempotent. */
export function registerSandboxI18n(i18n: BundleHost): void {
  for (const [lng, resources] of Object.entries(sandboxResources)) {
    i18n.addResourceBundle(lng, SANDBOX_NAMESPACE, resources, true, true)
  }
}
