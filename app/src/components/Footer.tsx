
export default function Footer() {
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    <div className="footer-brand">
                        <div className="nav-logo">
                            <span>Rent</span>ItRight
                        </div>
                        <p>The smartest way to rent and earn. Join thousands of users making the most of their belongings.</p>
                    </div>
                    <div className="footer-column">
                        <h4>Categories</h4>
                        <ul>
                            <li><a href="#">Home & Daily</a></li>
                            <li><a href="#">Mobility</a></li>
                            <li><a href="#">Tech & Gadgets</a></li>
                            <li><a href="#">Events</a></li>
                        </ul>
                    </div>
                    {/* Simplified columns for brevity */}
                </div>
                <div className="footer-bottom">
                    <p>© 2026 RentItRight. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
