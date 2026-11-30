import SwiftUI

struct TeamView: View {
    private let helpers = BrigadeHelpers.all

    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 14) {
                Text("Your AI workforce")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(Color(hex: "0F5C57"))
                    .textCase(.uppercase)
                Text("Meet the team")
                    .font(.largeTitle.bold())
                Text("Delegate to a specialist. Brain context applies on every chat.")
                    .foregroundStyle(.secondary)

                ForEach(helpers) { helper in
                    NavigationLink(value: helper) {
                        HelperCard(helper: helper)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding()
        }
        .background(Color(hex: "F4FAF7").ignoresSafeArea())
        .navigationTitle("Brigade")
        .navigationDestination(for: Helper.self) { helper in
            ChatView(helper: helper)
        }
    }
}

struct HelperCard: View {
    let helper: Helper

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Circle()
                    .fill(Color(hex: helper.accentHex))
                    .frame(width: 12, height: 12)
                Text(helper.role.uppercased())
                    .font(.caption2.weight(.bold))
                    .foregroundStyle(.secondary)
                Spacer()
            }
            Text(helper.name)
                .font(.title2.bold())
                .foregroundStyle(.primary)
            Text(helper.tagline)
                .font(.subheadline)
                .foregroundStyle(.secondary)
            Text(helper.skills.joined(separator: " · "))
                .font(.caption)
                .foregroundStyle(Color(hex: "0F5C57"))
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(.white.opacity(0.9))
        .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 20, style: .continuous)
                .stroke(Color.black.opacity(0.08), lineWidth: 1)
        )
    }
}
