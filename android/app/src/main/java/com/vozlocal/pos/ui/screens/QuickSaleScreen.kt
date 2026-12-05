package com.vozlocal.pos.ui.screens

import android.speech.tts.TextToSpeech
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.util.*

data class SaleItem(val amount: Double, val rawText: String)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QuickSaleScreen(userRole: String, userName: String, onLogout: () -> Unit) {
    val context = LocalContext.current
    val items = remember { mutableStateListOf<SaleItem>() }
    val isListening = remember { mutableStateOf(false) }
    val transcript = remember { mutableStateOf("Toque el micrófono y diga montos. Diga 'sumar' para cobrar.") }

    var tts: TextToSpeech? by remember { mutableStateOf(null) }
    
    DisposableEffect(Unit) {
        val speech = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                tts?.language = Locale("es", "ES")
            }
        }
        tts = speech
        onDispose {
            speech.stop()
            speech.shutdown()
        }
    }

    val totalSum = items.sumOf { it.amount }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("VozLocal POS - $userName", fontSize = 16.sp, fontWeight = FontWeight.Bold) },
                actions = {
                    IconButton(onClick = onLogout) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Cerrar Sesión", tint = Color.White)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color(0xFF0F172A), titleContentColor = Color.White)
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .background(Color(0xFFF8FAFC))
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Voice Banner Card
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A))
            ) {
                Row(
                    modifier = Modifier.padding(20.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (isListening.value) "🎤 Escuchando voz..." else "Modo Voz Activo",
                            color = Color(0xFF10B981),
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = transcript.value,
                            color = Color.White,
                            fontSize = 13.sp,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                    }

                    IconButton(
                        onClick = {
                            isListening.value = !isListening.value
                            if (isListening.value) {
                                tts?.speak("Escuchando montos. Diga sumar al terminar.", TextToSpeech.QUEUE_FLUSH, null, null)
                            }
                        },
                        modifier = Modifier
                            .size(60.dp)
                            .background(if (isListening.value) Color(0xFFEF4444) else Color(0xFF10B981), CircleShape)
                    ) {
                        if (isListening.value) {
                            Icon(Icons.Default.Close, contentDescription = "Detener", tint = Color.White)
                        } else {
                            Text("🎤", fontSize = 24.sp)
                        }
                    }
                }
            }

            // Tally list
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Montos en Cuenta (${items.size})", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        if (items.isNotEmpty()) {
                            TextButton(onClick = { items.clear() }) {
                                Text("Limpiar", color = Color(0xFFEF4444), fontSize = 12.sp)
                            }
                        }
                    }

                    Divider(modifier = Modifier.padding(vertical = 8.dp))

                    if (items.isEmpty()) {
                        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            Text("No hay montos agregados", color = Color(0xFF94A3B8), fontSize = 13.sp)
                        }
                    } else {
                        LazyColumn(
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            itemsIndexed(items) { index, item ->
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFF1F5F9),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier.padding(12.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text("${index + 1}. ${item.rawText}", fontSize = 13.sp, color = Color(0xFF64748B))
                                        Text("$${String.format(Locale.US, "%.2f", item.amount)}", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Bottom Total & Sum Action
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Total a Pagar:", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color(0xFF64748B))
                        Text("$${String.format(Locale.US, "%.2f", totalSum)}", fontSize = 26.sp, fontWeight = FontWeight.Extrabold, color = Color(0xFF0F172A))
                    }

                    Button(
                        onClick = {
                            if (items.isNotEmpty()) {
                                tts?.speak("Total sumado: $totalSum soles. Venta guardada.", TextToSpeech.QUEUE_FLUSH, null, null)
                                items.clear()
                            }
                        },
                        enabled = items.isNotEmpty(),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(54.dp),
                        shape = RoundedCornerShape(16.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669))
                    ) {
                        Icon(Icons.Default.Check, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("SUMAR Y GUARDAR VENTA", fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}
