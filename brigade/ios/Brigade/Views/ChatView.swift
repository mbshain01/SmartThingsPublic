import SwiftUI

struct ChatView: View {
    let helper: Helper
    @State private var messages: [ChatMessage] = []
    @State private var conversationId: String?
    @State private var draft = ""
    @State private var mode: String?
    @State private var sending = false
    @State private var error: String?

    var body: some View {
        VStack(spacing: 0) {
            ScrollViewReader { proxy in
                ScrollView {
                    LazyVStack(alignment: .leading, spacing: 12) {
                        ForEach(messages) { message in
                            HStack {
                                if message.role == "user" { Spacer(minLength: 40) }
                                Text(message.content)
                                    .padding(12)
                                    .background(message.role == "user" ? Color(hex: "071618") : Color.white)
                                    .foregroundStyle(message.role == "user" ? Color(hex: "9DFF7A") : .primary)
                                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                                if message.role != "user" { Spacer(minLength: 40) }
                            }
                            .id(message.id)
                        }
                    }
                    .padding()
                }
                .onChange(of: messages.count) { _, _ in
                    if let last = messages.last?.id {
                        withAnimation { proxy.scrollTo(last, anchor: .bottom) }
                    }
                }
            }

            if let mode, mode == "sample" {
                Text("Sample mode — add OPENAI_API_KEY on the server for live replies.")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .padding(.horizontal)
            }
            if let error {
                Text(error).font(.caption).foregroundStyle(.red).padding(.horizontal)
            }

            HStack(spacing: 10) {
                TextField("Message \(helper.name)…", text: $draft, axis: .vertical)
                    .textFieldStyle(.roundedBorder)
                    .lineLimit(1...4)
                Button {
                    Task { await send() }
                } label: {
                    Image(systemName: "arrow.up.circle.fill")
                        .font(.system(size: 32))
                        .foregroundStyle(Color(hex: "0F5C57"))
                }
                .disabled(draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || sending)
            }
            .padding()
            .background(.ultraThinMaterial)
        }
        .background(Color(hex: "F4FAF7").ignoresSafeArea())
        .navigationTitle(helper.name)
        .navigationBarTitleDisplayMode(.inline)
        .task { await load() }
    }

    private func load() async {
        do {
            let result = try await APIClient.shared.loadChat(helperId: helper.id)
            conversationId = result.conversationId
            messages = result.messages
        } catch {
            self.error = error.localizedDescription
        }
    }

    private func send() async {
        let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        draft = ""
        messages.append(ChatMessage(id: UUID().uuidString, role: "user", content: text))
        sending = true
        defer { sending = false }
        do {
            let result = try await APIClient.shared.sendChat(
                helperId: helper.id,
                conversationId: conversationId,
                message: text
            )
            conversationId = result.conversationId
            messages.append(result.reply)
            mode = result.mode
            error = nil
        } catch {
            self.error = error.localizedDescription
        }
    }
}
