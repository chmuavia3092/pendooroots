/* ========================================
   PENDOOROOTS — Supabase Auth (Google OAuth)
   ======================================== */

const SUPABASE_URL = 'https://mseznmkkdiydfyvscipv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZXpubWtrZGl5ZGZ5dnNjaXB2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU2NTczMjcsImV4cCI6MjEwMTIzMzMyN30.Be5_5ZaFvrKRoVVeKBFouUh99jYKdyikY-nN33pFrSM';

let supabase = null;
try {
    if (window.supabase && window.supabase.createClient) {
        supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
} catch (e) {
    console.warn('Supabase init failed:', e);
}

const Auth = {
    user: null,
    session: null,
    listeners: [],

    init() {
        if (!supabase) {
            console.warn('Supabase client not initialized. Add your SUPABASE_URL and SUPABASE_ANON_KEY.');
            return;
        }

        // Get initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            this.session = session;
            this.user = session?.user ?? null;
            this.emit();
        });

        // Listen for auth changes
        supabase.auth.onAuthStateChange((event, session) => {
            this.session = session;
            this.user = session?.user ?? null;
            this.emit();

            if (event === 'SIGNED_IN') {
                showToast('Signed in successfully!', 'success');
                updateAuthUI();
                navigate('home');
            } else if (event === 'SIGNED_OUT') {
                showToast('Signed out.', 'info');
                updateAuthUI();
                navigate('home');
            }
        });
    },

    subscribe(fn) {
        this.listeners.push(fn);
    },

    emit() {
        this.listeners.forEach(fn => fn(this.user));
    },

    async signInWithGoogle() {
        if (!supabase) {
            showToast('Auth not configured. Add Supabase credentials.', 'error');
            return;
        }
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin
            }
        });
        if (error) {
            showToast(error.message, 'error');
        }
    },

    async signOut() {
        if (!supabase) return;
        const { error } = await supabase.auth.signOut();
        if (error) {
            showToast(error.message, 'error');
        }
    },

    isAuthenticated() {
        return !!this.user;
    },

    getUser() {
        return this.user;
    },

    getUserEmail() {
        return this.user?.email ?? null;
    },

    getUserDisplayName() {
        return this.user?.user_metadata?.full_name ?? this.user?.email?.split('@')[0] ?? 'User';
    },

    getUserAvatar() {
        return this.user?.user_metadata?.avatar_url ?? null;
    }
};

function updateAuthUI() {
    const isAuth = Auth.isAuthenticated();
    
    // Nav login button - hide when logged in
    const navLoginBtn = document.getElementById('navLoginBtn');
    if (navLoginBtn) navLoginBtn.style.display = isAuth ? 'none' : '';
    
    // Nav dashboard button - show when logged in
    const navDashboardBtn = document.getElementById('navDashboardBtn');
    if (navDashboardBtn) navDashboardBtn.style.display = isAuth ? '' : 'none';
    
    // Mobile login link - hide when logged in
    const mobileLoginLink = document.getElementById('mobileLoginLink');
    if (mobileLoginLink) mobileLoginLink.style.display = isAuth ? 'none' : '';
    
    // Mobile logout link - show when logged in
    const mobileLogoutLink = document.getElementById('mobileLogoutLink');
    if (mobileLogoutLink) mobileLogoutLink.style.display = isAuth ? '' : 'none';
}

function renderLoginPage() {
    return `
    <div class="page-header">
        <div class="container">
            <h1 class="page-title">Sign In</h1>
            <div class="page-breadcrumb">
                <a href="#" data-page="home">Home</a> <i class="fas fa-chevron-right"></i> <span>Sign In</span>
            </div>
        </div>
    </div>
    <section class="section">
        <div class="container" style="max-width:480px;">
            <div class="auth-card reveal">
                <div class="auth-logo">PENDOOROOTS</div>
                <h2 class="auth-title">Welcome Back</h2>
                <p class="auth-desc">Sign in to access your account, orders, and wishlist.</p>
                
                <button class="btn btn-google btn-full" onclick="Auth.signInWithGoogle()">
                    <svg width="20" height="20" viewBox="0 0 24 24" style="margin-right:12px;">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                </button>

                <div class="auth-divider"><span>or</span></div>

                <form class="auth-form" onsubmit="handleEmailLogin(event)">
                    <label class="form-label" for="login_email">Email</label>
                    <input class="form-input" type="email" id="login_email" placeholder="you@example.com" required>
                    
                    <label class="form-label" for="login_password">Password</label>
                    <input class="form-input" type="password" id="login_password" placeholder="Enter your password" required minlength="6">
                    
                    <button type="submit" class="btn btn-primary btn-full" style="margin-top:16px;">Sign In</button>
                </form>

                <p class="auth-footer-text">
                    Don't have an account? <a href="#" data-page="register">Create one</a>
                </p>
            </div>
        </div>
    </section>`;
}

function renderRegisterPage() {
    return `
    <div class="page-header">
        <div class="container">
            <h1 class="page-title">Create Account</h1>
            <div class="page-breadcrumb">
                <a href="#" data-page="home">Home</a> <i class="fas fa-chevron-right"></i> <span>Register</span>
            </div>
        </div>
    </div>
    <section class="section">
        <div class="container" style="max-width:480px;">
            <div class="auth-card reveal">
                <div class="auth-logo">PENDOOROOTS</div>
                <h2 class="auth-title">Join PendooRoots</h2>
                <p class="auth-desc">Create an account to track orders, save wishlists, and more.</p>
                
                <button class="btn btn-google btn-full" onclick="Auth.signInWithGoogle()">
                    <svg width="20" height="20" viewBox="0 0 24 24" style="margin-right:12px;">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Continue with Google
                </button>

                <div class="auth-divider"><span>or</span></div>

                <form class="auth-form" onsubmit="handleEmailRegister(event)">
                    <label class="form-label" for="reg_name">Full Name</label>
                    <input class="form-input" type="text" id="reg_name" placeholder="John Doe" required>
                    
                    <label class="form-label" for="reg_email">Email</label>
                    <input class="form-input" type="email" id="reg_email" placeholder="you@example.com" required>
                    
                    <label class="form-label" for="reg_password">Password</label>
                    <input class="form-input" type="password" id="reg_password" placeholder="Min 6 characters" required minlength="6">
                    
                    <button type="submit" class="btn btn-primary btn-full" style="margin-top:16px;">Create Account</button>
                </form>

                <p class="auth-footer-text">
                    Already have an account? <a href="#" data-page="login">Sign in</a>
                </p>
            </div>
        </div>
    </section>`;
}

async function handleEmailLogin(e) {
    e.preventDefault();
    if (!supabase) {
        showToast('Auth not configured. Add Supabase credentials in auth.js.', 'error');
        return;
    }
    const email = document.getElementById('login_email').value;
    const password = document.getElementById('login_password').value;
    
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        showToast(error.message, 'error');
    }
}

async function handleEmailRegister(e) {
    e.preventDefault();
    if (!supabase) {
        showToast('Auth not configured. Add Supabase credentials in auth.js.', 'error');
        return;
    }
    const name = document.getElementById('reg_name').value;
    const email = document.getElementById('reg_email').value;
    const password = document.getElementById('reg_password').value;
    
    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } }
    });
    if (error) {
        showToast(error.message, 'error');
    } else {
        showToast('Check your email to confirm your account!', 'success');
    }
}

function renderDashboardPage() {
    if (!Auth.isAuthenticated()) {
        return renderLoginPage();
    }
    const user = Auth.getUser();
    const avatar = Auth.getUserAvatar();
    const name = Auth.getUserDisplayName();
    const email = Auth.getUserEmail();

    return `
    <div class="page-header">
        <div class="container">
            <h1 class="page-title">Dashboard</h1>
            <div class="page-breadcrumb">
                <a href="#" data-page="home">Home</a> <i class="fas fa-chevron-right"></i> <span>Dashboard</span>
            </div>
        </div>
    </div>
    <section class="section">
        <div class="container" style="max-width:720px;">
            <div class="auth-card reveal">
                <div style="display:flex;align-items:center;gap:16px;margin-bottom:24px;">
                    ${avatar ? `<img src="${avatar}" alt="${name}" style="width:64px;height:64px;border-radius:50%;object-fit:cover;">` : 
                    `<div style="width:64px;height:64px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-size:1.5rem;font-weight:700;color:var(--primary-dark);">${name.charAt(0)}</div>`}
                    <div>
                        <h2 style="margin:0;font-size:1.25rem;">${name}</h2>
                        <p style="margin:0;color:var(--text-muted);font-size:0.9rem;">${email}</p>
                    </div>
                </div>
                
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;">
                    <div style="padding:20px;background:var(--bg-alt);border-radius:var(--radius-md);text-align:center;">
                        <div style="font-size:1.5rem;font-weight:700;color:var(--accent);">0</div>
                        <div style="color:var(--text-muted);font-size:0.85rem;">Orders</div>
                    </div>
                    <div style="padding:20px;background:var(--bg-alt);border-radius:var(--radius-md);text-align:center;">
                        <div style="font-size:1.5rem;font-weight:700;color:var(--accent);">${Store.state.wishlist.length}</div>
                        <div style="color:var(--text-muted);font-size:0.85rem;">Wishlist</div>
                    </div>
                    <div style="padding:20px;background:var(--bg-alt);border-radius:var(--radius-md);text-align:center;">
                        <div style="font-size:1.5rem;font-weight:700;color:var(--accent);">${Store.state.cart.length}</div>
                        <div style="color:var(--text-muted);font-size:0.85rem;">Cart Items</div>
                    </div>
                </div>

                <button class="btn btn-outline btn-full" onclick="Auth.signOut()">
                    <i class="fas fa-sign-out-alt"></i> Sign Out
                </button>
            </div>
        </div>
    </section>`;
}
