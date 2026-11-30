import Foundation

enum APIError: LocalizedError {
    case badURL
    case http(Int)
    case decoding
    case message(String)

    var errorDescription: String? {
        switch self {
        case .badURL: return "Invalid API URL"
        case .http(let code): return "Server error (\(code))"
        case .decoding: return "Could not read server response"
        case .message(let text): return text
        }
    }
}

actor APIClient {
    static let shared = APIClient()

    /// Simulator → Mac localhost. Device → set your machine LAN IP or published Brigade URL.
    var baseURL: URL = {
        #if targetEnvironment(simulator)
        URL(string: "http://127.0.0.1:3000")!
        #else
        URL(string: ProcessInfo.processInfo.environment["BRIGADE_API_URL"] ?? "http://127.0.0.1:3000")!
        #endif
    }()

    func setBaseURL(_ string: String) {
        if let url = URL(string: string), !string.isEmpty {
            baseURL = url
        }
    }

    func getMe() async throws -> String {
        let data = try await get(path: "/api/me")
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        return (json?["name"] as? String) ?? "Teammate"
    }

    func loadChat(helperId: String) async throws -> (conversationId: String?, messages: [ChatMessage]) {
        let data = try await get(path: "/api/chat", query: ["helperId": helperId])
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        let conversationId = json?["conversationId"] as? String
        let raw = json?["messages"] as? [[String: Any]] ?? []
        let messages = raw.compactMap { row -> ChatMessage? in
            guard let id = row["id"] as? String,
                  let role = row["role"] as? String,
                  let content = row["content"] as? String else { return nil }
            return ChatMessage(id: id, role: role, content: content)
        }
        return (conversationId, messages)
    }

    func sendChat(helperId: String, conversationId: String?, message: String) async throws -> (conversationId: String, reply: ChatMessage, mode: String) {
        var body: [String: Any] = ["helperId": helperId, "message": message]
        if let conversationId { body["conversationId"] = conversationId }
        let data = try await post(path: "/api/chat", body: body)
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        guard let cid = json?["conversationId"] as? String,
              let msg = json?["message"] as? [String: Any],
              let id = msg["id"] as? String,
              let role = msg["role"] as? String,
              let content = msg["content"] as? String else {
            throw APIError.decoding
        }
        let mode = json?["mode"] as? String ?? "sample"
        return (cid, ChatMessage(id: id, role: role, content: content), mode)
    }

    func listBrain() async throws -> [BrainEntry] {
        let data = try await get(path: "/api/brain")
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        let raw = json?["entries"] as? [[String: Any]] ?? []
        return raw.compactMap { row in
            guard let id = row["id"] as? String,
                  let title = row["title"] as? String,
                  let content = row["content"] as? String else { return nil }
            return BrainEntry(id: id, title: title, content: content, kind: row["kind"] as? String ?? "note")
        }
    }

    func addBrain(title: String, content: String, kind: String) async throws {
        _ = try await post(path: "/api/brain", body: [
            "title": title,
            "content": content,
            "kind": kind,
        ])
    }

    func deleteBrain(id: String) async throws {
        _ = try await request(path: "/api/brain", method: "DELETE", query: ["id": id])
    }

    func listAutomations() async throws -> [AutomationItem] {
        let data = try await get(path: "/api/automations")
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        let raw = json?["automations"] as? [[String: Any]] ?? []
        return raw.compactMap { row in
            guard let id = row["id"] as? String,
                  let helperId = row["helperId"] as? String,
                  let name = row["name"] as? String,
                  let prompt = row["prompt"] as? String else { return nil }
            return AutomationItem(
                id: id,
                helperId: helperId,
                name: name,
                prompt: prompt,
                schedule: row["schedule"] as? String ?? "daily",
                lastResult: row["lastResult"] as? String
            )
        }
    }

    func createAutomation(helperId: String, name: String, prompt: String, schedule: String) async throws {
        _ = try await post(path: "/api/automations", body: [
            "helperId": helperId,
            "name": name,
            "prompt": prompt,
            "schedule": schedule,
        ])
    }

    func runAutomation(id: String) async throws -> String {
        let data = try await post(path: "/api/automations", body: [
            "action": "run",
            "id": id,
        ])
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        return json?["result"] as? String ?? ""
    }

    func listProjects() async throws -> [AppProject] {
        let data = try await get(path: "/api/apps")
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        let raw = json?["projects"] as? [[String: Any]] ?? []
        return raw.compactMap(parseProject)
    }

    func generateApp(prompt: String) async throws -> AppProject {
        let data = try await post(path: "/api/apps", body: ["prompt": prompt])
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        guard let project = parseProject(json ?? [:]) else { throw APIError.decoding }
        return project
    }

    private func parseProject(_ row: [String: Any]) -> AppProject? {
        guard let id = row["id"] as? String,
              let name = row["name"] as? String,
              let prompt = row["prompt"] as? String else { return nil }
        let blueprint = row["blueprint"] as? [String: Any]
        let summary = blueprint?["summary"] as? String ?? ""
        let plan = blueprint?["plan"] as? String
        return AppProject(id: id, name: name, prompt: prompt, blueprintSummary: summary, plan: plan)
    }

    private func get(path: String, query: [String: String] = [:]) async throws -> Data {
        try await request(path: path, method: "GET", query: query)
    }

    private func post(path: String, body: [String: Any]) async throws -> Data {
        try await request(path: path, method: "POST", body: body)
    }

    private func request(path: String, method: String, query: [String: String] = [:], body: [String: Any]? = nil) async throws -> Data {
        guard var components = URLComponents(url: baseURL.appendingPathComponent(path), resolvingAgainstBaseURL: false) else {
            throw APIError.badURL
        }
        if !query.isEmpty {
            components.queryItems = query.map { URLQueryItem(name: $0.key, value: $0.value) }
        }
        guard let url = components.url else { throw APIError.badURL }
        var req = URLRequest(url: url)
        req.httpMethod = method
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        if let body {
            req.httpBody = try JSONSerialization.data(withJSONObject: body)
        }
        let (data, response) = try await URLSession.shared.data(for: req)
        guard let http = response as? HTTPURLResponse else { throw APIError.http(-1) }
        guard (200..<300).contains(http.statusCode) else { throw APIError.http(http.statusCode) }
        return data
    }
}
