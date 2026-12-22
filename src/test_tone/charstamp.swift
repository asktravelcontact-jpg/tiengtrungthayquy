// Lấy mốc thời gian từng ký tự khi giọng Meijia đọc (AVSpeechSynthesizer.write + willSpeakRange).
// swiftc -O charstamp.swift -o charstamp ; ./charstamp in.json out.json [wavdir]
// in.json: [{"k": key, "t": text}] ; out.json: {key: {"dur": giây, "r": [[vị trí ký tự, độ dài, giây bắt đầu], ...]}}
import AVFoundation
import Foundation

let args = CommandLine.arguments
let items = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: args[1]))) as! [[String: String]]
let wavDir: String? = args.count > 3 ? args[3] : nil
let voice = AVSpeechSynthesisVoice.speechVoices().first { $0.name == "Meijia" } ?? AVSpeechSynthesisVoice(language: "zh-TW")!

final class D: NSObject, AVSpeechSynthesizerDelegate {
    var samples = 0
    var marks: [[Double]] = []
    var sr = 22050.0
    func speechSynthesizer(_ s: AVSpeechSynthesizer, willSpeakRangeOfSpeechString r: NSRange, utterance: AVSpeechUtterance) {
        marks.append([Double(r.location), Double(r.length), Double(samples) / sr])
    }
}
var out: [String: Any] = [:]
let synth = AVSpeechSynthesizer()
for (n, it) in items.enumerated() {
    let d = D(); synth.delegate = d
    let u = AVSpeechUtterance(string: it["t"]!)
    u.voice = voice
    let sem = DispatchSemaphore(value: 0)
    var file: AVAudioFile? = nil
    var finished = false
    synth.write(u) { buf in
        guard let pcm = buf as? AVAudioPCMBuffer else { return }
        if pcm.frameLength == 0 { if !finished { finished = true; sem.signal() }; return }
        d.sr = pcm.format.sampleRate
        if let dir = wavDir {
            if file == nil { file = try? AVAudioFile(forWriting: URL(fileURLWithPath: dir + "/" + it["k"]! + ".caf"), settings: pcm.format.settings) }
            try? file?.write(from: pcm)
        }
        d.samples += Int(pcm.frameLength)
    }
    while sem.wait(timeout: .now() + 0.01) == .timedOut { RunLoop.current.run(until: Date().addingTimeInterval(0.01)) }
    out[it["k"]!] = ["dur": Double(d.samples) / d.sr, "r": d.marks]
    if n % 100 == 0 { FileHandle.standardError.write("\(n)/\(items.count)\n".data(using: .utf8)!) }
}
try! JSONSerialization.data(withJSONObject: out).write(to: URL(fileURLWithPath: args[2]))
