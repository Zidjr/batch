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
    order: { en: "Start Batch", ar: "اطلب لدفعتك" },
    sizes: { en: "Size Sheet", ar: "المقاسات" },
    track: { en: "Track", ar: "تتبع" },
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
      en: "Real drop & bazaar photography loaded above — custom gallery uploads from Admin appear here once published.",
      ar: "صور البازار والدفعات الحقيقية أعلاه — تظهر الصور الإضافية من لوحة الإدارة فور نشرها.",
    },
    featuredBatch: {
      badge: {
        en: "BATCH 01 · 3 PHOTOS",
        ar: "الدفعة 01 · 3 صور",
      },
      title: {
        en: "YCM × BROKE MILLIONAIRES BAZAAR",
        ar: "بازار YCM × BROKE MILLIONAIRES",
      },
      description: {
        en: "Our first Cairo bazaar drop under the canopy — striped shirts on the rack by day and night stall recap with @brokemillionaires.club.",
        ar: "أول مشاركة بازار في القاهرة تحت المظلة — عرض القمصان المخططة نهاراً وملخص ركن الليل بالتعاون مع @brokemillionaires.club.",
      },
      photoAlts: [
        {
          en: "YCM bazaar stall outdoors under the canopy with striped shirts on display.",
          ar: "ركن YCM في البازار بالهواء الطلق مع القمصان المخططة.",
        },
        {
          en: "First bazaar recap — thank you @brokemillionaires.club for the night stall drop.",
          ar: "ملخص أول بازار — شكرًا @brokemillionaires.club على ليلة البازار.",
        },
        {
          en: "Bazaar rack in daylight with striped shirts (courtesy @brokemillionaires.club).",
          ar: "عرض القمصان المخططة في البازار نهاراً بالتعاون مع @brokemillionaires.club.",
        },
      ],
    },
    slotCaptions: [
      {
        en: "YCM bazaar stall outdoors under the canopy with striped shirts on display.",
        ar: "ركن YCM في البازار بالهواء الطلق مع القمصان المخططة.",
      },
      {
        en: "First bazaar recap — thank you @brokemillionaires.club for the night stall drop.",
        ar: "ملخص أول بازار — شكرًا @brokemillionaires.club على ليلة البازار.",
      },
      {
        en: "Broke Millionaires bazaar recap — packed shirt orders ready for pickup.",
        ar: "ملخص بازار Broke Millionaires — طلبات القمصان جاهزة للاستلام.",
      },
      {
        en: "Bazaar rack in daylight with striped shirts (courtesy @brokemillionaires.club).",
        ar: "عرض القمصان المخططة في البازار نهاراً بالتعاون مع @brokemillionaires.club.",
      },
      {
        en: "Broke Millionaires Club / The Field bazaar promo — Cairo streetwear community.",
        ar: "إعلان بازار Broke Millionaires Club في The Field — مجتمع ستريت وير القاهرة.",
      },
      {
        en: "Behind-the-scenes studio shoot with Batch striped shirts in Cairo.",
        ar: "كواليس جلسة تصوير الاستوديو للقمصان المخططة بالقاهرة.",
      },
      {
        en: "Launch teaser — \"Something exciting is coming\" poster session.",
        ar: "تشويقة الإطلاق — جلسة بوستر Something exciting is coming.",
      },
    ],
  },
  deliveryPolicy: {
    heading: {
      en: "DELIVERY & PRODUCTION POLICY",
      ar: "سياسة التسليم والإنتاج",
    },
    proofNote: {
      en: "Production starts only after the customer approves the design proof.",
      ar: "يبدأ الإنتاج فقط بعد اعتماد العميل لبروفة التصميم.",
    },
    sections: [
      {
        num: "01",
        title: { en: "DELIVERY TIME", ar: "مدة التوصيل" },
        body: {
          en: "Orders are delivered within 3-5 working days. Pre-orders are delivered within 7-10 working days. Shipping is available across Cairo, Giza, October & New Cairo.",
          ar: "يتم توصيل الطلبات خلال 3-5 أيام عمل. يتم توصيل الطلبات المسبقة خلال 7-10 أيام عمل. الشحن متاح في القاهرة والجيزة وأكتوبر والقاهرة الجديدة.",
        },
      },
      {
        num: "02",
        title: { en: "CANCELLATIONS", ar: "الإلغاء والتعديل" },
        body: {
          en: "In order to change or cancel your order, you need to contact us as soon as possible since all dispatched orders are not subjected to change or cancellation.",
          ar: "لتعديل أو إلغاء طلبك، يرجى التواصل معنا في أقرب وقت ممكن، حيث أن جميع الطلبات التي تم شحنها غير قابلة للتعديل أو الإلغاء.",
        },
      },
      {
        num: "03",
        title: { en: "REFUND POLICY", ar: "سياسة الاسترداد" },
        body: {
          en: "You may request a refund within 7 days of receiving your order. To be eligible for a refund, the item must be unused, in its original packaging, in the same condition that you received it. Refunds will be processed after we receive and inspect the returned item. Shipping fees (if any) are non-refundable.",
          ar: "يمكنك طلب استرداد المبلغ خلال 7 أيام من استلام طلبك. ليكون المنتج مؤهلاً للاسترداد، يجب أن يكون غير مستخدم وفي عبوته الأصلية وبنفس الحالة التي استلمته بها. تتم معالجة المبالغ المستردة بعد استلام المنتج المرتجع وفحصه. رسوم الشحن (إن وجدت) غير قابلة للاسترداد.",
        },
      },
      {
        num: "04",
        title: {
          en: "RETURN & EXCHANGE POLICY",
          ar: "سياسة الاستبدال والاسترجاع",
        },
        body: {
          en: "You may request a return or exchange within 2 days of receiving your order. Items must be in their original condition, unworn, and with all tags attached. Returns or exchanges are only accepted if the request is made within the 2-day window. Customers are responsible for return shipping unless the item is defective or the wrong product was sent.",
          ar: "يمكنك طلب الاسترجاع أو الاستبدال خلال يومين من استلام طلبك. يجب أن تكون القطع في حالتها الأصلية، غير ملبوسة، ومع جميع البطاقات والملصقات. تُقبل طلبات الاسترجاع أو الاستبدال فقط خلال نافذة اليومين. يتحمل العميل تكلفة شحن الإرجاع ما لم يكن المنتج معيباً أو تم إرسال منتج خاطئ.",
        },
      },
    ],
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
      ar: "تواصل مباشرة عبر واتساب",
    },
    whatsappDirectNote: {
      en: "Message the owner directly — no form required.",
      ar: "تواصل مع المالك مباشرة بدون تعبئة أي نموذج.",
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
    priceTbc: { en: "Price TBC", ar: "السعر قيد التأكيد" },
    placeholderPhotoTag: { en: "Placeholder photo", ar: "صورة مؤقتة" },
    slotsPreviewHeading: {
      en: "Current Pieces & Visual Preview",
      ar: "القطع المتاحة ومعاينة الصور",
    },
    slotsPreviewNote: {
      en: "Real product photography loads below — swipe left/right on mobile or use arrows/dots on desktop to view every angle. Live EGP prices & ordering connect via Supabase.",
      ar: "تُعرض الصور الحقيقية للمنتجات أدناه — اسحب يميناً ويساراً على الهاتف أو استخدم الأسهم والنقاط لمشاهدة كل الزوايا.",
    },
  },
  product: {
    backToShop: { en: "Back to Shop", ar: "العودة للمتجر" },
    notFound: { en: "Product not found", ar: "المنتج غير موجود" },
    photoPlaceholder: {
      en: "Product photos ready to swap",
      ar: "صور المنتج جاهزة للتبديل",
    },
    priceTbcBanner: {
      en: "Price for this piece is not confirmed yet — contact the Batch team for a custom drop quote.",
      ar: "لم يتم تأكيد سعر هذه القطعة بعد — تواصل مع فريق Batch للحصول على عرض سعر لدفعتك.",
    },
    requestQuoteCta: {
      en: "Request Batch Quote",
      ar: "اطلب عرض سعر للدفعة",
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
    startBatchCta: {
      en: "Start Bespoke Batch Order",
      ar: "ابدأ طلب دفعتك المخصص",
    },
  },
  order: {
    heading: { en: "START BESPOKE ORDER", ar: "ابدأ طلب الدفعة المخصص" },
    subtitle: {
      en: "Pick your blank, upload your batch artwork, and get a shared order code so classmates can add their sizes.",
      ar: "اختر القطعة وارفع تصميم الدفعة واحصل على كود الطلب ليضيف زملاؤك مقاساتهم.",
    },
    productLabel: { en: "Product", ar: "المنتج" },
    variantLabel: { en: "Variant / Colour", ar: "اللون / النوع" },
    designLabel: {
      en: "Design Artwork (PNG, JPG, WEBP, SVG, PDF · max 15MB)",
      ar: "ملف التصميم (PNG, JPG, WEBP, SVG, PDF · حد أقصى 15MB)",
    },
    universityLabel: { en: "University", ar: "الجامعة" },
    facultyLabel: { en: "Faculty / Major", ar: "الكلية / التخصص" },
    batchYearLabel: { en: "Batch / Graduation Year", ar: "سنة التخرج" },
    nameLabel: { en: "Coordinator Name", ar: "اسم منسق الدفعة" },
    phoneLabel: { en: "Coordinator Phone", ar: "رقم هاتف المنسق" },
    sizeLabel: { en: "Your Initial Size", ar: "مقاسك المبدئي" },
    qtyLabel: { en: "Initial Quantity", ar: "الكمية المبدئية" },
    addressLabel: { en: "Cairo Delivery / Pickup Note", ar: "عنوان التسليم / ملاحظات الاستلام" },
    notesLabel: { en: "Print / Design Notes", ar: "ملاحظات الطباعة والتصميم" },
    discountLabel: { en: "Discount Code (optional)", ar: "كود الخصم (اختياري)" },
    submit: { en: "Create Batch Order", ar: "إنشاء طلب الدفعة" },
    submitting: { en: "Creating order...", ar: "جاري إنشاء الطلب..." },
    createdTitle: { en: "BATCH ORDER CREATED", ar: "تم إنشاء طلب الدفعة" },
    codeLabel: { en: "Order Code", ar: "كود الطلب" },
    serverTotalLabel: { en: "Server-Computed Total", ar: "الإجمالي المحسوب من السيرفر" },
    collectSizesLink: { en: "Open Classmate Size Sheet", ar: "افتح صفحة تجميع المقاسات" },
    trackOrderLink: { en: "Track Order Status", ar: "تتبع حالة الطلب" },
    notConfigured: {
      en: "Ordering awaits live Supabase setup by the owner.",
      ar: "الطلب بانتظار ربط قاعدة البيانات من المالك.",
    },
  },
  sizes: {
    heading: { en: "CLASSMATE SIZE SHEET", ar: "تجميع مقاسات الدفعة" },
    subtitle: {
      en: "Enter your batch order code to add your name, size, and quantity. No login needed.",
      ar: "أدخل كود طلب الدفعة لإضافة اسمك ومقاسك والكمية بدون تسجيل دخول.",
    },
    codeLabel: { en: "Order Code", ar: "كود الطلب" },
    loadBtn: { en: "Load Sheet", ar: "عرض القائمة" },
    notFound: {
      en: "No batch order found with that code.",
      ar: "لم يتم العثور على طلب بهذا الكود.",
    },
    addTitle: { en: "Add Your Size", ar: "أضف مقاسك" },
    studentName: { en: "Student Name", ar: "اسم الطالب" },
    size: { en: "Size", ar: "المقاس" },
    qty: { en: "Qty", ar: "الكمية" },
    addBtn: { en: "Add Entry", ar: "إضافة" },
    addingBtn: { en: "Saving...", ar: "جاري الحفظ..." },
    breakdownTitle: { en: "Per-Size Breakdown", ar: "توزيع المقاسات" },
    entriesTitle: { en: "Submitted Entries", ar: "المقاسات المسجلة" },
    emptyEntries: { en: "No size entries yet.", ar: "لا توجد مقاسات مسجلة بعد." },
  },
  track: {
    heading: { en: "TRACK YOUR BATCH", ar: "تتبع طلب دفعتك" },
    subtitle: {
      en: "Enter your order code and coordinator phone number to view live status, server totals, and proof approval.",
      ar: "أدخل كود الطلب ورقم هاتف المنسق لمتابعة الحالة والإجمالي واعتماد البروفة.",
    },
    codeLabel: { en: "Order Code", ar: "كود الطلب" },
    phoneLabel: { en: "Coordinator Phone", ar: "رقم هاتف المنسق" },
    lookupBtn: { en: "Track Order", ar: "تتبع الطلب" },
    notFound: {
      en: "Order not found or phone number does not match.",
      ar: "الطلب غير موجود أو رقم الهاتف غير مطابق.",
    },
    statusPipeline: { en: "Order Status", ar: "حالة الطلب" },
    statuses: {
      new: { en: "New", ar: "جديد" },
      proof_sent: { en: "Proof Sent", ar: "تم إرسال البروفة" },
      approved: { en: "Proof Approved", ar: "تم اعتماد البروفة" },
      in_production: { en: "In Production", ar: "قيد التصنيع" },
      ready: { en: "Ready", ar: "جاهز" },
      delivered: { en: "Delivered", ar: "تم التسليم" },
      cancelled: { en: "Cancelled", ar: "ملغي" },
    },
    totalLabel: { en: "Total", ar: "الإجمالي" },
    depositDueLabel: { en: "Deposit Due", ar: "العربون المطلوب" },
    balanceDueLabel: { en: "Balance Due", ar: "المتبقي" },
    paidStatusLabel: { en: "Payment Status", ar: "حالة الدفع" },
    paidStatuses: {
      unpaid: { en: "Unpaid", ar: "غير مدفوع" },
      awaiting_verification: { en: "Awaiting Verification", ar: "بانتظار التأكيد" },
      paid: { en: "Paid", ar: "مدفوع" },
    },
    payInstaPayCta: {
      en: "Pay via InstaPay / Upload Receipt",
      ar: "الدفع عبر إنستاباي / رفع الإيصال",
    },
    proofTitle: {
      en: "Design Proof Review",
      ar: "مراجعة بروفة التصميم",
    },
    proofSteps: {
      uploaded: { en: "Uploaded", ar: "تم رفع التصميم" },
      proofReady: { en: "Proof Ready", ar: "البروفة جاهزة" },
      approved: { en: "Approved", ar: "تم الاعتماد" },
      inProduction: { en: "In Production", ar: "قيد التصنيع" },
    },
    noProofYet: {
      en: "No proof sent by owner yet. Production stays locked until you approve a proof.",
      ar: "لم يرسل المالك البروفة بعد. يظل التصنيع مقفولاً حتى تعتمد البروفة.",
    },
    approveProofBtn: {
      en: "Approve Proof",
      ar: "اعتماد البروفة",
    },
    requestChangesBtn: {
      en: "Request Changes",
      ar: "طلب تعديلات",
    },
    changeCommentLabel: {
      en: "Requested changes (optional for approval, required for changes)",
      ar: "ملاحظات التعديل (اختياري للاعتماد، مطلوب للتعديل)",
    },
    proofStatusLabels: {
      sent: { en: "Proof Ready for Your Approval", ar: "البروفة جاهزة للاعتماد" },
      approved: { en: "Approved", ar: "معتمدة" },
      changes_requested: { en: "Changes Requested", ar: "تم طلب تعديلات" },
    },
  },
  checkout: {
    heading: { en: "INSTAPAY CHECKOUT", ar: "الدفع عبر إنستاباي" },
    onlyMethodBadge: {
      en: "INSTAPAY ONLY",
      ar: "إنستاباي فقط",
    },
    subtitle: {
      en: "Transfer your deposit via InstaPay and upload the receipt screenshot. Orders remain awaiting verification until confirmed by the owner.",
      ar: "حوّل العربون عبر إنستاباي وارفع صورة الإيصال. يظل الطلب بانتظار التأكيد حتى يراجعه المالك.",
    },
    instapayDetailsTitle: {
      en: "InstaPay Account Details",
      ar: "بيانات حساب إنستاباي",
    },
    instapayPending: {
      en: "InstaPay number/QR to be configured by owner in Admin Settings.",
      ar: "رقم أو رمز إنستاباي قيد الإعداد من المالك في لوحة التحكم.",
    },
    handleLabel: { en: "InstaPay Address", ar: "عنوان إنستاباي" },
    numberLabel: { en: "InstaPay Number", ar: "رقم إنستاباي" },
    findOrderBtn: { en: "Load Order for Payment", ar: "عرض تفاصيل الدفع" },
    receiptLabel: {
      en: "Receipt Screenshot (PNG, JPG, WEBP · max 10MB)",
      ar: "صورة إيصال التحويل (PNG, JPG, WEBP · حد أقصى 10MB)",
    },
    uploadBtn: { en: "Submit Receipt Evidence", ar: "إرسال صورة الإيصال" },
    uploadingBtn: { en: "Uploading...", ar: "جاري الرفع..." },
    awaitingNote: {
      en: "Receipt upload is evidence only. Status stays Awaiting Verification until confirmed by the owner.",
      ar: "صورة الإيصال دليل تحويل فقط. تظل الحالة بانتظار التأكيد حتى يعتمدها المالك.",
    },
  },
  sizeGuide: {
    heading: { en: "SIZE GUIDE", ar: "دليل المقاسات" },
    subtitle: {
      en: "Confirmed flat-lay garment measurements in centimetres (cm) for Zip-Ups, Ringer Tees, Baby Tees, and Sweatpants. Uncaptured sets remain marked until confirmed by owner.",
      ar: "قياسات القطع المعتمدة بالسنتيمتر (سم) لـ Zip-Ups وRinger Tees وBaby Tees وSweatpants، مع توضيح الأطقم قيد التأكيد.",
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
    babyTee: {
      title: { en: "Baby Tee (cm)", ar: "بيبي تي (سم)" },
      bust: { en: "Bust", ar: "محيط الصدر" },
      waist: { en: "Waist", ar: "الوسط" },
      length: { en: "Length", ar: "الطول" },
    },
    sweatpants: {
      title: { en: "Sweatpants (cm)", ar: "بنطلون رياضي (سم)" },
      inseam: { en: "Inseam", ar: "الطول الداخلي" },
      rise: { en: "Rise", ar: "الارتفاع" },
      length: { en: "Length", ar: "الطول" },
      waist: { en: "Waist", ar: "الوسط" },
    },
    fw25HoodieSet: {
      title: { en: "FW25 Hoodie Set (cm)", ar: "طقم هودي FW25 (سم)" },
      hoodieLength: { en: "Hoodie length", ar: "طول الهودي" },
      hoodieWidth: { en: "Hoodie width", ar: "عرض الهودي" },
      pantsLength: { en: "Pants length", ar: "طول البنطلون" },
      pantsWaist: { en: "Pants waist", ar: "وسط البنطلون" },
    },
    crewnecks: {
      title: { en: "Crewnecks (cm)", ar: "سويت شيرت كرو نيك (سم)" },
      back: { en: "Back", ar: "الظهر" },
      chest: { en: "Chest", ar: "الصدر" },
      shoulder: { en: "Shoulder", ar: "الكتف" },
      sleeve: { en: "Sleeve", ar: "الكم" },
    },
    generalTee: {
      title: { en: "General Oversized Tee (cm)", ar: "تيشيرت أوفرسايز عام (سم)" },
      width: { en: "Width", ar: "العرض" },
      length: { en: "Length", ar: "الطول" },
    },
  },
  footer: {
    tagline: {
      en: "Bespoke senior merch in Cairo · InstaPay only · Proof-approved before production.",
      ar: "ملابس التخرج المخصصة بالقاهرة · إنستاباي فقط · اعتماد البروفة قبل التنفيذ.",
    },
  },
} as const;
