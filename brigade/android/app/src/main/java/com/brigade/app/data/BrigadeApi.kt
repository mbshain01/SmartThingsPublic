package com.brigade.app.data

import com.brigade.app.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class BrigadeApi(
    baseUrl: String = BuildConfig.API_BASE_URL,
) {
    @Volatile
    var baseUrl: String = baseUrl.trimEnd('/')

    private val client = OkHttpClient.Builder()
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .build()

    private val jsonMedia = "application/json; charset=utf-8".toMediaType()

    suspend fun getMe(): String = withContext(Dispatchers.IO) {
        val json = getJson("/api/me")
        json.optString("name", "Teammate")
    }

    suspend fun loadChat(helperId: String): Pair<String?, List<ChatMessage>> = withContext(Dispatchers.IO) {
        val json = getJson("/api/chat?helperId=$helperId")
        val conversationId = json.optString("conversationId").ifBlank { null }
        conversationId to parseMessages(json.optJSONArray("messages"))
    }

    suspend fun sendChat(helperId: String, conversationId: String?, message: String): Triple<String, ChatMessage, String> =
        withContext(Dispatchers.IO) {
            val body = JSONObject()
                .put("helperId", helperId)
                .put("message", message)
            if (!conversationId.isNullOrBlank()) body.put("conversationId", conversationId)
            val json = postJson("/api/chat", body)
            val msg = json.getJSONObject("message")
            Triple(
                json.getString("conversationId"),
                ChatMessage(msg.getString("id"), msg.getString("role"), msg.getString("content")),
                json.optString("mode", "sample"),
            )
        }

    suspend fun listBrain(): List<BrainEntry> = withContext(Dispatchers.IO) {
        val json = getJson("/api/brain")
        val arr = json.optJSONArray("entries") ?: JSONArray()
        buildList {
            for (i in 0 until arr.length()) {
                val row = arr.getJSONObject(i)
                add(
                    BrainEntry(
                        id = row.getString("id"),
                        title = row.getString("title"),
                        content = row.getString("content"),
                        kind = row.optString("kind", "note"),
                    ),
                )
            }
        }
    }

    suspend fun addBrain(title: String, content: String, kind: String) = withContext(Dispatchers.IO) {
        postJson(
            "/api/brain",
            JSONObject().put("title", title).put("content", content).put("kind", kind),
        )
        Unit
    }

    suspend fun deleteBrain(id: String) = withContext(Dispatchers.IO) {
        request("DELETE", "/api/brain?id=$id")
        Unit
    }

    suspend fun listAutomations(): List<AutomationItem> = withContext(Dispatchers.IO) {
        val json = getJson("/api/automations")
        val arr = json.optJSONArray("automations") ?: JSONArray()
        buildList {
            for (i in 0 until arr.length()) {
                val row = arr.getJSONObject(i)
                add(
                    AutomationItem(
                        id = row.getString("id"),
                        helperId = row.getString("helperId"),
                        name = row.getString("name"),
                        prompt = row.getString("prompt"),
                        schedule = row.optString("schedule", "daily"),
                        lastResult = row.optString("lastResult").ifBlank { null },
                    ),
                )
            }
        }
    }

    suspend fun createAutomation(helperId: String, name: String, prompt: String, schedule: String) =
        withContext(Dispatchers.IO) {
            postJson(
                "/api/automations",
                JSONObject()
                    .put("helperId", helperId)
                    .put("name", name)
                    .put("prompt", prompt)
                    .put("schedule", schedule),
            )
            Unit
        }

    suspend fun runAutomation(id: String): String = withContext(Dispatchers.IO) {
        val json = postJson(
            "/api/automations",
            JSONObject().put("action", "run").put("id", id),
        )
        json.optString("result")
    }

    suspend fun listProjects(): List<AppProject> = withContext(Dispatchers.IO) {
        val json = getJson("/api/apps")
        val arr = json.optJSONArray("projects") ?: JSONArray()
        buildList {
            for (i in 0 until arr.length()) {
                parseProject(arr.getJSONObject(i))?.let { add(it) }
            }
        }
    }

    suspend fun generateApp(prompt: String): AppProject = withContext(Dispatchers.IO) {
        val json = postJson("/api/apps", JSONObject().put("prompt", prompt))
        parseProject(json) ?: error("Could not parse blueprint")
    }

    private fun parseProject(row: JSONObject): AppProject? {
        val id = row.optString("id")
        val name = row.optString("name")
        val prompt = row.optString("prompt")
        if (id.isBlank() || name.isBlank()) return null
        val blueprint = row.optJSONObject("blueprint")
        return AppProject(
            id = id,
            name = name,
            prompt = prompt,
            summary = blueprint?.optString("summary").orEmpty(),
            plan = blueprint?.optString("plan")?.ifBlank { null },
        )
    }

    private fun parseMessages(arr: JSONArray?): List<ChatMessage> {
        if (arr == null) return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val row = arr.getJSONObject(i)
                add(
                    ChatMessage(
                        id = row.getString("id"),
                        role = row.getString("role"),
                        content = row.getString("content"),
                    ),
                )
            }
        }
    }

    private fun getJson(path: String): JSONObject = JSONObject(request("GET", path))

    private fun postJson(path: String, body: JSONObject): JSONObject =
        JSONObject(request("POST", path, body.toString()))

    private fun request(method: String, path: String, body: String? = null): String {
        val builder = Request.Builder().url("$baseUrl$path")
        when (method) {
            "GET" -> builder.get()
            "DELETE" -> builder.delete()
            else -> builder.method(method, (body ?: "{}").toRequestBody(jsonMedia))
        }
        client.newCall(builder.build()).execute().use { response ->
            val text = response.body?.string().orEmpty()
            if (!response.isSuccessful) {
                error("HTTP ${response.code}: ${text.take(160)}")
            }
            return text.ifBlank { "{}" }
        }
    }
}
