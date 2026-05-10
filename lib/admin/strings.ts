/**
 * Ελληνικά κείμενα για το admin panel (μόνο EL).
 */

export const AD = {
  meta: {
    dashboard: "Πίνακας ελέγχου",
    calendar: "Ημερολόγιο",
    properties: "Καταλύματα",
    propertyNew: "Νέο κατάλυμα",
    propertyEdit: "Επεξεργασία καταλύματος",
    bookings: "Κρατήσεις",
    bookingNew: "Νέα κράτηση",
    bookingDetail: "Κράτηση",
    inquiries: "Αιτήματα",
    messages: "Μηνύματα",
    users: "Χρήστες",
    tasks: "Καθαρισμοί",
    audit: "Αρχείο ενεργειών",
    settings: "Ρυθμίσεις",
    login: "Σύνδεση",
    recover: "Ανάκτηση κωδικού",
    reset: "Νέος κωδικός",
    forbidden: "Απαγορεύεται η πρόσβαση",
    mfaSetup: "Ρύθμιση 2FA",
    mfaChallenge: "Επαλήθευση 2FA",
  },

  nav: {
    groupWorkspace: "Χώρος εργασίας",
    groupInventory: "Κατάλογος",
    groupAdmin: "Διαχείριση",
    dashboard: "Πίνακας ελέγχου",
    calendar: "Ημερολόγιο",
    properties: "Καταλύματα",
    bookings: "Κρατήσεις",
    inquiries: "Αιτήματα",
    messages: "Μηνύματα",
    cleaning: "Καθαρισμοί",
    users: "Χρήστες",
    auditLog: "Αρχείο ενεργειών",
    settings: "Ρυθμίσεις",
  },

  shell: {
    footer: "v0.1 · Διαχείριση",
    enable2fa: "Ενεργοποίηση 2FA",
  },

  auth: {
    consoleSubtitle: "Κονσόλα διαχείρισης",
    welcomeBack: "Καλώς ήρθες",
    signInSubtitle: "Συνδέσου για να διαχειριστείς τα καταλυμάτα σου.",
    inviteOnly:
      "Μόνο με πρόσκληση. Επικοινώνησε με τον διαχειριστή αν χρειάζεσαι πρόσβαση.",
    email: "Email",
    password: "Κωδικός",
    forgot: "Ξέχασες τον κωδικό;",
    signingIn: "Σύνδεση…",
    signIn: "Σύνδεση",
    recoverTitle: "Ξέχασες τον κωδικό;",
    recoverSubtitle: "Θα σου στείλουμε σύνδεσμο για νέο κωδικό στο email.",
    backToSignIn: "Επιστροφή στη σύνδεση",
    resetTitle: "Νέος κωδικός",
    forbiddenTitle: "Απαγορεύεται η πρόσβαση",
    forbiddenSubtitle: "Ο λογαριασμός σου δεν έχει δικαίωμα σε αυτή την ενότητα.",
    forbiddenHint:
      "Αν πιστεύεις ότι είναι λάθος, επικοινώνησε με διαχειριστή του workspace.",
    resetCardTitle: "Ορισμός νέου κωδικού",
    resetCardSubtitle:
      "Διάλεξε ισχυρό κωδικό (τουλάχιστον 8 χαρακτήρες).",
    mfaSetupCardTitle: "Ρύθμιση ελέγχου ταυτότητας δύο παραγόντων",
    mfaSetupCardSubtitle:
      "Σάρωσε το QR με Google Authenticator, 1Password, Authy ή παρόμοια εφαρμογή.",
    mfaChallengeCardTitle: "Επαλήθευση δύο παραγόντων",
    mfaChallengeCardSubtitle:
      "Άνοιξε την εφαρμογή authenticator και πληκτρολόγησε τον 6ψήφιο κωδικό.",
    errors: {
      invalid_credentials: "Λάθος email ή κωδικός.",
      validation_error: "Έλεγξε τα πεδία.",
      rate_limited: "Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγο.",
      generic: "Κάτι πήγε στραβά.",
      signOut: "Αποσύνδεση απέτυχε. Δοκίμασε ξανά.",
    },
  },

  userMenu: {
    aria: "Μενού λογαριασμού",
    profileSettings: "Προφίλ & ρυθμίσεις",
    manage2fa: "Διαχείριση 2FA",
    enable2fa: "Ενεργοποίηση 2FA",
    signingOut: "Αποσύνδεση…",
    signOut: "Αποσύνδεση",
  },

  roles: {
    admin: "Διαχειριστής",
    staff: "Προσωπικό",
    cleaner: "Καθαριστής",
    owner: "Ιδιοκτήτης",
  },

  status: {
    active: "Ενεργό",
    draft: "Πρόχειρο",
    paused: "Σε παύση",
    pending: "Εκκρεμεί",
    confirmed: "Επιβεβαιωμένη",
    cancelled: "Ακυρωμένη",
    completed: "Ολοκληρωμένη",
    new: "Νέο",
    in_progress: "Σε εξέλιξη",
    handled: "Διεκπεραιώθηκε",
    spam: "Spam",
    scheduled: "Προγραμματισμένο",
    done: "Έγινε",
    skipped: "Παραλείφθηκε",
  },

  kickers: {
    operations: "Λειτουργίες",
    inventory: "Κατάλογος",
    reservations: "Κρατήσεις",
    inbox: "Εισερχόμενα",
    compliance: "Συμμόρφωση",
    account: "Λογαριασμός",
  },

  dashboard: {
    welcome: "Καλώς ήρθες",
    welcomeThere: "εσύ",
    newProperty: "Νέο κατάλυμα",
    kpiActiveProperties: "Ενεργά καταλύματα",
    kpiOccupancy: "Πληρότητα (μήνας)",
    kpiOccupancyHint: "επιβεβαιωμένες κρατήσεις · αυτόν τον μήνα",
    kpiRevenue: "Έσοδα (μήνας)",
    kpiRevenueHint: "αφίξεις αυτόν τον μήνα",
    kpiPendingTasks: "Εκκρεμείς εργασίες",
    kpiPendingTasksHint: "καθαρισμοί προς προγραμματισμό / ολοκλήρωση",
    kpiNewInquiries: "Νέα αιτήματα",
    kpiUpcomingIn: "Επερχόμενες αφίξεις",
    kpiUpcomingOut: "Επερχόμενες αναχωρήσεις",
    hint14days: "επόμενες 14 ημέρες",
    panelIn: "Επερχόμενες αφίξεις",
    panelOut: "Επερχόμενες αναχωρήσεις",
    emptyIn: "Δεν υπάρχουν αφίξεις τις επόμενες 14 ημέρες.",
    emptyOut: "Δεν υπάρχουν αναχωρήσεις τις επόμενες 14 ημέρες.",
    quickActions: "Γρήγορες ενέργειες",
    qaCalendar: "Άνοιγμα ημερολογίου",
    qaCalendarDesc: "Διαθεσιμότητα πολλαπλών καταλυμάτων.",
    qaBookings: "Κρατήσεις",
    qaBookingsDesc: "Όλες οι κρατήσεις (άμεσες & OTA).",
    qaInquiries: "Αιτήματα",
    qaInquiriesDesc: "Απάντηση εντός 24 ωρών.",
    qaTasks: "Πίνακας καθαρισμών",
    qaTasksDesc: "Πρόγραμμα & ανάθεση.",
    nightsShort: "ν",
  },

  calendar: {
    title: "Ημερολόγιο",
    description:
      "Διαθεσιμότητα πολλαπλών καταλυμάτων: κρατήσεις και συγχρονισμένα κανάλια.",
    newBooking: "Νέα κράτηση",
    blockDates: "Κλείδωμα ημερομηνιών",
    today: "Σήμερα",
    prevMonth: "Προηγούμενος μήνας",
    nextMonth: "Επόμενος μήνας",
    legendConfirmed: "Επιβεβαιωμένη",
    legendPending: "Εκκρεμεί",
    legendAirbnb: "Airbnb",
    legendBooking: "Booking.com",
    legendManual: "Χειροκίνητο μπλοκ",
    legendCleaning: "Καθαρισμός",
    colProperty: "Κατάλυμα",
    emptyProperties:
      "Ενεργοποίησε τουλάχιστον ένα κατάλυμα για να εμφανιστεί στο ημερολόγιο.",
  },

  block: {
    dialogTitle: "Κλείδωμα ημερομηνιών",
    dialogDescription:
      "Κλείνει τις επιλεγμένες ημερομηνίες σε όλα τα κανάλια (Airbnb, Booking.com).",
    propertyLabel: "Κατάλυμα",
    startLabel: "Από",
    endLabel: "Έως",
    reasonLabel: "Αιτιολογία (προαιρετικό)",
    reasonPlaceholder: "π.χ. συντήρηση, οικογένεια, προσωπική χρήση",
    cancel: "Ακύρωση",
    submit: "Κλείδωμα",
    submitting: "Κλείδωμα…",
    success: "Οι ημερομηνίες κλειδώθηκαν.",
    errorEndBeforeStart: "Η ημερομηνία λήξης πρέπει να είναι μετά την έναρξη.",
    errorGeneric: "Δεν ολοκληρώθηκε. Δοκίμασε ξανά.",
  },

  properties: {
    title: "Καταλύματα",
    description:
      "Διαχείριση αγγελιών, εικόνων, τιμών, παροχών και ροών OTA (iCal).",
    new: "Νέο κατάλυμα",
    emptyTitle: "Δεν υπάρχουν ακόμη καταλύματα",
    emptyDesc: "Πρόσθεσε την πρώτη αγγελία για να ξεκινήσεις.",
    create: "Δημιουργία καταλύματος",
    noImage: "χωρίς εικόνα",
    perNight: "/νύχτα",
    bedBathGuests: "{bd} υπν · {ba} μπάν · {g} επισκέπτες",
    newPageDescription:
      "Δημιούργησε πρόχειρο και πρόσθεσε εικόνες, παροχές και τιμές.",
  },

  bookings: {
    title: "Κρατήσεις",
    description: "Όλες οι επιβεβαιωμένες και εκκρεμείς διαμονές.",
    new: "Νέα κράτηση",
    filterUpcoming: "Επερχόμενες",
    filterPending: "Εκκρεμείς",
    filterPast: "Παρελθόν",
    filterAll: "Όλες",
    empty: "Δεν υπάρχουν κρατήσεις σε αυτή την προβολή.",
    thGuest: "Επισκέπτης",
    thProperty: "Κατάλυμα",
    thDates: "Ημερομηνίες",
    thTotal: "Σύνολο",
    thStatus: "Κατάσταση",
    newDescription:
      "Χειροκίνητη καταχώρηση για άμεσους, επαναλαμβανόμενους ή εξωτερικούς επισκέπτες.",
    needActiveProperty:
      "Ενεργοποίησε τουλάχιστον ένα κατάλυμα πριν δημιουργήσεις κράτηση.",
    goToProperties: "Μετάβαση στα καταλύματα →",
    nightsWord: "διανυκτερεύσεις",
  },

  inquiries: {
    title: "Αιτήματα",
    description: "Μηνύματα από το site — πρέπει να απαντηθούν γρήγορα.",
    filterAll: "Όλα",
    empty: "Δεν υπάρχουν αιτήματα ακόμη.",
    emptyFiltered: "Δεν υπάρχουν αιτήματα σε αυτή την κατάσταση.",
  },

  users: {
    title: "Χρήστες",
    description: "Πρόσκληση και ρόλοι πρόσβασης (μόνο διαχειριστές).",
    thUser: "Χρήστης",
    thEmail: "Email",
    thRole: "Ρόλος",
    thLastSignIn: "Τελευταία σύνδεση",
    thActions: "Ενέργειες",
    badgeYou: "εσείς",
    emailPending: "εκκρεμεί",
    empty: "Δεν υπάρχουν χρήστες. Πρόσκλησε το πρώτο μέλος της ομάδας.",
  },

  tasks: {
    title: "Καθαρισμοί",
    description:
      "Πρόγραμμα καθαρισμών, ανάθεση προσωπικού και παρακολούθηση ολοκλήρωσης.",
    emptyBoard: "Δεν υπάρχουν εργασίες σε αυτή τη στήλη.",
    columnScheduled: "Προγραμματισμένα",
    columnInProgress: "Σε εξέλιξη",
    columnDone: "Ολοκληρωμένα",
    columnSkipped: "Παραλείφθηκαν",
    noTasksInColumn: "Καμία εργασία εδώ.",
    emptyColumn: "Κενό",
    needPropertyFirst:
      "Πρόσθεσε πρώτα ένα κατάλυμα και μετά πρόγραμμα καθαρισμού.",
  },

  audit: {
    title: "Αρχείο ενεργειών",
    description: "Πρόσφατες αλλαγές στην πλατφόρμα. Μόνο για διαχειριστές.",
    entity: "Οντότητα",
    action: "Ενέργεια",
    all: "όλα",
    empty: "Δεν υπάρχουν εγγραφές.",
    filterEntity: "Οντότητα:",
    filterAction: "Ενέργεια:",
    emptyFiltered: "Δεν βρέθηκαν εγγραφές με το τρέχον φίλτρο.",
    byActor: "από",
    actorSystem: "σύστημα",
    detailActor: "χρήστης",
    detailEntityId: "id οντότητας",
    detailIp: "ip",
    detailUa: "user agent",
  },

  settings: {
    title: "Ρυθμίσεις",
    subtitle: "Ενημέρωση στοιχείων, κωδικού και ασφάλειας λογαριασμού.",
    profileTitle: "Προφίλ",
    profileDesc: "Πώς εμφανίζεται το όνομά σου στην εφαρμογή.",
    passwordTitle: "Αλλαγή κωδικού",
    passwordDesc: "Χρησιμοποίησε ισχυρό, μοναδικό κωδικό (τουλάχιστον 8 χαρακτήρες).",
    mfaTitle: "Έλεγχος ταυτότητας δύο παραγόντων (2FA)",
    mfaDesc: "Επιπλέον κωδικός από εφαρμογή authenticator κατά τη σύνδεση.",
    mfaEnabled: "Ενεργό — ο λογαριασμός προστατεύεται με TOTP.",
    mfaDisabled:
      "Δεν έχεις ενεργοποιήσει ακόμη 2FA. Συνιστάται για όλους τους διαχειριστές.",
    mfaEnableBtn: "Ενεργοποίηση 2FA",
    roleTitle: "Ρόλος",
    roleDesc: "Ο τρέχων ρόλος σου στο workspace.",
    currentRole: "Τρέχων ρόλος",
  },

  common: {
    menu: "Μενού",
    openNav: "Άνοιγμα πλοήγησης",
    close: "Κλείσιμο",
    save: "Αποθήκευση",
    saving: "Αποθήκευση…",
    cancel: "Άκυρο",
    delete: "Διαγραφή",
    edit: "Επεξεργασία",
    view: "Προβολή",
    back: "Πίσω",
    create: "Δημιουργία",
    optional: "προαιρετικό",
    dash: "—",
  },

  propertyForm: {
    basicTitle: "Βασικά στοιχεία",
    basicDesc: "Δίγλωσσο περιεχόμενο για το δημόσιο site.",
    nameEl: "Όνομα (Ελληνικά)",
    nameEn: "Όνομα (Αγγλικά)",
    slug: "Slug",
    slugHint: "Λατινικοί χαρακτήρες, αριθμοί, παύλες. Χρησιμοποιείται στο URL.",
    status: "Κατάσταση",
    statusDraft: "Πρόχειρο",
    statusActive: "Ενεργό",
    statusPaused: "Σε παύση",
    shortEl: "Σύντομη περιγραφή (Ελληνικά)",
    shortEn: "Σύντομη περιγραφή (Αγγλικά)",
    descEl: "Περιγραφή (Ελληνικά)",
    descEn: "Περιγραφή (Αγγλικά)",
    sectionsTitle: "Επιπλέον περιγραφές (Beds24)",
    sectionsDesc: "Ξεχωριστά τμήματα που εμφανίζονται στη σελίδα καταλύματος.",
    spaceEl: "The Space (Ελληνικά)",
    spaceEn: "The Space (Αγγλικά)",
    neighborhoodEl: "Γειτονιά (Ελληνικά)",
    neighborhoodEn: "Γειτονιά (Αγγλικά)",
    gettingAroundEl: "Μετακίνηση (Ελληνικά)",
    gettingAroundEn: "Μετακίνηση (Αγγλικά)",
    guestAccessEl: "Πρόσβαση επισκέπτη (Ελληνικά)",
    guestAccessEn: "Πρόσβαση επισκέπτη (Αγγλικά)",
    guestInteractionEl: "Επαφή με host (Ελληνικά)",
    guestInteractionEn: "Επαφή με host (Αγγλικά)",
    otherNotesEl: "Άλλες σημειώσεις (Ελληνικά)",
    otherNotesEn: "Άλλες σημειώσεις (Αγγλικά)",
    locationTitle: "Τοποθεσία",
    locationDesc: "Για χάρτες και SEO.",
    city: "Πόλη",
    area: "Περιοχή / γειτονιά",
    address: "Διεύθυνση",
    lat: "Γεωγρ. πλάτος",
    lng: "Γεωγρ. μήκος",
    capacityTitle: "Χωρητικότητα",
    bedrooms: "Υπνοδωμάτια",
    beds: "Κρεβάτια",
    bathrooms: "Μπάνια",
    maxGuests: "Μέγ. επισκέπτες",
    sizeSqm: "Εμβαδόν (τ.μ.)",
    minNights: "Ελάχ. διανυκτερεύσεις",
    pricingTitle: "Τιμολόγηση",
    pricingDesc: "Βασική τιμή ανά νύχτα· υπερισχύουν κανόνες τιμών.",
    basePrice: "Βασική τιμή ανά νύχτα (€)",
    cleaningFee: "Κόστος καθαρισμού (€)",
    extraPersonPrice: "Τιμή επιπλέον ατόμου (€)",
    guestsIncluded: "Επισκέπτες στη βασική τιμή",
    petFee: "Τέλος κατοικιδίου (€)",
    lodgingTax: "Τουριστικός φόρος (%)",
    discount7day: "Έκπτωση 7 ημερών (%)",
    discount28day: "Έκπτωση 28 ημερών (%)",
    cancellationPolicy: "Πολιτική ακύρωσης",
    checkinType: "Τύπος check-in",
    otaTitle: "Αγγελίες OTA",
    otaDesc: "Προαιρετικοί σύνδεσμοι στις ζωντανές αγγελίες σου.",
    airbnbUrl: "URL Airbnb",
    bookingUrl: "URL Booking.com",
    createProperty: "Δημιουργία καταλύματος",
    saveChanges: "Αποθήκευση αλλαγών",
    saved: "Αποθηκεύτηκε.",
    errors: {
      validation_error: "Έλεγξε ξανά τα πεδία.",
      slug_exists: "Το slug χρησιμοποιείται ήδη.",
      server_error: "Αποθήκευση απέτυχε. Δοκίμασε ξανά.",
      generic: "Κάτι πήγε στραβά.",
    },
  },

  tabs: {
    details: "Στοιχεία",
    images: "Εικόνες",
    amenities: "Παροχές",
    pricing: "Τιμές",
    ical: "iCal",
  },

  crumbs: {
    properties: "Καταλύματα",
    bookings: "Κρατήσεις",
    new: "Νέο",
  },

  propertyDetail: {
    viewPublic: "Δημόσια προβολή",
  },

  bookingForm: {
    sectionStay: "Διαμονή",
    sectionStayDesc: "Κατάλυμα, ημερομηνίες και μέγεθος παρέας.",
    property: "Κατάλυμα",
    checkIn: "Άφιξη",
    checkOut: "Αναχώρηση",
    guests: "Επισκέπτες",
    locale: "Γλώσσα (locale)",
    localeEl: "Ελληνικά",
    localeEn: "Αγγλικά",
    sectionGuest: "Επισκέπτης",
    name: "Όνομα",
    email: "Email",
    phone: "Τηλέφωνο",
    sectionPricing: "Τιμολόγηση",
    perNight: "€ / νύχτα",
    cleaningFee: "Κόστος καθαρισμού (€)",
    deposit: "Προκαταβολή (€)",
    nights: "Νύχτες",
    subtotal: "Υποσύνολο",
    total: "Σύνολο",
    sectionStatusPayment: "Κατάσταση και πληρωμή",
    status: "Κατάσταση",
    paymentProvider: "Πάροχος πληρωμής",
    paymentExternal: "Εξωτερικό (μετρητά / τραπεζική μεταφορά)",
    paymentViva: "Viva Wallet",
    notes: "Σημειώσεις",
    createBooking: "Δημιουργία κράτησης",
    saveChanges: "Αποθήκευση αλλαγών",
    saved: "Η κράτηση αποθηκεύτηκε.",
    errors: {
      validation_error: "Έλεγξε ξανά τα πεδία.",
      overlap: "Οι ημερομηνίες επικαλύπτονται με άλλη ενεργή κράτηση.",
      server_error: "Αποθήκευση κράτησης απέτυχε.",
    },
    genericError: "Κάτι πήγε στραβά.",
  },

  imageManager: {
    errors: {
      no_files: "Διάλεξε τουλάχιστον μία εικόνα.",
      invalid_type: "Επιτρέπονται μόνο JPEG, PNG, WebP και AVIF.",
      too_large: "Κάθε εικόνα πρέπει να είναι κάτω από 10 MB.",
      upload_failed: "Η μεταφόρτωση απέτυχε. Δοκίμασε ξανά.",
      server_error: "Αποθήκευση εικόνων αδύνατη.",
    },
    uploadFailed: "Η μεταφόρτωση απέτυχε.",
    uploadSuccessOne: "Μία εικόνα μεταφορτώθηκε.",
    uploadSuccessMany: "{n} εικόνες μεταφορτώθηκαν.",
    reorderFailed: "Η αναδιάταξη απέτυχε.",
    dragDropHint: "Σύρε εδώ εικόνες ή",
    chooseFiles: "Επίλεξε αρχεία",
    uploading: "Μεταφόρτωση…",
    formatsHint: "JPEG, PNG, WebP, AVIF · έως 10 MB η καθεμία",
    altDefault: "Εικόνα καταλύματος",
    cover: "Εξώφυλλο",
    moveUp: "Μετακίνηση πάνω",
    moveDown: "Μετακίνηση κάτω",
    setCover: "Ως εξώφυλλο",
    deleteImage: "Διαγραφή εικόνας",
    altSaved: "Το κείμενο alt αποθηκεύτηκε.",
    altSaveFailed: "Αποθήκευση alt απέτυχε.",
    saveAlt: "Αποθήκευση alt",
    placeholderAltEl: "alt (EL)",
    placeholderAltEn: "alt (EN)",
    copyUrl: "Αντιγραφή URL",
    copied: "Αντιγράφηκε.",
    copyFailed: "Η αντιγραφή απέτυχε.",
  },

  icalFeeds: {
    exportTitle: "URL εξαγωγής (επικόλληση σε Airbnb / Booking)",
    source: "Πηγή",
    sourceOther: "Άλλο",
    feedUrl: "URL ροής iCal",
    active: "Ενεργό",
    save: "Αποθήκευση",
    copyUrl: "Αντιγραφή URL",
    copied: "Αντιγράφηκε.",
    copyFailed: "Η αντιγραφή απέτυχε.",
    saved: "Η ροή αποθηκεύτηκε.",
    checkUrl: "Έλεγξε το URL.",
    saveFailed: "Αποθήκευση ροής αδύνατη.",
    empty: "Δεν υπάρχουν ακόμη ροές iCal.",
    statusActive: "ενεργό",
    statusPaused: "σε παύση",
    lastSync: "Τελευταίος συγχρονισμός:",
    never: "ποτέ",
    deleteFeed: "Διαγραφή ροής",
    syncNow: "Συγχρονισμός τώρα",
    syncSuccess:
      "Συγχρονίστηκε — {upserted} προστέθηκαν/ενημερώθηκαν, {removed} αφαιρέθηκαν.",
    syncFailed: "Σφάλμα συγχρονισμού: {msg}",
  },

  pricingRules: {
    startDate: "Ημερομηνία έναρξης",
    endDate: "Ημερομηνία λήξης",
    perNight: "€ / νύχτα",
    minNights: "Ελάχ. νύχτες",
    addRule: "Προσθήκη κανόνα",
    adding: "Προσθήκη…",
    added: "Ο κανόνας τιμής προστέθηκε.",
    checkDates: "Έλεγξε τις ημερομηνίες και την τιμή.",
    saveFailed: "Αποθήκευση κανόνα αδύνατη.",
    empty: "Χωρίς κανόνες τιμών. Θα ισχύει η βασική τιμή ανά νύχτα.",
    perNightSuffix: "/νύχτα",
    minNightsSuffix: "ελάχ. {n}ν",
    deleteRule: "Διαγραφή κανόνα",
  },

  profileForm: {
    email: "Email",
    fullName: "Ονοματεπώνυμο",
    phoneOptional: "Τηλέφωνο (προαιρετικό)",
    saved: "Το προφίλ ενημερώθηκε.",
    saveFailed: "Αποθήκευση προφίλ αδύνατη.",
    saveChanges: "Αποθήκευση αλλαγών",
  },

  changePasswordForm: {
    errors: {
      invalid_current: "Ο τρέχων κωδικός είναι λανθασμένος.",
      validation_error: "Οι κωδικοί δεν ταιριάζουν ή είναι πολύ σύντομοι.",
      no_session: "Η συνεδρία έληξε. Συνδέσου ξανά.",
      server_error: "Αλλαγή κωδικού αδύνατη. Δοκίμασε ξανά.",
    },
    success: "Ο κωδικός άλλαξε.",
    genericError: "Κάτι πήγε στραβά.",
    current: "Τρέχων κωδικός",
    next: "Νέος κωδικός",
    confirm: "Επιβεβαίωση νέου κωδικού",
    updating: "Ενημέρωση…",
    submit: "Αλλαγή κωδικού",
  },

  resetForm: {
    errors: {
      validation_error: "Οι κωδικοί δεν ταιριάζουν ή είναι πολύ σύντομοι.",
      no_session: "Ο σύνδεσμος επαναφοράς έληξε. Ζήτησε νέον.",
      server_error: "Αλλαγή κωδικού αδύνατη. Δοκίμασε ξανά.",
    },
    genericError: "Κάτι πήγε στραβά.",
    newPassword: "Νέος κωδικός",
    confirmPassword: "Επιβεβαίωση κωδικού",
    saving: "Αποθήκευση…",
    submit: "Ορισμός νέου κωδικού",
  },

  recoverForm: {
    success:
      "Αν υπάρχει λογαριασμός με αυτό το email, στάλθηκε σύνδεσμος επαναφοράς.",
    rateLimited: "Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγο.",
    genericError: "Κάτι πήγε στραβά. Δοκίμασε ξανά.",
    sending: "Αποστολή…",
    submit: "Αποστολή συνδέσμου επαναφοράς",
  },

  userRowActions: {
    errors: {
      cannot_demote_self: "Δεν μπορείς να υποβιβάσεις τον εαυτό σου.",
      cannot_delete_self: "Δεν μπορείς να διαγράψεις τον εαυτό σου.",
      validation_error: "Μη έγκυρα δεδομένα.",
      server_error: "Η ενέργεια απέτυχε. Δοκίμασε ξανά.",
    },
    roleUpdated: "Ο ρόλος ενημερώθηκε.",
    userDeleted: "Ο χρήστης διαγράφηκε.",
    genericError: "Κάτι πήγε στραβά.",
    deleteConfirm: "Διαγραφή {email}; Δεν αναιρείται.",
    deleteAria: "Διαγραφή {email}",
  },

  inviteUser: {
    errors: {
      validation_error: "Έλεγξε τα πεδία.",
      already_exists: "Υπάρχει ήδη χρήστης με αυτό το email.",
      server_error: "Αποστολή πρόσκλησης αδύνατη. Δοκίμασε ξανά.",
    },
    success: "Η πρόσκληση στάλθηκε.",
    genericError: "Κάτι πήγε στραβά.",
    trigger: "Πρόσκληση χρήστη",
    title: "Πρόσκληση χρήστη",
    subtitle:
      "Θα σταλεί μοναδικός σύνδεσμος για ορισμό κωδικού.",
    fullName: "Ονοματεπώνυμο",
    email: "Email",
    role: "Ρόλος",
    sending: "Αποστολή…",
    submit: "Αποστολή πρόσκλησης",
  },

  mfaSetup: {
    errors: {
      invalid_code: "Μη έγκυρος κωδικός. Δοκίμασε ξανά.",
      challenge_failed: "Επαλήθευση κωδικού αδύνατη. Δοκίμασε ξανά.",
    },
    genericError: "Κάτι πήγε στραβά.",
    startFailed: "Έναρξη εγγραφής αδύνατη.",
    generating: "Δημιουργία…",
    generateQr: "Δημιουργία QR",
    qrAlt: "QR κωδικού δύο παραγόντων",
    manualKey: "Κλειδί χειροκίνητης ρύθμισης",
    codeLabel: "Πληκτρολόγησε τον 6ψήφιο κωδικό από την εφαρμογή",
    verifying: "Επαλήθευση…",
    verifyEnable: "Επαλήθευση και ενεργοποίηση",
  },

  mfaChallenge: {
    errors: {
      invalid_code: "Μη έγκυρος κωδικός. Δοκίμασε ξανά.",
      no_factor: "Δεν υπάρχει εγγεγραμμένος authenticator.",
      challenge_failed: "Έναρξη επαλήθευσης αδύνατη.",
      rate_limited: "Πολλές προσπάθειες. Δοκίμασε ξανά σε λίγο.",
    },
    genericError: "Κάτι πήγε στραβά.",
    codeLabel: "6ψήφιος κωδικός",
    verifying: "Επαλήθευση…",
    verify: "Επαλήθευση",
  },

  newTaskDialog: {
    success: "Η εργασία προγραμματίστηκε.",
    createFailed: "Δημιουργία εργασίας αδύνατη.",
    trigger: "Νέα εργασία",
    title: "Νέα εργασία καθαρισμού",
    property: "Κατάλυμα",
    scheduledDate: "Ημερομηνία",
    assigneeOptional: "Υπεύθυνος (προαιρετικό)",
    unassigned: "Χωρίς ανάθεση",
    notesOptional: "Σημειώσεις (προαιρετικό)",
    cancel: "Άκυρο",
    creating: "Δημιουργία…",
    submit: "Δημιουργία εργασίας",
  },

  taskCard: {
    deleteConfirm: "Διαγραφή αυτής της εργασίας;",
    deleteTask: "Διαγραφή εργασίας",
  },

  inquiryRow: {
    noProperty: "Χωρίς κατάλυμα",
    reply: "Απάντηση",
    openProperty: "Άνοιγμα καταλύματος",
    deleteConfirm: "Οριστική διαγραφή αυτού του αιτήματος;",
    deleteInquiry: "Διαγραφή αιτήματος",
  },

  disableMfa: {
    confirm: "Απενεργοποίηση ελέγχου δύο παραγόντων για τον λογαριασμό σου;",
    success: "Το 2FA απενεργοποιήθηκε.",
    failed: "Απενεργοποίηση 2FA αδύνατη.",
    disabling: "Απενεργοποίηση…",
    button: "Απενεργοποίηση 2FA",
  },

  amenityPicker: {
    saved: "Οι παροχές ενημερώθηκαν.",
    saveFailed: "Αποθήκευση παροχών αδύνατη.",
    save: "Αποθήκευση παροχών",
  },

  deleteBooking: {
    confirm:
      'Οριστική διαγραφή κράτησης για «{name}»; Προτίμησε κατάσταση «Ακυρωμένη» εκτός αν είναι δοκιμαστική εγγραφή.',
    button: "Διαγραφή",
  },

  deleteProperty: {
    confirm:
      'Διαγραφή «{name}»; Θα αφαιρεθούν οριστικά εικόνες, παροχές, κανόνες τιμών, ροές και κρατήσεις.',
    button: "Διαγραφή",
  },

  settingsPage: {
    mfaEnabledBanner: "Ενεργό — ο λογαριασμός προστατεύεται με TOTP.",
    mfaDisabledHint:
      "Δεν έχεις ενεργοποιήσει ακόμη 2FA. Συνιστάται για όλους τους διαχειριστές.",
    enable2faLink: "Ενεργοποίηση 2FA",
  },

  messages: {
    title: "Μηνύματα",
    description: "Συνομιλίες επισκεπτών από Airbnb, Booking.com και άλλες πλατφόρμες μέσω Beds24.",
    empty: "Δεν υπάρχουν μηνύματα τις τελευταίες 90 ημέρες.",
    linked: "Κράτηση",
    back: "Πίσω στα μηνύματα",
    viewBooking: "Κράτηση",
    noMessages: "Δεν υπάρχουν μηνύματα σε αυτή τη συνομιλία.",
    replyPlaceholder: "Γράψε μήνυμα…",
    send: "Αποστολή",
    sending: "Αποστολή…",
    sendError: "Αποτυχία αποστολής. Δοκίμασε ξανά.",
  },
} as const;

export type AdminStatusKey = keyof typeof AD.status;

export function adminStatusLabel(status: string): string {
  const k = status as AdminStatusKey;
  return AD.status[k] ?? status.replace(/_/g, " ");
}

export function adminRoleLabel(role: string): string {
  const k = role as keyof typeof AD.roles;
  return AD.roles[k] ?? role;
}

export function adminInquiryFilterLabel(status: string): string {
  switch (status) {
    case "all":
      return AD.inquiries.filterAll;
    case "new":
      return AD.status.new;
    case "in_progress":
      return AD.status.in_progress;
    case "handled":
      return AD.status.handled;
    case "spam":
      return AD.status.spam;
    default:
      return status;
  }
}

type CleaningTaskStatusKey = "scheduled" | "in_progress" | "done" | "skipped";

export function adminCleaningTaskStatusLabel(status: string): string {
  const k = status as CleaningTaskStatusKey;
  const map: Record<CleaningTaskStatusKey, string> = {
    scheduled: AD.status.scheduled,
    in_progress: AD.status.in_progress,
    done: AD.status.done,
    skipped: AD.status.skipped,
  };
  return map[k] ?? status.replace(/_/g, " ");
}
