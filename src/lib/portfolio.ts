export const siteUrl = "https://www.onestepdigital.co";
export const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: "OneStep Digital",
  url: siteUrl,
  logo: `${siteUrl}/logo.webp`,
  description: "A digital marketing and technology team based in Mogadishu, Somalia, providing websites, web applications, creative production and remote digital services.",
  location: { "@type": "Place", name: "Mogadishu, Somalia" },
  email: "info@onestepdigital.co",
  telephone: "+252615894875",
  sameAs: [
    "https://www.instagram.com/onestepdigital.co",
    "https://www.tiktok.com/@onestepdigital.co",
    "https://www.threads.com/@onestepdigital.co",
  ],
};

export type Project = {
  slug: string; name: string; category: string; headline: string; intro: string;
  challenge: string; solution: string; deliverables: string[][]; evidence: string;
  kind: string; url: string; cta: string; cover: string; alt: string;
  gallery: { src: string; alt: string; caption: string }[]; tags: string[];
  groups: string[]; visual?: "website" | "video" | "poster" | "diagram";
  videos?: { src:string; poster:string; caption:string }[];
};

export const projects: Project[] = [
  {
    "slug": "nibraas-education-center",
    "name": "Nibraas Education Center",
    "category": "Education technology",
    "headline": "Multilingual education platform",
    "intro": "An online destination that makes programme information and learning pathways accessible in three languages.",
    "challenge": "Make educational programme information clear and create a foundation for structured online learning.",
    "solution": "A Somali, English and Arabic website presenting offerings and programme discovery. Student, teacher and administration interfaces are implemented in the platform.",
    "deliverables": [
      [
        "Public education website",
        "Somali, English and Arabic pages, course and programme discovery."
      ],
      [
        "Learning workspaces",
        "Student, teacher and administrative interfaces implemented in the platform."
      ],
      [
        "Structured content",
        "A flexible foundation for future course publishing and enrolment."
      ]
    ],
    "evidence": "Public English homepage captured on 22 December 2026. Registration and course availability remain controlled by the centre. No enrolment or academic outcomes claimed; private learner and administration records are excluded.",
    "kind": "Education platform",
    "url": "https://www.nibraasedu.com/en",
    "cta": "Visit public website",
    "cover": "/media/work/nibraas.jpg",
    "alt": "Public English homepage of Nibraas Education Center",
    "gallery": [
      {
        "src": "/media/work/nibraas.jpg",
        "alt": "Public Nibraas Education Center homepage in English",
        "caption": "Public English homepage · 22 December 2026"
      }
    ],
    "tags": [
      "Education technology",
      "Multilingual website",
      "Web application",
      "UI design"
    ],
    "groups": [
      "web"
    ]
  },
  {
    "slug": "tigaadsan-diagnostics",
    "name": "Tigaadsan Diagnostics",
    "category": "Healthcare social media marketing · Somalia",
    "headline": "Medical supply campaigns in Mogadishu",
    "intro": "Product-led social media campaigns presenting medical and laboratory supplies through branded visuals and short-form advertising.",
    "challenge": "Make medical supply products recognisable and their information easy for healthcare buyers to understand in a busy social feed.",
    "solution": "A consistent green-and-white creative system, clear product messaging and short-form videos built around the products and brand identity.",
    "deliverables": [
      [
        "Content planning",
        "Product and brand content planned for Facebook, Instagram and TikTok."
      ],
      [
        "Product posters",
        "Branded advertisements for medical and laboratory supplies, including diabetes and wound care."
      ],
      [
        "Short-form video",
        "Product presentations and campaign video creative tailored to online audiences."
      ]
    ],
    "evidence": "The posters and video excerpts shown are actual campaign creatives. No sales or patient outcomes are claimed.",
    "kind": "Campaign creative",
    "url": "",
    "cta": "",
    "cover": "/media/work/tigaadsan-diabetes.jpg",
    "alt": "Tigaadsan diabetes care campaign artwork",
    "gallery": [
      {
        "src": "/media/work/tigaadsan-diabetes.jpg",
        "alt": "Tigaadsan diabetes care campaign artwork",
        "caption": "Historical product advertisement"
      },
      {
        "src": "/media/work/tigaadsan-woundcare.jpg",
        "alt": "Tigaadsan wound care campaign artwork",
        "caption": "Historical product advertisement"
      },
      {
        "src": "/media/work/tigaadsan-reel.jpg",
        "alt": "Tigaadsan short-form advertising frame",
        "caption": "Actual frame from an advertising video"
      },
      {
        "src": "/media/work/tigaadsan-product-video.jpg",
        "alt": "Tigaadsan product video showing nurse cap packaging",
        "caption": "Actual frame from supplied product advertising video"
      },
      {
        "src": "/media/work/tigaadsan-product-video-2.jpg",
        "alt": "Tigaadsan product presentation showing Foley catheter packaging",
        "caption": "Actual frame from supplied product advertising video"
      },
      {
        "src": "/media/work/marketing-tigaadsan.jpg",
        "alt": "Tigaadsan blood lancet promotional artwork",
        "caption": "Product promotional artwork"
      }
    ],
    "tags": [
      "Social ads",
      "Graphic design",
      "Video creative"
    ],
    "groups": [
      "social",
      "design",
      "video"
    ],
    "visual": "poster",
    "videos": [
      {
        "src": "/media/work/tigaadsan-clip.mp4",
        "poster": "/media/work/tigaadsan-product-video.jpg",
        "caption": "8-second excerpt from supplied product advertisement · original visuals, muted for review"
      }
    ]
  },
  {
    "slug": "baraada-coffee",
    "name": "Baraada Coffee",
    "category": "Restaurant & commerce",
    "headline": "Café website and interactive menu demo",
    "intro": "A hospitality concept designed to showcase products and make browsing an online menu straightforward.",
    "challenge": "Show how a hospitality business can display its brand, products and menu in an intuitive interface.",
    "solution": "A visual café homepage paired with an interactive menu, product categories, search, cart and checkout interface.",
    "deliverables": [
      [
        "Interactive product catalogue",
        "Menu categories, search and product cards."
      ],
      [
        "Shopping interface",
        "Cart and checkout UI for a demonstration flow."
      ],
      [
        "Hospitality branding",
        "Visual storytelling, product imagery and contact links."
      ]
    ],
    "evidence": "Live interface demonstration. Real payment processing, sales, stock and paid client status have not been verified or claimed. Homepage and menu captured on 22 December 2026.",
    "kind": "Live demonstration",
    "url": "https://baraada-coffe.netlify.app/",
    "cta": "View live demo",
    "cover": "/media/work/baraada-home.jpg",
    "alt": "Baraada Coffee demonstration website homepage",
    "gallery": [
      {
        "src": "/media/work/baraada-home.jpg",
        "alt": "Baraada Coffee demo homepage",
        "caption": "Live hospitality demo"
      },
      {
        "src": "/media/work/baraada-menu.jpg",
        "alt": "Baraada Coffee interactive demonstration menu and product cards",
        "caption": "Interactive product catalogue demo · not a payment or sales claim"
      }
    ],
    "tags": [
      "Hospitality website",
      "Menu design",
      "Web development",
      "E-commerce UI",
      "Menu interface"
    ],
    "groups": [
      "web",
      "qr"
    ]
  },
  {
    "slug": "deegan-company",
    "name": "Deegan Company",
    "category": "Technology retail video advertising · Tanzania",
    "headline": "Computers and printers, brought to video",
    "intro": "Product-led advertising videos for laptops, printers and monitors, designed to help retail shoppers recognise products and understand their features.",
    "challenge": "Present technology product details clearly and quickly in formats that work across social feeds.",
    "solution": "A concise product-led visual sequence, retailer branding and vertical and horizontal edits suited to different placements.",
    "deliverables": [
      [
        "Laptop promotion",
        "A vertical product-led advertising video."
      ],
      [
        "Printer and monitor promotion",
        "A horizontal promotional video."
      ],
      [
        "Visual proof",
        "Actual video frames and short excerpts from the supplied advertisements."
      ]
    ],
    "evidence": "The images and short clips are from actual advertisements. Historical prices and offers are not current; no sales or conversion results are claimed.",
    "kind": "Campaign creative",
    "url": "",
    "cta": "",
    "cover": "/media/work/deegan-laptops.jpg",
    "alt": "Actual frame from Deegan laptop advertising video",
    "gallery": [
      {
        "src": "/media/work/deegan-laptops.jpg",
        "alt": "Actual frame from Deegan laptop advertising video",
        "caption": "Frame from supplied vertical video"
      },
      {
        "src": "/media/work/deegan-printer.jpg",
        "alt": "Actual frame from Deegan printer and monitor advertising video",
        "caption": "Frame from supplied horizontal video"
      }
    ],
    "tags": [
      "Video editing",
      "Social advertising",
      "Product creative"
    ],
    "groups": [
      "social",
      "video"
    ],
    "visual": "poster",
    "videos": [
      {
        "src": "/media/work/deegan-laptop-clip.mp4",
        "poster": "/media/work/deegan-laptops.jpg",
        "caption": "8-second excerpt from supplied vertical laptop video · original visuals, muted for review"
      },
      {
        "src": "/media/work/deegan-printer-clip.mp4",
        "poster": "/media/work/deegan-printer.jpg",
        "caption": "8-second excerpt from supplied horizontal video · original visuals, muted for review"
      }
    ]
  },
  {
    "slug": "gunaanad",
    "name": "Gunaanad",
    "category": "Video editing & creative production",
    "headline": "Somali visual storytelling",
    "intro": "A published short narrative that turns a Somali story into a visual experience for online audiences.",
    "challenge": "Turn a Somali narrative into an accessible and engaging visual experience.",
    "solution": "AI-assisted illustrated scenes edited around narration, with Somali captions, pacing, music and a branded outro.",
    "deliverables": [
      [
        "AI-assisted visuals",
        "Illustrated narrative scenes arranged around the story."
      ],
      [
        "Editorial production",
        "Narration, Somali captions, pacing, music and branded outro."
      ],
      [
        "Published sample",
        "Tuke iyo Gorgor, a 1:51 horizontal story video."
      ]
    ],
    "evidence": "Published Tuke iyo Gorgor video (1:51). The images are frames from the actual published edit, not a newly generated mock-up. No audience growth, revenue or engagement result is claimed.",
    "kind": "Published sample",
    "url": "https://www.youtube.com/watch?v=p18NArJSgBQ",
    "cta": "Watch on YouTube",
    "cover": "/media/work/gunaanad-1.jpg",
    "alt": "Illustrated narrative scene from the published Tuke iyo Gorgor video",
    "gallery": [
      {
        "src": "/media/work/gunaanad-1.jpg",
        "alt": "First illustrated scene from Tuke iyo Gorgor",
        "caption": "Frame from the published edit"
      },
      {
        "src": "/media/work/gunaanad-2.jpg",
        "alt": "Second illustrated scene from Tuke iyo Gorgor",
        "caption": "Frame from the published edit"
      },
      {
        "src": "/media/work/gunaanad-3.jpg",
        "alt": "Third illustrated scene from Tuke iyo Gorgor",
        "caption": "Frame from the published edit"
      },
      {
        "src": "/media/work/gunaanad-banner.jpg",
        "alt": "Gunaanad branded banner in navy and gold",
        "caption": "Brand visual associated with the published storytelling project"
      }
    ],
    "tags": [
      "Video editing",
      "AI-assisted video",
      "Somali storytelling",
      "Captions"
    ],
    "groups": [
      "video",
      "design"
    ]
  },
  {
    "slug": "tera-identity",
    "name": "TERA",
    "category": "Visual identity",
    "headline": "Teacher-focused identity design sample",
    "intro": "A supplied identity mark using an open-book motif, warm accent and deep teal field.",
    "challenge": "Communicate education and professional opportunity through a simple memorable mark.",
    "solution": "Keep the logo readable, recognisable and adaptable across printed and digital formats.",
    "deliverables": [
      [
        "Identity mark",
        "Open-book and circular accent composition."
      ],
      [
        "Colour palette",
        "Deep teal, cream and warm amber."
      ],
      [
        "Brand sample",
        "Original identity artwork supplied for portfolio consideration."
      ]
    ],
    "evidence": "User-supplied logo sample. Not a claim of recruitment operations, licensing, results or an independently verified paid commission.",
    "kind": "Supplied identity sample",
    "url": "",
    "cta": "",
    "cover": "/media/work/tera-identity.jpg",
    "alt": "TERA logo with open-book mark and warm accent",
    "gallery": [
      {
        "src": "/media/work/tera-identity.jpg",
        "alt": "TERA logo with open-book mark and warm accent",
        "caption": "Supplied identity artwork"
      }
    ],
    "tags": [
      "Branding",
      "Logo design",
      "Visual identity"
    ],
    "groups": [
      "design"
    ],
    "visual": "poster",
    "videos": []
  },
  {
    "slug": "ugbaad-mall",
    "name": "Ugbaad Mall",
    "category": "Retail social media creative · Somalia",
    "headline": "One shopping destination, many everyday needs",
    "intro": "Retail campaign artwork introducing Ugbaad Mall’s range of fashion, accessories and household essentials to shoppers in Mogadishu.",
    "challenge": "Communicate a wide range of products without overwhelming shoppers with a long list of categories.",
    "solution": "A clear Somali-language shopping message, product-focused visual hierarchy and consistent blue-and-green branding that invites shoppers to visit.",
    "deliverables": [
      [
        "Retail promotional artwork",
        "A multi-category poster and lifestyle product showcase."
      ],
      [
        "Visual direction",
        "A clear focal point, recognisable identity and customer-focused messaging."
      ],
      [
        "Campaign concept",
        "A one-stop shopping story for future short-form creative."
      ]
    ],
    "evidence": "The portfolio displays supplied promotional artwork. Campaign publication and performance are not independently verified.",
    "kind": "Supplied design sample",
    "url": "",
    "cta": "",
    "cover": "/media/work/ugbaad-mall.jpg",
    "alt": "Ugbaad Mall retail promotional poster",
    "gallery": [
      {
        "src": "/media/work/ugbaad-mall.jpg",
        "alt": "Ugbaad Mall retail promotional poster",
        "caption": "Supplied promotional artwork"
      },
      {
        "src": "/media/work/marketing-ugbaad.png",
        "alt": "Ugbaad Mall lifestyle promotional artwork",
        "caption": "Supplied multi-category lifestyle artwork"
      }
    ],
    "tags": [
      "Social media creative",
      "Retail creative",
      "Poster design"
    ],
    "groups": [
      "social",
      "design"
    ],
    "visual": "poster",
    "videos": []
  },
  {
    "slug": "binu-khalifa-computers",
    "name": "Binu Khalifa Computers",
    "category": "Technology retail social media creative · Tanzania",
    "headline": "Product-focused campaigns for computer shoppers",
    "intro": "Computer retail campaign artwork that makes product features easier to compare and encourages enquiries or a shop visit.",
    "challenge": "Help shoppers understand laptop specifications and promotional messages at a glance.",
    "solution": "Branded product posters and video creative, with clear models, visual hierarchy and concise calls to action.",
    "deliverables": [
      [
        "Content planning",
        "A product-focused approach to the retailer’s social channels."
      ],
      [
        "Retail poster",
        "Actual laptop promotional artwork with the original offers."
      ],
      [
        "Short-form creative",
        "An actual video frame from a product advertisement."
      ]
    ],
    "evidence": "The displayed artwork and video frame are historical campaign assets. Previous offers are not current and no sales or campaign results are claimed.",
    "kind": "Campaign creative",
    "url": "",
    "cta": "",
    "cover": "/media/work/binu-laptop.jpg",
    "alt": "Binu Khalifa HP ZBook advertisement",
    "gallery": [
      {
        "src": "/media/work/binu-laptop.jpg",
        "alt": "Binu Khalifa HP ZBook advertisement",
        "caption": "Historical promotional artwork • not a current offer"
      },
      {
        "src": "/media/work/binu-reel.jpg",
        "alt": "Laptop advertising video frame",
        "caption": "Actual historical short-form creative"
      }
    ],
    "tags": [
      "Product advertising",
      "Social ads",
      "Creative design"
    ],
    "groups": [
      "social",
      "design",
      "video"
    ],
    "visual": "poster",
    "videos": []
  },
  {
    "slug": "onestep-automation",
    "name": "OneStep Automation",
    "category": "Chatbots & automation",
    "headline": "Enquiry routing and campaign reporting workflow",
    "intro": "An internal digital operations project with website and WhatsApp enquiry routing, a quote-approval path and separate advertising reporting routines.",
    "challenge": "Reduce repeated information handling while retaining human approval for outbound quotes.",
    "solution": "The repository contains web and messaging handlers, a quote-card creation flow, approved-quote processing, advertising routes and scheduled reporting routines.",
    "deliverables": [
      [
        "Enquiry routing",
        "Code includes website and WhatsApp handlers."
      ],
      [
        "Approval workflow",
        "Quote creation and approved-quote processing are implemented."
      ],
      [
        "Reporting integration",
        "Advertising reporting and Trello sync routines are present."
      ]
    ],
    "evidence": "Diagram reconstructs code-level architecture using a fictional enquiry, not a live dashboard. No real customer records, API credentials or message content are shown. Live worker availability, AI accuracy and successful automation outcomes are not claimed.",
    "kind": "Internal implementation",
    "url": "",
    "cta": "",
    "cover": "/media/work/automation-workflow.jpg",
    "alt": "Illustrated architecture of enquiry routing, approval and reporting, with fictional sample data",
    "gallery": [
      {
        "src": "/media/work/automation-workflow.jpg",
        "alt": "Illustrated architecture of enquiry routing, approval and reporting, with fictional sample data",
        "caption": "Code-derived illustrative workflow • not a live dashboard"
      }
    ],
    "tags": [
      "Chatbot",
      "Automation",
      "Approval workflow"
    ],
    "groups": [
      "automation"
    ],
    "visual": "diagram",
    "videos": []
  },
  {
    "slug": "onestep-campaign",
    "name": "OneStep Digital Campaigns",
    "category": "Agency promotion",
    "headline": "Digital service advertising creatives",
    "intro": "Internal OneStep promotional material for communicating digital services through static and short-form formats.",
    "challenge": "Make digital service offerings approachable to prospective businesses.",
    "solution": "Translate service benefits into branded visual messaging and video creative.",
    "deliverables": [
      [
        "Agency promotion",
        "Actual historical website campaign poster."
      ],
      [
        "Video creative",
        "Frame from an agency advertising video."
      ],
      [
        "Brand consistency",
        "Recognisable logo, colour palette and call-to-action treatment."
      ]
    ],
    "evidence": "Internal agency campaign proof. The original offer is historical and does not establish current pricing. No campaign sales or ad-performance claims.",
    "kind": "Internal campaign",
    "url": "",
    "cta": "",
    "cover": "/media/work/onestep-web-campaign.jpg",
    "alt": "OneStep website promotional poster",
    "gallery": [
      {
        "src": "/media/work/onestep-web-campaign.jpg",
        "alt": "OneStep website promotional poster",
        "caption": "Historical agency advertisement • not a current offer"
      },
      {
        "src": "/media/work/onestep-reel.jpg",
        "alt": "OneStep promotional video frame",
        "caption": "Actual campaign video frame"
      },
      {
        "src": "/media/work/onestep-contact-poster.jpg",
        "alt": "OneStep website messaging poster",
        "caption": "Agency service promotion design sample • historical copy"
      },
      {
        "src": "/media/work/onestep-edited-frame.jpg",
        "alt": "Actual OneStep agency video frame showing a laptop workspace",
        "caption": "Frame from supplied agency video edit"
      }
    ],
    "tags": [
      "Social ads",
      "Graphic design",
      "Video creative"
    ],
    "groups": [
      "social",
      "design",
      "video"
    ],
    "visual": "poster",
    "videos": [
      {
        "src": "/media/work/onestep-agency-clip.mp4",
        "poster": "/media/work/onestep-edited-frame.jpg",
        "caption": "8-second excerpt from supplied agency video edit · original visuals, muted for review"
      }
    ]
  },
  {
    "slug": "onestep-digital",
    "name": "OneStep Digital",
    "category": "Web & AI solutions",
    "headline": "Agency website and service enquiry experience",
    "intro": "An internal project built to explain the agency’s offers and guide visitors towards a quote.",
    "challenge": "Bring the agency’s service information, packages and enquiry routes together in a cohesive experience.",
    "solution": "A responsive bilingual service website with clear pricing sections, a website chat interface, consent options and a WhatsApp handover.",
    "deliverables": [
      [
        "Bilingual website",
        "English and Somali service information, pricing and contact routes."
      ],
      [
        "Service enquiry assistant",
        "Website chat interface, consent option and WhatsApp handover."
      ],
      [
        "Responsive experience",
        "A clear route from services to enquiry across screen sizes."
      ]
    ],
    "evidence": "Internal agency project. The website and chat interface are implemented; measured conversion rates and AI service accuracy are not claimed. Live homepage captured on 22 December 2026.",
    "kind": "Internal project",
    "url": "https://www.onestepdigital.co",
    "cta": "Visit website",
    "cover": "/media/work/onestep.jpg",
    "alt": "OneStep Digital website homepage showing a branded service enquiry experience",
    "gallery": [
      {
        "src": "/media/work/onestep.jpg",
        "alt": "Public OneStep Digital homepage",
        "caption": "Live website capture · 22 December 2026"
      }
    ],
    "tags": [
      "Web development",
      "Bilingual interface",
      "Chat interface",
      "UI design"
    ],
    "groups": [
      "web",
      "automation"
    ]
  }
];
