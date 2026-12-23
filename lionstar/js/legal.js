// Info-Seite: Impressum/Kontakt, Datenschutz, Nutzungsbedingungen, Lizenzen (Deutsch und Englisch).
// Die Texte folgen den Entwürfen in den Projektdateien (lionstar-start/). Inhaberdaten kommen aus js/config.js.
import { OWNER, RELAY_URL, MATCH_URL } from './config.js?v=38';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const L = {
  de: {
    tabs: { about: 'Über', imp: 'Impressum', dsg: 'Datenschutz', agb: 'Nutzung', lic: 'Lizenzen' },
    about: v => `<p><b>Lionstar</b> ist ein Kartenspiel für 2 bis 5 Personen: Tief spielen, laut brüllen. Gemacht in Deutschland.</p>
      <ul><li>Kein Konto, keine Werbung, kein Tracking</li><li>Name, Profil und Statistiken bleiben auf deinem Gerät</li><li>Online-Spiele sind Ende-zu-Ende verschlüsselt</li></ul>
      <p class="muted ver">Version ${esc(v)}</p>`,
    show: 'Anbieter und Kontakt anzeigen',
    later: 'Angaben folgen vor dem Store-Start.',
    imp: o => `<h3>Etwas melden</h3><p>Fehler, Ideen oder ein Problem mit Mitspielern? Schreib uns über die Kontaktangaben unten. Wir antworten so schnell wie möglich.</p>
      <h3>Verbraucherstreitbeilegung</h3><p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
      ${owner(o, 'de')}`,
    dsg: o => `<p><b>Kurz gesagt:</b> Kein Konto, keine Werbung, keine Analyse- oder Tracking-Dienste. Name, Avatar, Einstellungen und Statistiken bleiben auf deinem Gerät.</p>
      <h3>Verantwortlich</h3><p>Verantwortlich ist der Anbieter laut Impressum.</p>${owner(o, 'de')}
      <h3>Auf deinem Gerät</h3><p>Gespeichert werden Spielername, Avatar, Begleiter, Spruch, Sprache, Darstellung, Ton, Abzeichen, Statistiken, Extras-Einstellungen, Rivalen-Bilanz und der letzte Spielraum. Das ist für das Spiel unbedingt nötig (§ 25 Abs. 2 TDDDG, Art. 6 Abs. 1 lit. b DSGVO). Löschen: App deinstallieren oder die Website-Daten im Browser entfernen. Vibration und „Bildschirm bleibt an“ laufen nur auf deinem Gerät. Das Siegerbild entsteht auf deinem Gerät und wird nur geteilt, wenn du selbst auf „Teilen“ tippst, über die App, die du dabei auswählst.</p>
      <h3>Online spielen</h3><p>Beim Online-Spiel gehen Spielername, Avatar, Begleiter, Spruch, gewählte Verzierungen (Rahmen, Brüll-Effekt, Stimme, Sieg-Animation), Spielzüge, Emojis und die App-Version an die Mitspieler, Ende-zu-Ende verschlüsselt. ${RELAY_URL
        ? 'Die Weiterleitung läuft über unseren Vermittlungsdienst bei Cloudflare, Inc. (USA) mit Vertrag zur Auftragsverarbeitung und Zertifizierung nach dem EU-U.S. Data Privacy Framework. Cloudflare sieht nur verschlüsselte Daten und Verbindungsdaten wie die IP-Adresse. Gespeicherte Raumnachrichten werden 12 Stunden nach der letzten Aktivität gelöscht.'
        : 'Die Weiterleitung läuft über die öffentlichen MQTT-Server von HiveMQ (Deutschland) und EMQX (Standort auch außerhalb der EU möglich). Sie sehen nur verschlüsselte Daten und Verbindungsdaten wie die IP-Adresse.'} Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO.</p>
      ${MATCH_URL ? '<h3>Online-Suche</h3><p>Bei der Suche nach fremden Mitspielern werden Spielart, Tischgröße, App-Version und ein zufälliger Name (zum Beispiel „Löwe 482“) an unseren Dienst bei Cloudflare übertragen. Fremde sehen nicht deinen Spielernamen, deinen Spruch oder den Namen deines Begleiters.</p>' : ''}
      <h3>Webversion und Stores</h3><p>Die Webversion liefert GitHub, Inc. (USA, Data Privacy Framework) aus; dabei fallen Zugriffsdaten wie die IP-Adresse an (Art. 6 Abs. 1 lit. f DSGVO). Download und Käufe in den Stores laufen über Apple bzw. Google nach deren Datenschutzbestimmungen; wir erhalten keine Zahlungsdaten.</p>
      <h3>Deine Rechte</h3><p>Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO) sowie Beschwerde bei einer Datenschutz-Aufsichtsbehörde, zum Beispiel bei der Sächsischen Datenschutz- und Transparenzbeauftragten. Für deine Rechte genügt eine E-Mail an die Adresse im Impressum. Kinder: Lionstar fragt weder Alter noch Kontaktdaten ab und hat keinen Freitext-Chat.</p><h3>Kontakt per E-Mail</h3><p>Wenn du uns schreibst, nutzen wir deine E-Mail-Adresse und Nachricht nur, um zu antworten (Art. 6 Abs. 1 lit. b oder f DSGVO), und löschen sie, wenn die Sache erledigt ist.</p>`,
    agb: o => `<p>Lionstar ist ein kostenloses Kartenspiel für 2 bis 5 Personen${o.name ? `, angeboten von ${esc(o.name)}` : ''}. Alle Spielmodi, Kartendecks und Extras sind in dieser Version kostenlos. Online-Funktionen nutzen Internet-Dienste; eine ständige Verfügbarkeit können wir nicht zusichern.</p>
      <h3>Spätere Käufe</h3><p>Eine spätere Version kann optionale Käufe anbieten (zum Beispiel „Lionstar Plus“ mit zusätzlichen Designs). Käufe laufen dann ausschließlich über Apple oder Google; es gelten deren Preise, Zahlungs- und Erstattungsregeln. Was du bis dahin kostenlos nutzt, nehmen wir dir nicht weg, ohne es vorher in der App anzukündigen.</p>
      <h3>Faires Spielen</h3><p>Bitte keine beleidigenden oder fremde Rechte verletzenden Namen und Sprüche, keine Manipulation des Spiels und keine Belästigung. Verstöße kannst du uns melden; wir dürfen Inhalte entfernen und Spieler vom Online-Spiel ausschließen.</p>
      <h3>Rechte</h3><p>Spiel, Grafiken, Klänge, Texte und der Name „Lionstar“ sind geschützt. Die private Nutzung ist erlaubt.</p>
      <h3>Haftung</h3><p>Wir haften unbeschränkt bei Vorsatz, grober Fahrlässigkeit, Verletzung von Leben, Körper oder Gesundheit und nach dem Produkthaftungsgesetz; bei leichter Fahrlässigkeit nur für wesentliche Pflichten und begrenzt auf den vorhersehbaren Schaden. Es gilt deutsches Recht; zwingender Verbraucherschutz deines Wohnsitzlandes bleibt unberührt. Im App Store gilt zusätzlich die Standard-Lizenzvereinbarung von Apple.</p>`,
    lic: 'Lionstar nutzt diese freien Bausteine:',
  },
  en: {
    tabs: { about: 'About', imp: 'Legal notice', dsg: 'Privacy', agb: 'Terms', lic: 'Licenses' },
    about: v => `<p><b>Lionstar</b> is a card game for 2 to 5 players: play low, roar loud. Made in Germany.</p>
      <ul><li>No account, no ads, no tracking</li><li>Your name, profile and statistics stay on your device</li><li>Online games are end-to-end encrypted</li></ul>
      <p class="muted ver">Version ${esc(v)}</p>`,
    show: 'Show provider and contact details',
    later: 'Details will follow before the store launch.',
    imp: o => `<h3>Report something</h3><p>Found a bug, have an idea or a problem with other players? Write to us using the contact details below. We answer as soon as we can.</p>
      <h3>Consumer dispute resolution</h3><p>We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board.</p>
      ${owner(o, 'en')}`,
    dsg: o => `<p><b>In short:</b> No account, no ads, no analytics or tracking. Your name, avatar, settings and statistics stay on your device.</p>
      <h3>Controller</h3><p>The controller is the provider named in the legal notice.</p>${owner(o, 'en')}
      <h3>On your device</h3><p>Lionstar stores your player name, avatar, companion, motto, language, display and sound settings, badges, statistics, extras settings, rival record and your last game room. This is strictly necessary for the game (§ 25 (2) TDDDG, Art. 6 (1)(b) GDPR). To delete it, uninstall the app or clear the website data in your browser. Vibration and keeping the screen on happen only on your device. The winner picture is created on your device and is only shared when you tap “Share” yourself, through the app you choose.</p>
      <h3>Playing online</h3><p>When you play online, your player name, avatar, companion, motto, chosen decorations (frame, roar effect, voice, victory animation), moves, emojis and app version are sent to the other players, end-to-end encrypted. ${RELAY_URL
        ? 'Messages are relayed by our own service at Cloudflare, Inc. (USA), under a data processing agreement and certified under the EU-U.S. Data Privacy Framework. Cloudflare only sees encrypted data and connection data such as your IP address. Stored room messages are deleted 12 hours after the last activity.'
        : 'Messages are relayed by the public MQTT servers of HiveMQ (Germany) and EMQX (possibly outside the EU). They only see encrypted data and connection data such as your IP address.'} Legal basis: Art. 6 (1)(b) GDPR.</p>
      ${MATCH_URL ? '<h3>Online matchmaking</h3><p>When you look for players you don’t know, the game mode, table size, app version and a random name (for example “Lion 482”) are sent to our service at Cloudflare. Strangers never see your player name, motto or companion name.</p>' : ''}
      <h3>Web version and stores</h3><p>The web version is delivered by GitHub, Inc. (USA, Data Privacy Framework), which processes access data such as your IP address (Art. 6 (1)(f) GDPR). Downloads and purchases in the stores are handled by Apple or Google under their privacy policies; we never receive payment data.</p>
      <h3>Your rights</h3><p>Access, rectification, erasure, restriction, data portability and objection (Art. 15–21 GDPR), and the right to complain to a data protection authority, for example the Saxon Data Protection and Transparency Commissioner. To use your rights, just email the address in the imprint. Children: Lionstar never asks for age or contact details and has no free-text chat.</p><h3>Contact by email</h3><p>If you write to us, we use your email address and message only to reply (Art. 6(1)(b) or (f) GDPR) and delete them once the matter is closed.</p>`,
    agb: o => `<p>Lionstar is a free card game for 2 to 5 players${o.name ? `, provided by ${esc(o.name)}` : ''}. All game modes, card decks and extras are free in this version. Online features rely on internet services; we cannot guarantee they are always available.</p>
      <h3>Later purchases</h3><p>A later version may offer optional purchases (for example “Lionstar Plus” with extra designs). Purchases will then run exclusively through Apple or Google, under their prices, payment and refund rules. We will not take away anything you use for free until then without announcing it in the app first.</p>
      <h3>Fair play</h3><p>No offensive names or mottos, nothing that infringes others’ rights, no cheating and no harassment. You can report violations to us; we may remove content and exclude players from online play.</p>
      <h3>Rights</h3><p>The game, artwork, sounds, texts and the name “Lionstar” are protected. Private use is allowed.</p>
      <h3>Liability</h3><p>We are fully liable for intent, gross negligence, injury to life, body or health and under product liability law; for slight negligence only for essential obligations and limited to foreseeable damage. German law applies; mandatory consumer protection of your country of residence remains unaffected. In the App Store, Apple’s standard license agreement also applies.</p>`,
    lic: 'Lionstar uses these open-source components:',
  },
};
// Anbieterangaben (§ 5 DDG) nicht ganz oben, sondern mit einem Tipp aufklappbar (zwei Klicks von jeder Seite)
function owner(o, lang) {
  const de = lang === 'de', t = L[lang] || L.en;
  const body = o.name ? `${esc(o.name)}<br>${esc(o.street)}<br>${esc(o.city)}<br>${de ? 'Deutschland' : 'Germany'}` : t.later;
  const contact = `${o.email ? `${de ? 'E-Mail' : 'Email'}: <a href="mailto:${esc(o.email)}?subject=Lionstar">${esc(o.email)}</a>` : ''}${o.phone ? `${o.email ? '<br>' : ''}${de ? 'Telefon' : 'Phone'}: ${esc(o.phone)}` : ''}`;
  return `<details class="owner" open><summary>📇 ${t.show}</summary><h3>${de ? 'Angaben gemäß § 5 DDG' : 'Provider (§ 5 DDG, Germany)'}</h3><p>${body}</p>${contact ? `<h3>${de ? 'Kontakt' : 'Contact'}</h3><p>${contact}</p>` : ''}</details>`;
}
const VERSION = (import.meta.url.match(/[?&]v=(\d+)/) || [])[1] || '–';
const LIBS = [
  ['MQTT.js', 'MIT', 'https://github.com/mqttjs/MQTT.js'],
  ['QR Code Generator (Kazuhiko Arase)', 'MIT', 'https://github.com/kazuhikoarase/qrcode-generator'],
  ['Paper Shaders (Paper Design)', 'Apache 2.0', 'https://github.com/paper-design/shaders'],
  ['Lion roar „Lion loud.mp3“ (Bidone, Freesound)', 'CC0', 'https://freesound.org/people/Bidone/sounds/69570/'],
  ['Cinzel (Natanael Gama)', 'SIL OFL 1.1', 'https://github.com/NDISCOVER/Cinzel'],
  ['Fredoka (Milena Brandão)', 'SIL OFL 1.1', 'https://github.com/hafontia-zz/Fredoka'],
  ['Nunito (Vernon Adams)', 'SIL OFL 1.1', 'https://github.com/googlefonts/nunito'],
  ['Lion Head, 3D-Modell der Kartendecks und der Themen Obsidian und Neon-City (Poly Haven)', 'CC0', 'https://polyhaven.com/a/lion_head'],
  ['Schriften der Themen: Sora (Jonathan Barnbrook, Julián Moncada)', 'SIL OFL 1.1', 'https://github.com/sora-xor/sora-font'],
  ['Chakra Petch (Cadson Demak)', 'SIL OFL 1.1', 'https://github.com/cadsondemak/Chakra-Petch'],
  ['Michroma (Vernon Adams)', 'SIL OFL 1.1', 'https://github.com/googlefonts/Michroma-font'],
  ['Syncopate (Astigmatic)', 'Apache 2.0', 'https://fonts.google.com/specimen/Syncopate'],
  ['Pinhead, Tiersilhouetten auf den Karten', 'CC0', 'https://github.com/waysidemapping/pinhead'],
  ['Schriften auf den Karten: Outfit', 'SIL OFL 1.1', 'https://github.com/Outfitio/Outfit-Fonts'],
  ['Bodoni Moda (Owen Earl)', 'SIL OFL 1.1', 'https://github.com/indestructible-type/Bodoni'],
  ['Exo 2 (Natanael Gama)', 'SIL OFL 1.1', 'https://github.com/NDISCOVER/Exo-2.0'],
  ['Yeseva One (Jovanny Lemonad)', 'SIL OFL 1.1', 'https://fonts.google.com/specimen/Yeseva+One'],
  ['Capacitor (App-Hülle)', 'MIT', 'https://github.com/ionic-team/capacitor'],
  ['Capawesome Haptics (Robin Genz)', 'MIT', 'https://github.com/capawesome-team/capacitor-plugins'],
  ['Symbole von game-icons.net (Lorc, Delapouite)', 'CC BY 3.0', 'https://game-icons.net'],
  ['Keep Awake (Capacitor Community)', 'MIT', 'https://github.com/capacitor-community/keep-awake'],
];

export function legalHTML(lang, tab = 'imp') {
  const t = L[lang] || L.en, o = OWNER || {};
  const body = tab === 'lic'
    ? `<p>${t.lic}</p><ul>${LIBS.map(([n, l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a> · ${l}</li>`).join('')}</ul><p class="muted">Lionstar © ${new Date().getFullYear()}${o.name ? ' ' + esc(o.name) : ''}</p>`
    : ['imp', 'dsg', 'agb'].includes(tab) ? t[tab](o) : t.about(VERSION);
  return `<div class="ltabs">${Object.entries(t.tabs).map(([k, n]) => `<button class="sec small ${k === tab ? 'on' : ''}" data-ltab="${k}">${n}</button>`).join('')}</div><div class="legal">${body}</div>`;
}
