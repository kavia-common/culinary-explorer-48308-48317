import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

// Theme constants based on Ocean Professional
const THEME = {
  name: 'Ocean Professional',
  primary: '#2563EB',
  secondary: '#F59E0B',
  error: '#EF4444',
  background: '#f9fafb',
  surface: '#ffffff',
  text: '#111827',
  gradient: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(249,250,251,1))'
};

// Mock data fallback when no API base is configured
const MOCK_RECIPES = [
  {
    id: '1',
    title: 'Lemon Herb Grilled Chicken',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop',
    cuisine: 'American',
    time: 35,
    difficulty: 'Easy',
    tags: ['Grill', 'High Protein'],
    ingredients: [
      '4 chicken breasts',
      '2 tbsp olive oil',
      '1 lemon (zest and juice)',
      '2 cloves garlic (minced)',
      '1 tsp dried oregano',
      'Salt & pepper'
    ],
    steps: [
      'Preheat grill to medium-high.',
      'Whisk olive oil, lemon zest/juice, garlic, oregano, salt, and pepper.',
      'Coat chicken and marinate 15 minutes.',
      'Grill 6–8 minutes per side until cooked through.'
    ],
    calories: 320
  },
  {
    id: '2',
    title: 'Creamy Mushroom Pasta',
    image: 'https://images.unsplash.com/photo-1526312426976-593c542d94b6?q=80&w=1200&auto=format&fit=crop',
    cuisine: 'Italian',
    time: 25,
    difficulty: 'Medium',
    tags: ['Vegetarian', 'Comfort Food'],
    ingredients: [
      '200g pasta',
      '250g mushrooms (sliced)',
      '2 tbsp butter',
      '2 cloves garlic (minced)',
      '200ml cream',
      'Parmesan, salt & pepper'
    ],
    steps: [
      'Cook pasta al dente.',
      'Sauté mushrooms in butter, add garlic.',
      'Pour in cream, simmer, season.',
      'Toss pasta with sauce and parmesan.'
    ],
    calories: 540
  },
  {
    id: '3',
    title: 'Spicy Shrimp Tacos',
    image: 'https://images.unsplash.com/photo-1523986371872-9d3ba2e2aa9e?q=80&w=1200&auto=format&fit=crop',
    cuisine: 'Mexican',
    time: 20,
    difficulty: 'Easy',
    tags: ['Seafood', 'Quick'],
    ingredients: [
      '300g shrimp (peeled)',
      '1 tbsp chili powder',
      '1 tsp cumin',
      '8 small tortillas',
      'Slaw, lime, cilantro'
    ],
    steps: [
      'Season shrimp with spices and salt.',
      'Sear in skillet 2–3 minutes each side.',
      'Warm tortillas.',
      'Assemble with slaw, shrimp, cilantro, and lime.'
    ],
    calories: 410
  }
];

// Simple API client with optional base from env
async function fetchRecipes(q) {
  const base = process.env.REACT_APP_API_BASE;
  if (!base) {
    // mimic a network delay for UX parity
    await new Promise(r => setTimeout(r, 250));
    if (!q) return MOCK_RECIPES;
    const term = q.toLowerCase();
    return MOCK_RECIPES.filter(r =>
      r.title.toLowerCase().includes(term) ||
      r.cuisine.toLowerCase().includes(term) ||
      r.tags.join(' ').toLowerCase().includes(term)
    );
  }
  const url = `${base.replace(/\/+$/, '')}/recipes${q ? `?q=${encodeURIComponent(q)}` : ''}`;
  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Request failed: ${res.status}`);
    const data = await res.json();
    // Expecting data to be an array of recipes with fields similar to mock
    return Array.isArray(data) ? data : [];
  } catch (e) {
    // Graceful fallback to local data on error/CORS
    console.warn('API fetch failed, using mock data:', e.message);
    if (!q) return MOCK_RECIPES;
    const term = q.toLowerCase();
    return MOCK_RECIPES.filter(r =>
      r.title.toLowerCase().includes(term) ||
      r.cuisine.toLowerCase().includes(term) ||
      r.tags.join(' ').toLowerCase().includes(term)
    );
  } finally {
    clearTimeout(timeout);
  }
}

// Header component
function Header() {
  return (
    <header style={styles.header}>
      <div style={styles.headerGradient} />
      <div style={styles.headerInner}>
        <div style={styles.brandRow}>
          <div style={styles.brandBadge} aria-hidden="true">🍽️</div>
          <div>
            <h1 style={styles.title}>Culinary Explorer</h1>
            <p style={styles.subtitle}>Discover, search, and cook delightful recipes</p>
          </div>
        </div>
      </div>
    </header>
  );
}

// SearchBar component
function SearchBar({ value, onChange, onSubmit, isLoading }) {
  return (
    <form onSubmit={onSubmit} style={styles.searchForm} role="search" aria-label="Recipe search">
      <div style={styles.searchWrapper}>
        <span aria-hidden="true" style={styles.searchIcon}>🔎</span>
        <input
          value={value}
          onChange={onChange}
          placeholder="Search recipes by name, cuisine, or tag..."
          style={styles.searchInput}
          aria-label="Search recipes"
        />
        <button type="submit" style={styles.searchButton} disabled={isLoading} aria-busy={isLoading}>
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </div>
      <small style={styles.envHint}>
        {process.env.REACT_APP_API_BASE
          ? `Using API: ${process.env.REACT_APP_API_BASE}`
          : 'No API configured, using local mock data'}
      </small>
    </form>
  );
}

// RecipeCard component
function RecipeCard({ recipe, onOpen }) {
  return (
    <article style={styles.card} onClick={() => onOpen(recipe)} role="button" tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpen(recipe)} aria-label={`Open ${recipe.title}`}>
      <div style={styles.cardImageWrap}>
        <img src={recipe.image} alt={recipe.title} style={styles.cardImage} />
      </div>
      <div style={styles.cardBody}>
        <h3 style={styles.cardTitle}>{recipe.title}</h3>
        <div style={styles.cardTags}>
          <span style={{ ...styles.tag, backgroundColor: 'rgba(37,99,235,0.08)', color: THEME.primary }}>{recipe.cuisine}</span>
          <span style={{ ...styles.tag, backgroundColor: 'rgba(245,158,11,0.1)', color: THEME.secondary }}>{recipe.time} min</span>
          <span style={{ ...styles.tag, backgroundColor: 'rgba(17,24,39,0.05)', color: THEME.text }}>{recipe.difficulty}</span>
        </div>
      </div>
    </article>
  );
}

// RecipeGrid component
function RecipeGrid({ items, onOpen }) {
  if (!items.length) {
    return <div style={styles.emptyState}>No recipes found. Try another search term.</div>;
  }
  return (
    <section style={styles.grid}>
      {items.map((r) => (
        <RecipeCard key={r.id} recipe={r} onOpen={onOpen} />
      ))}
    </section>
  );
}

// Modal Detail component
function RecipeDetailModal({ recipe, onClose }) {
  if (!recipe) return null;
  return (
    <div style={styles.modalOverlay} role="dialog" aria-modal="true" aria-label={`${recipe.title} details`}>
      <div style={styles.modal}>
        <button onClick={onClose} style={styles.modalClose} aria-label="Close">✕</button>
        <div style={styles.modalHeader}>
          <img src={recipe.image} alt={recipe.title} style={styles.modalImage} />
          <div style={styles.modalHeaderText}>
            <h2 style={{ ...styles.title, margin: 0, fontSize: 28 }}>{recipe.title}</h2>
            <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ ...styles.tag, backgroundColor: 'rgba(37,99,235,0.08)', color: THEME.primary }}>{recipe.cuisine}</span>
              <span style={{ ...styles.tag, backgroundColor: 'rgba(245,158,11,0.1)', color: THEME.secondary }}>{recipe.time} min</span>
              {recipe.calories ? (
                <span style={{ ...styles.tag, backgroundColor: 'rgba(17,24,39,0.05)', color: THEME.text }}>{recipe.calories} kcal</span>
              ) : null}
            </div>
          </div>
        </div>
        <div style={styles.modalContent}>
          <div style={styles.modalSection}>
            <h3 style={styles.sectionTitle}>Ingredients</h3>
            <ul style={styles.list}>
              {(recipe.ingredients || []).map((i, idx) => <li key={idx}>{i}</li>)}
            </ul>
          </div>
          <div style={styles.modalSection}>
            <h3 style={styles.sectionTitle}>Steps</h3>
            <ol style={styles.list}>
              {(recipe.steps || []).map((s, idx) => <li key={idx}>{s}</li>)}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

// PUBLIC_INTERFACE
function App() {
  /**
   * The main application entry for Culinary Explorer.
   * - Renders header, search bar, responsive grid, and detail modal.
   * - Supports optional API via REACT_APP_API_BASE; falls back to mock data.
   */
  const [query, setQuery] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeRecipe, setActiveRecipe] = useState(null);
  const [error, setError] = useState('');

  const sorted = useMemo(() => {
    // keep a deterministic order: shortest time first then title
    return [...recipes].sort((a, b) => (a.time || 0) - (b.time || 0) || a.title.localeCompare(b.title));
  }, [recipes]);

  useEffect(() => {
    // Initial load
    let cancelled = false;
    setLoading(true);
    fetchRecipes('')
      .then((data) => { if (!cancelled) setRecipes(data); })
      .catch(() => { if (!cancelled) setError('Failed to load recipes. Showing local data.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const handleSearchChange = (e) => setQuery(e.target.value);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await fetchRecipes(query.trim());
      setRecipes(data);
      if (data.length === 0) setError('No recipes found. Try a different term.');
    } catch (err) {
      setError('Search failed. Showing local data when available.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App" style={styles.app}>
      <div style={styles.topBar}>
        <div style={styles.topBarInner}>
          <span style={styles.logoDot} aria-hidden="true" />
          <span style={styles.topBrand}>Culinary Explorer</span>
        </div>
      </div>
      <Header />
      <main style={styles.container}>
        <SearchBar
          value={query}
          onChange={handleSearchChange}
          onSubmit={handleSearchSubmit}
          isLoading={loading}
        />
        {error ? <div style={styles.error}>{error}</div> : null}
        {loading ? (
          <div style={styles.loading}>Loading recipes…</div>
        ) : (
          <RecipeGrid items={sorted} onOpen={setActiveRecipe} />
        )}
      </main>
      <RecipeDetailModal recipe={activeRecipe} onClose={() => setActiveRecipe(null)} />
      <footer style={styles.footer}>
        <span>© {new Date().getFullYear()} Culinary Explorer</span>
        <span style={{ opacity: 0.7 }}>Theme: {THEME.name}</span>
      </footer>
    </div>
  );
}

const styles = {
  app: {
    background: THEME.background,
    color: THEME.text,
    minHeight: '100vh'
  },
  topBar: {
    background: THEME.surface,
    borderBottom: '1px solid rgba(17,24,39,0.06)'
  },
  topBarInner: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '10px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 8
  },
  logoDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    background: `radial-gradient(circle at 30% 30%, ${THEME.secondary}, ${THEME.primary})`,
    boxShadow: `0 0 0 3px rgba(37,99,235,0.1)`
  },
  topBrand: {
    fontWeight: 700,
    letterSpacing: 0.2,
    color: THEME.primary
  },
  header: {
    position: 'relative',
    background: THEME.surface,
    borderBottom: '1px solid rgba(17,24,39,0.06)'
  },
  headerGradient: {
    position: 'absolute',
    inset: 0,
    background: THEME.gradient,
    pointerEvents: 'none'
  },
  headerInner: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '40px 16px'
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 16
  },
  brandBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    background: `linear-gradient(135deg, ${THEME.primary}10, ${THEME.secondary}10)`,
    display: 'grid',
    placeItems: 'center',
    fontSize: 22,
    boxShadow: 'inset 0 0 0 1px rgba(17,24,39,0.08)'
  },
  title: {
    margin: 0,
    color: THEME.text,
    fontSize: 24,
    lineHeight: 1.2
  },
  subtitle: {
    margin: '6px 0 0',
    color: 'rgba(17,24,39,0.7)',
    fontSize: 14
  },
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '24px 16px'
  },
  searchForm: {
    margin: '0 auto 16px',
    display: 'flex',
    flexDirection: 'column'
  },
  searchWrapper: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    gap: 12,
    alignItems: 'center'
  },
  searchIcon: {
    position: 'absolute',
    transform: 'translate(12px, 12px)',
    opacity: 0.7
  },
  searchInput: {
    gridColumn: '1 / span 1',
    padding: '12px 12px 12px 36px',
    border: '1px solid rgba(17,24,39,0.12)',
    borderRadius: 12,
    outline: 'none',
    background: '#fff',
    transition: 'box-shadow .2s, border-color .2s',
    boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
  },
  searchButton: {
    gridColumn: '2 / span 1',
    padding: '12px 16px',
    background: THEME.primary,
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 4px 10px rgba(37,99,235,0.25)',
    transition: 'transform .1s ease-in-out'
  },
  envHint: {
    marginTop: 6,
    color: 'rgba(17,24,39,0.6)'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: 16,
    marginTop: 8
  },
  card: {
    background: THEME.surface,
    borderRadius: 16,
    overflow: 'hidden',
    border: '1px solid rgba(17,24,39,0.06)',
    boxShadow: '0 6px 20px rgba(0,0,0,0.05)',
    cursor: 'pointer',
    transition: 'transform .15s ease, box-shadow .15s ease'
  },
  cardImageWrap: {
    position: 'relative',
    width: '100%',
    paddingTop: '62%'
  },
  cardImage: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  cardBody: {
    padding: 12
  },
  cardTitle: {
    margin: '2px 0 6px',
    fontSize: 16,
    lineHeight: 1.3,
    color: THEME.text
  },
  cardTags: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap'
  },
  tag: {
    padding: '4px 8px',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600
  },
  emptyState: {
    textAlign: 'center',
    padding: '24px 0',
    color: 'rgba(17,24,39,0.6)'
  },
  loading: {
    textAlign: 'center',
    padding: '24px 0',
    color: THEME.primary,
    fontWeight: 600
  },
  error: {
    padding: 12,
    borderRadius: 12,
    background: 'rgba(239,68,68,0.08)',
    color: THEME.error,
    border: '1px solid rgba(239,68,68,0.15)',
    marginBottom: 8
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.45)',
    display: 'grid',
    placeItems: 'center',
    padding: 16,
    zIndex: 50
  },
  modal: {
    background: THEME.surface,
    width: 'min(960px, 100%)',
    borderRadius: 16,
    border: '1px solid rgba(17,24,39,0.1)',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    overflow: 'hidden',
    position: 'relative'
  },
  modalClose: {
    position: 'absolute',
    top: 10,
    right: 10,
    background: '#fff',
    border: '1px solid rgba(17,24,39,0.12)',
    borderRadius: 10,
    padding: '6px 8px',
    cursor: 'pointer'
  },
  modalHeader: {
    display: 'grid',
    gridTemplateColumns: '220px 1fr',
    gap: 16,
    padding: 16,
    borderBottom: '1px solid rgba(17,24,39,0.06)',
    background: '#fff'
  },
  modalHeaderText: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center'
  },
  modalImage: {
    width: '100%',
    height: 160,
    objectFit: 'cover',
    borderRadius: 12
  },
  modalContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 16,
    padding: 16
  },
  modalSection: {
    background: '#fff',
    borderRadius: 12,
    border: '1px solid rgba(17,24,39,0.06)',
    padding: 12
  },
  sectionTitle: {
    marginTop: 0,
    marginBottom: 8,
    fontSize: 16
  },
  list: {
    margin: 0,
    paddingLeft: 18
  },
  footer: {
    marginTop: 24,
    padding: '20px 16px',
    borderTop: '1px solid rgba(17,24,39,0.06)',
    display: 'flex',
    gap: 10,
    justifyContent: 'center',
    color: 'rgba(17,24,39,0.7)',
    background: THEME.surface
  }
};

export default App;
