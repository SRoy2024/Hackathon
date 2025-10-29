class CustomFooter extends HTMLElement {
    connectedCallback() {
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                footer {
                    background: var(--dark);
                    color: white;
                    padding: 4rem 8%;
                }

                .footer-container {
                    max-width: 1400px;
                    margin: 0 auto;
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 3rem;
                }

                .footer-logo {
                    display: flex;
                    align-items: center;
                    margin-bottom: 1.5rem;
                }

                .footer-logo-icon {
                    width: 40px;
                    height: 40px;
                    background: var(--primary);
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-right: 0.8rem;
                }

                .footer-logo-text {
                    font-size: 1.5rem;
                    font-weight: 700;
                }

                .footer-about p {
                    color: rgba(255, 255, 255, 0.7);
                    line-height: 1.8;
                    margin-bottom: 1.5rem;
                }

                .footer-actions {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
                    gap: 0.75rem;
                    margin-top: 1rem;
                }

                .footer-action {
                    display: flex;
                    align-items: center;
                    gap: 0.6rem;
                    padding: 0.7rem 0.9rem;
                    background: rgba(255,255,255,0.08);
                    border: 1px solid rgba(255,255,255,0.15);
                    border-radius: 10px;
                    color: white;
                    text-decoration: none;
                    transition: all 0.25s ease;
                    font-weight: 500;
                }

                .footer-action i { color: var(--primary); }

                .footer-action:hover {
                    background: rgba(255,255,255,0.14);
                    transform: translateY(-2px);
                }

                .footer-heading {
                    font-size: 1.2rem;
                    font-weight: 600;
                    margin-bottom: 1.5rem;
                    position: relative;
                    padding-bottom: 0.5rem;
                }

                .footer-heading::after {
                    content: '';
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 50px;
                    height: 2px;
                    background: var(--primary);
                }

                .footer-links {
                    list-style: none;
                    padding: 0;
                }

                .footer-link-item {
                    margin-bottom: 0.8rem;
                }

                .footer-link {
                    color: rgba(255, 255, 255, 0.7);
                    text-decoration: none;
                    transition: color 0.3s ease;
                }

                .footer-link:hover {
                    color: var(--primary);
                }

                .footer-bottom {
                    text-align: center;
                    padding-top: 3rem;
                    margin-top: 3rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    color: rgba(255, 255, 255, 0.5);
                    font-size: 0.9rem;
                }

                @media (max-width: 768px) {
                    .footer-container {
                        grid-template-columns: 1fr;
                    }
                }
            </style>

            <footer>
                <div class="footer-container">
                    <div class="footer-about">
                        <div class="footer-logo">
                            <div class="footer-logo-icon">
                                <i class="fas fa-heartbeat"></i>
                            </div>
                            <span class="footer-logo-text">Healia</span>
                        </div>
                        <p>Your AI-powered health companion providing intelligent healthcare solutions for everyone.</p>
                        <div class="footer-actions">
                            <a href="mailto:support@healia.app" class="footer-action"><i class="fas fa-envelope"></i> Email Support</a>
                            <a href="tel:+919999999999" class="footer-action"><i class="fas fa-phone"></i> Call Us</a>
                            <a href="/privacy.html" class="footer-action"><i class="fas fa-shield-alt"></i> Privacy Policy</a>
                            <a href="/terms.html" class="footer-action"><i class="fas fa-file-contract"></i> Terms</a>
                        </div>
                    </div>

                    <div class="footer-links-section">
                        <h3 class="footer-heading">Quick Links</h3>
                        <ul class="footer-links">
                            <li class="footer-link-item"><a href="/" class="footer-link">Home</a></li>
                            <li class="footer-link-item"><a href="/symptom-checker.html" class="footer-link">Symptom Checker</a></li>
                            <li class="footer-link-item"><a href="/prescription.html" class="footer-link">Prescription Reader</a></li>
                            <li class="footer-link-item"><a href="/contact.html" class="footer-link">Contact Us</a></li>
                        </ul>
                    </div>
                </div>

                <div class="footer-bottom">
                    &copy; 2025 Healia. All rights reserved.
                </div>
            </footer>
        `;
    }
}

customElements.define('custom-footer', CustomFooter);
