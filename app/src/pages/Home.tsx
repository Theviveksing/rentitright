import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';

interface Item {
    id: string;
    title: string;
    price: number;
    image_url: string;
}

export default function Home() {
    const [featuredItems, setFeaturedItems] = useState<Item[]>([]);

    useEffect(() => {
        const fetchFeatured = async () => {
            const { data } = await supabase
                .from('items')
                .select('id, title, price, image_url')
                .limit(4)
                .order('created_at', { ascending: false });

            if (data) setFeaturedItems(data);
        };
        fetchFeatured();
    }, []);

    return (
        <>
            {/* Hero Section */}
            <section className="hero">
                <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', alignItems: 'center', gap: '4rem' }}>
                    <div className="hero-content" style={{ padding: 0 }}>
                        <motion.h1
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                            style={{ fontSize: 'var(--font-size-5xl)', marginBottom: '1.5rem', lineHeight: '1.1' }}
                        >
                            Rent <span className="highlight">Anything</span>,<br />Earn From Everything
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-text-secondary)', marginBottom: '2.5rem', maxWidth: '540px', lineHeight: '1.6' }}
                        >
                            Join the community-powered rental revolution. Turn your unused gear into extra income, or find exactly what you need at a fraction of the cost.
                        </motion.p>
                        <motion.div
                            className="hero-actions"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            style={{ display: 'flex', gap: '1rem' }}
                        >
                            <Link to="/browse" className="btn btn-primary btn-lg" style={{ borderRadius: 'var(--radius-full)', padding: '1rem 2.5rem' }}>Start Browsing</Link>
                            <Link to="/list-item" className="btn btn-secondary btn-lg" style={{ borderRadius: 'var(--radius-full)', padding: '1rem 2.5rem', border: '1px solid var(--color-border)' }}>List Your Item</Link>
                        </motion.div>
                        <motion.div
                            className="hero-stats"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1, delay: 0.4 }}
                            style={{ display: 'flex', gap: '3rem', marginTop: '4rem' }}
                        >
                            <div className="stat">
                                <div className="stat-value" style={{ fontSize: 'var(--font-size-2xl)', fontWeight: '800' }}>50K+</div>
                                <div className="stat-label">Listings</div>
                            </div>
                            <div className="stat">
                                <div className="stat-value" style={{ fontSize: 'var(--font-size-2xl)', fontWeight: '800' }}>120K+</div>
                                <div className="stat-label">Renters</div>
                            </div>
                            <div className="stat">
                                <div className="stat-value" style={{ fontSize: 'var(--font-size-2xl)', fontWeight: '800' }}>₹2Cr+</div>
                                <div className="stat-label">Earnings</div>
                            </div>
                        </motion.div>
                    </div>

                    <div className="hero-visual" style={{ position: 'relative', display: 'block', height: '100%', minHeight: '500px' }}>
                        <div className="hero-gradient-orb" style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: '400px',
                            height: '400px',
                            background: 'var(--color-secondary)',
                            filter: 'blur(100px)',
                            opacity: '0.1',
                            borderRadius: '50%'
                        }}></div>

                        <div className="hero-image-container" style={{ position: 'relative', height: '100%', display: 'flex', justifyContent: 'center' }}>
                            <motion.div
                                className="floating-card"
                                style={{ position: 'absolute', top: '10%', right: '5%', zIndex: 3 }}
                                animate={{ y: [0, -15, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <div className="icon">📸</div>
                                <div className="content">
                                    <h4 style={{ margin: 0 }}>Canon EOS R5</h4>
                                    <p style={{ margin: 0 }}>₹2,500/day</p>
                                </div>
                            </motion.div>

                            <motion.div
                                className="floating-card"
                                style={{ position: 'absolute', top: '50%', left: '-5%', zIndex: 1 }}
                                animate={{ y: [0, 15, 0] }}
                                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <div className="icon">🚲</div>
                                <div className="content">
                                    <h4 style={{ margin: 0 }}>Mountain Bike</h4>
                                    <p style={{ margin: 0 }}>₹500/day</p>
                                </div>
                            </motion.div>

                            <motion.div
                                className="floating-card"
                                style={{ position: 'absolute', bottom: '15%', right: '15%', zIndex: 2 }}
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <div className="icon">🎉</div>
                                <div className="content">
                                    <h4 style={{ margin: 0 }}>Party Speakers</h4>
                                    <p style={{ margin: 0 }}>₹1,200/day</p>
                                </div>
                            </motion.div>

                            {/* Decorative elements */}
                            <div style={{
                                width: '300px',
                                height: '300px',
                                border: '1px solid var(--color-border)',
                                borderRadius: '50%',
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)'
                            }}></div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="categories" id="categories" style={{ padding: '6rem 0' }}>
                <div className="container">
                    <div className="section-header" style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 style={{ fontSize: 'var(--font-size-4xl)' }}>What are you looking for?</h2>
                        <p style={{ margin: '0 auto', maxWidth: '600px' }}>Explore the wide variety of items available for rent from people just like you</p>
                    </div>
                    <div className="categories-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                        <Link to="/browse?category=tech" className="category-card">
                            <div className="category-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-accent)' }}>📸</div>
                            <h3>Tech & Gadgets</h3>
                            <p>Cameras, drones, laptops & gaming consoles</p>
                            <span className="category-count">12,300+ items</span>
                        </Link>
                        <Link to="/browse?category=mobility" className="category-card">
                            <div className="category-icon" style={{ background: 'rgba(14, 165, 233, 0.1)', color: 'var(--color-secondary)' }}>🚗</div>
                            <h3>Mobility</h3>
                            <p>Bikes, scooters, cars & auto rickshaws</p>
                            <span className="category-count">5,200+ items</span>
                        </Link>
                        <Link to="/browse?category=hobbies" className="category-card">
                            <div className="category-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}>🎭</div>
                            <h3>Hobbies & Sports</h3>
                            <p>Musical instruments, sports equipment</p>
                            <span className="category-count">9,100+ items</span>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Featured Listings (Dynamic) */}
            <section className="featured" style={{ padding: '6rem 0', background: 'var(--color-bg-secondary)' }}>
                <div className="container">
                    <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
                        <div>
                            <h2 style={{ fontSize: 'var(--font-size-4xl)', marginBottom: '0.5rem' }}>Popular Right Now</h2>
                            <p style={{ margin: 0 }}>Hand-picked gems from our active community</p>
                        </div>
                        <Link to="/browse" className="btn btn-secondary" style={{ borderRadius: 'var(--radius-full)' }}>View All</Link>
                    </div>
                    <div className="listings-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
                        {featuredItems.length > 0 ? featuredItems.map(item => (
                            <Link to={`/item/${item.id}`} key={item.id} className="listing-card">
                                <div className="listing-image">
                                    <span className="listing-badge">Featured</span>
                                    {item.image_url ? (
                                        <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    ) : (
                                        <div style={{ fontSize: '3rem' }}>📦</div>
                                    )}
                                </div>
                                <div className="listing-content" style={{ padding: '1.5rem' }}>
                                    <h4 className="listing-title" style={{ fontSize: 'var(--font-size-lg)', textTransform: 'none', marginBottom: '1rem' }}>{item.title}</h4>
                                    <div className="listing-footer" style={{ borderTop: '1px solid var(--color-border-light)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div className="listing-price" style={{ color: 'var(--color-primary)', fontWeight: '800' }}>₹{item.price}<span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', fontWeight: '400' }}>/day</span></div>
                                        <div className="listing-rating" style={{ fontSize: '0.9rem' }}>⭐ 4.9</div>
                                    </div>
                                </div>
                            </Link>
                        )) : (
                            <p style={{ gridColumn: '1 / -1', textAlign: 'center' }}>No featured items yet. Check back soon!</p>
                        )}
                    </div>
                </div>
            </section>

            {/* Trust Section */}
            <section className="trust">
                <div className="container">
                    <div className="section-header">
                        <h2>Rent with Confidence</h2>
                        <p>Your safety and satisfaction are our top priorities</p>
                    </div>
                    <div className="trust-grid">
                        <div className="trust-item">
                            <div className="trust-icon">🔒</div>
                            <h4>Secure Payments</h4>
                            <p>All transactions are encrypted and protected</p>
                        </div>
                        <div className="trust-item">
                            <div className="trust-icon">✓</div>
                            <h4>Verified Users</h4>
                            <p>Every user goes through our verification process</p>
                        </div>
                        <div className="trust-item">
                            <div className="trust-icon">🛡️</div>
                            <h4>Item Protection</h4>
                            <p>Coverage up to ₹1 Lakh for damages</p>
                        </div>
                        <div className="trust-item">
                            <div className="trust-icon">💬</div>
                            <h4>24/7 Support</h4>
                            <p>Our team is always here to help you</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta">
                <div className="container">
                    <h2>Ready to Start Earning?</h2>
                    <p>List your first item today and turn your unused stuff into cash</p>
                    <Link to="/list-item" className="btn btn-lg">List Your First Item Free</Link>
                </div>
            </section>
        </>
    );
}
