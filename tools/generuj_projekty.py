"""Generator podstron projektów (studia przypadku) dla portfolio."""
import html, os, sys

ROOT = sys.argv[1]
SITE = "https://smichurski.pl"
GH = "https://github.com/LukaszSmichurski/"

def esc(s): return html.escape(s, quote=False)

def chips(items, accent=False):
    out = []
    for i, t in enumerate(items):
        cls = ("bg-blue-500/15 border-blue-400/30 text-blue-100" if (accent and i == 0)
               else "bg-white/5 border-white/10 text-slate-300")
        out.append(f'<span class="px-3 py-1 rounded-full border text-xs font-mono {cls}">{esc(t)}</span>')
    return "\n          ".join(out)

def specs(items):
    cells = []
    for label, value, note in items:
        cells.append(f'''        <div class="glass rounded-xl p-4 sm:p-5">
          <p class="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-1.5">{esc(label)}</p>
          <p class="font-display text-xl sm:text-2xl font-semibold text-white leading-tight">{esc(value)}</p>
          <p class="text-slate-400 text-xs mt-1">{esc(note)}</p>
        </div>''')
    return "\n".join(cells)

def section(num, title, icon, body):
    return f'''
    <section class="mb-14">
      <h2 class="font-display text-xl sm:text-2xl font-semibold mb-5 flex items-center gap-3">
        <span class="font-mono text-sm text-blue-300/80">{num}</span>
        <i class="fa-solid {icon} text-blue-300 text-lg"></i> {esc(title)}
      </h2>
{body}
    </section>'''

def steps(items):
    out = ['      <ol class="space-y-4">']
    for i, (t, d) in enumerate(items, 1):
        out.append(f'''        <li class="glass rounded-xl p-5 flex gap-4">
          <span class="shrink-0 w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-400/30 font-mono text-sm text-blue-200 flex items-center justify-center">{i}</span>
          <div>
            <p class="font-semibold text-white mb-1">{t}</p>
            <p class="text-slate-300 text-sm leading-relaxed">{d}</p>
          </div>
        </li>''')
    out.append('      </ol>')
    return "\n".join(out)

def prose(*paras):
    inner = "\n".join(f'        <p>{p}</p>' for p in paras)
    return f'''      <div class="glass rounded-2xl p-6 sm:p-8 text-slate-300 leading-relaxed space-y-4">
{inner}
      </div>'''

def code(lang, filename, src, caption):
    return f'''      <figure class="rounded-2xl overflow-hidden border border-white/10 bg-slate-950/85 shadow-xl">
        <figcaption class="flex items-center justify-between px-5 py-3 border-b border-white/10 font-mono text-xs text-slate-400">
          <span><i class="fa-regular fa-file-code mr-2 text-blue-300"></i>{esc(filename)}</span>
          <span class="hidden sm:inline">{esc(caption)}</span>
        </figcaption>
        <pre class="overflow-x-auto text-[13px] leading-relaxed"><code class="language-{lang} !bg-transparent !p-5">{esc(src.strip(chr(10)))}</code></pre>
      </figure>'''

def gallery(imgs):
    cols = "sm:grid-cols-2" if len(imgs) > 1 else ""
    out = [f'      <div class="grid grid-cols-1 {cols} gap-5">']
    for src, alt, cap in imgs:
        out.append(f'''        <figure class="glass rounded-2xl overflow-hidden">
          <a href="../../images/projekty/{src}" target="_blank" rel="noopener">
            <img src="../../images/projekty/{src}" alt="{esc(alt)}" loading="lazy" class="w-full h-64 object-cover hover:scale-[1.02] transition-transform duration-500">
          </a>
          <figcaption class="px-4 py-3 text-xs text-slate-400 font-mono">{esc(cap)}</figcaption>
        </figure>''')
    out.append('      </div>')
    return "\n".join(out)

def tree(lines):
    rows = []
    for path, comment in lines:
        rows.append(f'{esc(path):<28}<span class="text-slate-500"># {esc(comment)}</span>' if comment else esc(path))
    body = "\n".join(rows)
    return f'''      <div class="rounded-2xl border border-white/10 bg-slate-950/85 p-5 overflow-x-auto shadow-xl">
<pre class="text-xs sm:text-[13px] font-mono text-slate-300 leading-loose">{body}</pre>
      </div>'''

def note(icon, html_text):
    return f'''      <div class="mt-5 flex gap-3 rounded-xl border border-amber-300/20 bg-amber-300/5 px-5 py-4 text-sm text-slate-300 leading-relaxed">
        <i class="fa-solid {icon} text-amber-300 mt-1"></i>
        <p>{html_text}</p>
      </div>'''

def bullets(items):
    lis = "\n".join(f'''          <li class="flex items-start gap-3"><i class="fa-solid fa-check text-blue-400 mt-1"></i><span>{t}</span></li>''' for t in items)
    return f'''      <div class="glass rounded-2xl p-6 sm:p-8">
        <ul class="space-y-3 text-slate-300 text-sm sm:text-base leading-relaxed">
{lis}
        </ul>
      </div>'''


PROJECTS = [
  dict(
    slug="fintech-dashboard",
    title="Fintech Portfolio & Strategy Dashboard",
    short="Fintech Dashboard",
    category="Aplikacja webowa · Analiza danych",
    desc="Interaktywna aplikacja w Pythonie i Streamlit do porównywania stóp zwrotu indeksów, ETF-ów i instrumentów strategii GEM na danych z Yahoo Finance.",
    lead="Interaktywna aplikacja webowa do porównywania stóp zwrotu instrumentów finansowych. Pobiera bieżące notowania z Yahoo Finance, normalizuje je do wspólnej bazy i pokazuje na jednym wykresie — zarówno dla wybranych indeksów, jak i dla zestawu instrumentów strategii GEM (Dual Momentum).",
    chips=["Python", "Streamlit", "Pandas", "Plotly", "yfinance"],
    repo="Stock_Market_App",
    live="https://stock-market-app-smichurski.streamlit.app",
    hero=None,
    specs=[("Tryby analizy", "2", "własny wybór · strategia GEM"),
           ("Instrumenty", "14", "indeksy i ETF-y USA / UCITS"),
           ("Okres", "1 mies. – 5 lat", "do wyboru w panelu"),
           ("Dane", "Yahoo Finance", "z cache @st.cache_data")],
    sections=lambda: [
      section("01", "Cel projektu", "fa-bullseye", prose(
        "Chciałem mieć jedno miejsce, w którym szybko sprawdzę, jak w tym samym okresie zachowywały się różne aktywa — indeksy z kilku rynków, ETF-y i obligacje — bez ręcznego przeliczania w arkuszu.",
        "Drugim celem było przygotowanie podglądu instrumentów strategii <strong class=\"text-white\">Global Equities Momentum</strong> Gary’ego Antonacciego, zarówno w wersji oryginalnej (ETF-y z USA), jak i europejskiej (ETF-y UCITS dostępne u polskich brokerów).")),
      section("02", "Jak to działa", "fa-gears", steps([
        ("Wybór parametrów", "W panelu bocznym wybierasz tryb (własne instrumenty lub GEM), wariant strategii i okres — od miesiąca do pięciu lat."),
        ("Pobranie danych", "Ceny zamknięcia pobierane są przez bibliotekę <code class=\"font-mono text-blue-200\">yfinance</code>. Wyniki są cache’owane, więc ponowne zapytanie o te same dane nie obciąża API."),
        ("Normalizacja do 100", "Każdy szereg jest dzielony przez swoją pierwszą wartość, dzięki czemu instrumenty o zupełnie różnych cenach da się porównać na jednym wykresie."),
        ("Wizualizacja", "Wykres liniowy Plotly w ciemnym motywie oraz kafelki KPI z aktualną ceną i stopą zwrotu, kolorowane na zielono lub czerwono."),
      ])),
      section("03", "Fragment kodu", "fa-code", code("python", "app.py", '''
ceny = fetch_data(wybrane_tickery, start_date, end_date)

# Normalizacja: każdy instrument startuje od 100
normalized_data = ceny / ceny.iloc[0] * 100

# Stopa zwrotu w wybranym okresie [%]
rate_of_return = (ceny.iloc[-1] - ceny.iloc[0]) / ceny.iloc[0] * 100

fig = px.line(normalized_data, template="plotly_dark")
st.plotly_chart(fig, use_container_width=True)
''', "normalizacja i stopa zwrotu")),
      section("04", "Architektura", "fa-folder-tree",
        '      <p class="text-slate-400 text-sm mb-4">Kod jest podzielony zgodnie z zasadą separacji odpowiedzialności — interfejs, logika i konfiguracja żyją w osobnych modułach.</p>\n' +
        tree([("Stock_Market_App/", ""), ("├── app.py", "interfejs (Streamlit)"), ("├── logic.py", "pobieranie danych, okresy"),
              ("├── config.py", "słowniki instrumentów"), ("└── requirements.txt", "zależności")])),
    ],
  ),
  dict(
    slug="syntezator",
    title="Pico-DualCore-Synth",
    short="Syntezator RP2040",
    category="Systemy wbudowane · DSP",
    desc="Dwurdzeniowy syntezator sprzętowy na RP2040: generowanie dźwięku 16 bit / 44,1 kHz przez I2S na jednym rdzeniu, interfejs z oscyloskopem OLED na drugim.",
    lead="Cyfrowy syntezator czasu rzeczywistego zbudowany od podstaw na mikrokontrolerze YD-RP2040 (wariant Raspberry Pi Pico). Jeden rdzeń zajmuje się wyłącznie generowaniem dźwięku, drugi obsługuje klawiaturę, potencjometr i ekran — dzięki temu dźwięk nie przerywa się nawet podczas rysowania interfejsu.",
    chips=["C++", "RP2040", "I2S", "DSP", "OLED"],
    repo="Pico-DualCore-Synth",
    live=None,
    hero=("syntezator-1.webp", "Syntezator na płytce stykowej: RP2040, przetwornik DAC, ekran OLED i potencjometr"),
    specs=[("Rdzenie", "2", "DSP · interfejs"),
           ("Audio", "16 bit / 44,1 kHz", "I2S → DAC UDA1334A"),
           ("Kształty fali", "4", "prostokąt, piła, trójkąt, szum"),
           ("Skala", "12 tonów", "oktawy od −2 do +2")],
    sections=lambda: [
      section("01", "Cel projektu", "fa-bullseye", prose(
        "Generowanie dźwięku wymaga bardzo równego taktu — 44 100 próbek na sekundę, bez żadnych przerw. Jednocześnie instrument musi płynnie reagować na klawisze, pokrętło i odświeżać ekran.",
        "W jednej pętli programu te zadania wzajemnie by się zakłócały: każde rysowanie ekranu powodowałoby trzaski w dźwięku. Celem było rozdzielenie ich tak, żeby tor audio działał niezależnie od interfejsu.")),
      section("02", "Rozwiązanie", "fa-microchip", steps([
        ("Rdzeń 1 — silnik audio", "Akumulator fazy generuje jeden z czterech kształtów fali, obwiednia ADSR (maszyna stanów) nadaje dźwiękowi narastanie i wybrzmienie, a próbki trafiają przez I2S do przetwornika DAC."),
        ("Rdzeń 0 — interfejs", "Skanowanie klawiatury matrycowej 4×4 z własnym debouncingiem, odczyt potencjometru i rysowanie interfejsu na ekranie OLED."),
        ("Komunikacja między rdzeniami", "Stan instrumentu (częstotliwość, kształt fali, nuta wciśnięta) jest współdzielony przez zmienne <code class=\"font-mono text-blue-200\">extern volatile</code>. Rdzeń audio co czwartą próbkę zapisuje do bufora, który rdzeń interfejsu rysuje jako oscyloskop na żywo."),
        ("Potencjometr w trzech trybach", "Jedno pokrętło steruje — zależnie od trybu — płynnym podciąganiem wysokości dźwięku, czasem wybrzmienia lub przesunięciem oktawy."),
      ])),
      section("03", "Fragment kodu", "fa-code", code("cpp", "SilnikAudio.cpp", '''
// --- MASZYNA STANÓW ADSR (rdzeń 1, wywoływana dla każdej próbki) ---
switch (envState) {
  case ATTACK:
    envVal += attackStep;
    if (envVal >= 1.0) { envVal = 1.0; envState = DECAY; }
    break;
  case DECAY:
    envVal -= decayStep;
    if (envVal <= 0.5) { envVal = 0.5; envState = SUSTAIN; }
    break;
  case SUSTAIN:
    envVal = 0.5;
    break;
  case RELEASE:
    envVal -= releaseStep;
    if (envVal <= 0.0) { envVal = 0.0; envState = IDLE; }
    break;
  case IDLE:
    envVal = 0.0;
    break;
}

int16_t finalSample = (int16_t)(rawSample * envVal);
i2s.write(finalSample);   // lewy kanał
i2s.write(finalSample);   // prawy kanał
''', "obwiednia ADSR i wyjście I2S")),
      section("04", "Architektura i sprzęt", "fa-folder-tree",
        '      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">\n' +
        tree([("Pico-DualCore-Synth/", ""), ("├── Syntezator.ino", "setup / loop obu rdzeni"),
              ("├── SilnikAudio.cpp", "DSP, ADSR, I2S (rdzeń 1)"), ("├── Kontroler.cpp", "logika UI, tryby"),
              ("├── Klawiatura.cpp", "matryca 4×4, debouncing"), ("├── Ekran.cpp", "OLED, oscyloskop"),
              ("└── Zmienne.h", "stan współdzielony")]) + '\n' +
        '''      <div class="glass rounded-2xl p-6">
        <p class="font-mono text-xs uppercase tracking-[0.2em] text-slate-400 mb-4">Sprzęt</p>
        <ul class="space-y-2.5 text-sm text-slate-300">
          <li><span class="text-white font-medium">MCU:</span> YD-RP2040 (kompatybilny z Raspberry Pi Pico)</li>
          <li><span class="text-white font-medium">Audio:</span> przetwornik DAC I2S UDA1334A (CJMCU-1334)</li>
          <li><span class="text-white font-medium">Ekran:</span> OLED 1,3" I2C (SH1106)</li>
          <li><span class="text-white font-medium">Wejścia:</span> klawiatura matrycowa 4×4, potencjometr 10 kΩ</li>
        </ul>
      </div>
      </div>'''),
      section("05", "Galeria", "fa-images", gallery([
        ("syntezator-1.webp", "Syntezator z góry", "Prototyp na płytce stykowej"),
        ("syntezator-2.webp", "Syntezator w działaniu", "Syntezator w działaniu"),
      ])),
    ],
  ),
  dict(
    slug="rozpoznawanie-mowy",
    title="Rozpoznawanie mowy na Arduino",
    short="Rozpoznawanie mowy",
    category="Systemy wbudowane · Przetwarzanie sygnałów",
    desc="Autonomiczny układ rozpoznający 10 polskich słów na Arduino Nano: filtry pasmowe, analiza przejść przez zero i dopasowanie do wzorców zapisanych w PROGMEM.",
    lead="Układ rozpoznający 10 polskich słów w pełni lokalnie na Arduino Nano — bez komputera i bez internetu. Nagranie z mikrofonu jest dzielone na segmenty, analizowane cyfrowymi filtrami pasmowymi i porównywane z wytrenowanymi wzorcami zapisanymi w pamięci flash. Wynik pojawia się na ekranie OLED.",
    chips=["C++", "Arduino Nano", "DSP", "PROGMEM", "OLED"],
    repo="Autonomiczny-System-Rozpoznawania-Mowy-Arduino-",
    live=None,
    hero="VIDEO",
    specs=[("Mikrokontroler", "Arduino Nano", "ATmega328P · 2 KB RAM"),
           ("Słownik", "10 słów", "wzorce w pamięci flash"),
           ("Analiza", "13 segmentów", "po 50 ms każdy"),
           ("Cechy", "filtry + ZCR", "pasma i przejścia przez zero")],
    sections=lambda: [
      section("01", "Cel projektu", "fa-bullseye", prose(
        "Rozpoznawanie mowy zwykle kojarzy się z chmurą i sieciami neuronowymi. Celem było sprawdzenie, jak daleko da się zajść na 8-bitowym mikrokontrolerze z 2 KB pamięci RAM — tak, żeby układ działał całkowicie samodzielnie, bez komputera i internetu.")),
      section("02", "Jak to działa", "fa-wave-square", steps([
        ("Próbkowanie", "Przetwornik ADC odczytuje sygnał z mikrofonu w czasie rzeczywistym. Po przekroczeniu progu głośności nagranie jest dzielone na 13 segmentów czasowych."),
        ("Ekstrakcja cech", "Dla każdego segmentu cyfrowe filtry pasmowe mierzą energię w kilku pasmach częstotliwości, a dodatkowo liczona jest liczba przejść sygnału przez zero. Powstaje macierz liczb — „odcisk” słowa."),
        ("Dopasowanie", "Odcisk jest porównywany z każdym z 10 wzorców. Odległość jest ważona odchyleniem standardowym wzorca, a algorytm sprawdza też przesunięcia w czasie, żeby wolniej lub szybciej wypowiedziane słowo nadal pasowało."),
        ("Wynik", "Najlepiej dopasowane słowo jest od razu wyświetlane na ekranie OLED."),
      ])),
      section("03", "Trening wzorców", "fa-database",
        '''      <div class="glass rounded-2xl p-6 sm:p-8">
        <p class="text-slate-300 leading-relaxed mb-5">Każde słowo zostało wypowiedziane wielokrotnie, a surowe macierze cech wysłano przez port szeregowy do komputera. Tam dane uśredniono i wyznaczono odchylenia standardowe, a gotowe statystyki zapisano w pliku <code class="font-mono text-blue-200">Templates.h</code> w pamięci flash (<code class="font-mono text-blue-200">PROGMEM</code>), żeby nie zajmowały cennego RAM-u.</p>
        <p class="font-mono text-xs uppercase tracking-[0.2em] text-slate-400 mb-3">Słownik</p>
        <div class="flex flex-wrap gap-2">
          ''' + chips(["URUCHOM", "DOM", "POCZĄTEK", "DZIESIĘĆ", "JEDEN", "LUSTRO", "SZAFA", "PRAWO", "MYSZ", "SZNUR"]) + '''
        </div>
      </div>'''),
      section("04", "Fragment kodu", "fa-code", code("cpp", "speechrecog2.ino", '''
// Odległość nagrania od wzorca, ważona odchyleniem standardowym
for (seg = 0; seg < nSegments; seg++) {
  importance = (seg == 0) ? 2 : 1;   // początek słowa liczy się podwójnie

  for (band = 0; band <= nBand; band++) {
    aMean = pgm_read_word(&Templates[TemplateUtt][seg][band].mean);
    aSD   = pgm_read_word(&Templates[TemplateUtt][seg][band].sd);
    Dist  = constrain(Dist + importance *
              abs((long)aUtterance[seg][band] - aMean) * 1000 / (50 + aSD),
              -10000, +10000);
  }
}
''', "porównanie z wzorcem z PROGMEM")),
      section("05", "Układ i schemat", "fa-diagram-project", gallery([
        ("mowa-uklad.webp", "Prototyp układu rozpoznawania mowy", "Prototyp: Arduino Nano, mikrofon, OLED"),
        ("mowa-schemat.webp", "Schemat ideowy układu", "Schemat ideowy"),
      ]) + note("fa-book-open",
        'Algorytm rozpoznawania bazuje na projekcie Petera Balcha <a class="text-blue-300 hover:text-blue-200 underline underline-offset-2" href="https://www.instructables.com/Speech-Recognition-With-an-Arduino-Nano/" target="_blank" rel="noopener noreferrer">„Speech Recognition With an Arduino Nano”</a> (licencja GPL). W ramach projektu zbudowałem układ, zebrałem dane i wytrenowałem wzorce dla polskiego słownika oraz dodałem interfejs na ekranie OLED. Szczegółowy opis znajdziesz w <a class="text-blue-300 hover:text-blue-200 underline underline-offset-2" href="' + GH + 'Autonomiczny-System-Rozpoznawania-Mowy-Arduino-/blob/main/opis_projektu.pdf" target="_blank" rel="noopener noreferrer">dokumentacji PDF</a>.')),
    ],
  ),
  dict(
    slug="detekcja-kolorow",
    title="Color Detection & Tracking",
    short="Detekcja kolorów",
    category="Wizja komputerowa",
    desc="Program w Pythonie i OpenCV wykrywający w czasie rzeczywistym obiekty w czterech kolorach na obrazie z kamery — maski HSV, filtracja morfologiczna, kontury.",
    lead="Program w Pythonie, który w czasie rzeczywistym wykrywa na obrazie z kamery obiekty w czterech kolorach — czerwonym, zielonym, niebieskim i żółtym — i oznacza je ramkami z podpisem.",
    chips=["Python", "OpenCV", "NumPy", "HSV"],
    repo="Color_detection_openCV",
    live=None,
    hero=("kolory-1.webp", "Okno programu z wykrytymi kolorowymi obiektami obrysowanymi ramkami"),
    specs=[("Kolory", "4", "czerwony, zielony, niebieski, żółty"),
           ("Przestrzeń barw", "HSV", "odcień niezależny od jasności"),
           ("Filtr szumu", "otwarcie 5×5", "morfologia matematyczna"),
           ("Próg obiektu", "1000 px", "mniejsze plamy pomijane")],
    sections=lambda: [
      section("01", "Cel projektu", "fa-bullseye", prose(
        "Projekt powstał jako wprowadzenie do wizji komputerowej: jak z surowego strumienia klatek z kamery wydobyć informację, gdzie znajdują się obiekty o określonym kolorze, i zrobić to na tyle szybko, żeby działało płynnie na żywo.")),
      section("02", "Jak to działa", "fa-eye", steps([
        ("Konwersja do HSV", "Każda klatka jest przeliczana z BGR do HSV. W tej przestrzeni kolor opisuje jedna składowa — odcień — więc zmiany oświetlenia mniej przeszkadzają w detekcji."),
        ("Maska koloru", "Dla każdego z czterech kolorów wyznaczany jest zakres odcienia ±10 wokół wzorca, a <code class=\"font-mono text-blue-200\">cv.inRange</code> tworzy binarną maskę pikseli pasujących do zakresu."),
        ("Usuwanie szumu", "Otwarcie morfologiczne jądrem 5×5 usuwa pojedyncze przypadkowe piksele, zostawiając zwarte obszary."),
        ("Kontury i ramki", "Program znajduje kontury, odrzuca obszary mniejsze niż 1000 pikseli, a resztę obrysowuje prostokątem w danym kolorze z podpisem."),
      ])),
      section("03", "Fragment kodu", "fa-code", code("python", "main.py", '''
hsvImage = cv.cvtColor(frame, cv.COLOR_BGR2HSV)

for nazwa_koloru, bgr_val in kolory_bgr.items():
    lowerLimit, upperLimit = get_limits(color=bgr_val)
    mask = cv.inRange(hsvImage, lowerLimit, upperLimit)

    # usuwanie szumu: otwarcie morfologiczne
    kernel = np.ones((5, 5), np.uint8)
    mask = cv.morphologyEx(mask, cv.MORPH_OPEN, kernel)

    contours, _ = cv.findContours(mask, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE)
    for cnt in contours:
        if cv.contourArea(cnt) > 1000:
            x, y, w, h = cv.boundingRect(cnt)
            cv.rectangle(frame, (x, y), (x + w, y + h), bgr_val, 3)
''', "maski HSV i kontury")),
      section("04", "Struktura projektu", "fa-folder-tree", tree([
        ("Color_detection_openCV/", ""), ("├── main.py", "pętla kamery i detekcja"),
        ("├── src/util.py", "zakresy HSV dla koloru"), ("├── src/fps_counter.py", "pomiar FPS"),
        ("└── requirements.txt", "zależności")])),
      section("05", "Galeria", "fa-images", gallery([
        ("kolory-1.webp", "Detekcja kolorów — przykład 1", "Wykrywanie kilku kolorów jednocześnie"),
        ("kolory-2.webp", "Detekcja kolorów — przykład 2", "Ramki i podpisy na obrazie z kamery"),
      ])),
    ],
  ),
]

TEMPLATE = open(os.path.join(os.path.dirname(__file__), "szablon_projektu.html"), encoding="utf-8").read()

for i, p in enumerate(PROJECTS):
    prev_p = PROJECTS[i - 1]
    next_p = PROJECTS[(i + 1) % len(PROJECTS)]
    url = f"{SITE}/projekty/{p['slug']}/"

    buttons = [f'''<a href="{GH}{p['repo']}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-sm transition-colors duration-300">
            <i class="fa-brands fa-github text-base"></i> Kod na GitHubie
          </a>''']
    if p["live"]:
        buttons.insert(0, f'''<a href="{p['live']}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors duration-300">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Otwórz aplikację
          </a>''')

    live_note = ""
    if p["live"]:
        live_note = '''
        <p class="mt-4 text-xs text-slate-400 flex items-center gap-2"><i class="fa-solid fa-moon text-slate-500"></i> Aplikacja działa na darmowym hostingu Streamlit — po dłuższej nieaktywności usypia, a jej wybudzenie trwa do minuty.</p>'''

    if p["hero"] == "VIDEO":
        hero = '''
    <figure class="glass rounded-2xl overflow-hidden mb-10">
      <video controls preload="none" playsinline poster="../../images/projekty/mowa-poster.webp" class="w-full aspect-video bg-black">
        <source src="../../videos/rozpoznawanie-mowy.mp4" type="video/mp4">
      </video>
      <figcaption class="px-5 py-3 text-xs text-slate-400 font-mono">Nagranie działania: układ rozpoznaje wypowiedziane słowo i wyświetla je na OLED</figcaption>
    </figure>'''
    elif p["hero"]:
        hero = f'''
    <figure class="glass rounded-2xl overflow-hidden mb-10">
      <img src="../../images/projekty/{p['hero'][0]}" alt="{esc(p['hero'][1])}" class="w-full max-h-[520px] object-cover">
    </figure>'''
    else:
        hero = ""

    out = TEMPLATE
    for k, v in {
        "{{TITLE}}": esc(p["title"]), "{{DESC}}": html.escape(p["desc"]), "{{URL}}": url,
        "{{CATEGORY}}": esc(p["category"]), "{{LEAD}}": esc(p["lead"]),
        "{{CHIPS}}": chips(p["chips"], accent=True), "{{BUTTONS}}": "\n          ".join(buttons),
        "{{LIVE_NOTE}}": live_note, "{{HERO}}": hero, "{{SPECS}}": specs(p["specs"]),
        "{{SECTIONS}}": "\n".join(p["sections"]()), "{{REPO}}": GH + p["repo"],
        "{{PREV_SLUG}}": prev_p["slug"], "{{PREV_NAME}}": esc(prev_p["short"]),
        "{{NEXT_SLUG}}": next_p["slug"], "{{NEXT_NAME}}": esc(next_p["short"]),
    }.items():
        out = out.replace(k, v)
    assert "{{" not in out, p["slug"]
    d = os.path.join(ROOT, "projekty", p["slug"])
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(out)
    print("ok", p["slug"])
