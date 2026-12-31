// Build 3: schaltet unter iOS 26 den „Scroll-Kanten-Effekt“ der WebView ab. iOS legt sonst unter der Statusleiste / Dynamic Island
// eine weiche Unschärfe über die App, die die oberste Leiste („Nacht 2 von 5“, Startseiten-Knöpfe, Fensterkante) verschwimmen lässt.
// Läuft bei `npm run ios` mit; trägt einmalig ein paar Zeilen in ios/App/App/AppDelegate.swift ein (erkennbar an MARKE).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const F = 'ios/App/App/AppDelegate.swift', MARKE = '// Lionstar: Kanten-Unschärfe aus';
if (!existsSync(F)) { console.log('ios-fix: ' + F + ' fehlt (noch kein iOS-Projekt) – übersprungen'); process.exit(0); }

// Build 5: Einladungs-Links lionstar://join?r=CODE öffnen die App direkt im richtigen Raum (Info.plist: eigenes URL-Schema)
const PL = 'ios/App/App/Info.plist';
if (existsSync(PL)) {
  let pl = readFileSync(PL, 'utf8');
  if (pl.includes('<string>lionstar</string>')) console.log('ios-fix: URL-Schema lionstar schon eingetragen');
  else {
    const entry = '\t<key>CFBundleURLTypes</key>\n\t<array>\n\t\t<dict>\n\t\t\t<key>CFBundleURLName</key>\n\t\t\t<string>de.goldenclawgames.lionstar</string>\n\t\t\t<key>CFBundleURLSchemes</key>\n\t\t\t<array>\n\t\t\t\t<string>lionstar</string>\n\t\t\t</array>\n\t\t</dict>\n\t</array>\n';
    if (pl.includes('<key>CFBundleURLTypes</key>')) pl = pl.replace(/(<key>CFBundleURLTypes<\/key>\s*<array>\s*)/, '$1<dict><key>CFBundleURLName</key><string>de.goldenclawgames.lionstar</string><key>CFBundleURLSchemes</key><array><string>lionstar</string></array></dict>\n');
    else pl = pl.replace(/<dict>\n/, '<dict>\n' + entry);
    writeFileSync(PL, pl); console.log('ios-fix: URL-Schema lionstar eingetragen');
  }
}

let s = readFileSync(F, 'utf8');
if (s.includes(MARKE)) { console.log('ios-fix: schon eingetragen'); process.exit(0); }
const helper = `
    ${MARKE} (iOS 26 legt sonst eine Unschärfe unter die Statusleiste über die App).
    // Sucht die Capacitor-WebView in allen Fenstern (klappt mit der SwiftUI- und der Storyboard-Vorlage) und blendet die Kanten-Effekte aus.
    func lionstarEdges() {
        func find(_ vc: UIViewController?) -> CAPBridgeViewController? {
            guard let vc = vc else { return nil }
            if let b = vc as? CAPBridgeViewController { return b }
            for c in vc.children { if let b = find(c) { return b } }
            return find(vc.presentedViewController)
        }
        for scene in UIApplication.shared.connectedScenes {
            guard let ws = scene as? UIWindowScene else { continue }
            for w in ws.windows {
                guard let sv = find(w.rootViewController)?.webView?.scrollView else { continue }
                if #available(iOS 26.0, *) {
                    sv.topEdgeEffect.isHidden = true
                    sv.bottomEdgeEffect.isHidden = true
                }
            }
        }
    }
`;
const hook = `        for n in [UIWindow.didBecomeKeyNotification, UIApplication.didBecomeActiveNotification] { NotificationCenter.default.addObserver(forName: n, object: nil, queue: .main) { _ in DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { self.lionstarEdges() } } } ${MARKE}\n`;
const m = s.match(/class AppDelegate[^{]*\{\n/);
if (!m || !/didFinishLaunchingWithOptions[^{]*\{\n/.test(s)) { console.log('ios-fix: AppDelegate hat eine unbekannte Form – bitte im Mac-Thread von Hand eintragen'); process.exit(1); }
s = s.replace(m[0], m[0] + helper);
s = s.replace(/(didFinishLaunchingWithOptions[^{]*\{\n)/, '$1' + hook);
if (!/import Capacitor/.test(s)) s = s.replace(/import UIKit\n/, 'import UIKit\nimport Capacitor\n');
writeFileSync(F, s);
console.log('ios-fix: eingetragen (' + (s.split(MARKE).length - 1) + ' Stellen)');
