package com.vozlocal.pos

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import com.vozlocal.pos.ui.screens.PinLoginScreen
import com.vozlocal.pos.ui.screens.QuickSaleScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            var currentUserRole by remember { mutableStateOf<String?>(null) }
            var currentUserName by remember { mutableStateOf<String>("") }

            MaterialTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    if (currentUserRole == null) {
                        PinLoginScreen { role, name ->
                            currentUserRole = role
                            currentUserName = name
                        }
                    } else {
                        QuickSaleScreen(
                            userRole = currentUserRole!!,
                            userName = currentUserName,
                            onLogout = { currentUserRole = null }
                        )
                    }
                }
            }
        }
    }
}
