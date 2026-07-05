export default function AboutUs() {
    return (
        <section className="about-section">
            <div className="about-content">
                <span className="badge-sub" style={{ color: 'var(--accent-teal)'}}>ABOUT US</span>
                <h2>Building the <br/><span className="highlight">Future of Education</span></h2>
                <p className="about-description">
                    Active Classroom is an educational platform aimed at redefining how students learn in Bangladesh. Join us to build a better future.
                </p>

                <div className="features-list">
                    <div className="feature-item">
                        <div className="feature-icon bg-yellow">
                            <i className="ph ph-lightbulb"></i>
                        </div>
                        <div>
                            <h4>Innovative Mind</h4>
                            <p>Continuously reimagining education with cutting edge learning.</p>
                        </div>
                    </div>
                    <div className="feature-item">
                        <div className="feature-icon bg-blue">
                            <i className="ph ph-globe"></i>
                        </div>
                        <div>
                            <h4>Global Accessibility</h4>
                            <p>Making quality education accessible for every student.</p>
                        </div>
                    </div>
                    <div className="feature-item">
                        <div className="feature-icon bg-red">
                            <i className="ph ph-heart"></i>
                        </div>
                        <div>
                            <h4>Unwavering Integrity</h4>
                            <p>Commitment to the highest standard of educational value.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="about-visuals">
                <div className="glass-panel main-visual-card">
                    <div className="chart-placeholder">
                        <i className="ph ph-trend-up" style={{ fontSize: '6rem', color: 'var(--accent-teal)' }}></i>
                    </div>
                    <div className="success-badge">
                        <i className="ph-fill ph-check-circle" style={{ color: '#00d287', fontSize: '1.5rem' }}></i>
                        <div>
                            <strong>96% Success Rate</strong>
                            <span>Our students consistently outperform standard benchmarks</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
