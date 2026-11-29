<<<<<<< HEAD
import { useState, useEffect, Suspense, lazy } from 'react'
=======
﻿import { useState } from 'react'
>>>>>>> origin
import { Routes, Route, Navigate, Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { Bell, User, ShoppingCart, X, Trash2, ArrowRight, Moon, Sun } from 'lucide-react'
import { useApp } from './contexts/AppContext'
import BottomNav from './components/BottomNav'
import RentifyLogo from './components/RentifyLogo'
import LoadingScreen from './components/LoadingScreen'
import Landing from './pages/customerpages/Landing'
import RentalAssistant from './components/RentalAssistant'
import AdminLogin from './pages/adminpages/AdminLogin'
import AdminRegister from './pages/adminpages/AdminRegister'
import AdminLayout from './components/AdminLayout'
<<<<<<< HEAD
import AdminOverview from './pages/adminpages/AdminOverview'
import AdminRentalRequests from './pages/adminpages/AdminRentalRequests'
import Rentals from './pages/customerpages/Rentals'
import Bookings from './pages/customerpages/Bookings'
import Reports from './pages/customerpages/Reports'
import Complaints from './pages/customerpages/Complaints'
import Settings from './pages/customerpages/Settings'
import AdminStub from './pages/adminpages/AdminStub'

// Lazy-loaded page components — each becomes its own chunk
const Home = lazy(() => import(/* webpackChunkName: "chunk.home" */ './pages/customerpages/Home'))
const Search = lazy(() => import(/* webpackChunkName: "chunk.search" */ './pages/customerpages/Search'))
const ItemDetails = lazy(() => import(/* webpackChunkName: "chunk.item-details" */ './pages/customerpages/ItemDetails'))
const Reserve = lazy(() => import(/* webpackChunkName: "chunk.reserve" */ './pages/customerpages/Reserve'))
const Checkout = lazy(() => import(/* webpackChunkName: "chunk.checkout" */ './pages/customerpages/Checkout'))
const BookingConfirmation = lazy(() => import(/* webpackChunkName: "chunk.booking-confirmation" */ './pages/customerpages/BookingConfirmation'))
const MyRentals = lazy(() => import(/* webpackChunkName: "chunk.my-rentals" */ './pages/customerpages/MyRentals'))
const Messages = lazy(() => import(/* webpackChunkName: "chunk.messages" */ './pages/customerpages/Messages'))
const Notifications = lazy(() => import(/* webpackChunkName: "chunk.notifications" */ './pages/customerpages/Notifications'))
const Profile = lazy(() => import(/* webpackChunkName: "chunk.profile" */ './pages/customerpages/Profile'))
const Login = lazy(() => import(/* webpackChunkName: "chunk.login" */ './pages/customerpages/Login'))
const Register = lazy(() => import(/* webpackChunkName: "chunk.register" */ './pages/customerpages/Register'))
const Favorites = lazy(() => import(/* webpackChunkName: "chunk.favorites" */ './pages/customerpages/Favorites'))
const AccountSettings = lazy(() => import(/* webpackChunkName: "chunk.account-settings" */ './pages/customerpages/AccountSettings'))
const PrivacySettings = lazy(() => import(/* webpackChunkName: "chunk.privacy-settings" */ './pages/customerpages/PrivacySettings'))
const DataPermissions = lazy(() => import(/* webpackChunkName: "chunk.data-permissions" */ './pages/customerpages/DataPermissions'))
const ActivityStatus = lazy(() => import(/* webpackChunkName: "chunk.activity-status" */ './pages/customerpages/ActivityStatus'))
const NotificationPrefs = lazy(() => import(/* webpackChunkName: "chunk.notification-prefs" */ './pages/customerpages/NotificationPrefs'))
const PersonalInfo = lazy(() => import(/* webpackChunkName: "chunk.personal-info" */ './pages/customerpages/PersonalInfo'))
const OwnerProfile = lazy(() => import(/* webpackChunkName: "chunk.owner-profile" */ './pages/customerpages/OwnerProfile'))
const HelpSupport = lazy(() => import(/* webpackChunkName: "chunk.help-support" */ './pages/customerpages/HelpSupport'))
const ExtendRental = lazy(() => import(/* webpackChunkName: "chunk.extend-rental" */ './pages/customerpages/ExtendRental'))
const ExtendRentalPending = lazy(() => import(/* webpackChunkName: "chunk.extend-rental-pending" */ './pages/customerpages/ExtendRentalPending'))
const ReturnReview = lazy(() => import(/* webpackChunkName: "chunk.return-review" */ './pages/customerpages/ReturnReview'))
const ChangePassword = lazy(() => import(/* webpackChunkName: "chunk.change-password" */ './pages/customerpages/ChangePassword'))
const TwoFactorAuth = lazy(() => import(/* webpackChunkName: "chunk.two-factor-auth" */ './pages/customerpages/TwoFactorAuth'))
const LoginActivity = lazy(() => import(/* webpackChunkName: "chunk.login-activity" */ './pages/customerpages/LoginActivity'))
const ConnectedApps = lazy(() => import(/* webpackChunkName: "chunk.connected-apps" */ './pages/customerpages/ConnectedApps'))
const DeleteAccount = lazy(() => import(/* webpackChunkName: "chunk.delete-account" */ './pages/customerpages/DeleteAccount'))
const DeleteAccountSuccess = lazy(() => import(/* webpackChunkName: "chunk.delete-account-success" */ './pages/customerpages/DeleteAccountSuccess'))
const DownloadData = lazy(() => import(/* webpackChunkName: "chunk.download-data" */ './pages/customerpages/DownloadData'))
const SubmitRequest = lazy(() => import(/* webpackChunkName: "chunk.submit-request" */ './pages/customerpages/SubmitRequest'))
const LegalPage = lazy(() => import(/* webpackChunkName: "chunk.legal-page" */ './pages/customerpages/LegalPage'))
const Nearby = lazy(() => import(/* webpackChunkName: "chunk.nearby" */ './pages/customerpages/Nearby'))
const ForgotPassword = lazy(() => import(/* webpackChunkName: "chunk.forgot-password" */ './pages/customerpages/ForgotPassword'))
const ResetPassword = lazy(() => import(/* webpackChunkName: "chunk.reset-password" */ './pages/customerpages/ResetPassword'))
const Layout = lazy(() => import(/* webpackChunkName: "chunk.admin-layout" */ './components/AdminLayout'))
const AdminLazy = lazy(() => import(/* webpackChunkName: "chunk.admin-pages" */ './pages/adminpages/AdminOverview'))
const AdminRentalRequestsLazy = lazy(() => import(/* webpackChunkName: "chunk.admin-pages" */ './pages/adminpages/AdminRentalRequests'))
const AdminStubLazy = lazy(() => import(/* webpackChunkName: "chunk.admin-stub" */ './pages/adminpages/AdminStub'))
const RentalsLazy = lazy(() => import(/* webpackChunkName: "chunk.rentals" */ './pages/customerpages/Rentals'))
const BookingsLazy = lazy(() => import(/* webpackChunkName: "chunk.bookings" */ './pages/customerpages/Bookings'))
const ReportsLazy = lazy(() => import(/* webpackChunkName: "chunk.reports" */ './pages/customerpages/Reports'))
const ComplaintsLazy = lazy(() => import(/* webpackChunkName: "chunk.complaints" */ './pages/customerpages/Complaints'))
const AdminProfileLazy = lazy(() => import(/* webpackChunkName: "chunk.admin-profile" */ './pages/adminpages/AdminProfile'))
const SettingsLazy = lazy(() => import(/* webpackChunkName: "chunk.settings" */ './pages/customerpages/Settings'))
=======
import AdminOverview from './pages/AdminOverview'
import AdminRentalRequests from './pages/AdminRentalRequests'
import Rentals from './pages/Rentals'
import Bookings from './pages/Bookings'
import Reports from './pages/Reports'
import Complaints from './pages/Complaints'
import Settings from './pages/Settings'
import AdminStub from './pages/AdminStub'
import Customers from './pages/Customers'
import ActiveTracking from './pages/ActiveTracking'
import CategoriesSearch from './pages/CategoriesSearch'
>>>>>>> origin

const PUBLIC_ROUTES = ['/login', '/register', '/landing']

function GetLayout({ children }) {
  const { isLoggedIn, user, logout, cart, removeFromCart, theme, toggleTheme } = useApp()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [cartOpen, setCartOpen] = useState(false)
  const cartCount = cart.length
  const cartSubtotal = cart.reduce((sum, c) => sum + (c.price || 0), 0)

  const goCheckout = () => { setCartOpen(false); navigate('/search') }
  const goReserve = () => { setCartOpen(false); navigate('/checkout') }
  const viewCartItem = (id) => { setCartOpen(false); navigate(`/item/${id}`) }

  return (
    <div className="app-frame">
      <header className="app-topbar">
        <Link className="app-topbar-brand" to="/">
          <span className="app-topbar-brand-mark"><RentifyLogo size={31} /></span>
          <span>Rentify</span>
        </Link>
        <nav className="app-topbar-links" aria-label="Main navigation">
          <NavLink to="/" className={({ isActive }) => isActive ? 'active' : undefined}>Explore</NavLink>
          <NavLink to="/search" className={({ isActive }) => isActive ? 'active' : undefined}>Browse rentals</NavLink>
          <NavLink to="/nearby" className={({ isActive }) => isActive ? 'active' : undefined}>Nearby</NavLink>
          {isLoggedIn && <NavLink to="/my-rentals" className={({ isActive }) => isActive ? 'active' : undefined}>My rentals</NavLink>}
        </nav>
        <div className="app-topbar-user">
          {isLoggedIn ? (
            <>
              <Link className="app-topbar-user-profile" to="/profile" aria-label="Profile">
                {user?.profileImage ? (
                  <img className="app-topbar-avatar" src={user.profileImage} alt="" />
                ) : (
                  <User size={18} />
                )}
                <span className="app-topbar-username">{user?.name}</span>
              </Link>
              <button className="app-topbar-icon app-topbar-cart" onClick={() => setCartOpen(true)} aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}>
                <ShoppingCart size={18} />
                {cartCount > 0 && <span className="app-topbar-cart-badge">{cartCount}</span>}
              </button>
              <Link className="app-topbar-icon" to="/notifications" aria-label="Notifications">
                <Bell size={18} />
              </Link>
              <button className="app-topbar-icon" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </>
          ) : (
            <>
              <button className="app-topbar-icon" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button onClick={() => navigate('/login')}>Log in</button>
              <button onClick={() => navigate('/register')}>Join</button>
            </>
          )}
        </div>
      </header>

      {/* Cart drawer */}
      <div className={`cart-drawer-overlay${cartOpen ? ' open' : ''}`} aria-hidden={!cartOpen}>
        <aside className={`cart-drawer${cartOpen ? ' open' : ''}`} role="dialog" aria-label="Your cart">
          <div className="cart-drawer-header">
            <span className="cart-drawer-title">Your cart</span>
            <button className="cart-drawer-close" onClick={() => setCartOpen(false)} aria-label="Close cart">
              <X size={18} />
            </button>
          </div>
          {cart.length === 0 ? (
            <div className="cart-drawer-empty">
              <ShoppingCart size={30} />
              <p>No items in your cart yet.</p>
              <button className="cart-drawer-empty-link" onClick={goCheckout}>Browse items</button>
            </div>
          ) : (
            <>
              <div className="cart-drawer-list">
                {cart.map(c => (
                  <div key={c.id} className="cart-drawer-item" onClick={() => viewCartItem(c.id)} style={{ cursor: 'pointer' }}>
                    <img src={c.image} alt="" className="cart-drawer-item-img" />
                    <div className="cart-drawer-item-body">
                      <span className="cart-drawer-item-name">{c.title}</span>
                      <span className="cart-drawer-item-price">₱{c.price}<span> /day</span></span>
                    </div>
                    <button className="cart-drawer-item-remove" onClick={(e) => { e.stopPropagation(); removeFromCart(c.id) }} aria-label={`Remove ${c.title} from cart`}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="cart-drawer-footer">
                <div className="cart-drawer-subtotal">
                  <span>Subtotal</span>
                  <strong>₱{cartSubtotal}<span> /day</span></strong>
                </div>
                <button className="cart-drawer-checkout" onClick={goReserve}>
                  Reserve items <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </aside>
      </div>

      <Suspense fallback={<div className="page-loader" />}>
        {children}
      </Suspense>
      {isLoggedIn && !PUBLIC_ROUTES.includes(pathname) && <BottomNav />}
      {!PUBLIC_ROUTES.includes(pathname) && <RentalAssistant />}
    </div>
  )
}

export default function App() {
  const { isLoggedIn } = useApp()
  const [appLoaded, setAppLoaded] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setAppLoaded(true), 800)
    return () => clearTimeout(timer)
  }, [])

  if (!appLoaded) {
    return <LoadingScreen onLoaded={() => setAppLoaded(true)} />
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/landing" element={<Landing />} />
      <Route
        path="/"
        element={
          isLoggedIn ? (
            <GetLayout><Home /></GetLayout>
          ) : (
            <Landing />
          )
        }
      />
      <Route path="/search" element={<GetLayout><Search /></GetLayout>} />
      <Route path="/nearby" element={<GetLayout><Nearby /></GetLayout>} />
      <Route path="/item/:id" element={<GetLayout><ItemDetails /></GetLayout>} />
      <Route path="/reserve/:id" element={isLoggedIn ? <GetLayout><Reserve /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/checkout" element={isLoggedIn ? <GetLayout><Checkout /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/booking-confirmation/:id" element={isLoggedIn ? <GetLayout><BookingConfirmation /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/my-rentals" element={isLoggedIn ? <GetLayout><MyRentals /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/messages" element={isLoggedIn ? <GetLayout><Messages /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/notifications" element={isLoggedIn ? <GetLayout><Notifications /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/profile" element={isLoggedIn ? <GetLayout><Profile /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/favorites" element={isLoggedIn ? <GetLayout><Favorites /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/account-settings" element={isLoggedIn ? <GetLayout><AccountSettings /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/privacy-settings" element={isLoggedIn ? <GetLayout><PrivacySettings /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/data-permissions" element={isLoggedIn ? <GetLayout><DataPermissions /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/activity-status" element={isLoggedIn ? <GetLayout><ActivityStatus /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/notifications-settings" element={isLoggedIn ? <GetLayout><NotificationPrefs /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/personal-info" element={isLoggedIn ? <GetLayout><PersonalInfo /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/owner-profile/:id" element={isLoggedIn ? <GetLayout><OwnerProfile /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/help-support" element={isLoggedIn ? <GetLayout><HelpSupport /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/extend-rental/:id" element={isLoggedIn ? <GetLayout><ExtendRental /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/extend-rental-pending/:id" element={isLoggedIn ? <GetLayout><ExtendRentalPending /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/return-review/:id" element={isLoggedIn ? <GetLayout><ReturnReview /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/change-password" element={isLoggedIn ? <GetLayout><ChangePassword /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/2fa" element={isLoggedIn ? <GetLayout><TwoFactorAuth /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/login-activity" element={isLoggedIn ? <GetLayout><LoginActivity /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/connected-apps" element={isLoggedIn ? <GetLayout><ConnectedApps /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/delete-account" element={isLoggedIn ? <GetLayout><DeleteAccount /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/delete-account-success" element={isLoggedIn ? <GetLayout><DeleteAccountSuccess /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/delete-account-request" element={isLoggedIn ? <Navigate to="/delete-account" replace /> : <Navigate to="/login" replace />} />
      <Route path="/download-data" element={isLoggedIn ? <GetLayout><DownloadData /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/submit-request" element={isLoggedIn ? <GetLayout><SubmitRequest /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/privacy-policy" element={isLoggedIn ? <GetLayout><LegalPage type="privacy-policy" /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/terms-of-service" element={isLoggedIn ? <GetLayout><LegalPage type="terms-of-service" /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/cookie-policy" element={isLoggedIn ? <GetLayout><LegalPage type="cookie-policy" /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/dpa" element={isLoggedIn ? <GetLayout><LegalPage type="dpa" /></GetLayout> : <Navigate to="/login" replace />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/register" element={<AdminRegister />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOverview />} />
        <Route path="rental-requests" element={<AdminRentalRequests />} />
<<<<<<< HEAD
        <Route path="active-tracking" element={<AdminStub title="Active Tracking" />} />
=======
        <Route path="active-tracking" element={<ActiveTracking />} />
        {/* Marketplace */}
>>>>>>> origin
        <Route path="listings" element={<Rentals />} />
        <Route path="listings/new" element={<AdminStub title="Add New Item" />} />
        <Route path="categories" element={<CategoriesSearch />} />
        <Route path="customers" element={<Customers />} />
        <Route path="owners" element={<AdminStub title="Owners" />} />
        <Route path="earnings" element={<AdminStub title="Earnings & Payments" />} />
        <Route path="analytics" element={<Reports />} />
        <Route path="reviews" element={<AdminStub title="Reviews" />} />
        <Route path="notifications" element={<AdminStub title="Notifications" />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="reports" element={<Reports />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="profile" element={<AdminProfileLazy />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
