/* (6/12/2026, charte-son) Second décodeur, indépendant de ffmpeg : celui d'Apple (AVFoundation, comme QuickTime).
   Ouvre un MP4, décode TOUTES les images vidéo et tout le son, et dit combien, avec la durée, la cadence et la couleur.
   usage : swift lire-avfoundation.swift <fichier.mp4> */
import AVFoundation
let url = URL(fileURLWithPath: CommandLine.arguments[1])
let asset = AVURLAsset(url: url)
let sem = DispatchSemaphore(value: 0)
Task {
  do {
    let pistes = try await asset.loadTracks(withMediaType: .video)
    let sons = try await asset.loadTracks(withMediaType: .audio)
    guard let v = pistes.first else { print("{\"ok\":false,\"erreur\":\"pas de piste video\"}"); sem.signal(); return }
    let duree = try await asset.load(.duration).seconds
    let ips = try await v.load(.nominalFrameRate)
    let taille = try await v.load(.naturalSize)
    let desc = try await v.load(.formatDescriptions).first!
    let ext = CMFormatDescriptionGetExtensions(desc) as? [String: Any] ?? [:]
    let lecteur = try AVAssetReader(asset: asset)
    let sortie = AVAssetReaderTrackOutput(track: v, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange])
    lecteur.add(sortie)
    var sortieSon: AVAssetReaderTrackOutput? = nil
    if let s = sons.first { let o = AVAssetReaderTrackOutput(track: s, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM]); lecteur.add(o); sortieSon = o }
    lecteur.startReading()
    var images = 0
    while let b = sortie.copyNextSampleBuffer() { if CMSampleBufferGetImageBuffer(b) != nil { images += 1 } }
    var echantillons = 0
    if let o = sortieSon { while let b = o.copyNextSampleBuffer() { echantillons += CMSampleBufferGetNumSamples(b) } }
    let ok = lecteur.status == .completed
    print("{\"ok\":\(ok),\"images\":\(images),\"duree\":\(duree),\"ips\":\(ips),\"taille\":\"\(Int(taille.width))x\(Int(taille.height))\",\"echantillonsSon\":\(echantillons),\"primaires\":\"\(ext["CVImageBufferColorPrimaries"] ?? "?")\",\"matrice\":\"\(ext["CVImageBufferYCbCrMatrix"] ?? "?")\",\"pleinePlage\":\"\(ext["FullRangeVideo"] ?? "non")\"}")
  } catch { print("{\"ok\":false,\"erreur\":\"\(error)\"}") }
  sem.signal()
}
sem.wait()
