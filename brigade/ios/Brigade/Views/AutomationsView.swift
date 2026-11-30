import SwiftUI

struct AutomationsView: View {
    @EnvironmentObject private var store: AppStore
    @State private var name = ""
    @State private var prompt = ""
    @State private var helperId = "pulse"
    @State private var schedule = "daily"
    @State private var latestResult: String?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Text("Automations")
                    .font(.largeTitle.bold())
                Text("Schedule recurring work, or run it now from your phone.")
                    .foregroundStyle(.secondary)

                VStack(spacing: 10) {
                    TextField("Name", text: $name).textFieldStyle(.roundedBorder)
                    Picker("Employee", selection: $helperId) {
                        ForEach(BrigadeHelpers.all) { helper in
                            Text("\(helper.name) · \(helper.role)").tag(helper.id)
                        }
                    }
                    Picker("Schedule", selection: $schedule) {
                        Text("Hourly").tag("hourly")
                        Text("Daily").tag("daily")
                        Text("Weekly").tag("weekly")
                    }
                    .pickerStyle(.segmented)
                    TextField("Prompt", text: $prompt, axis: .vertical)
                        .lineLimit(3...8)
                        .textFieldStyle(.roundedBorder)
                    Button("Create automation") {
                        Task { await create() }
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(Color(hex: "071618"))
                }
                .padding()
                .background(.white)
                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))

                ForEach(store.automations) { item in
                    VStack(alignment: .leading, spacing: 8) {
                        Text(item.name).font(.headline)
                        Text("\(BrigadeHelpers.named(item.helperId)?.name ?? item.helperId) · \(item.schedule)")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        Text(item.prompt).font(.subheadline)
                        Button("Run now") {
                            Task {
                                latestResult = try? await APIClient.shared.runAutomation(id: item.id)
                                await store.refreshAutomations()
                            }
                        }
                        .buttonStyle(.bordered)
                    }
                    .padding()
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(.white)
                    .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                }

                if let latestResult {
                    Text(latestResult)
                        .font(.footnote)
                        .padding()
                        .foregroundStyle(Color(hex: "E8F3EF"))
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(Color(hex: "071618"))
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                }
            }
            .padding()
        }
        .background(Color(hex: "F4FAF7").ignoresSafeArea())
        .navigationTitle("Automations")
        .refreshable { await store.refreshAutomations() }
    }

    private func create() async {
        guard !name.isEmpty, !prompt.isEmpty else { return }
        do {
            try await APIClient.shared.createAutomation(
                helperId: helperId,
                name: name,
                prompt: prompt,
                schedule: schedule
            )
            name = ""
            prompt = ""
            await store.refreshAutomations()
        } catch {
            store.statusMessage = error.localizedDescription
        }
    }
}
