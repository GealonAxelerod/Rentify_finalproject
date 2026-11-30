import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Bell, CalendarDays, Camera, ChevronDown, Clock3, Gamepad2, Grid2X2, House, MapPin, Menu, Monitor, Moon, Search, ShieldCheck, Shirt, ShoppingCart, Sparkles, Sun, Trees, Truck, User, Wrench, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import RentalAssistant from '../../components/RentalAssistant';
import ItemCard from '../../components/ItemCard';
import MarketplaceHero from '../../components/MarketplaceHero';
import RentifyLogo from '../../components/RentifyLogo';
import { categories as rentalCategories } from '../../data/mockData';
import './Landing.css';

const categoryIcons = {
  all: Grid2X2,
  electronics: Monitor,
  cameras: Camera,
  gaming: Gamepad2,
  tools: Wrench,
  sports: Trees,
  fashion: Shirt,
  home: House,
};

export default function Landing() {
  const navigate = useNavigate();
  const { items, theme, toggleTheme } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const search = () => navigate('/login');

  const browseCategory = (category) => navigate(`/search?category=${category}`);

  const goRole = (path) => {
    setAccountMenuOpen(false);
    navigate(path);
  };

  const featuredItems = items.filter(item => item.featured).slice(0, 4);

  return (
    <div className="storefront">
      <header className="store-header">
        <a className="store-brand" href="/" aria-label="Rentify home">
          <span className="brand-mark"><RentifyLogo size={35} /></span>
          <span>Rentify</span>
        </a>
        <nav className={`store-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          <a className="active" href="#discover" onClick={() => setMenuOpen(false)}><House size={17} /> Explore</a>
          <button onClick={() => { setMenuOpen(false); navigate('/search'); }}>Browse rentals</button>
          <button onClick={() => { setMenuOpen(false); navigate('/nearby'); }}><MapPin size={17} /> Nearby</button>
          <button onClick={() => { setMenuOpen(false); navigate('/my-rentals'); }}><CalendarDays size={17} /> My rentals</button>
        </nav>
        <div className="store-account">
          <button
            className="store-theme-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="store-action" onClick={() => navigate('/login')} aria-label="Shopping cart">
            <ShoppingCart size={19} />
          </button>
          <button className="store-action" onClick={() => navigate('/login')} aria-label="Notifications">
            <Bell size={19} />
          </button>
          <div className="store-dropdown-wrap">
            <button
              className="store-profile-button"
              onClick={() => setAccountMenuOpen(open => !open)}
              aria-expanded={accountMenuOpen}
              aria-label="Account options"
            >
              <User size={19} />
              <ChevronDown size={14} />
            </button>
            {accountMenuOpen && (
              <div className="store-dropdown-menu" role="menu">
                <button onClick={() => goRole('/login')}>Customer Sign In</button>
                <button onClick={() => goRole('/admin/login')}>Admin Sign In</button>
                <button onClick={() => goRole('/register')}>Customer Sign Up</button>
              </div>
            )}
          </div>
        </div>
        <button className="store-menu-button" onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      <main>
        <MarketplaceHero items={items} onSearch={search} />

        <section className="store-section category-section" id="categories">
          <div className="section-heading">
            <div><span className="section-kicker">BROWSE THE MARKETPLACE</span><h2>Categories</h2></div>
            <button className="text-link" onClick={() => browseCategory('all')}>View all <ArrowRight size={16} /></button>
          </div>
          <div className="category-grid">
            {rentalCategories.map(({ id, label }, index) => {
              const Icon = categoryIcons[id] || Sparkles;
              return (
              <button className={`category-tile${index === 0 ? ' active' : ''}`} key={id} onClick={() => browseCategory(id)}>
                <Icon size={21} strokeWidth={2} aria-hidden="true" />
                <span>{label}</span>
              </button>
            )})}
          </div>
        </section>

        <section className="discover-section" id="discover">
          <div className="store-section">
            <div className="section-heading">
              <div><span className="section-kicker">READY TO RENT</span><h2>Featured Items</h2></div>
              <button className="text-link" onClick={() => browseCategory('all')}>View all <ArrowRight size={16} /></button>
            </div>
            <div className="listing-grid">
              {(featuredItems.length ? featuredItems : items.slice(0, 4)).map(item => (
                <ItemCard item={item} key={item.id} />
              ))}
            </div>
            <button className="browse-all-button" onClick={() => navigate('/register')}>Browse all rentals <ArrowRight size={16} /></button>
          </div>
        </section>

        <div className="trust-strip" aria-label="Why rent with Rentify">
          <div><ShieldCheck /><span><strong>Rent with confidence</strong><small>Verified people, safer handoffs</small></span></div>
          <div><MapPin /><span><strong>Close to home</strong><small>Discover great finds nearby</small></span></div>
          <div><Clock3 /><span><strong>Only as long as you need</strong><small>Flexible rentals, easy returns</small></span></div>
          <div><Truck /><span><strong>Keep things in use</strong><small>A smarter way to get what you need</small></span></div>
        </div>

        <section className="how-section" id="how-it-works">
          <div className="store-section how-layout">
            <div className="how-intro">
              <span className="section-kicker">EASY AS IT SHOULD BE</span>
              <h2>Find it. Book it.<br /><span>Get on with it.</span></h2>
              <p>Skip the ownership, not the experience. Your next rental is just around the corner.</p>
              <button className="text-link" onClick={() => navigate('/register')}>Get started for free <ArrowRight size={16} /></button>
            </div>
            <div className="how-steps">
              <article><span className="step-number">01</span><div><h3>Find your thing</h3><p>Search local listings and discover just what you need.</p></div><Search size={20} /></article>
              <article><span className="step-number">02</span><div><h3>Choose your dates</h3><p>Book the days that work for your plans. No long-term commitment.</p></div><Clock3 size={20} /></article>
              <article><span className="step-number">03</span><div><h3>Pick up & enjoy</h3><p>Meet your local host, grab your gear, and make it happen.</p></div><ArrowUpRight size={20} /></article>
            </div>
          </div>
        </section>

        <section className="community-cta">
          <div className="cta-pattern" />
          <div className="cta-copy"><span>MAKE ROOM FOR MORE</span><h2>Less owning.<br />More doing.</h2><p>Join a community that believes the best things are better when shared.</p></div>
          <button onClick={() => navigate('/register')}>Find your next rental <ArrowRight size={17} /></button>
        </section>
      </main>

      <footer className="store-footer">
        <a className="store-brand" href="/" aria-label="Rentify home"><span className="brand-mark"><RentifyLogo size={30} /></span><span>Rentify</span></a>
        <span>Borrow a little. Live a lot.</span>
        <span>© 2025 Rentify · Made for sharing</span>
      </footer>
      <RentalAssistant />
    </div>
  );
}
