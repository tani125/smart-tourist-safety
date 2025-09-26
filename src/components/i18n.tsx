"use client"

import React, { createContext, useContext, useEffect, useMemo, useState } from "react"

type Locale = "en" | "hi" | "mr" | "kn"

type Dictionary = Record<string, string>

const dictionaries: Record<Locale, Dictionary> = {
  en: {
    "app.title": "Smart Tourist Safety Monitoring System",
    "app.subtitle": "Real-time monitoring and incident response dashboard",

    "nav.brand": "Smart Tourist Safety",
    "nav.alerts": "Active Alerts",
    "nav.tourists": "Tourist Tracking",
    "nav.analytics": "Analytics",
    "nav.map": "Map View",

    "alerts.title": "Emergency Alerts",
    "alerts.subtitle": "Real-time tourist emergency alerts",
    "filter.city": "Filter by city",
    "filter.severity": "Filter by severity",

    "severity.ALL": "All",
    "severity.CRITICAL": "Critical",
    "severity.HIGH": "High",
    "severity.MEDIUM": "Medium",
    "severity.LOW": "Low",

    "kpi.total": "Total Tourists",
    "kpi.activeAlerts": "Active Alerts",
    "kpi.online": "Online Tourists",
    "kpi.resolved": "Resolved Today",
    "kpi.registered": "Registered tourists",
    "kpi.requireAttention": "Require attention",
    "kpi.currentlyActive": "Currently active",
    "kpi.incidentsResolved": "Incidents resolved",

    "alerts.details": "Alert Details",
    "alerts.detailsSubtitle": "Selected alert information and actions",
    "alerts.selectPrompt": "Select an alert to view details",

    "label.touristName": "Tourist Name",
    "label.alertType": "Alert Type",
    "label.severity": "Severity",
    "label.status": "Status",
    "label.description": "Description",
    "label.location": "Location",
    "label.blockchainId": "Blockchain Digital ID",
    "label.verified": "Verified",

    "btn.assign": "Assign to Me",
    "btn.resolve": "Mark Resolved",
    "btn.viewOnMap": "View on Map",
    "msg.noRecentAlerts": "No recent alerts",

    "status.PENDING": "PENDING",
    "status.ASSIGNED": "ASSIGNED",
    "status.IN_PROGRESS": "IN PROGRESS",
    "status.RESOLVED": "RESOLVED",

    "type.PANIC_BUTTON": "PANIC BUTTON",
    "type.MEDICAL_EMERGENCY": "MEDICAL EMERGENCY",
    "type.GEO_FENCE_BREACH": "GEO FENCE BREACH",
    "type.THEFT": "THEFT",

    "analytics.byStatus": "By Status",
    "analytics.byStatusDesc": "Latest alert status per tourist",
    "analytics.byMonth": "Incidents by Month",
    "analytics.byMonthDesc": "Minor vs Serious incidents",
    "analytics.topLocations": "Top Locations",
    "analytics.topLocationsDesc": "Alerts by nearest city",
    "legend.minor": "minor",
    "legend.serious": "serious",

    "label.tourists": "Tourists",
    "label.online": "Online",
    "label.offline": "Offline",
    "label.noLocation": "No location",
    "label.locationTracked": "Location tracked",
    "label.statusShort": "Status:",
    "label.lastLocation": "Last Location:",
    "group.noRecentAlertsTitle": "No Recent Alerts",
    "group.noRecentAlertsDesc": "Tourists without any recent alerts",
    "group.groupedByStatusDesc": "Grouped by latest alert status",
  },
  hi: {
    "app.title": "स्मार्ट पर्यटक सुरक्षा निगरानी प्रणाली",
    "app.subtitle": "रियल-टाइम मॉनिटरिंग और घटना प्रतिक्रिया डैशबोर्ड",

    "nav.brand": "स्मार्ट पर्यटक सुरक्षा",
    "nav.alerts": "सक्रिय अलर्ट",
    "nav.tourists": "पर्यटक ट्रैकिंग",
    "nav.analytics": "विश्लेषण",
    "nav.map": "मानचित्र",

    "alerts.title": "आपातकालीन अलर्ट",
    "alerts.subtitle": "पर्यटकों के रियल-टाइम आपातकालीन अलर्ट",
    "filter.city": "शहर के अनुसार फ़िल्टर",
    "filter.severity": "गंभीरता के अनुसार फ़िल्टर",

    "severity.ALL": "सभी",
    "severity.CRITICAL": "अति गंभीर",
    "severity.HIGH": "उच्च",
    "severity.MEDIUM": "मध्यम",
    "severity.LOW": "कम",

    "kpi.total": "कुल पर्यटक",
    "kpi.activeAlerts": "सक्रिय अलर्ट",
    "kpi.online": "ऑनलाइन पर्यटक",
    "kpi.resolved": "आज हल किए गए",
    "kpi.registered": "पंजीकृत पर्यटक",
    "kpi.requireAttention": "ध्यान आवश्यक",
    "kpi.currentlyActive": "वर्तमान में सक्रिय",
    "kpi.incidentsResolved": "घटनाएँ हल",

    "alerts.details": "अलर्ट विवरण",
    "alerts.detailsSubtitle": "चयनित अलर्ट की जानकारी और कार्रवाई",
    "alerts.selectPrompt": "विवरण देखने के लिए कोई अलर्ट चुनें",

    "label.touristName": "पर्यटक का नाम",
    "label.alertType": "अलर्ट प्रकार",
    "label.severity": "गंभीरता",
    "label.status": "स्थिति",
    "label.description": "विवरण",
    "label.location": "स्थान",
    "label.blockchainId": "ब्लॉकचेन डिजिटल आईडी",
    "label.verified": "सत्यापित",

    "btn.assign": "मेरे नाम करें",
    "btn.resolve": "हल किया गया",
    "btn.viewOnMap": "मानचित्र पर देखें",
    "msg.noRecentAlerts": "हाल में कोई अलर्ट नहीं",

    "status.PENDING": "लंबित",
    "status.ASSIGNED": "आवंटित",
    "status.IN_PROGRESS": "प्रगति में",
    "status.RESOLVED": "हल",

    "type.PANIC_BUTTON": "पैनिक बटन",
    "type.MEDICAL_EMERGENCY": "चिकित्सा आपातकाल",
    "type.GEO_FENCE_BREACH": "सीमा उल्लंघन",
    "type.THEFT": "चोरी",

    "analytics.byStatus": "स्थिति अनुसार",
    "analytics.byStatusDesc": "प्रति पर्यटक नवीनतम अलर्ट स्थिति",
    "analytics.byMonth": "महीने अनुसार घटनाएँ",
    "analytics.byMonthDesc": "मामूली बनाम गंभीर",
    "analytics.topLocations": "शीर्ष स्थान",
    "analytics.topLocationsDesc": "निकटतम शहर के अनुसार अलर्ट",
    "legend.minor": "कम",
    "legend.serious": "गंभीर",

    "label.tourists": "पर्यटक",
    "label.online": "ऑनलाइन",
    "label.offline": "ऑफलाइन",
    "label.noLocation": "स्थान नहीं",
    "label.locationTracked": "स्थान ट्रैक्ड",
    "label.statusShort": "स्थिति:",
    "label.lastLocation": "अंतिम स्थान:",
    "group.noRecentAlertsTitle": "हाल के अलर्ट नहीं",
    "group.noRecentAlertsDesc": "जिन पर्यटकों के हाल में कोई अलर्ट नहीं",
    "group.groupedByStatusDesc": "नवीनतम अलर्ट स्थिति के अनुसार समूहित",
  },
  mr: {
    "app.title": "स्मार्ट पर्यटक सुरक्षा निरीक्षण प्रणाली",
    "app.subtitle": "रिअल-टाइम मॉनिटरिंग आणि घटना प्रतिसाद डॅशबोर्ड",

    "nav.brand": "स्मार्ट पर्यटक सुरक्षा",
    "nav.alerts": "सक्रिय अलर्ट",
    "nav.tourists": "पर्यटक ट्रॅकिंग",
    "nav.analytics": "विश्लेषण",
    "nav.map": "नकाशा",

    "alerts.title": "आपत्कालीन अलर्ट",
    "alerts.subtitle": "पर्यटकांचे रिअल-टाइम आपत्कालीन अलर्ट",
    "filter.city": "शहरानुसार फिल्टर",
    "filter.severity": "गंभीरतेनुसार फिल्टर",

    "severity.ALL": "सर्व",
    "severity.CRITICAL": "अतिगंभीर",
    "severity.HIGH": "उच्च",
    "severity.MEDIUM": "मध्यम",
    "severity.LOW": "कमी",

    "kpi.total": "एकूण पर्यटक",
    "kpi.activeAlerts": "सक्रिय अलर्ट",
    "kpi.online": "ऑनलाइन पर्यटक",
    "kpi.resolved": "आज निकाली",
    "kpi.registered": "नोंदणीकृत पर्यटक",
    "kpi.requireAttention": "लक्ष आवश्यक",
    "kpi.currentlyActive": "सध्या सक्रिय",
    "kpi.incidentsResolved": "घटना निकाली",

    "alerts.details": "अलर्ट तपशील",
    "alerts.detailsSubtitle": "निवडलेल्या अलर्टची माहिती आणि कृती",
    "alerts.selectPrompt": "तपशील पाहण्यासाठी अलर्ट निवडा",

    "label.touristName": "पर्यटक नाव",
    "label.alertType": "अलर्ट प्रकार",
    "label.severity": "तीव्रता",
    "label.status": "स्थिती",
    "label.description": "वर्णन",
    "label.location": "स्थान",
    "label.blockchainId": "ब्लॉकचेन डिजिटल आयडी",
    "label.verified": "प्रमाणित",

    "btn.assign": "माझ्याकडे द्या",
    "btn.resolve": "निकाली काढा",
    "btn.viewOnMap": "नकाशावर पहा",
    "msg.noRecentAlerts": "अलीकडे अलर्ट नाही",

    "status.PENDING": "प्रलंबित",
    "status.ASSIGNED": "सोपविले",
    "status.IN_PROGRESS": "प्रगतीमध्ये",
    "status.RESOLVED": "निकाली",

    "type.PANIC_BUTTON": "पॅनिक बटण",
    "type.MEDICAL_EMERGENCY": "वैद्यकीय आपत्काल",
    "type.GEO_FENCE_BREACH": "सीमा उल्लंघन",
    "type.THEFT": "चोरी",

    "analytics.byStatus": "स्थितीनुसार",
    "analytics.byStatusDesc": "प्रति पर्यटक ताजी अलर्ट स्थिती",
    "analytics.byMonth": "महिन्यानुसार घटना",
    "analytics.byMonthDesc": "लहान विरुद्ध गंभीर",
    "analytics.topLocations": "शीर्ष ठिकाणे",
    "analytics.topLocationsDesc": "जवळच्या शहरानुसार अलर्ट",
    "legend.minor": "लहान",
    "legend.serious": "गंभीर",

    "label.tourists": "पर्यटक",
    "label.online": "ऑनलाइन",
    "label.offline": "ऑफलाइन",
    "label.noLocation": "स्थान नाही",
    "label.locationTracked": "स्थान ट्रॅक केले",
    "label.statusShort": "स्थिती:",
    "label.lastLocation": "शेवटचे स्थान:",
    "group.noRecentAlertsTitle": "अलीकडे अलर्ट नाही",
    "group.noRecentAlertsDesc": "ज्यांच्याकडे अलीकडे अलर्ट नाहीत असे पर्यटक",
    "group.groupedByStatusDesc": "नवीनतम अलर्ट स्थितीनुसार गटबद्ध",
  },
  kn: {
    "app.title": "ಸ್ಮಾರ್ಟ್ ಪ್ರವಾಸಿಗರ ಭದ್ರತಾ ಮೇಲ್ವಿಚಾರಣಾ ವ್ಯವಸ್ಥೆ",
    "app.subtitle": "ರಿಯಲ್ ಟೈಮ್ ಮಾನಿಟರಿಂಗ್ ಮತ್ತು ಘಟನೆ ಪ್ರತಿಕ್ರಿಯೆ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",

    "nav.brand": "ಸ್ಮಾರ್ಟ್ ಪ್ರವಾಸಿಗರ ಭದ್ರತೆ",
    "nav.alerts": "ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳು",
    "nav.tourists": "ಪ್ರವಾಸಿಗರ ಟ್ರ್ಯಾಕಿಂಗ್",
    "nav.analytics": "ವಿಶ್ಲೇಷಣೆ",
    "nav.map": "ನಕ್ಷೆ",

    "alerts.title": "ತುರ್ತು ಎಚ್ಚರಿಕೆಗಳು",
    "alerts.subtitle": "ಪ್ರವಾಸಿಗರ ರಿಯಲ್ ಟೈಮ್ ತುರ್ತು ಎಚ್ಚರಿಕೆಗಳು",
    "filter.city": "ನಗರ ಆಧಾರಿತ ಫಿಲ್ಟರ್",
    "filter.severity": "ತೀವ್ರತೆ ಆಧಾರಿತ ಫಿಲ್ಟರ್",

    "severity.ALL": "ಎಲ್ಲ",
    "severity.CRITICAL": "ಅತಿಗಂಭೀರ",
    "severity.HIGH": "ಹೆಚ್ಚು",
    "severity.MEDIUM": "ಮಧ್ಯಮ",
    "severity.LOW": "ಕಡಿಮೆ",

    "kpi.total": "ಒಟ್ಟು ಪ್ರವಾಸಿಗರು",
    "kpi.activeAlerts": "ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳು",
    "kpi.online": "ಆನ್ಲೈನ್ ಪ್ರವಾಸಿಗರು",
    "kpi.resolved": "ಇಂದು ಪರಿಹರಿಸಲಾಗಿದೆ",
    "kpi.registered": "ನೋಂದಾಯಿತ ಪ್ರವಾಸಿಗರು",
    "kpi.requireAttention": "ಗಮನ ಅಗತ್ಯ",
    "kpi.currentlyActive": "ಪ್ರಸ್ತುತ ಸಕ್ರಿಯ",
    "kpi.incidentsResolved": "ಪರಿಹರಿಸಿದ ಘಟನೆಗಳು",

    "alerts.details": "ಎಚ್ಚರಿಕೆ ವಿವರಗಳು",
    "alerts.detailsSubtitle": "ಆಯ್ದ ಎಚ್ಚರಿಕೆಯ ಮಾಹಿತಿ ಮತ್ತು ಕ್ರಮಗಳು",
    "alerts.selectPrompt": "ವಿವರಗಳನ್ನು ನೋಡಲು ಎಚ್ಚರಿಕೆ ಆರಿಸಿ",

    "label.touristName": "ಪ್ರವಾಸಿಗರ ಹೆಸರು",
    "label.alertType": "ಎಚ್ಚರಿಕೆ ಪ್ರಕಾರ",
    "label.severity": "ತೀವ್ರತೆ",
    "label.status": "ಸ್ಥಿತಿ",
    "label.description": "ವಿವರಣೆ",
    "label.location": "ಸ್ಥಳ",
    "label.blockchainId": "ಬ್ಲಾಕ್‌ಚೈನ್ ಡಿಜಿಟಲ್ ಐಡಿ",
    "label.verified": "ಧೃಡೀಕೃತ",

    "btn.assign": "ನನಗೆ ನೀಡು",
    "btn.resolve": "ಪರಿಹರಿಸಿ",
    "btn.viewOnMap": "ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಿ",
    "msg.noRecentAlerts": "ಇತ್ತೀಚೆಗೆ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ",

    "status.PENDING": "ಬಾಕಿ",
    "status.ASSIGNED": "ನಿಯೋಜಿಸಲಾಗಿದೆ",
    "status.IN_PROGRESS": "ಪ್ರಗತಿಯಲ್ಲಿದೆ",
    "status.RESOLVED": "ಪರಿಹರಿಸಲಾಗಿದೆ",

    "type.PANIC_BUTTON": "ಪ್ಯಾನಿಕ್ ಬಟನ್",
    "type.MEDICAL_EMERGENCY": "ವೈದ್ಯಕೀಯ ತುರ್ತು",
    "type.GEO_FENCE_BREACH": "ಸೀಮಾ ಉಲ್ಲಂಘನೆ",
    "type.THEFT": "ಕಳ್ಳತನ",

    "analytics.byStatus": "ಸ್ಥಿತಿಯಂತೆ",
    "analytics.byStatusDesc": "ಪ್ರವಾಸಿಗನ ತಾಜಾ ಎಚ್ಚರಿಕೆ ಸ್ಥಿತಿ",
    "analytics.byMonth": "ತಿಂಗಳಂತೆ ಘಟನೆಗಳು",
    "analytics.byMonthDesc": "ಸಣ್ಣ vs ಗಂಭೀರ",
    "analytics.topLocations": "ಅತ್ಯುತ್ತಮ ಸ್ಥಳಗಳು",
    "analytics.topLocationsDesc": "ಹತ್ತಿರದ ನಗರದನ್ವಯ ಎಚ್ಚರಿಕೆಗಳು",
    "legend.minor": "ಸ್ವಲ್ಪ",
    "legend.serious": "ಗಂಭೀರ",

    "label.tourists": "ಪ್ರವಾಸಿಗರು",
    "label.online": "ಆನ್ಲೈನ್",
    "label.offline": "ಆಫ್ಲೈನ್",
    "label.noLocation": "ಸ್ಥಳ ಇಲ್ಲ",
    "label.locationTracked": "ಸ್ಥಳ ಟ್ರ್ಯಾಕ್ ಮಾಡಲಾಗಿದೆ",
    "label.statusShort": "ಸ್ಥಿತಿ:",
    "label.lastLocation": "ಕೊನೆಯ ಸ್ಥಳ:",
    "group.noRecentAlertsTitle": "ಇತ್ತೀಚಿನ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ",
    "group.noRecentAlertsDesc": "ಇತ್ತೀಚೆಗೆ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲದ ಪ್ರವಾಸಿಗರು",
    "group.groupedByStatusDesc": "ಹೊಸ ಎಚ್ಚರಿಕೆ ಸ್ಥಿತಿಯಂತೆ ಗುಂಪುಗೊಳಿಸಲಾಗಿದೆ",
  },
}

type I18nContextType = {
  locale: Locale
  setLocale: (l: Locale) => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window === "undefined") return "en"
    return (localStorage.getItem("locale") as Locale) || "en"
  })

  useEffect(() => {
    try { localStorage.setItem("locale", locale) } catch {}
  }, [locale])

  const dict = dictionaries[locale]
  const t = useMemo(() => (key: string) => dict[key] ?? key, [dict])

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error("useI18n must be used within I18nProvider")
  return ctx
}

export type { Locale }

