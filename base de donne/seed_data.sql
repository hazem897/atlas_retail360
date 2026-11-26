-- ====================================================================
-- SEED DATA POUR ATLAS RETAIL 360
-- ====================================================================

-- 1. FAMILLES DE PRODUITS (6 familles obligatoires)
INSERT INTO product_families (id, code, name, description, icon, color) VALUES
(1, 'FOOT_COLLECTIF', 'Football & Sports Collectifs', 'Équipements pour football, basketball, handball et sports d''équipe', 'Trophy', '#12304A'),
(2, 'FITNESS_MUSCU', 'Fitness & Musculation', 'Haltères, bancs, tapis, accessoires et vêtements techniques de training', 'Dumbbell', '#0D9488'),
(3, 'RUNNING_ATHLE', 'Running & Athlétisme', 'Chaussures de running haute performance, textiles respirants et montres GPS', 'Activity', '#F59E0B'),
(4, 'CYCLING_VELO', 'Cycling & Vélo', 'Vélos route, VTT, casques, tenues cyclistes et pièces détachées', 'Bike', '#2563EB'),
(5, 'NATATION_NAUTIQUE', 'Natation & Sports Nautiques', 'Combinaisons, lunettes, planches, paddles et matériel d''aquagym', 'Waves', '#06B6D4'),
(6, 'CAMPING_RANDO', 'Camping & Randonnée', 'Tentes, sacs de couchage, sacs à dos techniques et chaussures de trekking', 'Compass', '#10B981')
ON CONFLICT (id) DO NOTHING;

-- 2. MAGASINS (12 magasins physiques + 1 eCommerce dans 3 pays)
INSERT INTO stores (id, code, name, type, country, city, currency, exchange_rate_to_eur, surface_m2, manager_name) VALUES
-- Tunisie (Devise TND : 1 TND = ~0.3000 EUR)
(1, 'TN-TUN-01', 'Atlas Tunis City Centre', 'PHYSIQUE', 'Tunisie', 'Tunis', 'TND', 0.3000, 1850, 'Youssef Mansour'),
(2, 'TN-TUN-02', 'Atlas Lac 2 Mall', 'PHYSIQUE', 'Tunisie', 'Tunis', 'TND', 0.3000, 2200, 'Amira Belhadj'),
(3, 'TN-SOU-01', 'Atlas Sousse Skanes', 'PHYSIQUE', 'Tunisie', 'Sousse', 'TND', 0.3000, 1400, 'Karim Trabelsi'),
(4, 'TN-SFA-01', 'Atlas Sfax Thyna', 'PHYSIQUE', 'Tunisie', 'Sfax', 'TND', 0.3000, 1600, 'Nadia Bouaziz'),
-- France (Devise EUR : 1 EUR = 1.0000 EUR)
(5, 'FR-PAR-01', 'Atlas Paris Haussmann', 'PHYSIQUE', 'France', 'Paris', 'EUR', 1.0000, 3100, 'Julien Dupont'),
(6, 'FR-LYO-01', 'Atlas Lyon Part-Dieu', 'PHYSIQUE', 'France', 'Lyon', 'EUR', 1.0000, 2400, 'Claire Martin'),
(7, 'FR-MAR-01', 'Atlas Marseille Prado', 'PHYSIQUE', 'France', 'Marseille', 'EUR', 1.0000, 2100, 'Lucas Bernard'),
(8, 'FR-BOR-01', 'Atlas Bordeaux Rives', 'PHYSIQUE', 'France', 'Bordeaux', 'EUR', 1.0000, 1950, 'Sophie Lefevre'),
-- Suisse (Devise CHF : 1 CHF = ~1.0500 EUR)
(9, 'CH-GEN-01', 'Atlas Genève Rive', 'PHYSIQUE', 'Suisse', 'Genève', 'CHF', 1.0500, 2000, 'Marc Zimmermann'),
(10, 'CH-LAU-01', 'Atlas Lausanne Flon', 'PHYSIQUE', 'Suisse', 'Lausanne', 'CHF', 1.0500, 1750, 'Elena Rossi'),
(11, 'CH-ZUR-01', 'Atlas Zurich Bahnhof', 'PHYSIQUE', 'Suisse', 'Zurich', 'CHF', 1.0500, 2500, 'Stefan Weber'),
(12, 'CH-BAS-01', 'Atlas Bâle Claraplatz', 'PHYSIQUE', 'Suisse', 'Bâle', 'CHF', 1.0500, 1500, 'Laura Keller'),
-- Plateforme E-Commerce Internationale
(13, 'WEB-INT-01', 'Atlas 360 Digital Store', 'ECOMMERCE', 'International', 'Cloud / eCommerce', 'EUR', 1.0000, 0, 'Hazem & Maha')
ON CONFLICT (id) DO NOTHING;

-- 3. PRODUITS REPRESENTATIFS (Échantillon sur les 6 familles)
INSERT INTO products (id, sku, name, family_id, base_price_eur, cost_price_eur, stock_quantity, safety_stock) VALUES
(1, 'FTB-BALL-01', 'Ballon Pro Match FIFA Atlas Elite', 1, 45.00, 18.00, 420, 50),
(2, 'FTB-BOOT-02', 'Chaussures Crampons Veloce FG', 1, 120.00, 52.00, 280, 30),
(3, 'FTB-JERSEY-03', 'Maillot Respirant Teamwear Pro', 1, 35.00, 12.00, 650, 80),
(4, 'FIT-DUMB-01', 'Set Haltères Ajustables 20kg Hex', 2, 89.00, 41.00, 190, 25),
(5, 'FIT-MAT-02', 'Tapis Fitness & Yoga Haute Densité 15mm', 2, 29.00, 10.00, 510, 60),
(6, 'FIT-BENCH-03', 'Banc Inclinable Multiposition Atlas Strength', 2, 199.00, 95.00, 110, 15),
(7, 'RUN-SHOE-01', 'Chaussures Marathon Carbon Speed V2', 3, 160.00, 68.00, 340, 40),
(8, 'RUN-TIGHT-02', 'Collant de Compression Thermique', 3, 49.00, 19.00, 480, 50),
(9, 'RUN-WATCH-03', 'Montre Cardio GPS Multisport Atlas Trail', 3, 249.00, 120.00, 150, 20),
(10, 'CYC-ROAD-01', 'Vélo Route Carbone Endurance Pro', 4, 1850.00, 980.00, 45, 10),
(11, 'CYC-HELM-02', 'Casque Aérodynamique Road Aero 360', 4, 110.00, 45.00, 220, 30),
(12, 'CYC-JERSEY-03', 'Maillot Cuissard Pro Team Atlas', 4, 95.00, 38.00, 310, 35),
(13, 'SWIM-SUIT-01', 'Combinaison Néoprène Tri-OpenWater 3mm', 5, 219.00, 99.00, 95, 15),
(14, 'SWIM-GOGG-02', 'Lunettes de Natation Polarisées Mirror', 5, 25.00, 8.00, 720, 80),
(15, 'SWIM-PAD-03', 'Stand-Up Paddle Gonflable Allround 10.6', 5, 399.00, 190.00, 60, 12),
(16, 'CAMP-TENT-01', 'Tente Expédition Dôme 3 Places Ultra-Light', 6, 280.00, 130.00, 140, 20),
(17, 'CAMP-BAG-02', 'Sac de Couchage Thermique -10°C Plume', 6, 145.00, 62.00, 210, 30),
(18, 'CAMP-PACK-03', 'Sac à Dos Trekking Ergonomique 65L', 6, 175.00, 75.00, 260, 35)
ON CONFLICT (id) DO NOTHING;

-- 4. CLIENTS PAR PAYS
INSERT INTO customers (id, code, first_name, last_name, email, phone, country, city, segment) VALUES
(1, 'CLI-TN-01', 'Mohamed', 'Gharbi', 'mohamed.gharbi@test.tn', '+216 22 111 222', 'Tunisie', 'Tunis', 'VIP'),
(2, 'CLI-TN-02', 'Ines', 'Boukhris', 'ines.boukhris@test.tn', '+216 98 333 444', 'Tunisie', 'Sousse', 'FIDÈLE'),
(3, 'CLI-FR-01', 'Pierre', 'Moreau', 'pierre.moreau@test.fr', '+33 6 12 34 56 78', 'France', 'Paris', 'VIP'),
(4, 'CLI-FR-02', 'Camille', 'Dubois', 'camille.dubois@test.fr', '+33 6 87 65 43 21', 'France', 'Lyon', 'OCCASIONNEL'),
(5, 'CLI-CH-01', 'Thomas', 'Schneider', 'thomas.schneider@test.ch', '+41 79 123 45 67', 'Suisse', 'Genève', 'VIP'),
(6, 'CLI-CH-02', 'Sarah', 'Favre', 'sarah.favre@test.ch', '+41 78 987 65 43', 'Suisse', 'Zurich', 'FIDÈLE')
ON CONFLICT (id) DO NOTHING;

-- 5. COMMANDES DE VENTES CONSOLIDÉES
INSERT INTO orders (id, order_number, store_id, customer_id, currency, exchange_rate_to_eur, total_local, total_eur, status, payment_method, channel, created_at) VALUES
(1, 'ORD-2026-001', 5, 3, 'EUR', 1.0000, 1850.00, 1850.00, 'COMPLETED', 'CARD', 'IN_STORE', '2026-11-20 10:15:00'),
(2, 'ORD-2026-002', 1, 1, 'TND', 0.3000, 650.00, 195.00, 'COMPLETED', 'CASH', 'IN_STORE', '2026-11-21 14:30:00'),
(3, 'ORD-2026-003', 9, 5, 'CHF', 1.0500, 480.00, 504.00, 'COMPLETED', 'CARD', 'IN_STORE', '2026-11-22 16:45:00'),
(4, 'ORD-2026-004', 13, 4, 'EUR', 1.0000, 320.00, 320.00, 'COMPLETED', 'ONLINE', 'ONLINE', '2026-11-23 09:20:00'),
(5, 'ORD-2026-005', 6, 3, 'EUR', 1.0000, 249.00, 249.00, 'COMPLETED', 'CARD', 'IN_STORE', '2026-11-24 11:00:00'),
(6, 'ORD-2026-006', 11, 6, 'CHF', 1.0500, 399.00, 418.95, 'COMPLETED', 'CARD', 'IN_STORE', '2026-11-24 17:30:00'),
(7, 'ORD-2026-007', 2, 2, 'TND', 0.3000, 420.00, 126.00, 'COMPLETED', 'CARD', 'IN_STORE', '2026-11-25 09:45:00')
ON CONFLICT (id) DO NOTHING;

-- 6. RETOURS ET REMBOURSEMENTS
INSERT INTO returns_refunds (id, return_number, order_id, product_id, reason, amount_eur, status, created_at) VALUES
(1, 'RET-2026-001', 4, 8, 'Taille incorrecte / trop ajusté', 49.00, 'PROCESSED', '2026-11-24 14:00:00')
ON CONFLICT (id) DO NOTHING;
