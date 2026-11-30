package com.brigade.app.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.brigade.app.BuildConfig
import com.brigade.app.data.AppProject
import com.brigade.app.data.AutomationItem
import com.brigade.app.data.BrainEntry
import com.brigade.app.data.ChatMessage
import com.brigade.app.data.BrigadeApi
import kotlinx.coroutines.launch

class BrigadeViewModel : ViewModel() {
    private val api = BrigadeApi()

    var viewerName by mutableStateOf("Teammate")
        private set
    var apiBase by mutableStateOf(BuildConfig.API_BASE_URL)
    var status by mutableStateOf<String?>(null)
    var brain by mutableStateOf<List<BrainEntry>>(emptyList())
        private set
    var automations by mutableStateOf<List<AutomationItem>>(emptyList())
        private set
    var projects by mutableStateOf<List<AppProject>>(emptyList())
        private set

    init {
        refreshAll()
    }

    fun refreshAll() {
        viewModelScope.launch {
            runCatching {
                viewerName = api.getMe()
                brain = api.listBrain()
                automations = api.listAutomations()
                projects = api.listProjects()
                status = null
            }.onFailure { status = it.message }
        }
    }

    fun connect() {
        api.baseUrl = apiBase.trimEnd('/')
        refreshAll()
    }

    fun loadChat(helperId: String, onResult: (String?, List<ChatMessage>) -> Unit) {
        viewModelScope.launch {
            runCatching { api.loadChat(helperId) }
                .onSuccess { onResult(it.first, it.second) }
                .onFailure { status = it.message }
        }
    }

    fun sendChat(
        helperId: String,
        conversationId: String?,
        message: String,
        onResult: (String, ChatMessage, String) -> Unit,
    ) {
        viewModelScope.launch {
            runCatching { api.sendChat(helperId, conversationId, message) }
                .onSuccess { onResult(it.first, it.second, it.third) }
                .onFailure { status = it.message }
        }
    }

    fun saveBrain(title: String, content: String, kind: String) {
        viewModelScope.launch {
            runCatching {
                api.addBrain(title, content, kind)
                brain = api.listBrain()
            }.onFailure { status = it.message }
        }
    }

    fun deleteBrain(id: String) {
        viewModelScope.launch {
            runCatching {
                api.deleteBrain(id)
                brain = api.listBrain()
            }.onFailure { status = it.message }
        }
    }

    fun createAutomation(helperId: String, name: String, prompt: String, schedule: String) {
        viewModelScope.launch {
            runCatching {
                api.createAutomation(helperId, name, prompt, schedule)
                automations = api.listAutomations()
            }.onFailure { status = it.message }
        }
    }

    fun runAutomation(id: String, onResult: (String) -> Unit) {
        viewModelScope.launch {
            runCatching {
                val result = api.runAutomation(id)
                automations = api.listAutomations()
                onResult(result)
            }.onFailure { status = it.message }
        }
    }

    fun generateApp(prompt: String, onResult: (AppProject) -> Unit) {
        viewModelScope.launch {
            runCatching {
                val project = api.generateApp(prompt)
                projects = api.listProjects()
                onResult(project)
            }.onFailure { status = it.message }
        }
    }
}
