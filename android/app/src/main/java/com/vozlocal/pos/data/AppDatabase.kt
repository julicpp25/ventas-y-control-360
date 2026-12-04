package com.vozlocal.pos.data

import android.content.Context
import androidx.room.*

@Entity(tableName = "quick_sales")
data class QuickSaleEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val total: Double,
    val itemsSummary: String,
    val paymentMethod: String,
    val sellerName: String,
    val timestamp: Long
)

@Entity(tableName = "restaurant_orders")
data class RestaurantOrderEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val customerName: String,
    val customerPhone: String,
    val source: String,
    val itemsJson: String,
    val totalAmount: Double,
    val status: String,
    val paymentStatus: String,
    val sellerName: String,
    val notes: String,
    val timestamp: Long
)

@Dao
interface PosDao {
    @Query("SELECT * FROM quick_sales ORDER BY timestamp DESC")
    suspend fun getAllQuickSales(): List<QuickSaleEntity>

    @Insert
    suspend fun insertQuickSale(sale: QuickSaleEntity)

    @Query("SELECT * FROM restaurant_orders ORDER BY timestamp DESC")
    suspend fun getAllOrders(): List<RestaurantOrderEntity>

    @Insert
    suspend fun insertOrder(order: RestaurantOrderEntity): Long

    @Update
    suspend fun updateOrder(order: RestaurantOrderEntity)

    @Query("UPDATE restaurant_orders SET paymentStatus = :paymentStatus WHERE id = :orderId")
    suspend fun updateOrderPayment(orderId: Long, paymentStatus: String)

    @Delete
    suspend fun deleteOrder(order: RestaurantOrderEntity)
}

@Database(entities = [QuickSaleEntity::class, RestaurantOrderEntity::class], version = 1, exportSchema = false)
abstract class AppDatabase : RoomDatabase() {
    abstract fun posDao(): PosDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "vozlocal_db"
                ).build()
                INSTANCE = instance
                instance
            }
        }
    }
}
