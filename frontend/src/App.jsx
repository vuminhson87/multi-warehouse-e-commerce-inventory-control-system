import { useEffect } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import ProductCatalogPage from './pages/ProductCatalogPage'
import InventoryDashboardPage from './pages/InventoryDashboardPage'
import ProductManagementPage from './pages/ProductManagementPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import NotFoundPage from './pages/NotFoundPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ShoppingCartPage from './pages/ShoppingCartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderResultPage from './pages/OrderResultPage'
import OrderTrackingPage from './pages/OrderTrackingPage'
import PurchaseHistoryPage from './pages/PurchaseHistoryPage'
import WarehouseInventoryPage from './pages/WarehouseInventoryPage'
import InventoryMovementsPage from './pages/InventoryMovementsPage'
import LowStockAlertsPage from './pages/LowStockAlertsPage'
import AddProductPage from './pages/AddProductPage'
import EditProductPage from './pages/EditProductPage'
import DiscontinueProductPage from './pages/DiscontinueProductPage'
import AdminOrderProcessingPage from './pages/AdminOrderProcessingPage'
import WarehouseManagerAssignmentPage from './pages/WarehouseManagerAssignmentPage'
import AdminAuditLogsPage from './pages/AdminAuditLogsPage'
import AdminUsersPage from './pages/AdminUsersPage'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import './App.css'
import { ProductProvider } from './context/ProductContext'
import { WishlistProvider } from './context/WishlistContext'
import HomePage from './pages/HomePage'
import ContactPage from './pages/ContactPage'
import StaffChatInboxPage from './pages/StaffChatInboxPage'
import CustomerLayout from './layouts/CustomerLayout'
import AdminLayout from './layouts/AdminLayout'
import WarehouseLayout from './layouts/WarehouseLayout'

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}

function App() {
  return (
    <AuthProvider>
      <ProductProvider>
        <CartProvider>
          <WishlistProvider>
            <BrowserRouter>
                <ScrollToTop />
                <Routes>
                  <Route element={<CustomerLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/products" element={<ProductCatalogPage />} />
                    <Route path="/products/:productId" element={<ProductDetailPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/cart" element={<ShoppingCartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/order-result" element={<OrderResultPage />} />
                    <Route path="/order-result/:orderId" element={<OrderResultPage />} />
                    <Route path="/orders" element={<PurchaseHistoryPage />} />
                    <Route path="/orders/:orderId" element={<OrderTrackingPage />} />
                  </Route>

                  <Route path="/login" element={<LoginPage />} />

                  {/* Warehouse */}
                  <Route element={<WarehouseLayout />}>
                    <Route
                      path="/inventory"
                      element={<InventoryDashboardPage />}
                    />
                    <Route
                      path="/inventory/warehouses"
                      element={<WarehouseInventoryPage />}
                    />
                    <Route
                      path="/inventory/orders"
                      element={<AdminOrderProcessingPage />}
                    />
                    <Route
                      path="/inventory/movements"
                      element={<InventoryMovementsPage />}
                    />
                    <Route
                      path="/inventory/alerts"
                      element={<LowStockAlertsPage />}
                    />
                    <Route
                      path="/inventory/messages"
                      element={<StaffChatInboxPage />}
                    />
                  </Route>

                  {/* Admin */}
                  <Route element={<AdminLayout />}>
                    <Route
                      path="/admin"
                      element={<AdminDashboardPage />}
                    />
                    <Route
                      path="/admin/products"
                      element={<ProductManagementPage />}
                    />
                    <Route
                      path="/admin/orders/processing"
                      element={<AdminOrderProcessingPage />}
                    />
                    <Route
                      path="/admin/warehouse-managers"
                      element={<WarehouseManagerAssignmentPage />}
                    />
                    <Route
                      path="/admin/users"
                      element={<AdminUsersPage />}
                    />
                    <Route
                      path="/admin/audit-logs"
                      element={<AdminAuditLogsPage />}
                    />
                    <Route
                      path="/admin/messages"
                      element={<StaffChatInboxPage />}
                    />
                    <Route
                      path="/admin/products/add"
                      element={<AddProductPage />}
                    />
                    <Route
                      path="/admin/products/:productId/edit"
                      element={<EditProductPage />}
                    />
                    <Route
                      path="/admin/products/:productId/discontinue"
                      element={<DiscontinueProductPage />}
                    />
                  </Route>

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </BrowserRouter>
          </WishlistProvider>
        </CartProvider>
      </ProductProvider>
    </AuthProvider>
  )
}

export default App
