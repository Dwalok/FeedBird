import type { FeedArticle } from "@/lib/types";

function hoursAgo(value: number) {
  return new Date(Date.now() - value * 60 * 60 * 1000).toISOString();
}

function daysAgo(value: number) {
  return new Date(Date.now() - value * 24 * 60 * 60 * 1000).toISOString();
}

export function getMockArticles(): FeedArticle[] {
  return [
    {
      id: "mock-cyber-1",
      title: "Ivanti: une chaîne d’exploitation active force le patching des passerelles exposées",
      url: "https://www.thehackernews.com/",
      excerpt:
        "La campagne combine élévation de privilèges et mouvement latéral rapide sur des appliances edge, avec une fenêtre d’exploitation très courte.",
      contentText:
        "Les analystes détaillent une séquence d’attaque efficace: accès initial sur passerelle exposée, persistance légère, extraction de configuration puis rebond vers des segments internes. Les IOC sont déjà partagés, mais la vraie difficulté reste la vitesse d’exploitation et la dette de patching côté edge.",
      imageUrl: "/covers/cyber.svg",
      publishedAt: hoursAgo(2),
      tags: ["ivanti", "edge", "zero-day", "ioc"],
      isRead: false,
      isFavorite: true,
      importance: "high",
      readingTimeMinutes: 4,
      source: {
        id: "source-the-hacker-news",
        name: "The Hacker News",
        siteUrl: "https://thehackernews.com",
        domain: "thehackernews.com"
      },
      category: {
        id: "category-cyber",
        name: "Cyber"
      }
    },
    {
      id: "mock-cyber-2",
      title: "CERT-FR publie des recommandations de durcissement pour les équipements VPN d’entreprise",
      url: "https://www.cert.ssi.gouv.fr/",
      excerpt:
        "Le bulletin insiste sur la rotation des secrets d’administration, la supervision des connexions anormales et l’inventaire des versions réellement exposées.",
      contentText:
        "Le CERT-FR rappelle que la majorité des incidents observés impliquent encore des consoles mal segmentées, un MFA partiel ou l’absence de supervision centralisée. Le guide met l’accent sur la rotation des identifiants, l’audit des accès et des règles de filtrage strictes sur les interfaces d’administration.",
      imageUrl: "/covers/cyber.svg",
      publishedAt: hoursAgo(9),
      tags: ["cert-fr", "vpn", "hardening", "mfa"],
      isRead: false,
      isFavorite: false,
      importance: "high",
      readingTimeMinutes: 3,
      source: {
        id: "source-cert-fr",
        name: "CERT-FR",
        siteUrl: "https://www.cert.ssi.gouv.fr",
        domain: "cert.ssi.gouv.fr"
      },
      category: {
        id: "category-cyber",
        name: "Cyber"
      }
    },
    {
      id: "mock-cyber-3",
      title: "Thread /r/netsec: retours de terrain sur la détection YARA côté postes Linux",
      url: "https://www.reddit.com/r/netsec/",
      excerpt:
        "Des équipes blue team comparent plusieurs stratégies de scan opportuniste pour réduire le coût CPU sans perdre les artefacts les plus intéressants.",
      contentText:
        "Le fil discute de modèles de scan adaptatifs, de l’usage de fanotify et de pipelines orientés événements pour déclencher les règles YARA uniquement sur certains chemins ou fichiers récemment modifiés. Les retours insistent sur l’importance d’une politique de whitelisting explicite.",
      imageUrl: "/covers/cyber.svg",
      publishedAt: hoursAgo(14),
      tags: ["reddit", "yara", "linux", "detection"],
      isRead: true,
      isFavorite: false,
      importance: "medium",
      readingTimeMinutes: 2,
      source: {
        id: "source-reddit-netsec",
        name: "Reddit /r/netsec",
        siteUrl: "https://www.reddit.com/r/netsec/",
        domain: "reddit.com"
      },
      category: {
        id: "category-cyber",
        name: "Cyber"
      }
    },
    {
      id: "mock-linux-1",
      title: "Ubuntu affine la télémétrie opt-in des daily builds pour accélérer le triage matériel",
      url: "https://www.omgubuntu.co.uk/",
      excerpt:
        "L’équipe cherche un meilleur signal sur les régressions GPU et réseau sans alourdir l’installation, avec des rapports plus structurés côté QA.",
      contentText:
        "Le billet décrit un modèle de collecte volontaire plus granulaire, ciblé sur les échecs d’installation, les problèmes de pilotes et les périphériques mal reconnus. L’objectif est de raccourcir le cycle de reproduction côté desktop engineering.",
      imageUrl: "/covers/linux.svg",
      publishedAt: hoursAgo(5),
      tags: ["ubuntu", "desktop", "qa", "telemetry"],
      isRead: false,
      isFavorite: false,
      importance: "medium",
      readingTimeMinutes: 3,
      source: {
        id: "source-omg-ubuntu",
        name: "OMG! Ubuntu",
        siteUrl: "https://www.omgubuntu.co.uk",
        domain: "omgubuntu.co.uk"
      },
      category: {
        id: "category-linux",
        name: "Linux"
      }
    },
    {
      id: "mock-linux-2",
      title: "LWN: le patchset scheduler isole mieux les workloads interactifs des tâches de fond",
      url: "https://lwn.net/",
      excerpt:
        "Les discussions kernel tournent autour d’un compromis entre latence perçue sur desktop et efficacité sur machines à forte contention.",
      contentText:
        "Le patchset teste une séparation plus nette entre tâches interactives et batch en ajustant la pondération des wakeups et les heuristiques de préemption. Les benchmarks montrent un gain visible sur la réactivité desktop au prix d’une légère baisse sur certains jobs CPU-bound.",
      imageUrl: "/covers/linux.svg",
      publishedAt: hoursAgo(20),
      tags: ["kernel", "scheduler", "latency", "desktop"],
      isRead: true,
      isFavorite: true,
      importance: "medium",
      readingTimeMinutes: 5,
      source: {
        id: "source-lwn",
        name: "LWN.net",
        siteUrl: "https://lwn.net",
        domain: "lwn.net"
      },
      category: {
        id: "category-linux",
        name: "Linux"
      }
    },
    {
      id: "mock-linux-3",
      title: "/r/linux débat des gains réels du zswap après tuning mémoire sur laptops 16 Go",
      url: "https://www.reddit.com/r/linux/",
      excerpt:
        "Le consensus: utile quand la pression mémoire est irrégulière, moins décisif sur les stations qui ont déjà assez de RAM et un NVMe rapide.",
      contentText:
        "Les utilisateurs comparent différentes configurations de zswap, zram et swappiness. Les retours les plus solides distinguent les laptops de développement avec conteneurs, IDE et navigateurs lourds des machines plus stables côté charge mémoire.",
      imageUrl: "/covers/linux.svg",
      publishedAt: daysAgo(2),
      tags: ["reddit", "memory", "zswap", "performance"],
      isRead: false,
      isFavorite: false,
      importance: "low",
      readingTimeMinutes: 2,
      source: {
        id: "source-reddit-linux",
        name: "Reddit /r/linux",
        siteUrl: "https://www.reddit.com/r/linux/",
        domain: "reddit.com"
      },
      category: {
        id: "category-linux",
        name: "Linux"
      }
    },
    {
      id: "mock-cloud-1",
      title: "Kubernetes Blog: Gateway API stabilise une nouvelle voie pour l’exposition multi-tenant",
      url: "https://kubernetes.io/blog/",
      excerpt:
        "Le billet montre comment mieux séparer équipes plateforme et équipes produit autour de politiques réseau explicites.",
      contentText:
        "La nouvelle itération pousse un modèle de délégation clair entre owners de clusters et teams applicatives. Les objets Gateway et HTTPRoute gagnent en lisibilité, notamment pour les cas de mutualisation d’entrées, de TLS partagé et de séparation par namespace.",
      imageUrl: "/covers/cloud.svg",
      publishedAt: hoursAgo(7),
      tags: ["kubernetes", "gateway-api", "platform", "networking"],
      isRead: false,
      isFavorite: true,
      importance: "high",
      readingTimeMinutes: 4,
      source: {
        id: "source-kubernetes-blog",
        name: "Kubernetes Blog",
        siteUrl: "https://kubernetes.io/blog/",
        domain: "kubernetes.io"
      },
      category: {
        id: "category-cloud",
        name: "Cloud"
      }
    },
    {
      id: "mock-cloud-2",
      title: "AWS détaille une nouvelle brique d’observabilité orientée coûts pour les pipelines data",
      url: "https://aws.amazon.com/blogs/",
      excerpt:
        "L’idée: rapprocher les métriques d’usage, les erreurs et la facture sur un même parcours d’analyse pour les équipes plateforme.",
      contentText:
        "Le service présenté relie les métriques techniques à des unités de coût compréhensibles par les équipes FinOps. Les dashboards proposés facilitent le repérage des jobs inefficients, en particulier sur les pipelines analytiques saisonniers et sur les workloads serverless mal calibrés.",
      imageUrl: "/covers/cloud.svg",
      publishedAt: hoursAgo(18),
      tags: ["aws", "observability", "finops", "data"],
      isRead: true,
      isFavorite: false,
      importance: "medium",
      readingTimeMinutes: 4,
      source: {
        id: "source-aws-blog",
        name: "AWS Blog",
        siteUrl: "https://aws.amazon.com/blogs/",
        domain: "aws.amazon.com"
      },
      category: {
        id: "category-cloud",
        name: "Cloud"
      }
    },
    {
      id: "mock-dev-1",
      title: "GitHub affine la revue assistée par IA pour réduire le bruit sur les PR volumineuses",
      url: "https://github.blog/",
      excerpt:
        "Le focus n’est plus seulement la génération de commentaires, mais la hiérarchisation du signal technique et la réduction des faux positifs.",
      contentText:
        "La mise à jour met l’accent sur des suggestions plus ciblées, des regroupements par thème et une meilleure compréhension des contextes monorepo. L’objectif affiché est de faire gagner du temps en revue sans transformer le feedback automatique en bruit supplémentaire.",
      imageUrl: "/covers/dev.svg",
      publishedAt: hoursAgo(3),
      tags: ["github", "copilot", "review", "dx"],
      isRead: false,
      isFavorite: false,
      importance: "medium",
      readingTimeMinutes: 3,
      source: {
        id: "source-github-blog",
        name: "GitHub Blog",
        siteUrl: "https://github.blog",
        domain: "github.blog"
      },
      category: {
        id: "category-dev",
        name: "Dev"
      }
    },
    {
      id: "mock-dev-2",
      title: "Hacker News discute d’un post-mortem PostgreSQL où la vraie panne venait du stockage",
      url: "https://news.ycombinator.com/",
      excerpt:
        "Le thread rappelle combien les incidents DB masquent souvent un problème d’IO, de contention disque ou de réglage noyau.",
      contentText:
        "Le récit revient sur une dégradation progressive observée comme un problème PostgreSQL avant d’identifier un goulot sur le stockage sous-jacent. Les commentaires insistent sur la nécessité de croiser métriques base, système et réseau avant de conclure trop vite.",
      imageUrl: "/covers/dev.svg",
      publishedAt: hoursAgo(12),
      tags: ["postgres", "incident", "storage", "hn"],
      isRead: false,
      isFavorite: false,
      importance: "high",
      readingTimeMinutes: 3,
      source: {
        id: "source-hacker-news",
        name: "Hacker News",
        siteUrl: "https://news.ycombinator.com",
        domain: "news.ycombinator.com"
      },
      category: {
        id: "category-dev",
        name: "Dev"
      }
    },
    {
      id: "mock-dev-3",
      title: "Dev.to: comment garder des monorepos lisibles quand les équipes multiplient les packages",
      url: "https://dev.to/",
      excerpt:
        "Un retour d’expérience pragmatique sur la gouvernance, les conventions de build et le coût caché des abstractions trop tôt.",
      contentText:
        "L’article défend des frontières explicites entre packages, une ownership map simple et des conventions d’outillage peu nombreuses. La thèse est qu’un monorepo reste vivable surtout quand les règles sont compréhensibles sans documentation infinie.",
      imageUrl: "/covers/dev.svg",
      publishedAt: daysAgo(1),
      tags: ["monorepo", "tooling", "architecture", "team"],
      isRead: true,
      isFavorite: false,
      importance: "low",
      readingTimeMinutes: 4,
      source: {
        id: "source-devto",
        name: "Dev.to",
        siteUrl: "https://dev.to",
        domain: "dev.to"
      },
      category: {
        id: "category-dev",
        name: "Dev"
      }
    },
    {
      id: "mock-ai-1",
      title: "Un benchmark compare les coûts réels des agents de code sur tâches de maintenance longue",
      url: "https://www.infoq.com/",
      excerpt:
        "La comparaison ne porte pas seulement sur le taux de réussite, mais aussi sur le temps humain économisé et la dette de patch générée.",
      contentText:
        "Le papier examine plusieurs familles d’agents et souligne un point constant: les gains sont nets sur les tâches bornées, mais la supervision reste déterminante dès que l’état du codebase ou les contraintes d’environnement deviennent ambigus.",
      imageUrl: "/covers/ai.svg",
      publishedAt: hoursAgo(11),
      tags: ["ai", "agents", "benchmark", "maintenance"],
      isRead: false,
      isFavorite: true,
      importance: "high",
      readingTimeMinutes: 4,
      source: {
        id: "source-infoq-ai",
        name: "InfoQ",
        siteUrl: "https://www.infoq.com",
        domain: "infoq.com"
      },
      category: {
        id: "category-ai",
        name: "AI"
      }
    },
    {
      id: "mock-ai-2",
      title: "OpenAI Developers: patterns de RAG plus robustes quand les sources sont bruyantes",
      url: "https://platform.openai.com/docs",
      excerpt:
        "Le focus se déplace vers le pré-filtrage, la hiérarchisation des chunks et la gestion explicite de l’incertitude en sortie.",
      contentText:
        "Les recommandations insistent sur une préparation de corpus plus exigeante, des stratégies d’évaluation continues et une séparation nette entre récupération, synthèse et validation. Les patterns proposés visent surtout à réduire les réponses confiantes mais fragiles.",
      imageUrl: "/covers/ai.svg",
      publishedAt: daysAgo(3),
      tags: ["rag", "llm", "retrieval", "evaluation"],
      isRead: true,
      isFavorite: false,
      importance: "medium",
      readingTimeMinutes: 5,
      source: {
        id: "source-openai-dev",
        name: "OpenAI Developers",
        siteUrl: "https://platform.openai.com/docs",
        domain: "platform.openai.com"
      },
      category: {
        id: "category-ai",
        name: "AI"
      }
    }
  ];
}
