import UIKit
import WebKit
import Capacitor
import AVFoundation
import os

/// CASH CAR — le contrôleur de l'app (posé par SceneDelegate à la place de CAPBridgeViewController).
/// Le jeu web occupe tout l'écran : barre d'état cachée (Info.plist UIStatusBarHidden + les plugins StatusBar et SystemBars),
/// indicateur d'accueil qui s'efface (SystemBars), gestes du bord de l'écran différés (les pouces jouent près des bords :
/// le volant en bas à gauche, la NITRO en bas à droite), ni défilement, ni rebond, ni zoom.
class JeuViewController: CAPBridgeViewController {

    /// (2026-11-12, ios-ultime vague 3.1) LE MODÈLE AVANT LE JEU. `window.__ccAppareil` n'arrivait qu'APRÈS le chargement (GardeThermique, par evaluateJavaScript) : trop tard pour le palier de
    /// qualité, que le jeu calcule au tout début de son script. Un script posé AU DÉBUT DU DOCUMENT donne le modèle exact (« iPhone14,2 ») et l'état d'économie d'énergie avant la première ligne du jeu.
    /// Rien ne sort du téléphone.
    override func webViewConfiguration(for instanceConfiguration: InstanceConfiguration) -> WKWebViewConfiguration {
        ChronoLancement.note(&ChronoLancement.web) // la vue web va être créée (CAPBridgeViewController.loadView)
        return super.webViewConfiguration(for: instanceConfiguration)
    }

    /// (2026-11-13, Sacha : « ça marche pas », boîte : `lancement : pas de lecture native`) LE SCRIPT DU DÉBUT DE DOCUMENT N'ARRIVAIT JAMAIS : Capacitor remplace le contrôleur de contenu de la
    /// configuration par le sien juste après `webViewConfiguration(for:)` (CAPBridgeViewController.prepareWebView : `webConfig.userContentController = delegationHandler.contentController`) —
    /// tout script ajouté là était jeté. Il se pose donc ICI, sur le contrôleur que la vue web utilise vraiment, avant que la page ne charge (capacitorDidLoad précède viewDidLoad).
    private func poseScriptDebut() {
        let eco = ProcessInfo.processInfo.isLowPowerModeEnabled ? 1 : 0
        // (2026-11-13, ios-fond) LE BANC DE CHALEUR : en build Debug, la variable CC_QS du lancement (`devicectl … launch -e '{"CC_QS":"&chaleur=course"}'`) ajoute des interrupteurs à la page
        // (natif.js) et garde l'écran allumé. Une app de l'App Store n'a pas ce code.
        var banc = ""
        #if DEBUG
        if let q = ProcessInfo.processInfo.environment["CC_QS"], !q.isEmpty, q.range(of: "^[&A-Za-z0-9=._,-]+$", options: .regularExpression) != nil {
            banc = "window.__ccQSsup='\(q)';"
            UIApplication.shared.isIdleTimerDisabled = true
            if let c = bridge?.webView?.configuration.userContentController { // (17/11) le battement du banc (voir BancBattement)
                c.removeScriptMessageHandler(forName: BancBattement.nom)
                c.add(BancBattement.partage, name: BancBattement.nom)
                BancBattement.partage.demarre(q)
            }
        }
        #endif
        ChronoLancement.note(&ChronoLancement.prete) // la vue web existe, la page n'a pas encore commencé
        ChronoLancement.compte(bridge?.webView?.configuration.userContentController) // le numéro de la page dans ce processus (rien en Release)
        let source = ChronoLancement.source() + "window.__ccAppareil='\(GardeThermique.modele)';window.__ccEco=\(eco);window.__ccAutreSon=\(GardeThermique.autreSon ? 1 : 0);window.__ccAutreSonLu='\(GardeThermique.lancement)';" + banc
        bridge?.webView?.configuration.userContentController.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // (2026-11-16, qualité · haptique) le pont du TAPTIC PRÉPARÉ (voir HaptiqueNatif), sur le même contrôleur de contenu, pour la vie de la vue
        if let c = bridge?.webView?.configuration.userContentController {
            c.removeScriptMessageHandler(forName: HaptiqueNatif.nom) // jamais deux fois le même nom (WebKit lève une exception)
            c.add(HaptiqueNatif.partage, name: HaptiqueNatif.nom)
            // (2026-11-17, lot qualité MESURE-RAFALES) la sonde native des rafales : posée toujours, elle ne fait RIEN tant que natif.js ne dit pas « go » (app de mesure `perfrec=2`)
            c.removeScriptMessageHandler(forName: SondeNatif.nom)
            c.add(SondeNatif.partage, name: SondeNatif.nom)
            SondeNatif.partage.attache(bridge?.webView)
        }
    }

    override func capacitorDidLoad() {
        poseScriptDebut()
        // Aucun lien ne sort de l'app (le jeu n'en a pas : c'est la garantie).
        bridge?.registerPluginInstance(GardeNavigation())
        bridge?.registerPluginInstance(SerpentNatif()) // le serpent de chargement, dessiné par iOS (voir SerpentNatif)

        // Les achats intégrés (StoreKit 2) : le plugin « Achats » que natif/achats.js appelle (voir Achats.swift).
        bridge?.registerPluginInstance(Achats())

        // Le son sort par les haut-parleurs, jamais par l'écouteur du haut (voir GardeHautParleur).
        GardeHautParleur.partage.demarre(bridge?.webView)

        // L'état thermique réel du téléphone, dit au jeu (voir GardeThermique).
        GardeThermique.partage.demarre(bridge?.webView)

        // La vue web morte et jamais relancée (voir GardeVue).
        GardeVue.partage.demarre(bridge?.webView)

        if let defile = webView?.scrollView {
            defile.isScrollEnabled = false
            defile.bounces = false
            defile.alwaysBounceVertical = false
            defile.alwaysBounceHorizontal = false
            defile.minimumZoomScale = 1
            defile.maximumZoomScale = 1
            defile.pinchGestureRecognizer?.isEnabled = false
            defile.contentInsetAdjustmentBehavior = .never // les marges de l'encoche, c'est la page qui les lit (env(safe-area-inset-*))

            defile.backgroundColor = .black
            defile.showsVerticalScrollIndicator = false
            defile.showsHorizontalScrollIndicator = false
        }
        // UNE VUE WEB OPAQUE (2026-11-08, Perf 3 / P4) : une WKWebView transparente oblige le compositeur à mélanger toute la page avec ce qu'il y a
        // derrière à chaque image. Capacitor la rend transparente (isOpaque=false) pendant le premier chargement puis remet l'état d'avant (WebViewDelegationHandler) :
        // on la pose opaque dès le départ, noire dessous (elle ne montre jamais autre chose que le jeu), et on le réaffirme une fois le jeu chargé.
        if let vue = webView {
            vue.isOpaque = true
            vue.backgroundColor = .black
            vue.underPageBackgroundColor = .black
            view.backgroundColor = .black
            DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak vue] in
                guard let vue = vue else { return }
                if !vue.isOpaque { CAPLog.print("⚡️  [natif] vue web redevenue transparente, remise opaque") }
                vue.isOpaque = true
            }
        }
        #if DEBUG
        // (2026-11-07, passe 3) BUILDS DE DEV SEULEMENT : la page est inspectable (Safari › Développement, ou pymobiledevice3 webinspector) — jamais dans une édition Release/App Store.
        if #available(iOS 16.4, *) { webView?.isInspectable = true }
        #endif
    }

    // L'INDICATEUR D'ACCUEIL QUI S'EFFACE (2026-11-05, Opus : jury IOS-21 ; corrigé le 2026-11-08) : sous Capacitor 8 le plugin SystemBars est
    // intégré (le bloc SystemBars de capacitor.config.json, `hidden: true`, est lu) et il déclare lui-même `prefersHomeIndicatorAutoHidden`
    // sur CAPBridgeViewController (public, pas `open`) : la redéfinir ici ne COMPILE plus avec Capacitor 8.5.3. On ne la redéfinit donc pas.
    // À vérifier sur l'appareil : l'indicateur doit rester effacé (il revient au premier toucher du bas de l'écran, règle d'iOS).
    // ===== LE PIVOT SANS BORDS NOIRS (2026-11-13, Sacha : « je veux pas voir les bords noirs quand on tourne l'écran, ça doit être le plan étendu de
    // l'image ; il y a un léger freeze, il faut que ce soit ultra smooth ») =====
    // Pendant la rotation, iOS fait pivoter la vue : ses coins découvrent le fond noir de la fenêtre, et la page se retaille en plein mouvement (le « freeze »).
    // On pose donc, AU-DESSUS de la vue web, une photo de l'écran d'avant, tenue droite (l'inverse de la rotation d'iOS) : (1) la même photo, agrandie pour
    // couvrir la diagonale et floutée, remplit les coins — l'image se prolonge, plus de noir ; (2) la photo nette cache la page pendant qu'elle se retaille ;
    // (3) le tout se fond vers le jeu à sa nouvelle taille pendant la rotation. Rien ne change dans la page. Sans photo possible : la rotation d'iOS, telle quelle.
    // (essai comparatif du 13/11 : `OTHER_SWIFT_FLAGS=-DSANS_PIVOT` compile l'app sans ce pivot natif)
    #if !SANS_PIVOT
    // (2026-11-13, session de fond) LE PIVOT REFAIT APRÈS LA RÉGRESSION DU BUILD 90. Mesuré dans les vols : avec la 1re version, dès la première rotation le jeu ne recevait plus
    // que ~33 rappels d'écran par seconde au lieu de 60 (23 i/s) ; sans le pivot natif (build 95), 59. Ce qui pouvait rester ou coûter a été retiré :
    //  · plus de UIVisualEffectView (un flou vivant au-dessus de la toile 3D fait retravailler le compositeur à chaque image, et Apple déconseille d'en animer l'alpha) :
    //    les coins sont remplis par la photo agrandie, un peu assombrie ;
    //  · un FILET retire la boîte et rétablit `clipsToBounds` 0,9 s après, que l'animation ait tourné ou non (`animate(alongsideTransition:)` rend false sans rien appeler
    //    quand la transition n'est pas animée — la boîte restait alors sur la vue web pour toujours) ;
    //  · une seule boîte à la fois (deux rotations d'affilée n'en empilent pas) ;
    //  · le nombre de vues posées sur la vue web est écrit dans la boîte noire 2 s après chaque rotation (genre « pivot ») : 0 boîte attendue.
    private var boitePivot: UIView?
    private var clipAvantPivot = false
    private func otePivot() {
        guard let b = boitePivot else { return }
        boitePivot = nil
        b.layer.removeAllAnimations()
        b.subviews.forEach { $0.layer.removeAllAnimations(); $0.removeFromSuperview() }
        b.removeFromSuperview()
        view.clipsToBounds = clipAvantPivot
    }
    override func viewWillTransition(to size: CGSize, with coordinator: UIViewControllerTransitionCoordinator) {
        super.viewWillTransition(to: size, with: coordinator)
        otePivot()
        let avant = view.bounds.size
        guard avant.width > 1, avant.height > 1, abs(avant.width - size.width) > 1,
              let nette = view.snapshotView(afterScreenUpdates: false),
              let large = view.snapshotView(afterScreenUpdates: false) else { return }
        let boite = UIView(frame: CGRect(origin: .zero, size: avant))
        boite.isUserInteractionEnabled = false
        boite.clipsToBounds = false
        let diag = (avant.width * avant.width + avant.height * avant.height).squareRoot()
        let k = diag / min(avant.width, avant.height) * 1.04
        large.frame = boite.bounds
        large.transform = CGAffineTransform(scaleX: k, y: k)
        let ombre = UIView(frame: boite.bounds)          // les coins : la photo agrandie, assombrie (pas de flou vivant)
        ombre.backgroundColor = UIColor(white: 0, alpha: 0.45)
        ombre.transform = large.transform
        nette.frame = boite.bounds
        boite.addSubview(large); boite.addSubview(ombre); boite.addSubview(nette)
        clipAvantPivot = view.clipsToBounds
        view.clipsToBounds = false
        view.addSubview(boite)
        boitePivot = boite
        boite.center = CGPoint(x: avant.width / 2, y: avant.height / 2)
        let queued = coordinator.animate(alongsideTransition: { ctx in
            boite.center = CGPoint(x: size.width / 2, y: size.height / 2)
            boite.transform = ctx.targetTransform.inverted()   // la photo reste droite pendant que la vue pivote
            UIView.animateKeyframes(withDuration: ctx.transitionDuration, delay: 0, options: [], animations: {
                UIView.addKeyframe(withRelativeStartTime: 0.35, relativeDuration: 0.65) { nette.alpha = 0 }
                UIView.addKeyframe(withRelativeStartTime: 0.6, relativeDuration: 0.4) { large.alpha = 0; ombre.alpha = 0 }
            }, completion: nil)
        }, completion: { [weak self, weak boite] _ in
            if let s = self, s.boitePivot === boite { s.otePivot() }
        })
        if !queued { otePivot() }                           // transition non animée : rien ne tournera, on ne laisse rien
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.9) { [weak self, weak boite] in   // le filet
            if let s = self, let b = boite, s.boitePivot === b { s.otePivot() }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) { [weak self] in
            guard let s = self else { return }
            let n = s.view.subviews.count, reste = s.boitePivot == nil ? 0 : 1
            s.bridge?.webView?.evaluateJavaScript("try{window.__ccNote&&window.__ccNote('pivot','rotation : \(n) vue(s) sur la vue web, boîte restante \(reste), animée \(queued ? 1 : 0)');}catch(e){}", completionHandler: nil)
        }
    }
    #endif

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        SerpentVue.partage.montre(sur: view.window) // dès que l'écran existe : le serpent tourne pendant que la page lit son script
        // (2026-11-15, lot natif) l'instant où le serpent natif est à l'écran. Le script du début est déjà posé (capacitorDidLoad passe avant) : l'instant part
        // donc par deux chemins — un 2e script de début (si le document n'a pas commencé, et pour les rechargements) et une évaluation (s'il a commencé).
        #if DEBUG // build de mesure seulement (voir ChronoLancement)
        if ChronoLancement.vue == 0 {
            ChronoLancement.note(&ChronoLancement.vue)
            let js = "try{(window.__ccNatifT=window.__ccNatifT||{}).vue=\(Int64(ChronoLancement.vue));}catch(e){}"
            bridge?.webView?.configuration.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
            bridge?.webView?.evaluateJavaScript(js, completionHandler: nil)
        }
        #endif
    }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
}

/// LE TAPTIC PRÉPARÉ (2026-11-16, qualité · haptique, Sacha : « quand on vient de lancer la boutique et qu'on défile les voitures il n'y a pas les vibrations du scroll au début »).
/// Le plugin Haptics de Capacitor crée un `UIImpactFeedbackGenerator` NEUF à chaque impact, sans `prepare()`, et le relâche aussitôt : le moteur Taptic part froid à chaque
/// tic, et les premiers tics d'un défilement se perdent. Ici trois générateurs (léger, moyen, lourd) vivent autant que l'app ; chaque impact est suivi de `prepare()` (le moteur
/// reste prêt quelques secondes). La page (code/son/curseurs.js, `hap` et `hapPrepare`) envoie par `window.webkit.messageHandlers.ccHaptique.postMessage` :
/// 'l' / 'm' / 'h' = un impact léger / moyen / lourd (les mêmes forces qu'avec le plugin) ; 'p' = préparer les trois (ouverture de la boutique, doigt posé, puis chaque seconde).
/// Le fil principal seulement (WebKit y livre les messages). Rien ne sort du téléphone. `?sans=happrepare` (la page) repasse par le plugin, comme avant.
final class HaptiqueNatif: NSObject, WKScriptMessageHandler {
    static let partage = HaptiqueNatif()
    static let nom = "ccHaptique"
    private lazy var leger = UIImpactFeedbackGenerator(style: .light)
    private lazy var moyen = UIImpactFeedbackGenerator(style: .medium)
    private lazy var lourd = UIImpactFeedbackGenerator(style: .heavy)

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let m = message.body as? String else { return }
        switch m {
        case "l": frappe(leger)
        case "m": frappe(moyen)
        case "h": frappe(lourd)
        case "p": leger.prepare(); moyen.prepare(); lourd.prepare()
        default: break
        }
    }

    private func frappe(_ g: UIImpactFeedbackGenerator) {
        g.impactOccurred()
        g.prepare() // le prochain tic trouve le moteur prêt
    }
}

/// La garde de navigation : toute page qui n'est pas celle de l'app (http, https, mailto, tel, App Store…)
/// est refusée, au lieu d'ouvrir Safari ou une autre app. Seuls le jeu (capacitor://localhost) et les
/// adresses internes du moteur web (about:, blob:, data:) passent.
@objc(GardeNavigation)
class GardeNavigation: CAPPlugin, CAPBridgedPlugin {
    let identifier = "GardeNavigation"
    let jsName = "GardeNavigation"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "veille", returnType: CAPPluginReturnPromise),
    ]

    /// (2026-11-13, finition · l'écran qui se verrouille, IOS-05) LA VEILLE PENDANT LA COURSE : le verrou d'écran de la page (navigator.wakeLock) n'est pas sûr dans la vue web ;
    /// en mode INCLINAISON ou le pouce immobile, aucun toucher ne relançait le minuteur d'iOS et l'écran se verrouillait en pleine course. La page (init.js : wakeAsk / wakeLache)
    /// demande ici `veille({on:true})` au départ d'une course et `veille({on:false})` à la fin. Le banc de chaleur (Debug, CC_QS) garde son écran allumé : on n'y touche pas.
    @objc func veille(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? false
        DispatchQueue.main.async {
            #if DEBUG
            if let q = ProcessInfo.processInfo.environment["CC_QS"], !q.isEmpty { call.resolve(); return }
            #endif
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve()
        }
    }

    override func shouldOverrideLoad(_ navigationAction: WKNavigationAction) -> NSNumber? {
        guard let url = navigationAction.request.url else { return nil }
        switch (url.scheme ?? "").lowercased() {
        case "capacitor", "about", "blob", "data":
            return nil // le jeu lui-même : Capacitor décide comme d'habitude
        default:
            CAPLog.print("⚡️  [natif] navigation bloquée (on reste dans l'app) : \(url.absoluteString)")
            return true
        }
    }
}

/// LA GARDE DES HAUT-PARLEURS (2026-11-05, Léo : « dans l'app le son ne sort que du haut du téléphone, il faut que ça sorte en stéréo »).
/// Le moteur web (WebKit) règle lui-même la session audio de l'app selon ce que le jeu joue (navigator.audioSession : 'playback'
/// quand la musique joue, 'ambient' sinon, pour laisser vivre le Spotify du joueur). Il lui arrive de la passer en « lecture et
/// enregistrement » : l'iPhone envoie alors TOUT le son dans l'écouteur du haut, celui des appels — un seul côté, petit et faible.
/// La garde ne choisit pas la catégorie (le jeu garde la main sur 'ambient' / 'playback') : elle regarde seulement où sort le son,
/// au lancement, à chaque retour dans l'app, à chaque changement de sortie ou de catégorie, et si c'est l'écouteur du haut alors
/// qu'aucun casque n'est branché, elle renvoie le son vers les haut-parleurs — les deux, en stéréo. Casque, AirPods, voiture : rien ne change.
final class GardeHautParleur {
    static let partage = GardeHautParleur()
    private var lance = false
    private weak var vue: WKWebView?

    // (2026-11-12, SON-CYCLE) dit un événement à la page (window) : `ccActif` à la fin d'un appel / de Siri / d'une alarme (natif.js relance le contexte audio sans attendre un toucher),
    // `ccSortieSon` quand la sortie (Bluetooth, casque) disparaît (mobile-tactile.js : pause de la course, le son ne repart pas d'un coup dans le haut-parleur du téléphone).
    private func dit(_ nom: String) {
        vue?.evaluateJavaScript("window.dispatchEvent(new Event('\(nom)'));", completionHandler: nil)
    }

    func demarre(_ vue: WKWebView?) {
        self.vue = vue
        guard !lance else { return }
        lance = true
        let centre = NotificationCenter.default
        let s = AVAudioSession.sharedInstance()
        centre.addObserver(forName: AVAudioSession.routeChangeNotification, object: s, queue: .main) { [weak self] n in
            self?.verifie()
            if let r = n.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt,
               AVAudioSession.RouteChangeReason(rawValue: r) == .oldDeviceUnavailable { self?.dit("ccSortieSon") }
        }
        centre.addObserver(forName: AVAudioSession.interruptionNotification, object: s, queue: .main) { [weak self] n in
            self?.verifie()
            if let r = n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
               AVAudioSession.InterruptionType(rawValue: r) == .ended { self?.dit("ccActif") }
        }
        centre.addObserver(forName: AVAudioSession.mediaServicesWereResetNotification, object: s, queue: .main) { [weak self] _ in self?.verifie() }
        centre.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in self?.verifie() }
        verifie()
        // WebKit change la catégorie sans toujours changer de sortie : un coup d'œil de plus toutes les 2 s (lire la sortie ne coûte rien).
        // (Perf 3 / P4) tolérance d'une seconde : iOS regroupe ce réveil avec d'autres au lieu de réveiller le processeur à heure fixe.
        let t = Timer.scheduledTimer(withTimeInterval: 2, repeats: true) { [weak self] _ in self?.verifie() }
        t.tolerance = 1
    }

    private func verifie() {
        let s = AVAudioSession.sharedInstance()
        let sorties = s.currentRoute.outputs
        guard sorties.contains(where: { $0.portType == .builtInReceiver }) else { return }
        do {
            try s.overrideOutputAudioPort(.speaker)
            CAPLog.print("⚡️  [natif] son renvoyé de l'écouteur vers les haut-parleurs (catégorie \(s.category.rawValue))")
        } catch {
            CAPLog.print("⚡️  [natif] haut-parleurs refusés : \(error.localizedDescription)")
        }
    }
}

/// LE CHRONO DU LANCEMENT (2026-11-15, lot natif) : la tranche jamais écrite « toucher l'icône → début de la page ». Cinq instants en millisecondes
/// d'horloge murale (la même horloge que `performance.timeOrigin` de la page) : le début du PROCESSUS (lu au noyau, sysctl sur notre propre pid : ce
/// qu'on a de plus près du toucher de l'icône), `didFinishLaunching` (AppDelegate), la vue web (juste avant sa création, puis prête) et `viewDidAppear`
/// (le serpent natif est à l'écran). Ils partent dans la page par le script du début (`window.__ccNatifT`) ; le jeu les écrit sur sa ligne `natif` de la
/// boîte noire (code/moteur/natif-lancement.js, `?sans=natiflancement` = pas de ligne). Lecture seule : rien ne change dans le lancement, rien ne sort du téléphone.
/// `prechauffe` : iOS peut créer le processus à l'avance, bien avant le toucher (variable ActivePrewarm) ; processus→vue ne veut alors rien dire, et la
/// ligne le signale.
/// `charge` : le numéro de la page dans ce processus, COMPTÉ ICI (CompteChargements : chaque document le demande à son début). 2 et plus = une page
/// rechargée ou relancée (GardeVue fait `v.load`, que la page voit comme une navigation ordinaire) : les instants ne sont plus ceux de cette page.
/// BUILD DE MESURE SEULEMENT (contrôle du 15/11) : tout est sous `#if DEBUG`. Le build de mesure (ios-ultime-mesures/compiler.sh) compile en
/// `-configuration Debug` ; une archive App Store est en Release : ni sysctl, ni injection, ni compteur — il n'en reste que des fonctions vides.
/// C'est la même borne que CC_QS (le banc de chaleur), ci-dessus.
#if DEBUG
enum ChronoLancement {
    static var lance: Double = 0, web: Double = 0, prete: Double = 0, vue: Double = 0
    static var chargements = 0
    static func note(_ t: inout Double) { if t == 0 { t = (Date().timeIntervalSince1970 * 1000).rounded() } }
    static let processus: Double = {
        var kp = kinfo_proc()
        var taille = MemoryLayout<kinfo_proc>.stride
        var mib: [Int32] = [CTL_KERN, KERN_PROC, KERN_PROC_PID, getpid()]
        guard sysctl(&mib, UInt32(mib.count), &kp, &taille, nil, 0) == 0, taille > 0 else { return 0 }
        let d = kp.kp_proc.p_un.__p_starttime
        return (Double(d.tv_sec) * 1000 + Double(d.tv_usec) / 1000).rounded()
    }()
    static func source() -> String {
        let pre = ProcessInfo.processInfo.environment["ActivePrewarm"] == "1" ? 1 : 0
        return "window.__ccNatifT={proc:\(Int64(processus)),lance:\(Int64(lance)),web:\(Int64(web)),prete:\(Int64(prete)),vue:\(Int64(vue)),prechauffe:\(pre)};"
            + "try{window.webkit.messageHandlers.ccChargements.postMessage(0).then(function(n){(window.__ccNatifT=window.__ccNatifT||{}).charge=n;});}catch(e){}"
    }
    /// Le compteur de pages : à poser sur le contrôleur de contenu que la vue web utilise vraiment (voir poseScriptDebut).
    static func compte(_ c: WKUserContentController?) { c?.addScriptMessageHandler(CompteChargements(), contentWorld: .page, name: "ccChargements") }
}
final class CompteChargements: NSObject, WKScriptMessageHandlerWithReply {
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame else { replyHandler(nil, nil); return }
        ChronoLancement.chargements += 1
        replyHandler(ChronoLancement.chargements, nil)
    }
}
#else
enum ChronoLancement {
    static var lance: Double = 0, web: Double = 0, prete: Double = 0
    static func note(_ t: inout Double) {}
    static func source() -> String { "" }
    static func compte(_ c: WKUserContentController?) {}
}
#endif

/// LE SERPENT DE CHARGEMENT, DESSINÉ PAR iOS (2026-11-06, Sacha : « enlève la latence du temps de chargement, le serpent doit toujours être super fluide »).
/// MESURÉ dans le simulateur iOS (WebKit/Metal, page de test, fil principal bloqué 6 s) : l'animation CSS `steps(48)` du serpent web se FIGE pendant que
/// la page calcule (WebKit la mène depuis le fil de la page, pas depuis le compositeur) ; or le chargement du jeu bloque ce fil par tranches de 0,3 à
/// 1,5 s (lecture du script, étapes de piste, garage, envois de textures). Ici le même sprite (2 496 × 52 px, 48 images de 52 px) est une animation
/// Core Animation à valeurs DISCRÈTES sur `contentsRect` : elle tourne dans le serveur de rendu d'iOS, hors du processus de la page, donc fluide quoi que
/// fasse le jeu. Même place que le serpent web (centré à 46 % de la hauteur, 104 pt), pixels nets (filtre « nearest »). La page cache son propre
/// serpent quand ce plugin existe (`#spCharge`, debut-corps.html) et l'éteint en fondu au moment où la boule de l'intro commence (`SerpentNatif.fondu`,
/// intro-161.js chCl) ; filet : retiré seul au bout de 120 s (45 s jusqu'au 14/12/2026), ou par `SerpentNatif.retire` (natif.js, cc:revele).
final class SerpentVue {
    static let partage = SerpentVue()
    private var vue: UIView?
    private var calque: CALayer?
    private var filet: DispatchWorkItem?
    private var fini = false
    private var abonne = false

    func montre(sur fenetre: UIWindow?) {
        guard !fini, vue == nil, let f = fenetre, let img = UIImage(named: "SerpentNatif")?.cgImage else { return }
        let cote: CGFloat = 104
        let v = UIView(frame: CGRect(x: 0, y: 0, width: cote, height: cote))
        v.center = CGPoint(x: f.bounds.midX, y: f.bounds.height * 0.46)
        v.autoresizingMask = [.flexibleLeftMargin, .flexibleRightMargin, .flexibleTopMargin, .flexibleBottomMargin]
        v.isUserInteractionEnabled = false
        v.backgroundColor = .clear
        let c = CALayer()
        c.frame = v.bounds
        c.contents = img
        c.contentsRect = CGRect(x: 0, y: 0, width: 1.0 / 48.0, height: 1)
        c.magnificationFilter = .nearest
        c.minificationFilter = .nearest
        c.contentsScale = UIScreen.main.scale
        v.layer.addSublayer(c)
        f.addSubview(v)
        vue = v
        calque = c
        lance()
        filet = DispatchWorkItem { [weak self] in self?.retire() }
        // (2026-12-14, demarrage-iphone-fable, lot 4 — audit P6) 45 s → 120 s. MESURÉ sur l'iPhone 13 Pro : la boule arrivait souvent APRÈS 45 s (55 à 80 s à froid) ; le serpent parti,
        // plus rien d'animé par iOS ne couvrait l'attente. La page le retire elle-même quand elle prend la suite (`fondu` au départ du film, `retire` à cc:revele) : ce filet ne sert
        // que si elle ne le fait jamais. ⚠ Écrit sans Mac : NON COMPILÉ, à vérifier au prochain build (une constante changée, rien d'autre).
        if let w = filet { DispatchQueue.main.asyncAfter(deadline: .now() + 120, execute: w) }
        if !abonne {
            abonne = true // Core Animation vide les animations quand l'app passe en arrière-plan : on la repose au retour
            NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in self?.lance() }
        }
    }

    private func lance() {
        guard let c = calque, c.animation(forKey: "serpent") == nil else { return }
        let a = CAKeyframeAnimation(keyPath: "contentsRect")
        a.values = (0..<48).map { NSValue(cgRect: CGRect(x: CGFloat($0) / 48.0, y: 0, width: 1.0 / 48.0, height: 1)) }
        a.calculationMode = .discrete
        a.duration = 0.8
        a.repeatCount = .infinity
        a.isRemovedOnCompletion = false
        c.add(a, forKey: "serpent")
    }

    func fondu(_ duree: TimeInterval) {
        guard let v = vue else { return }
        UIView.animate(withDuration: duree, delay: 0, options: [.curveLinear, .allowUserInteraction], animations: { v.alpha = 0 }) { [weak self] _ in self?.retire() }
    }

    /// (2026-11-09, debug iOS) LA PAGE SE RECHARGE (TOUT EFFACER, ENTRER UN CODE, RELANCER de l'écran « a calé », contexte 3D perdu, mise à jour
    /// en direct) : `fini` restait vrai pour toujours et `montre` n'est appelé qu'à viewDidAppear — tout le rechargement se passait sur un écran
    /// NOIR sans rien qui bouge (la page cache son propre serpent dès que ce plugin existe). natif.js appelle `SerpentNatif.montre` au début de
    /// chaque chargement de page : sans effet au premier lancement (le serpent est déjà là), il le repose aux suivants.
    func remontre(sur fenetre: UIWindow?) {
        guard vue == nil else { return }
        fini = false
        montre(sur: fenetre)
    }

    func retire() {
        fini = true
        filet?.cancel()
        calque?.removeAllAnimations()
        vue?.removeFromSuperview()
        vue = nil
        calque = nil
    }
}

@objc(SerpentNatif)
class SerpentNatif: CAPPlugin, CAPBridgedPlugin {
    let identifier = "SerpentNatif"
    let jsName = "SerpentNatif"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "fondu", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "retire", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "montre", returnType: CAPPluginReturnPromise),
    ]

    @objc func montre(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [weak self] in SerpentVue.partage.remontre(sur: self?.bridge?.viewController?.view.window); call.resolve() }
    }

    @objc func fondu(_ call: CAPPluginCall) {
        let d = call.getDouble("duree") ?? 0.5
        DispatchQueue.main.async { SerpentVue.partage.fondu(d); call.resolve() }
    }

    @objc func retire(_ call: CAPPluginCall) {
        DispatchQueue.main.async { SerpentVue.partage.retire(); call.resolve() }
    }
}

/// L'ÉTAT THERMIQUE RÉEL, DIT AU JEU (2026-11-10, Léo : « rien n'est net, le jeu rapide a du mal à tourner fluidement »).
/// Le jeu estimait la chaleur du téléphone avec une horloge (le temps passé au menu et en course) : cinq minutes de garage suffisaient à lui
/// faire croire le téléphone brûlant, et il baissait la résolution à 0,8 pixel par point sur un iPhone froid. iOS, lui, SAIT :
/// `ProcessInfo.thermalState` (0 nominal · 1 fair · 2 serious · 3 critical). On l'envoie à la page par l'événement `cc:thermique`
/// (le jeu l'attendait : code/moteur/gouverneur-thermique.js), au lancement, à chaque changement, et rappelé toutes les 5 s — la page peut
/// se recharger, et son écoute n'existe qu'une fois le jeu chargé. Rien d'autre : aucune donnée ne sort du téléphone.
final class GardeThermique {
    static let partage = GardeThermique()
    private weak var vue: WKWebView?
    private var minuteur: Timer?
    private var enRoute = false

    /// (2026-11-12, Sacha : « la musique ne doit pas se lancer quand on lance le jeu avec de la musique : c'est le son du jeu qui se coupe, même l'intro ») L'AUTRE MUSIQUE.
    /// Vrai quand une autre app joue déjà du son (Spotify, Apple Music, un podcast). Lu AU LANCEMENT (avant le premier son du jeu) et à chaque RETOUR dans l'app (le jeu s'est tu en partant) ;
    /// pendant que le jeu joue on ne le relit pas : le son de la page sort d'un autre processus (WebKit) et iOS pourrait le compter comme « un autre ». Tant qu'il est vrai on guette la fin de l'autre musique.
    static var autreSon: Bool = AVAudioSession.sharedInstance().isOtherAudioPlaying
    /// ce qu'iOS a répondu au lancement (AppDelegate), pour la boîte noire
    static var lancement: String = "non lu"

    func demarre(_ vue: WKWebView?) {
        self.vue = vue
        guard !enRoute else { return }
        enRoute = true
        /* (2026-11-12, Sacha : « j'ai mis pause et le son s'est coupé sans relancer ») PLUS DE RELECTURE AU RETOUR DANS L'APP : au retour, iOS peut encore compter le son de la page (processus WebKit) comme
           « un autre » et le jeu restait muet. L'autre musique ne se lit qu'au LANCEMENT (ce que Sacha a demandé) ; sa fin est guettée tant que le jeu est muet. */
        NotificationCenter.default.addObserver(forName: ProcessInfo.thermalStateDidChangeNotification, object: nil, queue: .main) { [weak self] _ in self?.envoie() }
        /* (2026-11-12, ios-ultime vague 2) LE MODE ÉCONOMIE D'ÉNERGIE bride l'écran de la vue web à 30 images par seconde : le jeu doit le SAVOIR (window.__ccEco) pour ne pas prendre ces 33 ms pour de la lenteur. */
        NotificationCenter.default.addObserver(forName: Notification.Name.NSProcessInfoPowerStateDidChange, object: nil, queue: .main) { [weak self] _ in self?.envoie() }
        minuteur = Timer.scheduledTimer(withTimeInterval: 5, repeats: true) { [weak self] _ in self?.envoie() }
        minuteur?.tolerance = 1 // (2026-11-13, finition · minuteurs) iOS peut regrouper ce réveil avec les autres (règle P4, comme GardeHautParleur et GardeVue)
        /* (2026-11-13, ios-ultime, Sacha : « d'où vient la chaleur ») LE WATTMÈTRE : le niveau de la batterie (pas de 1 %) et l'état branché/débranché, dits à la page avec l'état thermique.
           Débranché, le temps que met la batterie à perdre 1 % donne la puissance moyenne de tout le téléphone (code/moteur/gouverneur-thermique.js : WATT). Rien ne sort du téléphone. */
        UIDevice.current.isBatteryMonitoringEnabled = true
        NotificationCenter.default.addObserver(forName: UIDevice.batteryLevelDidChangeNotification, object: nil, queue: .main) { [weak self] _ in self?.envoie() }
        NotificationCenter.default.addObserver(forName: UIDevice.batteryStateDidChangeNotification, object: nil, queue: .main) { [weak self] _ in self?.envoie() }
        /* (2026-11-13, Sacha : « quand je mets en pause la musique, le son du jeu doit reprendre ») L'AUTRE MUSIQUE SE GUETTE CHAQUE SECONDE (au lieu de 5) : sa fin rend le son du jeu,
           et la page peut dire elle-même qu'une autre app a pris le son (`__ccAutreSonJS` 1) ou que le joueur a rallumé la musique du jeu à la main (−1 : on ne guette plus). */
        let guet = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in self?.guetteAutreSon() }
        guet.tolerance = 0.3 // (2026-11-13, finition · minuteurs) regroupable, le retour du son reste sous 1,3 s
        NotificationCenter.default.addObserver(forName: AVAudioSession.silenceSecondaryAudioHintNotification, object: nil, queue: .main) { [weak self] _ in self?.guetteAutreSon() } /* (2026-11-13) l'indice change : on n'attend pas la seconde suivante */
        envoie()
    }

    /// Le modèle exact de l'appareil (« iPhone14,2 » = 13 Pro), lu une fois : le jeu règle sa qualité par défaut dessus (window.__ccAppareil). Ne sort jamais du téléphone.
    static let modele: String = {
        var s = utsname(); uname(&s)
        let m = withUnsafePointer(to: &s.machine) { $0.withMemoryRebound(to: CChar.self, capacity: 1) { String(cString: $0) } }
        return m.filter { $0.isLetter || $0.isNumber || $0 == "," }
    }()

    private func ditAutreSon() {
        let v = GardeThermique.autreSon ? 1 : 0
        vue?.evaluateJavaScript("window.__ccAutreSon=\(v);window.__ccAutreSonJS=0;window.dispatchEvent(new CustomEvent('cc:autreson',{detail:{on:\(v)}}));", completionHandler: nil)
    }

    /// (2026-11-13, Sacha : « une fois le jeu lancé je peux plus mettre ma musique ») LE JEU EN SESSION « AMBIENT » (`window.__ccAmbiant`, code/son/musique.js) : son son se mêle à celui des
    /// autres apps, il n'est plus jamais interrompu par elles — c'est donc ICI qu'on apprend qu'une musique vient de démarrer. L'indice d'iOS fait pour les jeux,
    /// `secondaryAudioShouldBeSilencedHint`, est vrai tant qu'une autre app joue un son NON mélangeable (Spotify, Deezer, Apple Music, un podcast) ; le son du jeu, « ambient », ne le lève pas.
    /// Lu chaque seconde (et à sa notification) : vrai → le jeu se tait ; faux → le son du jeu revient. `forceJeu` : le joueur a rallumé la MUSIQUE DU JEU à la main pendant l'autre musique
    /// (la page dit −1) — son choix tient jusqu'à la fin de cette autre musique. Chaque bascule est écrite dans la boîte noire (genre « son »).
    static var ambiant = false
    private var forceJeu = false
    private func guetteAutreSon() {
        let s = AVAudioSession.sharedInstance()
        if !GardeThermique.ambiant && GardeThermique.autreSon && !s.isOtherAudioPlaying { GardeThermique.autreSon = false; ditAutreSon(); return }
        vue?.evaluateJavaScript("(function(){var v=window.__ccAutreSonJS|0;if(v<0)window.__ccAutreSonJS=0;return (v+1)+10*(window.__ccAmbiant|0)+100*((window.__ccAutreSon|0)>0?1:0);})()") { [weak self] r, _ in
            guard let self = self, let n = r as? Int else { return }
            let v = (n % 10) - 1
            GardeThermique.ambiant = (n / 10) % 10 > 0
            if v == 1 { GardeThermique.autreSon = true } else if v == -1 { GardeThermique.autreSon = false; self.forceJeu = true }
            /* (2026-12-26, chasse aux bugs iOS) LA PAGE RELANCÉE CROIT ENCORE CE QU'IOS DISAIT AU LANCEMENT. Le script du début de document (poseScriptDebut) est écrit une fois : une page relancée plus
               tard (page tuée par iOS, contexte 3D perdu, mise à jour en direct) relit ce vieux `__ccAutreSon`, et on ne lui parlait qu'aux CHANGEMENTS. La musique du joueur arrêtée entre-temps : le jeu
               restait sans musique ; lancée entre-temps : celle du jeu partait par-dessus. Ce que la page croit se compare donc à ce qu'on sait, chaque seconde. */
            if v == 0, (n >= 100) != GardeThermique.autreSon {
                self.ditAutreSon(); self.noteSon("page relancée : l'autre musique remise à jour (\(GardeThermique.autreSon ? 1 : 0))")
                return
            }
            guard GardeThermique.ambiant else { return }
            let indice = s.secondaryAudioShouldBeSilencedHint
            if !indice { self.forceJeu = false }
            if indice && !GardeThermique.autreSon && !self.forceJeu {
                GardeThermique.autreSon = true; self.ditAutreSon(); self.noteSon("une autre musique démarre (indice d'iOS) : le jeu se tait")
            } else if !indice && GardeThermique.autreSon {
                GardeThermique.autreSon = false; self.ditAutreSon(); self.noteSon("l'autre musique s'est arrêtée (indice d'iOS) : le son du jeu revient")
            }
        }
    }
    private func noteSon(_ m: String) { vue?.evaluateJavaScript("try{window.__ccNote&&window.__ccNote('son',\"\(m)\");}catch(e){}", completionHandler: nil) }

    private func envoie() {
        if !GardeThermique.ambiant && GardeThermique.autreSon && !AVAudioSession.sharedInstance().isOtherAudioPlaying { GardeThermique.autreSon = false; ditAutreSon() } /* l'autre musique s'est arrêtée (le jeu était muet : la lecture est sûre) */
        /* (2026-11-13) la page a vu ses contextes audio INTERROMPUS par une autre app (natif.js : autreParInterruption) : on guette désormais la fin de cette autre musique */
        if !GardeThermique.autreSon { vue?.evaluateJavaScript("window.__ccAutreSonJS|0") { r, _ in if (r as? Int) == 1 { GardeThermique.autreSon = true } } }
        let n = ProcessInfo.processInfo.thermalState.rawValue
        let eco = ProcessInfo.processInfo.isLowPowerModeEnabled ? 1 : 0
        let niveau = UIDevice.current.batteryLevel /* −1 = inconnu (simulateur) */
        let bat = niveau < 0 ? -1 : Int((niveau * 100).rounded())
        let branche = UIDevice.current.batteryState.rawValue /* 0 inconnu · 1 débranché · 2 en charge · 3 pleine */
        vue?.evaluateJavaScript("window.__ccBatterie=\(bat);window.__ccBranche=\(branche);window.__ccAppareil='\(GardeThermique.modele)';window.__ccEco=\(eco);window.__ccThermique=\(n);window.dispatchEvent(new CustomEvent('cc:thermique',{detail:{etat:\(n)}}));", completionHandler: nil)
    }
}

/// LA SONDE NATIVE DES RAFALES (2026-11-17, lot qualité MESURE-RAFALES — vol 1448, build 120 : en économie d'énergie + téléphone chaud, des rafales où une image sur 3-4
/// pèse ~115 ms ; le processeur de la PAGE est-il seul ralenti, ou tout le téléphone ?). App de MESURE seulement : natif.js n'envoie « go » que si l'app est construite avec
/// `perfrec=2` ; sinon rien ne démarre. Une fois par seconde, sur le fil principal de l'APP (pas celui de la page : WebKit tourne dans un autre processus) :
///  · la pression mémoire du système (DispatchSource : 0 normale · 1 avertissement · 2 critique) ;
///  · la sentinelle Swift : un travail fixe (200 × 1024 additions sur un tableau gardé, comme celle de la page), chronométré à la microseconde (la page n'a que le ms) ;
///  · le retard du battement : de combien la minuterie d'une seconde arrive en retard (le fil principal de l'app pris, ou tout le téléphone ralenti).
/// Dit à la page : `window.__ccSw=[pression, sentinelle µs, retard ms ×10]` et `window.__ccSwN` (le compteur) ; la boîte de vol les range dans M[24-26]. Rien ne sort du téléphone.
/// (2026-11-18, lot sondecalme) Par défaut tout cela passe sur une file d'ARRIÈRE-PLAN (voir « LA SONDE CALME » plus bas) ; l'ancien battement sur .main ne revient qu'avec
/// `?sans=sondecalme` ou `?sondemain=1` (natif.js envoie alors « go » au lieu de « go:fond »).
final class SondeNatif: NSObject, WKScriptMessageHandler {
    static let partage = SondeNatif()
    static let nom = "ccSonde"
    private weak var vue: WKWebView?
    private var minuteur: DispatchSourceTimer?
    private var memoire: DispatchSourceMemoryPressure?
    private var pression = 0
    private var dernier: UInt64 = 0
    private var n = 0
    private var tas = [Int32](repeating: 1, count: 1024)
    private var puits: Int32 = 0

    func attache(_ v: WKWebView?) { vue = v }

    /* ===== LA SONDE CALME (2026-11-18, lot qualité sondecalme — vol 1118-0416, build 121 : « injouable, beaucoup de freeze ») =====
       La sentinelle Swift ci-dessous tournait CHAQUE SECONDE sur le fil principal de l'app (49-84 ms en Debug, 160-300 ms en ville) : le fil qui reçoit les images
       de WKWebView et donne le top des rAF. 80 % des gels « hors boucle » battaient à un nombre entier de secondes. Désormais, par défaut (natif.js envoie « go:fond ») :
        · la minuterie d'une seconde et la pression mémoire vivent sur une file d'ARRIÈRE-PLAN à elles (série, qos userInitiated : leur travail est de quelques µs) ;
        · la sentinelle part sur une AUTRE file (série, qos utility), un battement sur 5 seulement, sans retenir la minuterie : elle reste un thermomètre du processeur
          à 1/5 du prix. Comptée en TEMPS PROCESSEUR du fil (ce qu'elle a vraiment travaillé, sans les attentes d'une file basse), et aussi à l'horloge ;
        · le fil principal ne reçoit qu'un petit bloc par seconde, chronométré : `attente` = de l'envoi depuis la file à son exécution sur .main (µs) — le nouveau
          témoin « fil de l'app pris », presque gratuit. Ce bloc passe les valeurs à la page.
       La page reçoit `window.__ccSw=[pression, sentinelle µs processeur (-1 : pas mesurée cette seconde), retard ms ×10, attente du fil principal µs, sentinelle µs à
       l'horloge (-1)]`. ⚠ M[25] change donc de sens : ce n'est plus l'horloge sur .main (49 ms au vol 1118-0416) mais le temps processeur sur une file basse.
       « go » (ancien message : `?sans=sondecalme` ou `?sondemain=1`) fait EXACTEMENT l'ancien battement, sur .main.
       Banc Mac : outils/banc-sondecalme/banc-fil.sh (la vraie classe, -Onone, un top à 33 ms sur .main). */
    private let file = DispatchQueue(label: "cashcar.sonde", qos: .userInitiated)
    private let fileSentinelle = DispatchQueue(label: "cashcar.sonde.sentinelle", qos: .utility)
    private var tour = 0
    private var frais: (Int64, Int64) = (-1, -1) /* sur `file` : la dernière sentinelle finie (processeur µs, horloge µs), pas encore envoyée */
    private var enCours = false /* sur `file` : une sentinelle tourne encore (jamais deux à la fois) */

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, minuteur == nil, let corps = message.body as? String else { return }
        if corps == "go:fond" { demarreFond(); return }
        guard corps == "go" else { return }
        let mp = DispatchSource.makeMemoryPressureSource(eventMask: [.normal, .warning, .critical], queue: .main)
        mp.setEventHandler { [weak self] in
            guard let s = self, let src = s.memoire else { return }
            let e = src.data
            s.pression = e.contains(.critical) ? 2 : (e.contains(.warning) ? 1 : 0)
        }
        mp.resume()
        memoire = mp
        let t = DispatchSource.makeTimerSource(queue: .main)
        t.schedule(deadline: .now() + 1, repeating: 1.0, leeway: .milliseconds(1))
        dernier = DispatchTime.now().uptimeNanoseconds
        t.setEventHandler { [weak self] in self?.bat() }
        t.resume()
        minuteur = t
    }

    /// le travail fixe : aucune allocation, le résultat gardé (sinon le compilateur l'efface)
    private func sentinelle() -> UInt64 {
        let t0 = DispatchTime.now().uptimeNanoseconds
        var s: Int32 = puits
        tas.withUnsafeMutableBufferPointer { b in
            for k in 0..<200 {
                for i in 0..<1024 { s = s &+ b[i] &+ Int32(i) }
                b[k & 1023] = s & 1
            }
        }
        puits = s
        return DispatchTime.now().uptimeNanoseconds - t0
    }

    private func bat() {
        let maintenant = DispatchTime.now().uptimeNanoseconds
        let ecart = Int64(bitPattern: maintenant &- dernier) - 1_000_000_000 // ns de retard sur la seconde attendue
        dernier = maintenant
        let us = sentinelle() / 1000
        n += 1
        // ms ×10. (contrôle du lot) Un battement EN AVANCE vaut 0 (pas de retard), plus -1 qui l'aurait jeté et biaisé la moyenne vers le haut ;
        // un écart de plus de 2 s (le premier battement après l'arrière-plan : la minuterie était suspendue) vaut -1, inconnu, jeté par l'analyse.
        let retard = ecart > 2_000_000_000 ? Int64(-1) : max(Int64(0), min(Int64(99_999), ecart / 100_000))
        vue?.evaluateJavaScript("window.__ccSw=[\(pression),\(us),\(retard)];window.__ccSwN=\(n);", completionHandler: nil)
    }

    /// (lot sondecalme) le battement sur la file d'arrière-plan : rien de lourd ne touche plus le fil principal de l'app
    private func demarreFond() {
        let mp = DispatchSource.makeMemoryPressureSource(eventMask: [.normal, .warning, .critical], queue: file)
        mp.setEventHandler { [weak self] in
            guard let s = self, let src = s.memoire else { return }
            let e = src.data
            s.pression = e.contains(.critical) ? 2 : (e.contains(.warning) ? 1 : 0)
        }
        memoire = mp
        let t = DispatchSource.makeTimerSource(queue: file)
        t.schedule(deadline: .now() + 1, repeating: 1.0, leeway: .milliseconds(1))
        t.setEventHandler { [weak self] in self?.batFond() }
        minuteur = t
        file.async { [weak self] in /* `dernier` n'est touché que sur la file : posé avant le premier battement (la file est en série) */
            guard let s = self else { return }
            s.dernier = DispatchTime.now().uptimeNanoseconds
            mp.resume()
            t.resume()
        }
    }

    /// sur `file` seulement
    private func batFond() {
        let maintenant = DispatchTime.now().uptimeNanoseconds
        let ecart = Int64(bitPattern: maintenant &- dernier) - 1_000_000_000
        dernier = maintenant
        tour += 1
        let (us, mur) = frais
        frais = (-1, -1)
        if tour % 5 == 1 && !enCours { /* un battement sur 5 (le 1er, le 6e…) : la sentinelle part ailleurs, sa mesure voyage avec le battement suivant */
            enCours = true
            fileSentinelle.async { [weak self] in
                guard let s = self else { return }
                let c0 = clock_gettime_nsec_np(CLOCK_THREAD_CPUTIME_ID)
                let m = s.sentinelle()
                let c = clock_gettime_nsec_np(CLOCK_THREAD_CPUTIME_ID) &- c0
                s.file.async { s.frais = (Int64(c / 1000), Int64(m / 1000)); s.enCours = false }
            }
        }
        n += 1
        let retard = ecart > 2_000_000_000 ? Int64(-1) : max(Int64(0), min(Int64(99_999), ecart / 100_000))
        let p = pression, k = n
        let envoi = DispatchTime.now().uptimeNanoseconds
        DispatchQueue.main.async { [weak self] in
            let attente = Int64((DispatchTime.now().uptimeNanoseconds &- envoi) / 1000) /* µs : le fil principal de l'app était-il pris ? */
            self?.vue?.evaluateJavaScript("window.__ccSw=[\(p),\(us),\(retard),\(min(attente, Int64(9_999_999))),\(mur)];window.__ccSwN=\(k);", completionHandler: nil)
        }
    }
}

/// LA VUE WEB MORTE (2026-11-12, ios-ultime : filet natif). Quand iOS tue le processus web (mémoire), Capacitor appelle `webView.reload()` tout de suite
/// (WebViewDelegationHandler.swift:164) ; si ce rechargement n'aboutit pas (la mort a frappé pendant le premier chargement : `webView.url` est nil, `reload()` ne fait rien),
/// l'écran reste noir pour toujours : aucun JS n'existe plus pour le dire. Toutes les 5 s, app au premier plan, on pose une question triviale à la page ; deux échecs de suite
/// (processus mort, ou aucune adresse) = on recharge la page de départ. Une page qui charge, ou qui répond, remet le compteur à zéro. Rien ne sort du téléphone.
final class GardeVue {
    static let partage = GardeVue()
    private weak var vue: WKWebView?
    private var minuteur: Timer?
    private var morts = 0

    func demarre(_ vue: WKWebView?) {
        self.vue = vue
        guard minuteur == nil else { return }
        let t = Timer.scheduledTimer(withTimeInterval: 5, repeats: true) { [weak self] _ in self?.sonde() }
        t.tolerance = 2
        minuteur = t
    }

    private func sonde() {
        guard let v = vue, UIApplication.shared.applicationState == .active, !v.isLoading else { morts = 0; return }
        v.evaluateJavaScript("1") { [weak self] _, erreur in
            guard let self = self else { return }
            let mort = (erreur as NSError?).map { $0.domain == WKError.errorDomain && $0.code == WKError.webContentProcessTerminated.rawValue } ?? false
            if mort || v.url == nil { self.morts += 1 } else { self.morts = 0 }
            if self.morts >= 2 {
                self.morts = 0
                CAPLog.print("⚡️  [natif] vue web morte depuis 10 s : on recharge la page de départ")
                if let u = URL(string: "capacitor://localhost/") { v.load(URLRequest(url: u)) }
            }
        }
    }
}

#if DEBUG
/// LE BATTEMENT DU BANC DE CHALEUR (2026-11-17, banc fiable) — build Debug lancé avec CC_QS SEULEMENT (rien dans une app normale ni dans l'App Store).
/// La page (natif.js) envoie toutes les 10 s « état=course carte=… ips=… QL=… » par `window.webkit.messageHandlers.ccBanc` ; on y ajoute ce que seul iOS sait
/// (état thermique 0-3, économie d'énergie, branché, batterie %, autre son) et on l'écrit par os_log (public) : le Mac le lit dans `pymobiledevice3 syslog live` (grep CCBANC).
/// Si la page se tait 25 s (processus de la page mort, page figée), « CCBANC état=muet » part quand même, du côté natif.
final class BancBattement: NSObject, WKScriptMessageHandler {
    static let partage = BancBattement()
    static let nom = "ccBanc"
    private var dernier = Date()
    private var minuteur: Timer?
    private var qs = ""

    func demarre(_ q: String) {
        qs = q
        UIDevice.current.isBatteryMonitoringEnabled = true
        ecrit("CCBANC état=lancement qs=\(q) \(natif())")
        minuteur?.invalidate()
        minuteur = Timer.scheduledTimer(withTimeInterval: 10, repeats: true) { [weak self] _ in
            guard let s = self else { return }
            let age = Date().timeIntervalSince(s.dernier)
            if age > 25 { s.ecrit("CCBANC état=muet silence_s=\(Int(age)) \(s.natif())") }
        }
    }

    /// os_log PUBLIC : NSLog sort en « <private> » dans le journal lu par le câble (essai du 17/11, build 1192)
    private func ecrit(_ t: String) { os_log("%{public}@", log: .default, type: .default, t) }

    private func natif() -> String {
        let p = ProcessInfo.processInfo, d = UIDevice.current
        let br = d.batteryState == .charging || d.batteryState == .full ? 1 : 0
        let bt = d.batteryLevel < 0 ? -1 : Int((d.batteryLevel * 100).rounded())
        return "th=\(p.thermalState.rawValue) eco=\(p.isLowPowerModeEnabled ? 1 : 0) branché=\(br) batterie=\(bt) autreSon=\(AVAudioSession.sharedInstance().isOtherAudioPlaying ? 1 : 0) lum=\(Int((UIScreen.main.brightness * 100).rounded()))"
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let m = message.body as? String else { return }
        dernier = Date()
        ecrit("CCBANC \(String(m.prefix(400)))\(natif())")
    }
}
#endif
