import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

import { toast } from 'sonner';
import { Skeleton } from '../components/ui/skeleton';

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
    created_at: string;
}

export default function ItemDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [item, setItem] = useState<Item | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    // Action State
    const [activeTab, setActiveTab] = useState<'rent' | 'buy'>('rent'); // Default to rent
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        if (id) fetchItem(id);
    }, [id]);

    const fetchItem = async (itemId: string) => {
        try {
            const { data, error } = await supabase
                .from('items')
                .select('*')
                .eq('id', itemId)
                .single();

            if (error) throw error;
            setItem(data);

            // Set initial tab based on type
            if (data.type === 'sale') setActiveTab('buy');

        } catch (error) {
            console.error('Error fetching item:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTransaction = async () => {
        if (!user) {
            navigate('/auth');
            return;
        }
        if (!item) return;

        // Validation
        if (activeTab === 'rent') {
            if (!startDate || !endDate) {
                alert('Please select start and end dates.');
                return;
            }
        }

        setActionLoading(true);
        try {
            // Calculate Total
            let total = 0;
            if (activeTab === 'rent' && item.price_per_day) {
                const start = new Date(startDate);
                const end = new Date(endDate);
                const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));
                if (days <= 0) throw new Error('Invalid dates');
                total = days * item.price_per_day;
            } else if (activeTab === 'buy' && item.price_to_buy) {
                total = item.price_to_buy;
            }

            // Create Transaction
            const { error } = await supabase
                .from('transactions')
                .insert({
                    item_id: item.id,
                    provider_id: item.owner_id,
                    consumer_id: user.id,
                    type: activeTab, // 'rent' or 'buy'
                    status: 'pending',
                    start_date: activeTab === 'rent' ? startDate : null,
                    end_date: activeTab === 'rent' ? endDate : null,
                    total_amount: total
                });

            if (error) throw error;
            toast.success(activeTab === 'rent' ? 'Rental request sent!' : 'Purchase initiated!');
            navigate('/dashboard'); // Go to dashboard/transactions
        } catch (error: any) {
            toast.error('Transaction failed: ' + error.message);
        } finally {
            setActionLoading(false);
        }
    };

    // Calculation Helper
    const calculateRentTotal = () => {
        if (!startDate || !endDate || !item?.price_per_day) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));
        return days > 0 ? days * item.price_per_day : 0;
    };

    if (loading) {
        return (
            <div className="container" style={{ paddingTop: '100px' }}>
                <div className="item-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                    <Skeleton className="h-[400px] w-full rounded-xl" />
                    <div className="space-y-4">
                        <Skeleton className="h-12 w-3/4" />
                        <Skeleton className="h-6 w-1/2" />
                        <Skeleton className="h-32 w-full" />
                    </div>
                </div>
            </div>
        )
    }
    if (!item) return <div className="container" style={{ paddingTop: '100px' }}>Item not found.</div>;

    const isOwner = user?.id === item.owner_id;

    return (
        <div className="item-hero" style={{ paddingTop: '100px', paddingBottom: '80px' }}>
            <div className="container">
                <div className="item-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>

                    {/* Visuals */}
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="main-image" style={{
                            borderRadius: 'var(--radius-lg)',
                            overflow: 'hidden',
                            boxShadow: 'var(--shadow-lg)',
                            aspectRatio: '4/3',
                            background: '#f0f0f0'
                        }}>
                            {item.images && item.images.length > 0 ? (
                                <img src={item.images[0]} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem' }}>📦</div>
                            )}
                        </div>
                    </motion.div>

                    {/* Info & Actions */}
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="card" style={{ padding: '2rem' }}>
                            <span style={{
                                background: 'black', color: 'white', padding: '4px 10px',
                                borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase'
                            }}>
                                {item.category}
                            </span>

                            <h1 style={{ fontSize: '2.5rem', marginTop: '1rem', lineHeight: 1.2 }}>{item.title}</h1>
                            <p style={{ color: 'gray', margin: '1rem 0 2rem' }}>{item.description}</p>

                            {isOwner ? (
                                <div style={{ padding: '1.5rem', background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: 'var(--radius-md)' }}>
                                    <h3>Owner Details</h3>
                                    <p>You listed this item. Check your dashboard for requests.</p>
                                    <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
                                </div>
                            ) : (
                                <div>
                                    {/* Action Tabs for "Both" type */}
                                    {item.type === 'both' && (
                                        <div style={{ display: 'flex', borderBottom: '2px solid #e2e8f0', marginBottom: '1.5rem' }}>
                                            <button
                                                onClick={() => setActiveTab('rent')}
                                                style={{
                                                    padding: '1rem 2rem', border: 'none', background: 'none',
                                                    borderBottom: activeTab === 'rent' ? '2px solid black' : 'none',
                                                    fontWeight: activeTab === 'rent' ? 'bold' : 'normal',
                                                    marginBottom: '-2px', cursor: 'pointer'
                                                }}
                                            >
                                                Rent It
                                            </button>
                                            <button
                                                onClick={() => setActiveTab('buy')}
                                                style={{
                                                    padding: '1rem 2rem', border: 'none', background: 'none',
                                                    borderBottom: activeTab === 'buy' ? '2px solid black' : 'none',
                                                    fontWeight: activeTab === 'buy' ? 'bold' : 'normal',
                                                    marginBottom: '-2px', cursor: 'pointer'
                                                }}
                                            >
                                                Buy It
                                            </button>
                                        </div>
                                    )}

                                    {/* RENT UI */}
                                    {(activeTab === 'rent' && (item.type === 'rent' || item.type === 'both')) && (
                                        <div className="action-area rent-area">
                                            <div style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '1.5rem' }}>
                                                ₹{item.price_per_day}<span style={{ fontSize: '1rem', fontWeight: 'normal', color: 'gray' }}>/day</span>
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                                                <div>
                                                    <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>START DATE</label>
                                                    <input
                                                        type="date"
                                                        value={startDate}
                                                        onChange={e => setStartDate(e.target.value)}
                                                        style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd' }}
                                                    />
                                                </div>
                                                <div>
                                                    <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>END DATE</label>
                                                    <input
                                                        type="date"
                                                        value={endDate}
                                                        onChange={e => setEndDate(e.target.value)}
                                                        style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid #ddd' }}
                                                    />
                                                </div>
                                            </div>

                                            {startDate && endDate && (
                                                <div style={{ padding: '1rem', background: '#f1f5f9', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                                    <span>Est. Total</span>
                                                    <span>₹{calculateRentTotal()}</span>
                                                </div>
                                            )}

                                            <button className="btn btn-primary" style={{ width: '100%', padding: '1rem' }} onClick={handleTransaction} disabled={actionLoading}>
                                                {actionLoading ? 'Processing...' : 'Request to Rent'}
                                            </button>
                                        </div>
                                    )}

                                    {/* BUY UI */}
                                    {(activeTab === 'buy' && (item.type === 'sale' || item.type === 'both')) && (
                                        <div className="action-area buy-area">
                                            <div style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '1.5rem', color: 'black' }}>
                                                ₹{item.price_to_buy}<span style={{ fontSize: '1rem', fontWeight: 'normal', color: 'gray', marginLeft: '0.5rem' }}>Purchase Price</span>
                                            </div>

                                            <button className="btn btn-primary" style={{ width: '100%', padding: '1rem', background: 'black', color: 'white' }} onClick={handleTransaction} disabled={actionLoading}>
                                                {actionLoading ? 'Processing...' : 'Buy Now'}
                                            </button>
                                            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: 'gray' }}>Secure payment via RentItRight Escrow</p>
                                        </div>
                                    )}

                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
