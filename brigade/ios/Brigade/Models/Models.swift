import Foundation

struct Helper: Identifiable, Hashable {
    let id: String
    let name: String
    let role: String
    let tagline: String
    let skills: [String]
    let accentHex: String
}

struct ChatMessage: Identifiable, Equatable {
    let id: String
    let role: String
    let content: String
}

struct BrainEntry: Identifiable, Equatable {
    let id: String
    let title: String
    let content: String
    let kind: String
}

struct AutomationItem: Identifiable, Equatable {
    let id: String
    let helperId: String
    let name: String
    let prompt: String
    let schedule: String
    let lastResult: String?
}

struct AppProject: Identifiable, Equatable {
    let id: String
    let name: String
    let prompt: String
    let blueprintSummary: String
    let plan: String?
}

enum BrigadeHelpers {
    static let all: [Helper] = [
        .init(id: "scout", name: "Scout", role: "Strategy", tagline: "Turns market noise into a clear plan.", skills: ["Market maps", "Pricing", "Launch plans"], accentHex: "7DFFB3"),
        .init(id: "mira", name: "Mira", role: "Support", tagline: "Drafts replies that sound like your brand.", skills: ["Inbox drafts", "FAQ builders", "Tone matching"], accentHex: "8FD3FF"),
        .init(id: "quill", name: "Quill", role: "Copy", tagline: "Writes words that convert without sounding corporate.", skills: ["Headlines", "Landing copy", "Ads"], accentHex: "F0D060"),
        .init(id: "pulse", name: "Pulse", role: "Social", tagline: "Keeps your channels alive with a point of view.", skills: ["Post packs", "Calendars", "Hooks"], accentHex: "FF8FB8"),
        .init(id: "ember", name: "Ember", role: "Email", tagline: "Sequences that earn the open, not beg for it.", skills: ["Sequences", "Subject lines", "Newsletters"], accentHex: "FFB26B"),
        .init(id: "ledger", name: "Ledger", role: "Data", tagline: "Finds the story inside the numbers.", skills: ["KPI briefs", "Cohorts", "Experiments"], accentHex: "B8E986"),
        .init(id: "atlas", name: "Atlas", role: "SEO", tagline: "Maps search intent to pages that rank.", skills: ["Keyword maps", "Briefs", "Audits"], accentHex: "7EC8FF"),
        .init(id: "nova", name: "Nova", role: "Ops", tagline: "Runs the day so you can run the company.", skills: ["Briefs", "Agendas", "Checklists"], accentHex: "C9B6FF"),
        .init(id: "harbor", name: "Harbor", role: "Sales", tagline: "Turns prospects into conversations worth having.", skills: ["Outreach", "Proposals", "Scripts"], accentHex: "5EEAD4"),
        .init(id: "forge", name: "Forge", role: "Builder", tagline: "Turns a product idea into a working app blueprint.", skills: ["Blueprints", "Schemas", "Page flows"], accentHex: "FF9F43"),
    ]

    static func named(_ id: String) -> Helper? {
        all.first { $0.id == id }
    }
}
