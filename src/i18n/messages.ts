export type AppLocale = 'en' | 'ar'

export type MessageKey =
  | 'nav.overview'
  | 'nav.members'
  | 'nav.classes'
  | 'nav.reports'
  | 'nav.aria'
  | 'brand.sub'
  | 'header.eyebrow'
  | 'header.overview'
  | 'header.memberDetail'
  | 'header.language'
  | 'header.signOut'
  | 'login.title'
  | 'login.subtitle'
  | 'login.email'
  | 'login.password'
  | 'login.submit'
  | 'login.submitting'
  | 'login.emailRequired'
  | 'login.emailInvalid'
  | 'login.passwordRequired'
  | 'login.invalidCredentials'
  | 'auth.sessionExpired'
  | 'summary.aria'
  | 'summary.members'
  | 'summary.active'
  | 'summary.sessions'
  | 'summary.average'
  | 'summary.failed'
  | 'summary.retry'
  | 'summary.retrying'
  | 'summary.loadError'
  | 'members.aria'
  | 'members.searchPlaceholder'
  | 'members.searchAria'
  | 'members.tier'
  | 'members.status'
  | 'members.column.member'
  | 'members.column.tier'
  | 'members.column.status'
  | 'members.column.sessionsMonth'
  | 'members.column.totalSessions'
  | 'members.tier.basic'
  | 'members.tier.standard'
  | 'members.tier.premium'
  | 'members.status.active'
  | 'members.status.paused'
  | 'members.status.expired'
  | 'members.filterTier'
  | 'members.filterStatus'
  | 'members.sort'
  | 'members.sort.nameAsc'
  | 'members.sort.nameDesc'
  | 'members.sort.sessionsAsc'
  | 'members.sort.sessionsDesc'
  | 'members.sort.totalAsc'
  | 'members.sort.totalDesc'
  | 'members.empty'
  | 'members.loadError'
  | 'members.retry'
  | 'members.range'
  | 'detail.back'
  | 'detail.notFound'
  | 'detail.invalidLink'
  | 'detail.loadError'
  | 'detail.email'
  | 'detail.joined'
  | 'detail.totalSessions'
  | 'detail.monthlyProgress'
  | 'detail.progressOf'
  | 'detail.noGoal'
  | 'detail.confidential'
  | 'detail.phone'
  | 'detail.emergencyContact'
  | 'detail.emergencyPhone'
  | 'detail.medicalNotes'
  | 'detail.sessionsTitle'
  | 'detail.sessionsError'
  | 'detail.sessionsEmpty'
  | 'detail.col.date'
  | 'detail.col.class'
  | 'detail.col.duration'
  | 'detail.col.coach'
  | 'detail.col.status'
  | 'detail.durationMin'
  | 'detail.session.upcoming'
  | 'detail.session.attended'
  | 'common.retry'

const en: Record<MessageKey, string> = {
  'nav.overview': 'Overview',
  'nav.members': 'Members',
  'nav.classes': 'Classes',
  'nav.reports': 'Reports',
  'nav.aria': 'Club navigation',
  'brand.sub': 'Sports Club',
  'header.eyebrow': 'Club admin',
  'header.overview': 'Overview',
  'header.memberDetail': 'Member detail',
  'header.language': 'Language',
  'header.signOut': 'Sign out',
  'login.title': 'Staff sign in',
  'login.subtitle': 'Riverside Sports Club admin',
  'login.email': 'Email',
  'login.password': 'Password',
  'login.submit': 'Sign in',
  'login.submitting': 'Signing in…',
  'login.emailRequired': 'Email is required.',
  'login.emailInvalid': 'Enter a valid email address.',
  'login.passwordRequired': 'Password is required.',
  'login.invalidCredentials': 'Invalid email or password.',
  'auth.sessionExpired': 'Your session expired. Please sign in again.',
  'summary.aria': 'Club summary',
  'summary.members': 'Members',
  'summary.active': 'Active',
  'summary.sessions': 'Sessions',
  'summary.average': 'Average',
  'summary.failed': 'Failed',
  'summary.retry': 'Retry',
  'summary.retrying': 'Retrying…',
  'summary.loadError': "Couldn't load summary",
  'members.aria': 'Members',
  'members.searchPlaceholder': 'Search name, member number, or email',
  'members.searchAria': 'Search members',
  'members.tier': 'Tier',
  'members.status': 'Status',
  'members.column.member': 'Member',
  'members.column.tier': 'Tier',
  'members.column.status': 'Status',
  'members.column.sessionsMonth': 'Sessions this month',
  'members.column.totalSessions': 'Total sessions',
  'members.tier.basic': 'Basic',
  'members.tier.standard': 'Standard',
  'members.tier.premium': 'Premium',
  'members.status.active': 'Active',
  'members.status.paused': 'Paused',
  'members.status.expired': 'Expired',
  'members.filterTier': 'Filter by tier',
  'members.filterStatus': 'Filter by status',
  'members.sort': 'Sort',
  'members.sort.nameAsc': 'Name A–Z',
  'members.sort.nameDesc': 'Name Z–A',
  'members.sort.sessionsAsc': 'Sessions this month, low to high',
  'members.sort.sessionsDesc': 'Sessions this month, high to low',
  'members.sort.totalAsc': 'Total sessions, low to high',
  'members.sort.totalDesc': 'Total sessions, high to low',
  'members.empty': 'No members match these filters.',
  'members.loadError': "Couldn't load members.",
  'members.retry': 'Retry',
  'members.range': '{from}–{to} of {total}',
  'detail.back': 'Back to members',
  'detail.notFound': 'Member not found',
  'detail.invalidLink': 'This member link is invalid.',
  'detail.loadError': "Couldn't load member",
  'detail.email': 'Email',
  'detail.joined': 'Joined',
  'detail.totalSessions': 'Total sessions',
  'detail.monthlyProgress': 'Monthly progress',
  'detail.progressOf': '{current} of {goal} · monthly goal',
  'detail.noGoal': 'No monthly goal is set for this member.',
  'detail.confidential': 'Confidential information',
  'detail.phone': 'Phone',
  'detail.emergencyContact': 'Emergency contact',
  'detail.emergencyPhone': 'Emergency contact phone',
  'detail.medicalNotes': 'Medical notes',
  'detail.sessionsTitle': 'Recent session history',
  'detail.sessionsError': "Couldn't load sessions",
  'detail.sessionsEmpty': 'No sessions yet',
  'detail.col.date': 'Date',
  'detail.col.class': 'Class',
  'detail.col.duration': 'Duration',
  'detail.col.coach': 'Coach',
  'detail.col.status': 'Status',
  'detail.durationMin': '{minutes} min',
  'detail.session.upcoming': 'Upcoming',
  'detail.session.attended': 'Attended',
  'common.retry': 'Retry',
}

const ar: Record<MessageKey, string> = {
  'nav.overview': 'نظرة عامة',
  'nav.members': 'الأعضاء',
  'nav.classes': 'الحصص',
  'nav.reports': 'التقارير',
  'nav.aria': 'تنقل النادي',
  'brand.sub': 'النادي الرياضي',
  'header.eyebrow': 'إدارة النادي',
  'header.overview': 'نظرة عامة',
  'header.memberDetail': 'تفاصيل العضو',
  'header.language': 'اللغة',
  'header.signOut': 'تسجيل الخروج',
  'login.title': 'تسجيل دخول الموظفين',
  'login.subtitle': 'إدارة نادي ريفرسايد الرياضي',
  'login.email': 'البريد الإلكتروني',
  'login.password': 'كلمة المرور',
  'login.submit': 'تسجيل الدخول',
  'login.submitting': 'جاري تسجيل الدخول…',
  'login.emailRequired': 'البريد الإلكتروني مطلوب.',
  'login.emailInvalid': 'أدخل بريداً إلكترونياً صالحاً.',
  'login.passwordRequired': 'كلمة المرور مطلوبة.',
  'login.invalidCredentials': 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
  'auth.sessionExpired': 'انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.',
  'summary.aria': 'ملخص النادي',
  'summary.members': 'الأعضاء',
  'summary.active': 'نشط',
  'summary.sessions': 'الحصص',
  'summary.average': 'المتوسط',
  'summary.failed': 'فشل',
  'summary.retry': 'إعادة المحاولة',
  'summary.retrying': 'جاري إعادة المحاولة…',
  'summary.loadError': 'تعذر تحميل الملخص',
  'members.aria': 'الأعضاء',
  'members.searchPlaceholder': 'ابحث بالاسم أو رقم العضوية أو البريد',
  'members.searchAria': 'البحث عن الأعضاء',
  'members.tier': 'الفئة',
  'members.status': 'الحالة',
  'members.column.member': 'العضو',
  'members.column.tier': 'الفئة',
  'members.column.status': 'الحالة',
  'members.column.sessionsMonth': 'حصص هذا الشهر',
  'members.column.totalSessions': 'إجمالي الحصص',
  'members.tier.basic': 'أساسية',
  'members.tier.standard': 'قياسية',
  'members.tier.premium': 'مميزة',
  'members.status.active': 'نشط',
  'members.status.paused': 'موقوف',
  'members.status.expired': 'منتهٍ',
  'members.filterTier': 'تصفية حسب الفئة',
  'members.filterStatus': 'تصفية حسب الحالة',
  'members.sort': 'ترتيب',
  'members.sort.nameAsc': 'الاسم أ–ي',
  'members.sort.nameDesc': 'الاسم ي–أ',
  'members.sort.sessionsAsc': 'حصص هذا الشهر، من الأقل للأعلى',
  'members.sort.sessionsDesc': 'حصص هذا الشهر، من الأعلى للأقل',
  'members.sort.totalAsc': 'إجمالي الحصص، من الأقل للأعلى',
  'members.sort.totalDesc': 'إجمالي الحصص، من الأعلى للأقل',
  'members.empty': 'لا يوجد أعضاء مطابقون لهذه الفلاتر.',
  'members.loadError': 'تعذر تحميل الأعضاء.',
  'members.retry': 'إعادة المحاولة',
  'members.range': '{from}–{to} من {total}',
  'detail.back': 'العودة إلى الأعضاء',
  'detail.notFound': 'العضو غير موجود',
  'detail.invalidLink': 'رابط العضو غير صالح.',
  'detail.loadError': 'تعذر تحميل العضو',
  'detail.email': 'البريد الإلكتروني',
  'detail.joined': 'تاريخ الانضمام',
  'detail.totalSessions': 'إجمالي الحصص',
  'detail.monthlyProgress': 'التقدم الشهري',
  'detail.progressOf': '{current} من {goal} · الهدف الشهري',
  'detail.noGoal': 'لا يوجد هدف شهري لهذا العضو.',
  'detail.confidential': 'معلومات سرية',
  'detail.phone': 'الهاتف',
  'detail.emergencyContact': 'جهة اتصال الطوارئ',
  'detail.emergencyPhone': 'هاتف جهة اتصال الطوارئ',
  'detail.medicalNotes': 'ملاحظات طبية',
  'detail.sessionsTitle': 'سجل الحصص الأخير',
  'detail.sessionsError': 'تعذر تحميل الحصص',
  'detail.sessionsEmpty': 'لا توجد حصص بعد',
  'detail.col.date': 'التاريخ',
  'detail.col.class': 'الحصة',
  'detail.col.duration': 'المدة',
  'detail.col.coach': 'المدرب',
  'detail.col.status': 'الحالة',
  'detail.durationMin': '{minutes} د',
  'detail.session.upcoming': 'قادمة',
  'detail.session.attended': 'حضر',
  'common.retry': 'إعادة المحاولة',
}

const catalogs: Record<AppLocale, Record<MessageKey, string>> = { en, ar }

export function translate(
  locale: AppLocale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  let text = catalogs[locale][key] ?? catalogs.en[key] ?? key
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value))
    }
  }
  return text
}
