import AppKit
import Foundation

/// The language of the interface: the Mac's own choice, or one picked here.
///
/// SwiftUI reads the bundle's localization when a string is looked up, so a
/// change writes `AppleLanguages` for this app only and asks for a relaunch.
/// English is the source language: every key is the English text, and a
/// missing translation falls back to it.
enum AppLanguage: String, CaseIterable, Identifiable {
    case system, english, simplifiedChinese

    var id: String { rawValue }

    /// Stored in `AppState.store`; the picker reads it at launch.
    static let key = "appLanguage"

    var title: String {
        switch self {
        case .system: return String(localized: "Follow the system")
        case .english: return "English"
        case .simplifiedChinese: return "简体中文"
        }
    }

    /// What `AppleLanguages` gets: "" follows the system.
    var code: String {
        switch self {
        case .system: return ""
        case .english: return "en"
        case .simplifiedChinese: return "zh-Hans"
        }
    }

    /// The saved pick, system when nothing was picked yet.
    static var current: AppLanguage {
        AppLanguage(rawValue: AppState.store.string(forKey: key) ?? "") ?? .system
    }

    /// The language this process actually started in, from `AppleLanguages`.
    static var launched: AppLanguage {
        switch UserDefaults.standard.stringArray(forKey: "AppleLanguages")?.first {
        case "zh-Hans", "zh-Hans-CN", "zh-CN", "zh": return .simplifiedChinese
        case "en", "en-US", "en-GB": return .english
        default: return .system
        }
    }

    /// Saves the pick and writes `AppleLanguages`; it applies on the next launch.
    static func apply(_ language: AppLanguage) {
        AppState.store.set(language.rawValue, forKey: key)
        if language == .system {
            UserDefaults.standard.removeObject(forKey: "AppleLanguages")
        } else {
            UserDefaults.standard.set([language.code], forKey: "AppleLanguages")
        }
    }

    /// True once the pick differs from the language this process is drawn in.
    static var needsRelaunch: Bool { current != launched }

    /// Opens a new copy once this process has exited, so the new bundle's
    /// language is the one that is read. A `swift run` build has no app
    /// bundle to reopen: nothing is launched then, and quitting is enough.
    static func relaunch() {
        let url = Bundle.main.bundleURL
        if url.pathExtension == "app" {
            let p = Process()
            p.executableURL = URL(fileURLWithPath: "/bin/sh")
            p.arguments = ["-c", "while kill -0 \"$1\" 2>/dev/null; do sleep 0.2; done; /usr/bin/open \"$2\"", "sh",
                           String(ProcessInfo.processInfo.processIdentifier), url.path]
            try? p.run()
        }
        NSApp.terminate(nil)
    }
}
