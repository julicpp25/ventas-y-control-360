package com.vozlocal.pos.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun PinLoginScreen(onLoginSuccess: (String, String) -> Unit) {
    var pin by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf("") }

    val handleNumPress = { num: String ->
        if (pin.length < 4) {
            val newPin = pin + num
            pin = newPin
            if (newPin.length == 4) {
                if (newPin == "1234") {
                    onLoginSuccess("admin", "Administrador")
                } else if (newPin == "1111") {
                    onLoginSuccess("seller", "Vendedor (Juan)")
                } else {
                    errorMessage = "PIN Incorrecto (Admin: 1234, Vendedor: 1111)"
                    pin = ""
                }
            }
        }
    }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = Color(0xFF0F172A)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Card(
                modifier = Modifier.widthIn(max = 360.dp),
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "VozLocal POS",
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF1E293B)
                    )
                    Text(
                        text = "Ingrese PIN de Acceso",
                        fontSize = 12.sp,
                        color = Color(0xFF64748B),
                        modifier = Modifier.padding(top = 4.dp, bottom = 24.dp)
                    )

                    // Dots indicator
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        modifier = Modifier.padding(bottom = 24.dp)
                    ) {
                        for (i in 0..3) {
                            Box(
                                modifier = Modifier
                                    .size(16.dp)
                                    .background(
                                        if (pin.length > i) Color(0xFF059669) else Color(0xFFE2E8F0),
                                        CircleShape
                                    )
                            )
                        }
                    }

                    if (errorMessage.isNotEmpty()) {
                        Text(
                            text = errorMessage,
                            color = Color(0xFFDC2626),
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier.padding(bottom = 16.dp)
                        )
                    }

                    // Numpad grid
                    val buttons = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK")

                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        buttons.chunked(3).forEach { row ->
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                row.forEach { btn ->
                                    Button(
                                        onClick = {
                                            if (btn == "C") pin = ""
                                            else if (btn != "OK" && btn.length == 1) handleNumPress(btn)
                                        },
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(56.dp),
                                        shape = RoundedCornerShape(16.dp),
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = if (btn == "OK") Color(0xFF059669) else Color(0xFFF1F5F9),
                                            contentColor = if (btn == "OK") Color.White else Color(0xFF1E293B)
                                        )
                                    ) {
                                        Text(text = btn, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "Admin: 1234 | Vendedor: 1111",
                        fontSize = 11.sp,
                        color = Color(0xFF94A3B8)
                    )
                }
            }
        }
    }
}
