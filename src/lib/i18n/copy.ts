import type { Locale } from "./LocaleContext";

export interface BiText {
  en: string;
  ar: string;
}

export function pickText(text: BiText, locale: Locale): string {
  return locale === "ar" ? text.ar : text.en;
}

export const COPY = {
  nav: {
    shop: { en: "Shop", ar: "المتجر" },
    sizeGuide: { en: "Size Guide", ar: "دليل المقاسات" },
    howItWorks: { en: "How It Works", ar: "كيف نعمل" },
    faq: { en: "FAQ", ar: "الأسئلة الشائعة" },
    contact: { en: "Contact", ar: "تواصل معنا" },
    toggleLabel: { en: "العربية", ar: "EN" },
  },
  hero: {
    eyebrow: {
      en: "CAIRO SENIOR DROPS · BESPOKE BATCHES",
      ar: "إصدارات التخرج · القاهرة",
    },
    headline: {
      en: "BATCH",
      ar: "BATCH",
    },
    subhead: {
      en: "Bespoke senior hoodies & tees for your graduating class. One design, group sizing by code, zero chaos.",
      ar: "هوديز وتيشيرتات مخصصة لدفعتك الجامعية. تصميم واحد، وتجميع المقاسات بكود الدفعة بدون فوضى.",
    },
    cta: {
      en: "Explore Blanks",
      ar: "تصفح المنتجات",
    },
  },
  howItWorks: {
    heading: {
      en: "HOW A BATCH WORKS",
      ar: "كيف تطلب لدفعتك",
    },
    steps: [
      {
        num: "01",
        title: { en: "Pick blank & upload", ar: "اختر القطعة وارفع التصميم" },
        body: {
          en: "Choose your garment and upload your batch artwork.",
          ar: "اختر الخامة المناسبة وارفع تصميم الدفعة.",
        },
      },
      {
        num: "02",
        title: { en: "Approve design proof", ar: "اعتماد بروفة التصميم" },
        body: {
          en: "No batch enters production before your class approves the proof.",
          ar: "لا يدخل أي طلب مرحلة التنفيذ قبل اعتماد بروفة التصميم.",
        },
      },
      {
        num: "03",
        title: { en: "Collect sizes by code", ar: "تجميع المقاسات بالكود" },
        body: {
          en: "Share your order code so classmates add their own sizes.",
          ar: "شارك كود الطلب ليضيف كل طالب مقاسه بنفسه.",
        },
      },
      {
        num: "04",
        title: { en: "InstaPay & produce", ar: "الدفع بإنستاباي والتنفيذ" },
        body: {
          en: "Pay via InstaPay, upload the receipt, and track every step.",
          ar: "ادفع عبر إنستاباي وارفع صورة التحويل وتابع التنفيذ.",
        },
      },
    ],
  },
  gallery: {
    heading: {
      en: "PAST BATCHES",
      ar: "دفعات سابقة",
    },
    bazaarCredit: {
      en: "From YCM to Batch — featuring our Broke Millionaires bazaar community roots in Cairo.",
      ar: "من YCM إلى Batch — من قلب مشاركاتنا في بازار Broke Millionaires بالقاهرة.",
    },
    empty: {
      en: "Past-batch photos will appear here once uploaded by the owner.",
      ar: "ستظهر صور الدفعات السابقة هنا فور إضافتها من المالك.",
    },
  },
  faq: {
    heading: {
      en: "FAQ",
      ar: "الأسئلة الشائعة",
    },
    empty: {
      en: "Frequently asked questions will appear here once published by the owner.",
      ar: "ستظهر الأسئلة الشائعة هنا فور نشرها من المالك.",
    },
  },
  contact: {
    heading: {
      en: "START YOUR BATCH",
      ar: "ابدأ طلب دفعتك",
    },
    subtitle: {
      en: "Questions about blanks, printing, or batch sizing? Send a note or message us on WhatsApp.",
      ar: "عندك سؤال عن الخامات أو الطباعة أو مقاسات الدفعة؟ ابعت لنا رسالة أو تواصل على واتساب.",
    },
    whatsappCta: {
      en: "Chat on WhatsApp",
      ar: "تواصل عبر واتساب",
    },
    whatsappPending: {
      en: "WhatsApp number to be confirmed by owner.",
      ar: "رقم الواتساب قيد التأكيد من المالك.",
    },
    nameLabel: { en: "Your name", ar: "الاسم" },
    phoneLabel: { en: "Phone number", ar: "رقم الهاتف" },
    messageLabel: { en: "Batch details / question", ar: "تفاصيل الدفعة أو سؤالك" },
    submit: { en: "Send message", ar: "إرسال الرسالة" },
    sending: { en: "Sending...", ar: "جاري الإرسال..." },
    sentSuccess: {
      en: "Message received. The Batch team will reach out soon.",
      ar: "تم استلام رسالتك. سنتواصل معك قريباً.",
    },
    notConfigured: {
      en: "Contact form awaits live Supabase setup by the owner.",
      ar: "نموذج التواصل بانتظار ربط قاعدة البيانات من المالك.",
    },
  },
  shop: {
    heading: { en: "SHOP BLANKS", ar: "تصفح القطع" },
    subtitle: {
      en: "Live catalogue prices in EGP. Final prices confirmed by owner.",
      ar: "الأسعار بالجنيه المصري مباشرة من قاعدة البيانات.",
    },
    emptyTitle: {
      en: "Catalogue awaiting owner setup",
      ar: "المنتجات بانتظار التفعيل",
    },
    emptyBody: {
      en: "Products load live from Supabase once the owner connects the database and publishes the starter catalogue.",
      ar: "يتم تحميل المنتجات مباشرة من Supabase فور ربط قاعدة البيانات ونشر المنتجات.",
    },
    viewProduct: { en: "View piece", ar: "عرض التفاصيل" },
    currency: { en: "LE", ar: "ج.م" },
    was: { en: "was", ar: "كان" },
  },
  product: {
    backToShop: { en: "Back to Shop", ar: "العودة للمتجر" },
    notFound: { en: "Product not found", ar: "المنتج غير موجود" },
    photoPlaceholder: {
      en: "Product photos to be uploaded by owner",
      ar: "صور المنتج ستُضاف من المالك",
    },
    variantsLabel: { en: "Colour / Variant", ar: "اللون / النوع" },
    sizeLabel: { en: "Size", ar: "المقاس" },
    tiersHeading: {
      en: "Tiered Quantity Pricing",
      ar: "أسعار الكميات",
    },
    noTiers: {
      en: "Tiered batch discounts configured by owner in admin.",
      ar: "أسعار الكميات يحددها المالك من لوحة التحكم.",
    },
    minQtyPrefix: { en: "pcs+", ar: "قطعة+" },
    sizeGuideLink: {
      en: "Check Size Guide",
      ar: "راجع دليل المقاسات",
    },
    bespokeNote: {
      en: "Bespoke group ordering & InstaPay checkout open in upcoming stages.",
      ar: "الطلب الجماعي والدفع بإنستاباي في المراحل القادمة.",
    },
  },
  sizeGuide: {
    heading: { en: "SIZE GUIDE", ar: "دليل المقاسات" },
    subtitle: {
      en: "Flat-lay garment measurements in centimetres (cm). Uncaptured blanks are marked clearly until confirmed by owner.",
      ar: "قياسات القطع بالسنتيمتر (سم). المقاسات غير المؤكدة موضحة لحين تأكيد المالك.",
    },
    tbd: {
      en: "To be confirmed by owner",
      ar: "قيد التأكيد من المالك",
    },
    sizeCol: { en: "Size", ar: "المقاس" },
    zipUps: {
      title: { en: "Zip-Ups (cm)", ar: "سويت شيرت بسحاب (سم)" },
      length: { en: "Length", ar: "الطول" },
      width: { en: "Width", ar: "العرض" },
    },
    ringerTee: {
      title: {
        en: "Ringer T-Shirt (cm, flat-lay)",
        ar: "تيشيرت رينجر (سم، قياس مسطح)",
      },
      chest: { en: "Chest", ar: "الصدر" },
      frontLength: { en: "Front length", ar: "الطول الأمامي" },
      sleeveLength: { en: "Sleeve length", ar: "طول الكم" },
      backWidth: { en: "Back width", ar: "عرض الظهر" },
      armWidth: { en: "Arm width", ar: "عرض الذراع" },
    },
    sweatpants: {
      title: { en: "Sweatpants (cm)", ar: "بنطلون رياضي (سم)" },
      inseam: { en: "Inseam", ar: "الطول الداخلي" },
      rise: { en: "Rise", ar: "الارتفاع" },
      length: { en: "Length", ar: "الطول" },
      waist: { en: "Waist", ar: "الوسط" },
    },
  },
  footer: {
    tagline: {
      en: "Bespoke senior merch in Cairo · InstaPay only · Proof-approved before production.",
      ar: "ملابس التخرج المخصصة بالقاهرة · إنستاباي فقط · اعتماد البروفة قبل التنفيذ.",
    },
  },
} as const;
