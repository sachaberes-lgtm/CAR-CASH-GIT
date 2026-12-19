import UIKit
import AVFoundation
import Capacitor

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        ChronoLancement.note(&ChronoLancement.lance) // (2026-11-15, lot natif) le chrono du lancement : voir ChronoLancement (JeuViewController.swift)
        // LE SON MALGRÉ L'INTERRUPTEUR SILENCIEUX (2026-11-05, Opus : jury SON-04).
        // Sur iOS 16 la page n'a pas navigator.audioSession (iOS 17+) : la vue web joue en catégorie « ambient », que l'interrupteur
        // silencieux coupe — le jeu entier devenait muet. On pose « playback » pour toute l'app, avant que la page ne charge ;
        // sur iOS 17+ le jeu ajuste encore la catégorie lui-même (musicSession dans code/son/musique.js : playback, ou ambient sans musique).
        // (2026-11-07, fusion ios-capacitor ← main) .mixWithOthers : le jeu ne coupe pas la musique que le joueur écoute déjà (Spotify, podcast)
        // et, sans « lecture exclusive », iOS ne lui fait pas de fiche « lecture en cours » — ce que la partie 8 de natif.js retire aussi au départ
        // de l'app. L'interrupteur silencieux reste ignoré : c'est la catégorie playback qui le décide, pas l'option.
        // (2026-11-13, Sacha : « ça a coupé ma musique ») L'AUTRE MUSIQUE SE LIT ICI, la toute première chose du lancement, AVANT de toucher à la session audio :
        // l'un ou l'autre des deux indices d'iOS suffit (au lancement le jeu n'a encore rien joué : aucun risque de s'entendre soi-même).
        let s0 = AVAudioSession.sharedInstance()
        let autre0 = s0.isOtherAudioPlaying, indice0 = s0.secondaryAudioShouldBeSilencedHint
        GardeThermique.autreSon = autre0 || indice0
        GardeThermique.lancement = "autre musique \(autre0 ? 1 : 0) · indice \(indice0 ? 1 : 0)"
        do {
            try AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
        } catch {
            CAPLog.print("⚡️  [natif] session audio : \(error.localizedDescription)")
        }
        return true
    }

    // LA VIGNETTE « EN LECTURE » (2026-11-08, Perf 3 / P4) : la musique du jeu joue par un <audio> ; tant que la session audio reste active, iOS
    // garde l'app comme lecteur média (vignette sur l'écran d'accueil, verrouillé, centre de contrôle). On garde « playback » (SON-04 : le jeu sonne
    // malgré l'interrupteur silencieux) mais en « mixWithOthers » (l'app ne prend pas la place de lecteur), et en arrière-plan on désactive la session.
    // La page pause son <audio> à ce moment-là (natif.js §9) ; si la vue web tient encore la session, on réessaie un peu plus tard.
    private func relacheSessionAudio(_ essais: Int) {
        do {
            try AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        } catch {
            if essais > 0 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { [weak self] in self?.relacheSessionAudio(essais - 1) }
            } else {
                CAPLog.print("⚡️  [natif] session audio non relâchée : \(error.localizedDescription)")
            }
        }
    }

    private func reprendSessionAudio() {
        let s = AVAudioSession.sharedInstance()
        do {
            try s.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try s.setActive(true)
        } catch {
            CAPLog.print("⚡️  [natif] session audio : \(error.localizedDescription)")
        }
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
        relacheSessionAudio(4)
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
        reprendSessionAudio()
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        // (2026-12-19, Xcode 27 / Capacitor 8.5) seulement la fenêtre de l'app : sans ce tri, un écran externe ou AirPlay lançait une 2e copie du jeu
        if connectingSceneSession.role == .windowApplication {
            config.delegateClass = SceneDelegate.self
        }
        return config
    }
}
