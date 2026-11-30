package com.brigade.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Memory
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.brigade.app.ui.AutomationsScreen
import com.brigade.app.ui.BrainScreen
import com.brigade.app.ui.BuilderScreen
import com.brigade.app.ui.ChatScreen
import com.brigade.app.ui.BrigadeViewModel
import com.brigade.app.ui.SettingsScreen
import com.brigade.app.ui.TeamScreen
import com.brigade.app.ui.theme.BrigadeTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            BrigadeTheme {
                val navController = rememberNavController()
                val vm: BrigadeViewModel = viewModel()
                val backStack by navController.currentBackStackEntryAsState()
                val route = backStack?.destination?.route.orEmpty()
                val tabs = listOf(
                    Triple("team", "Team", Icons.Filled.Groups),
                    Triple("brain", "Brain", Icons.Filled.Memory),
                    Triple("automations", "Automations", Icons.Filled.Schedule),
                    Triple("builder", "Builder", Icons.Filled.Build),
                    Triple("settings", "Settings", Icons.Filled.Settings),
                )
                var selected by remember { mutableStateOf("team") }

                Scaffold(
                    bottomBar = {
                        if (!route.startsWith("chat/")) {
                            NavigationBar {
                                tabs.forEach { (id, label, icon) ->
                                    NavigationBarItem(
                                        selected = selected == id,
                                        onClick = {
                                            selected = id
                                            navController.navigate(id) {
                                                popUpTo("team") { saveState = true }
                                                launchSingleTop = true
                                                restoreState = true
                                            }
                                        },
                                        icon = { Icon(icon, contentDescription = label) },
                                        label = { Text(label) },
                                    )
                                }
                            }
                        }
                    },
                    containerColor = com.brigade.app.ui.theme.Fog,
                ) { padding ->
                    NavHost(
                        navController = navController,
                        startDestination = "team",
                        modifier = Modifier.padding(padding),
                    ) {
                        composable("team") {
                            TeamScreen(
                                onOpenHelper = { id -> navController.navigate("chat/$id") },
                            )
                        }
                        composable(
                            "chat/{helperId}",
                            arguments = listOf(navArgument("helperId") { type = NavType.StringType }),
                        ) { entry ->
                            ChatScreen(
                                helperId = entry.arguments?.getString("helperId").orEmpty(),
                                vm = vm,
                                onBack = { navController.popBackStack() },
                            )
                        }
                        composable("brain") { BrainScreen(vm) }
                        composable("automations") { AutomationsScreen(vm) }
                        composable("builder") { BuilderScreen(vm) }
                        composable("settings") { SettingsScreen(vm) }
                    }
                }
            }
        }
    }
}
