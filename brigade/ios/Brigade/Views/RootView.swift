import SwiftUI

struct RootView: View {
    @EnvironmentObject private var store: AppStore

    var body: some View {
        TabView {
            NavigationStack {
                TeamView()
            }
            .tabItem { Label("Team", systemImage: "person.3.fill") }

            NavigationStack {
                BrainView()
            }
            .tabItem { Label("Brain", systemImage: "brain.head.profile") }

            NavigationStack {
                AutomationsView()
            }
            .tabItem { Label("Automations", systemImage: "clock.arrow.2.circlepath") }

            NavigationStack {
                BuilderView()
            }
            .tabItem { Label("Builder", systemImage: "hammer.fill") }

            NavigationStack {
                SettingsView()
            }
            .tabItem { Label("Settings", systemImage: "gearshape.fill") }
        }
        .tint(Color(hex: "0F5C57"))
        .task { await store.bootstrap() }
    }
}

struct SettingsView: View {
    @EnvironmentObject private var store: AppStore

    var body: some View {
        Form {
            Section("API") {
                TextField("Base URL", text: $store.apiBase)
                    .textInputAutocapitalization(.never)
                    .keyboardType(.URL)
                    .autocorrectionDisabled()
                Button("Connect") {
                    Task { await store.applyAPIBase() }
                }
            }
            Section("Viewer") {
                Text(store.viewerName)
                Text("Open this Xcode project on a Mac. Simulator uses localhost; a physical device needs your Mac LAN IP or the published Brigade URL.")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
            if let status = store.statusMessage {
                Section("Status") { Text(status).foregroundStyle(.red) }
            }
        }
        .navigationTitle("Settings")
    }
}

extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&int)
        let r, g, b: UInt64
        switch cleaned.count {
        case 6:
            (r, g, b) = ((int >> 16) & 0xFF, (int >> 8) & 0xFF, int & 0xFF)
        default:
            (r, g, b) = (15, 92, 87)
        }
        self.init(.sRGB, red: Double(r) / 255, green: Double(g) / 255, blue: Double(b) / 255, opacity: 1)
    }
}
