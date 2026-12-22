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
};

export const projects: Project[] = [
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
    ]
  },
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
      "E-commerce UI"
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
      }
    ],
    "tags": [
      "Video editing",
      "AI-assisted video",
      "Somali storytelling",
      "Captions"
    ]
  }
];
