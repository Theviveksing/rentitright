import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

import { toast } from 'sonner';
import { Skeleton } from '../components/ui/skeleton';

export default function ListNewItem() {
    const { user, profile, loading: authLoading } = useAuth(); // Get profile and loading
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    if (authLoading) {
        return (
            <div className="container" style={{ paddingTop: '120px' }}>
                <Skeleton className="h-12 w-64 mb-8" />
                <div className="space-y-6">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <div className="grid grid-cols-2 gap-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </div>
            </div>
        )
    }

    // Redirect if not Owner
    if (user && profile && profile.role !== 'owner') {
        return (
            <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
                <h2>Access Restricted</h2>
                <p>Only Owners can list items. Please sign in with an Owner account.</p>
                <button className="btn btn-primary" onClick={() => navigate('/')}>Go Home</button>
            </div>
        );
    }

    // Image Upload State
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    // Form Data
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'electronics',
        type: 'both' as 'rent' | 'sale' | 'both',
        price_per_day: '',
        price_to_buy: ''
    });

    if (!user) {
        return (
            <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
                <h2>Please Sign In</h2>
                <p>You need to be logged in to list an item.</p>
                <button className="btn btn-primary" onClick={() => navigate('/auth')}>Go to Sign In</button>
            </div>
        );
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const uploadImage = async (userId: string): Promise<string[]> => {
        if (!imageFile) return [];

        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${userId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
            .from('item-images') // Make sure this matches your bucket name
            .upload(filePath, imageFile);

        if (uploadError) {
            console.error('Upload Error', uploadError);
            // If bucket doesn't exist or policy fails, we might just fail gracefully or alert
            // For now, assuming bucket 'items' exists as per Plan
            throw uploadError;
        }

        const { data } = supabase.storage.from('item-images').getPublicUrl(filePath);
        return [data.publicUrl];
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validation
            if ((formData.type === 'rent' || formData.type === 'both') && !formData.price_per_day) {
                toast.error('Please enter a daily rental price');
                setLoading(false);
                return;
            }
            if ((formData.type === 'sale' || formData.type === 'both') && !formData.price_to_buy) {
                toast.error('Please enter a selling price');
                setLoading(false);
                return;
            }

            // Upload Image
            let imageUrls: string[] = [];
            try {
                imageUrls = await uploadImage(user.id);
            } catch (uploadError) {
                toast.error('Failed to upload image. Please try again.');
                setLoading(false);
                return;
            }

            // Insert Item
            const { error } = await supabase.from('items').insert({
                owner_id: user.id,
                title: formData.title,
                description: formData.description,
                category: formData.category,
                type: formData.type,
                price_per_day: formData.price_per_day ? parseFloat(formData.price_per_day) : null,
                price_to_buy: formData.price_to_buy ? parseFloat(formData.price_to_buy) : null,
                images: imageUrls,
                status: 'active'
            });

            if (error) throw error;

            toast.success('Item listed successfully!');
            navigate('/dashboard'); // Redirect to dashboard
        } catch (error: any) {
            toast.error('Error listing item: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="list-hero" style={{ minHeight: '100vh', paddingTop: '100px', paddingBottom: '80px', background: 'var(--color-bg-secondary)' }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="form-section"
                    style={{ background: 'var(--color-bg-card)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)' }}
                >
                    <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>List a New Item</h2>

                    <form onSubmit={handleSubmit}>
                        {/* Type Selection */}
                        <div className="form-group" style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '1rem', fontWeight: 700, textTransform: 'uppercase', fontSize: '0.875rem' }}>I want to...</label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                                {['rent', 'sale', 'both'].map((type) => (
                                    <div
                                        key={type}
                                        onClick={() => setFormData({ ...formData, type: type as any })}
                                        style={{
                                            padding: '1rem',
                                            textAlign: 'center',
                                            borderRadius: 'var(--radius-md)',
                                            border: formData.type === type ? '2px solid var(--color-secondary)' : '1px solid var(--color-border)',
                                            background: formData.type === type ? 'var(--color-bg-secondary)' : 'transparent',
                                            cursor: 'pointer',
                                            fontWeight: 600,
                                            textTransform: 'capitalize'
                                        }}
                                    >
                                        {type === 'rent' ? 'Rent It Out' : type === 'sale' ? 'Sell It' : 'Both'}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Basic Info */}
                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>Title</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                required
                                placeholder="e.g. Professional DSLR Camera"
                                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                            />
                        </div>

                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>Description</label>
                            <textarea
                                value={formData.description}
                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                required
                                rows={4}
                                placeholder="Describe condition, features, etc..."
                                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                            />
                        </div>

                        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>Category</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                required
                                style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                            >
                                <option value="electronics">Electronics</option>
                                <option value="furniture">Furniture</option>
                                <option value="tools">Tools</option>
                                <option value="outdoors">Outdoors</option>
                                <option value="fashion">Fashion</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        {/* Pricing */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            {(formData.type === 'rent' || formData.type === 'both') && (
                                <div className="pricing-input">
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>Daily Rate (₹)</label>
                                    <input
                                        type="number"
                                        value={formData.price_per_day}
                                        onChange={e => setFormData({ ...formData, price_per_day: e.target.value })}
                                        required
                                        placeholder="0.00"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                                    />
                                </div>
                            )}

                            {(formData.type === 'sale' || formData.type === 'both') && (
                                <div className="pricing-input">
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>Selling Price (₹)</label>
                                    <input
                                        type="number"
                                        value={formData.price_to_buy}
                                        onChange={e => setFormData({ ...formData, price_to_buy: e.target.value })}
                                        required
                                        placeholder="0.00"
                                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Image Upload */}
                        <div className="form-group" style={{ marginBottom: '2rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.875rem' }}>Upload Image</label>
                            <div
                                onClick={() => document.getElementById('file-upload')?.click()}
                                style={{
                                    border: '2px dashed var(--color-border)',
                                    padding: '2rem',
                                    textAlign: 'center',
                                    cursor: 'pointer',
                                    borderRadius: 'var(--radius-lg)',
                                    background: 'var(--color-bg-secondary)'
                                }}
                            >
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Preview" style={{ maxHeight: '200px', maxWidth: '100%', objectFit: 'contain' }} />
                                ) : (
                                    <>
                                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📷</div>
                                        <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>Click to upload photo</p>
                                    </>
                                )}
                                <input
                                    id="file-upload"
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={handleImageChange}
                                />
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
                            {loading ? 'Publishing...' : 'List Item'}
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
}
