import SwiftUI

struct BuilderView: View {
    @EnvironmentObject private var store: AppStore
    @State private var prompt = "A client portal where freelancers share proposals, invoices, and project updates with customers."
    @State private var active: AppProject?
    @State private var generating = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("App Builder")
                    .font(.largeTitle.bold())
                Text("Describe a product. Forge returns a blueprint you can iterate on.")
                    .foregroundStyle(.secondary)

                TextField("Product prompt", text: $prompt, axis: .vertical)
                    .lineLimit(4...10)
                    .textFieldStyle(.roundedBorder)

                Button {
                    Task { await generate() }
                } label: {
                    Text(generating ? "Forging…" : "Generate blueprint")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .tint(Color(hex: "071618"))
                .disabled(generating || prompt.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)

                if let active {
                    VStack(alignment: .leading, spacing: 8) {
                        Text(active.name).font(.title2.bold())
                        Text(active.blueprintSummary).foregroundStyle(.secondary)
                        if let plan = active.plan {
                            Text(plan)
                                .font(.footnote)
                                .padding()
                                .foregroundStyle(Color(hex: "E8F3EF"))
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(Color(hex: "071618"))
                                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                        }
                    }
                    .padding()
                    .background(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                }

                Text("Recent")
                    .font(.headline)
                ForEach(store.projects) { project in
                    Button {
                        active = project
                    } label: {
                        VStack(alignment: .leading) {
                            Text(project.name).font(.headline)
                            Text(project.prompt)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                                .lineLimit(2)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding()
                        .background(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding()
        }
        .background(Color(hex: "F4FAF7").ignoresSafeArea())
        .navigationTitle("Builder")
        .refreshable { await store.refreshProjects() }
    }

    private func generate() async {
        generating = true
        defer { generating = false }
        do {
            active = try await APIClient.shared.generateApp(prompt: prompt)
            await store.refreshProjects()
        } catch {
            store.statusMessage = error.localizedDescription
        }
    }
}
