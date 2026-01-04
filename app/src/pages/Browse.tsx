import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface Item {
    id: string;
    title: string;
    description: string;
    category: string;
    type: 'rent' | 'sale' | 'both';
    price_per_day: number | null;
    price_to_buy: number | null;
    images: string[];
    owner_id: string;
}

export default function Browse() {
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState<'all' | 'rent' | 'sale'>('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchItems();
    }, [filterType]);

    const fetchItems = async () => {
        setLoading(true);
        try {
            let query = supabase
                .from('items')
                .select('*')
                .order('created_at', { ascending: false });

            if (filterType !== 'all') {
                if (filterType === 'rent') {
                    query = query.in('type', ['rent', 'both']);
                } else if (filterType === 'sale') {
                    query = query.in('type', ['sale', 'both']);
                }
            }

            const { data, error } = await query;

            if (error) throw error;
            setItems(data || []);
        } catch (error) {
            console.error('Error fetching items:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredItems = items.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container" style={{ paddingTop: '120px', paddingBottom: '80px' }}>
            <div className="section-header" style={{ marginBottom: '3rem', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Browse Marketplace</h2>
                <p style={{ fontSize: '1.2rem', color: 'var(--color-text-secondary)' }}>Find exactly what you need, to rent or buy.</p>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem', gap: '1rem' }}>
                {['all', 'rent', 'sale'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilterType(f as any)}
                        style={{
                            padding: '0.75rem 1.5rem',
                            borderRadius: 'var(--radius-full)',
                            border: 'none',
                            background: filterType === f ? 'var(--color-text-primary)' : 'var(--color-bg-secondary)',
                            color: filterType === f ? 'var(--color-bg-primary)' : 'var(--color-text-primary)',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textTransform: 'capitalize',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {f === 'all' ? 'All Items' : f === 'rent' ? 'For Rent' : 'For Sale'}
                    </button>
                ))}
            </div>

            {/* Search */}
            <div style={{ maxWidth: '500px', margin: '0 auto 3rem', position: 'relative' }}>
                <input
                    type="text"
                    placeholder="Search by name or category..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '1rem 1.5rem',
                        paddingLeft: '3rem',
                        borderRadius: 'var(--radius-full)',
                        border: '1px solid var(--color-border)',
                        background: 'var(--color-bg-card)',
                        fontSize: '1rem',
                        boxShadow: 'var(--shadow-sm)'
                    }}
                />
                <span style={{ position: 'absolute', left: '1.2rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>🔍</span>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '4rem' }}>Loading marketplace...</div>
            ) : filteredItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '4rem', background: 'var(--color-bg-secondary)', borderRadius: 'var(--radius-lg)' }}>
                    <h3>No items found</h3>
                    <p>Try adjusting your search or filters.</p>
                </div>
            ) : (
                <div className="listings-grid">
                    {filteredItems.map((item) => (
                        <Link to={`/item/${item.id}`} key={item.id} className="listing-card">
                            <div className="listing-image">
                                {item.images && item.images.length > 0 ? (
                                    <img src={item.images[0]} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', fontSize: '3rem' }}>
                                        📦
                                    </div>
                                )}
                                <div className="listing-badges" style={{ position: 'absolute', top: '10px', left: '10px', display: 'flex', gap: '5px' }}>
                                    {(item.type === 'rent' || item.type === 'both') && (
                                        <span style={{ background: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>RENT</span>
                                    )}
                                    {(item.type === 'sale' || item.type === 'both') && (
                                        <span style={{ background: 'black', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>SALE</span>
                                    )}
                                </div>
                            </div>
                            <div className="listing-content">
                                <h4 className="listing-title">{item.title}</h4>
                                <p style={{ fontSize: '0.875rem', color: 'gray', marginBottom: '0.5rem', textTransform: 'capitalize' }}>{item.category}</p>
                                <div className="listing-footer">
                                    <div className="listing-price" style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        {(item.type === 'rent' || item.type === 'both') && (
                                            <div style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>
                                                ₹{item.price_per_day}<span style={{ fontSize: '0.7em', fontWeight: 'normal' }}>/day</span>
                                            </div>
                                        )}
                                        {(item.type === 'sale' || item.type === 'both') && (
                                            <div style={{ fontWeight: 'bold', color: 'var(--color-text-primary)' }}>
                                                ₹{item.price_to_buy}<span style={{ fontSize: '0.7em', fontWeight: 'normal', color: 'gray', marginLeft: '4px' }}>to buy</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
