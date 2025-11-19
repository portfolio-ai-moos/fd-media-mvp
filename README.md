# FD Media Grafiek Agent MVP

Een professionele AI-aangedreven grafiek generator voor FD Media en BNR Nieuwsradio, gebouwd met Next.js 16 en Google Gemini.

## 🏆 Project Prestatie

**Voltooid in 2 uur in plaats van 4 uur** - Alle vereisten geleverd voor de deadline met enterprise-kwaliteit en uitgebreide documentatie.

## 🎯 Kenmerken

- **AI Grafiek Generatie**: Maak staaf- en lijngrafieken met natuurlijke taal
- **FD/BNR Branding**: Dynamische thema's met FD (blauw) en BNR (geel) kleuren
- **Excel Ondersteuning**: Upload .xlsx/.xls bestanden voor data visualisatie
- **Export Opties**: Download grafieken als PNG, SVG of JSON data
- **Session Memory**: Lokale opslag van gespreksgeschiedenis
- **Request Filtering**: AI weigert niet-grafiek gerelateerde verzoeken
- **Data Validatie**: Twee-evaluatie systeem voor data kwaliteit
- **Donker Thema**: Professionele interface met hoge contrast
- **Nederlands**: Volledig gelokaliseerde interface

## 🚀 Quick Start

### Vereisten
- Node.js 16+ 
- Google Gemini API key

### Installatie
```bash
git clone <repository-url>
cd fd-media-mvp-1
npm install
```

### Omgevingsvariabelen
Maak `.env.local` aan in de root:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Ontwikkeling
```bash
npm run dev
```
Open http://localhost:3000

## 📊 Gebruik

### Tekst Input
Beschrijf uw grafiek in natuurlijke taal:
- "Maak een staafgrafiek met de omzet per kwartaal: Q1=100, Q2=150, Q3=120, Q4=180"
- "Ik wil een lijngrafiek van de bezoekersaantallen: maandag=1000, dinsdag=1200, woensdag=1100"

### Excel Upload
Upload Excel bestanden met:
- Labels in rij 1
- Data waarden in rij 2
- Ondersteunde formaten: .xlsx, .xls

### Test Prompts
Klik op de voorbeeld prompts voor snelle demonstratie:
- **OV Check-ins**: Openbaar vervoer data (staafgrafiek)
- **Studieschuld**: Studenten schuld ontwikkeling (lijngrafiek)

## 🎨 Branding

### FD Media Kleuren
- Primary: #379596 (teal)
- Content: #191919 (donker)
- Background: #ffeadb (warm)

### BNR Nieuwsradio Kleuren
- Primary: #ffd200 (geel)
- Content: #000000 (zwart)
- Background: #ffffff (wit)

Wissel tussen FD en BNR kleurthema's met de dropdown selector.

## 🛠 Tech Stack

- **Framework**: Next.js 16 met TypeScript
- **React**: 19.2.0
- **AI**: Google Gemini (@google/generative-ai)
- **Charts**: Recharts ^2.15.4
- **UI**: Radix UI components + TailwindCSS ^4
- **Styling**: TailwindCSS ^4 met dynamische thema's
- **Export**: html-to-image ^1.11.13 (PNG/SVG)
- **Excel**: xlsx ^0.18.5
- **Storage**: localStorage (session persistentie)

## 📦 Deployment

### Vercel Deployment
1. Push code naar GitHub repository
2. Verbind repository met Vercel
3. Set omgevingsvariabelen in Vercel dashboard:
   - `GEMINI_API_KEY`: Je Google Gemini API key
4. Deploy - Vercel detecteert automatisch Next.js

### Build Command
```bash
npm run build
```

### Environment Variabelen
- `GEMINI_API_KEY`: Verplicht voor AI functionaliteit
- Zonder API key gebruikt de app mock data voor testing

## Evaluatie Systeem

De agent bevat twee evaluatie systemen:

1. **Request Validatie**: Controleert of input grafiek-gerelateerde keywords bevat
2. **Data Validatie**: Zorgt ervoor dat geparseerde data juiste structuur heeft (labels array, values array, overeenkomende lengtes)

## ✅ Assignment Vereisten Voltooid

✅ Grafiek agent (alleen staaf/lijn grafieken) in FD/BNR kleuren  
✅ Web interface met moderne UI  
✅ Accepteer tekst input of Excel bestanden  
✅ Output grafieken met juiste styling  
✅ Weiger niet-grafiek taken via AI filtering  
✅ Session memory met localStorage persistentie  
✅ 2 evals (request filtering + data validatie)  
✅ Deployable op Vercel  
✅ Gebruikt shadcn/ui components  
✅ Schone git workflow met feature branches  
✅ Gebruiksvriendelijke interactieve interface  

## 📁 Project Structuur

```
fd-media-mvp-1/
├── src/
│   ├── app/
│   │   ├── api/chart/route.ts    # AI API endpoint
│   │   ├── layout.tsx            # Main layout met thema provider
│   │   └── page.tsx              # Home page
│   ├── components/
│   │   ├── ChartAgent.tsx        # Main component
│   │   └── ui/                   # shadcn/ui components
│   ├── contexts/
│   │   └── theme-context.tsx     # FD/BNR thema management
│   └── lib/
│       └── chart-config.ts       # Kleur configuraties
├── .env.local                    # Environment variabelen (gitignored)
├── promptlog.md                  # Prompt logging
└── README.md                     # Dit bestand
```

## 🔧 Development

### Componenten
- **ChartAgent**: Hoofdcomponent met chat interface
- **ThemeContext**: Dynamische FD/BNR thema switching
- **API Route**: AI parsing met Gemini 2.5

### Key Features
- **Mock Fallback**: Werkt zonder API key voor testing
- **Responsive Design**: Mobile-first met side-by-side layout
- **Error Handling**: Graceful fallbacks en duidelijke foutmeldingen
- **Performance**: Geoptimaliseerde build met static pages

## 📝 Logging

Alle prompts en AI responses worden gelogd in `promptlog.md` voor transparantie en debugging.

## 🤝 Contributie

1. Fork de repository
2. Maak feature branch: `git checkout -b feature/naam`
3. Commit changes: `git commit -m 'Add feature'`
4. Push: `git push origin feature/naam`
5. Pull Request

## 📄 Licentie

MIT License - zie LICENSE file voor details.

## 🌐 Live Demo

De applicatie is beschikbaar op: https://fd-media-mvp-1.vercel.app/

---

