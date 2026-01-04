import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface Transaction {
    id: string;
    item_id: string;
    provider_id: string;
    consumer_id: string;
    type: 'rent' | 'buy';
    status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
    start_date: string | null;
    end_date: string | null;
    total_amount: number;
    created_at: string;
    items: {
        title: string;
        image_url: string; // Note: We might need to handle array of images if schema changed, but assuming single for view
        images: string[];
    };
    profiles: {
        full_name: string;
        email: string;
    }
}

export default function Dashboard() {
    const { user, profile, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [dataLoading, setDataLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'orders' | 'incoming' | 'listings'>('orders');

    // Data State
    const [myOrders, setMyOrders] = useState<Transaction[]>([]);
    const [incomingRequests, setIncomingRequests] = useState<Transaction[]>([]);
    const [myListings, setMyListings] = useState<any[]>([]);
    const [earnings, setEarnings] = useState(0);

    useEffect(() => {
        if (!authLoading) {
            if (user) {
                fetchDashboardData();
            } else {
                // Not logged in, redirect
                navigate('/auth');
            }
        }
    }, [user, authLoading, navigate]);

    const fetchDashboardData = async () => {
        try {
            if (!user) return;

            // 1. Fetch My Orders
            const { data: orders, error: ordersError } = await supabase
                .from('transactions')
                .select(`
                    *,
                    items ( title, images ),
                    profiles!transactions_provider_id_fkey ( full_name )
                `)
                .eq('consumer_id', user.id)
                .order('created_at', { ascending: false });

            if (ordersError) console.error("Error fetching orders:", ordersError);

            // Fix image mapping since we use images array now
            const mappedOrders = orders?.map((o: any) => ({
                ...o,
                items: {
                    ...o.items,
                    image_url: o.items.images?.[0] || null
                }
            })) || [];

            setMyOrders(mappedOrders);

            // 2. Fetch Incoming Requests
            const { data: requests, error: reqError } = await supabase
                .from('transactions')
                .select(`
                    *,
                    items ( title, images ),
                    profiles!transactions_consumer_id_fkey ( full_name, email )
                `)
                .eq('provider_id', user.id)
                .order('created_at', { ascending: false });

            console.log("DEBUG: Dashboard Fetch", { userId: user.id, role: profile?.role, foundRequests: requests?.length, reqError });

            if (reqError) {
                console.error("Error fetching requests:", reqError);
            }

            const mappedRequests = requests?.map((r: any) => ({
                ...r,
                items: r.items ? {
                    ...r.items,
                    image_url: r.items.images?.[0] || null
                } : { title: 'Unknown Item', image_url: null },
                profiles: r.profiles || { full_name: 'Unknown User', email: 'hidden' }
            })) || [];

            setIncomingRequests(mappedRequests);

            // Calculate Earnings
            const approved = mappedRequests.filter((r: any) => r.status === 'approved' || r.status === 'completed');
            const total = approved.reduce((acc: number, curr: any) => acc + (curr.total_amount || 0), 0);
            setEarnings(total);

            // 3. Fetch My Listings
            const { data: listings } = await supabase
                .from('items')
                .select('*')
                .eq('owner_id', user.id)
                .order('created_at', { ascending: false });
            setMyListings(listings || []);

        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setDataLoading(false);
        }
    };

    const handleAction = async (transactionId: string, status: 'approved' | 'rejected') => {
        try {
            const { error } = await supabase
                .from('transactions')
                .update({ status })
                .eq('id', transactionId);

            if (error) throw error;

            setIncomingRequests(prev => prev.map(r => r.id === transactionId ? { ...r, status } : r));

            // Recalculate earnings if just approved
            if (status === 'approved') {
                // Simple re-fetch or manual calc
                fetchDashboardData();
            }
        } catch (error) {
            alert('Error updating status');
        }
    };

    if (authLoading || dataLoading) return (
        <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
            <div className="loader">Loading your hub...</div>
        </div>
    );

    return (
        <div className="container" style={{ paddingTop: '120px', paddingBottom: '80px' }}>
            <div className="section-header" style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 style={{ marginBottom: '0.5rem' }}>Your Activity Hub</h1>
                <p style={{ margin: '0 auto', color: 'gray' }}>Manage your rentals, purchases, and earnings.</p>
            </div>

            {/* Stats Cards */}
            <div className="dashboard-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '4rem' }}>
                {profile?.role === 'owner' && (
                    <>
                        <div className="card" style={{ background: 'var(--gradient-primary)', color: 'white', textAlign: 'center', padding: '2rem' }}>
                            <h3 style={{ margin: 0, opacity: 0.8, fontSize: '0.8rem', textTransform: 'uppercase' }}>Total Earnings</h3>
                            <div style={{ fontSize: '3rem', fontWeight: '800' }}>₹{earnings}</div>
                        </div>
                        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                            <h3 style={{ margin: 0, color: 'gray', fontSize: '0.8rem', textTransform: 'uppercase' }}>Incoming Requests</h3>
                            <div style={{ fontSize: '3rem', fontWeight: '800', color: '#f59e0b' }}>
                                {incomingRequests.filter(r => r.status === 'pending').length}
                            </div>
                        </div>
                    </>
                )}
                <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
                    <h3 style={{ margin: 0, color: 'gray', fontSize: '0.8rem', textTransform: 'uppercase' }}>Active Orders</h3>
                    <div style={{ fontSize: '3rem', fontWeight: '800', color: '#10b981' }}>
                        {myOrders.filter(r => r.status === 'approved' || r.status === 'pending').length}
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', background: '#f1f5f9', padding: '0.5rem', borderRadius: '50px' }}>
                    {(profile?.role === 'owner' ? ['orders', 'incoming', 'listings'] : ['orders']).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab as any)}
                            style={{
                                border: 'none',
                                background: activeTab === tab ? 'white' : 'transparent',
                                borderRadius: '50px',
                                padding: '0.75rem 2rem',
                                fontWeight: 700,
                                boxShadow: activeTab === tab ? '0 2px 5px rgba(0,0,0,0.1)' : 'none',
                                cursor: 'pointer',
                                color: activeTab === tab ? 'black' : 'gray',
                                textTransform: 'capitalize'
                            }}
                        >
                            {tab === 'orders' ? 'My Orders' : tab === 'incoming' ? 'Incoming Requests' : 'My Listings'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Area */}
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>

                {/* MY ORDERS (Buying/Renting) */}
                {activeTab === 'orders' && (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {myOrders.length === 0 ? <p style={{ textAlign: 'center' }}>No orders yet.</p> : myOrders.map(order => (
                            <div key={order.id} className="card" style={{ padding: '1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                                <div style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', background: '#eee' }}>
                                    {order.items.image_url ? <img src={order.items.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ margin: '0 0 0.5rem 0' }}>{order.items.title}</h4>
                                    <div style={{ fontSize: '0.9rem', color: 'gray' }}>
                                        <span style={{ fontWeight: 'bold', textTransform: 'uppercase', marginRight: '0.5rem', color: 'black' }}>{order.type}</span>
                                        {order.type === 'rent' && `${order.start_date} - ${order.end_date}`}
                                        {order.type === 'buy' && `Purchased on ${new Date(order.created_at).toLocaleDateString()}`}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 'bold', marginTop: '0.25rem' }}>Total: ₹{order.total_amount}</div>
                                </div>
                                <span style={{
                                    padding: '5px 10px', borderRadius: '15px', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase',
                                    background: order.status === 'approved' ? '#dcfce7' : order.status === 'pending' ? '#fef3c7' : '#f1f5f9',
                                    color: order.status === 'approved' ? '#15803d' : order.status === 'pending' ? '#b45309' : '#64748b'
                                }}>
                                    {order.status}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {/* INCOMING REQUESTS (From Others) */}
                {activeTab === 'incoming' && (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {incomingRequests.length === 0 ? <p style={{ textAlign: 'center' }}>No requests received yet.</p> : incomingRequests.map(req => (
                            <div key={req.id} className="card" style={{ padding: '1.5rem', borderLeft: `5px solid ${req.status === 'pending' ? '#f59e0b' : '#10b981'}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <div>
                                        <h4 style={{ margin: '0 0 0.5rem 0' }}>{req.items.title}</h4>
                                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'gray' }}>
                                            Requested by <span style={{ fontWeight: 'bold', color: 'black' }}>{req.profiles.full_name}</span>
                                        </p>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>₹{req.total_amount}</div>
                                        <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'gray' }}>{req.type}</div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ fontSize: '0.9rem' }}>
                                        {req.type === 'rent' ? `${req.start_date} to ${req.end_date}` : 'One-time Purchase'}
                                    </div>

                                    {req.status === 'pending' ? (
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <button className="btn btn-primary" onClick={() => handleAction(req.id, 'approved')} style={{ padding: '0.5rem 1rem' }}>Approve</button>
                                            <button className="btn btn-secondary" onClick={() => handleAction(req.id, 'rejected')} style={{ padding: '0.5rem 1rem' }}>Reject</button>
                                        </div>
                                    ) : (
                                        <span style={{ fontWeight: 'bold', textTransform: 'uppercase', color: req.status === 'approved' ? 'green' : 'gray' }}>
                                            {req.status}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* MY LISTINGS */}
                {activeTab === 'listings' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
                        {myListings.length === 0 ? <p>You have no listings.</p> : myListings.map(item => (
                            <div key={item.id} className="card" style={{ padding: '0', overflow: 'hidden' }}>
                                <div style={{ height: '150px', background: '#eee' }}>
                                    {item.images && item.images[0] && <img src={item.images[0]} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                                </div>
                                <div style={{ padding: '1rem' }}>
                                    <h5 style={{ margin: '0 0 0.5rem 0' }}>{item.title}</h5>
                                    <div style={{ fontSize: '0.8rem', color: 'gray' }}>{item.status}</div>
                                    <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                        {item.type === 'rent' ? `₹${item.price_per_day}/day` : item.type === 'sale' ? `₹${item.price_to_buy}` : 'Rent & Sell'}
                                    </div>
                                </div>
                            </div>
                        ))}
                        <div
                            className="card"
                            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', border: '2px dashed #ddd', background: '#fafafa' }}
                            onClick={() => window.location.href = '/list-item'}
                        >
                            <span style={{ fontSize: '2rem' }}>+</span>
                            <span style={{ fontWeight: 'bold' }}>List New Item</span>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
