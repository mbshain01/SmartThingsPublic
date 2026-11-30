package com.brigade.app.data

data class Helper(
    val id: String,
    val name: String,
    val role: String,
    val tagline: String,
    val skills: List<String>,
    val accent: Long,
)

data class ChatMessage(
    val id: String,
    val role: String,
    val content: String,
)

data class BrainEntry(
    val id: String,
    val title: String,
    val content: String,
    val kind: String,
)

data class AutomationItem(
    val id: String,
    val helperId: String,
    val name: String,
    val prompt: String,
    val schedule: String,
    val lastResult: String?,
)

data class AppProject(
    val id: String,
    val name: String,
    val prompt: String,
    val summary: String,
    val plan: String?,
)

object BrigadeHelpers {
    val all = listOf(
        Helper("scout", "Scout", "Strategy", "Turns market noise into a clear plan.", listOf("Market maps", "Pricing", "Launch plans"), 0xFF7DFFB3),
        Helper("mira", "Mira", "Support", "Drafts replies that sound like your brand.", listOf("Inbox drafts", "FAQ builders", "Tone matching"), 0xFF8FD3FF),
        Helper("quill", "Quill", "Copy", "Writes words that convert without sounding corporate.", listOf("Headlines", "Landing copy", "Ads"), 0xFFF0D060),
        Helper("pulse", "Pulse", "Social", "Keeps your channels alive with a point of view.", listOf("Post packs", "Calendars", "Hooks"), 0xFFFF8FB8),
        Helper("ember", "Ember", "Email", "Sequences that earn the open, not beg for it.", listOf("Sequences", "Subject lines", "Newsletters"), 0xFFFFB26B),
        Helper("ledger", "Ledger", "Data", "Finds the story inside the numbers.", listOf("KPI briefs", "Cohorts", "Experiments"), 0xFFB8E986),
        Helper("atlas", "Atlas", "SEO", "Maps search intent to pages that rank.", listOf("Keyword maps", "Briefs", "Audits"), 0xFF7EC8FF),
        Helper("nova", "Nova", "Ops", "Runs the day so you can run the company.", listOf("Briefs", "Agendas", "Checklists"), 0xFFC9B6FF),
        Helper("harbor", "Harbor", "Sales", "Turns prospects into conversations worth having.", listOf("Outreach", "Proposals", "Scripts"), 0xFF5EEAD4),
        Helper("forge", "Forge", "Builder", "Turns a product idea into a working app blueprint.", listOf("Blueprints", "Schemas", "Page flows"), 0xFFFF9F43),
    )

    fun named(id: String) = all.find { it.id == id }
}
