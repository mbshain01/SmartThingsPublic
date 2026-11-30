import Foundation
import SwiftUI

@MainActor
final class AppStore: ObservableObject {
    @Published var viewerName = "Teammate"
    @Published var apiBase = "http://127.0.0.1:3000"
    @Published var statusMessage: String?
    @Published var isBusy = false

    @Published var brain: [BrainEntry] = []
    @Published var automations: [AutomationItem] = []
    @Published var projects: [AppProject] = []

    func bootstrap() async {
        await APIClient.shared.setBaseURL(apiBase)
        do {
            viewerName = try await APIClient.shared.getMe()
            async let b: () = refreshBrain()
            async let a: () = refreshAutomations()
            async let p: () = refreshProjects()
            _ = await (b, a, p)
        } catch {
            statusMessage = error.localizedDescription
        }
    }

    func applyAPIBase() async {
        await APIClient.shared.setBaseURL(apiBase)
        await bootstrap()
    }

    func refreshBrain() async {
        do { brain = try await APIClient.shared.listBrain() }
        catch { statusMessage = error.localizedDescription }
    }

    func refreshAutomations() async {
        do { automations = try await APIClient.shared.listAutomations() }
        catch { statusMessage = error.localizedDescription }
    }

    func refreshProjects() async {
        do { projects = try await APIClient.shared.listProjects() }
        catch { statusMessage = error.localizedDescription }
    }
}
