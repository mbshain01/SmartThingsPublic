package com.brigade.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.brigade.app.data.AppProject
import com.brigade.app.data.ChatMessage
import com.brigade.app.data.BrigadeHelpers
import com.brigade.app.ui.theme.Ink
import com.brigade.app.ui.theme.Lime
import com.brigade.app.ui.theme.Teal

@Composable
fun TeamScreen(onOpenHelper: (String) -> Unit) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("YOUR AI WORKFORCE", color = Teal, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
            Text("Meet the team", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold)
            Text("Open in Android Studio · talks to the Brigade API", color = Color.Gray)
            Spacer(Modifier.height(8.dp))
        }
        items(BrigadeHelpers.all) { helper ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onOpenHelper(helper.id) },
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
            ) {
                Column(Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            Modifier
                                .height(12.dp)
                                .width(12.dp)
                                .background(Color(helper.accent), CircleShape),
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(helper.role.uppercase(), style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                    }
                    Text(helper.name, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                    Text(helper.tagline, color = Color.Gray)
                    Text(helper.skills.joinToString(" · "), color = Teal, style = MaterialTheme.typography.labelMedium)
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChatScreen(helperId: String, vm: BrigadeViewModel, onBack: () -> Unit) {
    val helper = BrigadeHelpers.named(helperId)
    var messages by remember { mutableStateOf(listOf<ChatMessage>()) }
    var conversationId by remember { mutableStateOf<String?>(null) }
    var draft by remember { mutableStateOf("") }
    var mode by remember { mutableStateOf<String?>(null) }
    var sending by remember { mutableStateOf(false) }

    LaunchedEffect(helperId) {
        vm.loadChat(helperId) { cid, msgs ->
            conversationId = cid
            messages = msgs
        }
    }

    Column(Modifier.fillMaxSize()) {
        TopAppBar(
            title = { Text(helper?.name ?: "Chat") },
            navigationIcon = {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                }
            },
        )
        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(horizontal = 12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            contentPadding = PaddingValues(vertical = 12.dp),
        ) {
            items(messages, key = { it.id }) { message ->
                val mine = message.role == "user"
                Row(Modifier.fillMaxWidth(), horizontalArrangement = if (mine) Arrangement.End else Arrangement.Start) {
                    Text(
                        text = message.content,
                        modifier = Modifier
                            .fillMaxWidth(0.85f)
                            .background(if (mine) Ink else Color.White, RoundedCornerShape(16.dp))
                            .padding(12.dp),
                        color = if (mine) Lime else Ink,
                    )
                }
            }
        }
        if (mode == "sample") {
            Text(
                "Sample mode — add OPENAI_API_KEY on the server for live replies.",
                modifier = Modifier.padding(horizontal = 16.dp),
                style = MaterialTheme.typography.labelSmall,
                color = Color.Gray,
            )
        }
        Row(
            Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            OutlinedTextField(
                value = draft,
                onValueChange = { draft = it },
                modifier = Modifier.weight(1f),
                placeholder = { Text("Message ${helper?.name ?: ""}…") },
            )
            IconButton(
                onClick = {
                    val text = draft.trim()
                    if (text.isEmpty() || sending) return@IconButton
                    draft = ""
                    messages = messages + ChatMessage(System.currentTimeMillis().toString(), "user", text)
                    sending = true
                    vm.sendChat(helperId, conversationId, text) { cid, reply, replyMode ->
                        conversationId = cid
                        messages = messages + reply
                        mode = replyMode
                        sending = false
                    }
                },
                enabled = !sending,
            ) {
                Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Send", tint = Teal)
            }
        }
    }
}

@Composable
fun BrainScreen(vm: BrigadeViewModel) {
    var title by remember { mutableStateOf("") }
    var content by remember { mutableStateOf("") }
    var kind by remember { mutableStateOf("brand") }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("Brain", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold)
            Text("Shared memory for every employee", color = Color.Gray)
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(title, { title = it }, label = { Text("Title") }, modifier = Modifier.fillMaxWidth())
            Spacer(Modifier.height(8.dp))
            KindPicker(kind) { kind = it }
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(content, { content = it }, label = { Text("Content") }, modifier = Modifier.fillMaxWidth(), minLines = 4)
            Spacer(Modifier.height(8.dp))
            Button(onClick = {
                if (title.isNotBlank() && content.isNotBlank()) {
                    vm.saveBrain(title, content, kind)
                    title = ""
                    content = ""
                }
            }) { Text("Save to Brain") }
        }
        items(vm.brain, key = { it.id }) { entry ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(16.dp)) {
                Column(Modifier.padding(16.dp)) {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(entry.kind.uppercase(), style = MaterialTheme.typography.labelSmall, color = Color.Gray)
                        TextButton(onClick = { vm.deleteBrain(entry.id) }) { Text("Remove") }
                    }
                    Text(entry.title, fontWeight = FontWeight.Bold)
                    Text(entry.content, color = Color.Gray)
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun KindPicker(value: String, onChange: (String) -> Unit) {
    var expanded by remember { mutableStateOf(false) }
    val options = listOf("brand", "product", "policy", "note")
    ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }) {
        OutlinedTextField(
            value = value,
            onValueChange = {},
            readOnly = true,
            label = { Text("Kind") },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded) },
            modifier = Modifier
                .menuAnchor()
                .fillMaxWidth(),
        )
        ExposedDropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            options.forEach {
                DropdownMenuItem(text = { Text(it) }, onClick = {
                    onChange(it)
                    expanded = false
                })
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AutomationsScreen(vm: BrigadeViewModel) {
    var name by remember { mutableStateOf("") }
    var prompt by remember { mutableStateOf("") }
    var helperId by remember { mutableStateOf("pulse") }
    var schedule by remember { mutableStateOf("daily") }
    var latest by remember { mutableStateOf<String?>(null) }
    var helperExpanded by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("Automations", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold)
            OutlinedTextField(name, { name = it }, label = { Text("Name") }, modifier = Modifier.fillMaxWidth())
            Spacer(Modifier.height(8.dp))
            ExposedDropdownMenuBox(expanded = helperExpanded, onExpandedChange = { helperExpanded = it }) {
                OutlinedTextField(
                    value = BrigadeHelpers.named(helperId)?.let { "${it.name} · ${it.role}" } ?: helperId,
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Employee") },
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(helperExpanded) },
                    modifier = Modifier
                        .menuAnchor()
                        .fillMaxWidth(),
                )
                ExposedDropdownMenu(expanded = helperExpanded, onDismissRequest = { helperExpanded = false }) {
                    BrigadeHelpers.all.forEach {
                        DropdownMenuItem(text = { Text("${it.name} · ${it.role}") }, onClick = {
                            helperId = it.id
                            helperExpanded = false
                        })
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            var scheduleExpanded by remember { mutableStateOf(false) }
            ExposedDropdownMenuBox(expanded = scheduleExpanded, onExpandedChange = { scheduleExpanded = it }) {
                OutlinedTextField(
                    value = schedule,
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Schedule") },
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(scheduleExpanded) },
                    modifier = Modifier
                        .menuAnchor()
                        .fillMaxWidth(),
                )
                ExposedDropdownMenu(expanded = scheduleExpanded, onDismissRequest = { scheduleExpanded = false }) {
                    listOf("hourly", "daily", "weekly").forEach {
                        DropdownMenuItem(text = { Text(it) }, onClick = {
                            schedule = it
                            scheduleExpanded = false
                        })
                    }
                }
            }
            Spacer(Modifier.height(8.dp))
            OutlinedTextField(prompt, { prompt = it }, label = { Text("Prompt") }, modifier = Modifier.fillMaxWidth(), minLines = 3)
            Spacer(Modifier.height(8.dp))
            Button(onClick = {
                if (name.isNotBlank() && prompt.isNotBlank()) {
                    vm.createAutomation(helperId, name, prompt, schedule)
                    name = ""
                    prompt = ""
                }
            }) { Text("Create automation") }
        }
        items(vm.automations, key = { it.id }) { item ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(16.dp)) {
                Column(Modifier.padding(16.dp)) {
                    Text(item.name, fontWeight = FontWeight.Bold)
                    Text("${BrigadeHelpers.named(item.helperId)?.name ?: item.helperId} · ${item.schedule}", color = Color.Gray)
                    Text(item.prompt)
                    Button(onClick = { vm.runAutomation(item.id) { latest = it } }) { Text("Run now") }
                }
            }
        }
        latest?.let {
            item {
                Text(
                    it,
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(Ink, RoundedCornerShape(16.dp))
                        .padding(16.dp),
                    color = Lime,
                )
            }
        }
    }
}

@Composable
fun BuilderScreen(vm: BrigadeViewModel) {
    var prompt by remember {
        mutableStateOf("A client portal where freelancers share proposals, invoices, and project updates with customers.")
    }
    var active by remember { mutableStateOf<AppProject?>(null) }
    var generating by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Text("App Builder", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold)
            Text("Marblism-style blueprints from a prompt", color = Color.Gray)
            OutlinedTextField(prompt, { prompt = it }, label = { Text("Product prompt") }, modifier = Modifier.fillMaxWidth(), minLines = 4)
            Spacer(Modifier.height(8.dp))
            Button(
                onClick = {
                    if (prompt.isBlank() || generating) return@Button
                    generating = true
                    vm.generateApp(prompt) {
                        active = it
                        generating = false
                    }
                },
                enabled = !generating,
            ) { Text(if (generating) "Forging…" else "Generate blueprint") }
        }
        active?.let { project ->
            item {
                Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(16.dp)) {
                    Column(Modifier.padding(16.dp)) {
                        Text(project.name, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                        Text(project.summary, color = Color.Gray)
                        project.plan?.let {
                            Spacer(Modifier.height(8.dp))
                            Text(
                                it,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(Ink, RoundedCornerShape(12.dp))
                                    .padding(12.dp),
                                color = Lime,
                            )
                        }
                    }
                }
            }
        }
        item { Text("Recent", fontWeight = FontWeight.Bold) }
        items(vm.projects, key = { it.id }) { project ->
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { active = project },
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(14.dp),
            ) {
                Column(Modifier.padding(14.dp)) {
                    Text(project.name, fontWeight = FontWeight.Bold)
                    Text(project.prompt, color = Color.Gray, maxLines = 2)
                }
            }
        }
    }
}

@Composable
fun SettingsScreen(vm: BrigadeViewModel) {
    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Settings", style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold)
        Text("Viewer: ${vm.viewerName}")
        OutlinedTextField(
            value = vm.apiBase,
            onValueChange = { vm.apiBase = it },
            label = { Text("API base URL") },
            modifier = Modifier.fillMaxWidth(),
        )
        Text(
            "Emulator default is http://10.0.2.2:3000 (host localhost). On a physical device, use your computer’s LAN IP or the published Brigade URL.",
            color = Color.Gray,
            style = MaterialTheme.typography.bodySmall,
        )
        Button(onClick = { vm.connect() }) { Text("Connect") }
        vm.status?.let { Text(it, color = Color.Red) }
    }
}
