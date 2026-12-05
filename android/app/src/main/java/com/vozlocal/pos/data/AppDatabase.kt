package com.vozlocal.pos.data

import android.content.Context
import android.content.SharedPreferences

data class QuickSaleEntity(
    val id: Long = System.currentTimeMillis(),
    val total: Double,
    val itemsSummary: String,
    val paymentMethod: String,
    val sellerName: String,
    val timestamp: Long = System.currentTimeMillis()
)

data class RestaurantOrderEntity(
    val id: Long = System.currentTimeMillis(),
    val customerName: String,
    val customerPhone: String,
    val source: String,
    val itemsJson: String,
    val totalAmount: Double,
    val status: String,
    val paymentStatus: String,
    val sellerName: String,
    val notes: String,
    val timestamp: Long = System.currentTimeMillis()
)

class PosRepository(context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences("vozlocal_pos_prefs", Context.MODE_PRIVATE)

    fun getSalesCount(): Int = prefs.getInt("sales_count", 0)
    
    fun incrementSales() {
        prefs.edit().putInt("sales_count", getSalesCount() + 1).apply()
    }
}
