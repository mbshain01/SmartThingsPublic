import SwiftUI

struct BrainView: View {
    @EnvironmentObject private var store: AppStore
    @State private var title = ""
    @State private var content = ""
    @State private var kind = "brand"

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("Shared memory")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(Color(hex: "0F5C57"))
                    .textCase(.uppercase)
                Text("Brain")
                    .font(.largeTitle.bold())
                Text("Teach every employee your brand once.")
                    .foregroundStyle(.secondary)

                VStack(spacing: 10) {
                    TextField("Title", text: $title)
                        .textFieldStyle(.roundedBorder)
                    Picker("Kind", selection: $kind) {
                        Text("Brand").tag("brand")
                        Text("Product").tag("product")
                        Text("Policy").tag("policy")
                        Text("Note").tag("note")
                    }
                    .pickerStyle(.segmented)
                    TextField("Content", text: $content, axis: .vertical)
                        .lineLimit(4...10)
                        .textFieldStyle(.roundedBorder)
                    Button("Save to Brain") {
                        Task { await save() }
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color(hex: "071618"))
                }
                .padding()
                .background(.white)
                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))

                ForEach(store.brain) { entry in
                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Text(entry.kind.uppercased())
                                .font(.caption2.weight(.bold))
                                .foregroundStyle(.secondary)
                            Spacer()
                            Button("Remove", role: .destructive) {
                                Task {
                                    try? await APIClient.shared.deleteBrain(id: entry.id)
                                    await store.refreshBrain()
                                }
                            }
                            .font(.caption)
                        }
                        Text(entry.title).font(.headline)
                        Text(entry.content).font(.subheadline).foregroundStyle(.secondary)
                    }
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                }
            }
            .padding()
        }
        .background(Color(hex: "F4FAF7").ignoresSafeArea())
        .navigationTitle("Brain")
        .refreshable { await store.refreshBrain() }
    }

    private func save() async {
        guard !title.isEmpty, !content.isEmpty else { return }
        do {
            try await APIClient.shared.addBrain(title: title, content: content, kind: kind)
            title = ""
            content = ""
            await store.refreshBrain()
        } catch {
            store.statusMessage = error.localizedDescription
        }
    }
}
