export type ProductCategory = 'Chaussures' | 'Vêtements' | 'Équipements' | 'Accessoires'
export type ProductAudience = 'Homme' | 'Femme' | 'Enfants' | 'Famille'

export type SportsFamily = {
  family_id: string
  family_name: string
  image: string
  description: string
}

export type CatalogProduct = {
  product_id: string
  product_name: string
  family_id: string
  family_name: string
  category: ProductCategory
  brand: string
  target_audience: ProductAudience
  price: number
  currency: 'EUR'
  image: string
  description: string
  availability: boolean
}

const image = (photoId: string) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1000&q=85`

export const sportsFamilies: SportsFamily[] = [
  {
    family_id: 'F01',
    family_name: 'Football et sports collectifs',
    image: image('photo-1574629810360-7efbbe195018'),
    description: 'Le bon équipement pour jouer ensemble, sur le terrain comme en salle.',
  },
  {
    family_id: 'F02',
    family_name: 'Fitness et musculation',
    image: image('photo-1534438327276-14e5300c3a48'),
    description: 'Des essentiels fiables pour progresser à votre rythme.',
  },
  {
    family_id: 'F03',
    family_name: 'Running et athlétisme',
    image: image('photo-1552674605-db6ffd4facb5'),
    description: 'Confort, légèreté et énergie pour chaque kilomètre.',
  },
  {
    family_id: 'F04',
    family_name: 'Cycling et vélo',
    image: image('photo-1507035895480-2b3156c31fc8'),
    description: 'Tout pour vos sorties en ville, sur route ou en pleine nature.',
  },
  {
    family_id: 'F05',
    family_name: 'Natation et sports nautiques',
    image: image('photo-1530549387789-4c1017266635'),
    description: 'Des accessoires pensés pour le bassin et les escapades aquatiques.',
  },
  {
    family_id: 'F06',
    family_name: 'Camping et randonnée',
    image: image('photo-1478131143081-80f7f84ca84d'),
    description: 'Partez bien préparé et profitez pleinement du grand air.',
  },
]

const product = (
  family_id: string,
  product_id: string,
  product_name: string,
  category: ProductCategory,
  brand: string,
  target_audience: ProductAudience,
  price: number,
  photoId: string,
  description = `${product_name} : un équipement fiable pour profiter pleinement de votre activité sportive.`
): CatalogProduct => {
  const family_name = sportsFamilies.find((family) => family.family_id === family_id)?.family_name

  if (!family_name) throw new Error(`Famille de produit inconnue : ${family_id}`)

  return {
    product_id,
    product_name,
    family_id,
    family_name,
    category,
    brand,
    target_audience,
    price,
    currency: 'EUR',
    image: image(photoId),
    description,
    availability: true,
  }
}

export const catalogProducts: CatalogProduct[] = [
  product('F01', 'AT-F01-001', 'Ballon de football Pro Match', 'Équipements', 'Adidas', 'Famille', 34.99, 'photo-1517466787929-bc90951d0974', 'Un ballon résistant et précis, adapté aux entraînements et aux matchs sur terrain synthétique ou naturel.'),
  product('F01', 'AT-F01-002', 'Chaussures football Terrain sec', 'Chaussures', 'Nike', 'Homme', 89.99, 'photo-1522778119026-d647f0596c20', 'Une chaussure légère avec une accroche étudiée pour les accélérations et les changements de direction.'),
  product('F01', 'AT-F01-003', 'Maillot et short de match', 'Vêtements', 'Puma', 'Homme', 54.99, 'photo-1579952363873-27f3bade9f55', 'Ensemble respirant et confortable pour rester libre de vos mouvements pendant toute la rencontre.'),
  product('F01', 'AT-F01-004', 'Gants de gardien Grip', 'Accessoires', 'Reusch', 'Homme', 44.99, 'photo-1521412644187-c49fa049e84d', 'Paume adhérente et maintien sûr pour accompagner vos prises de balle et vos plongeons.'),
  product('F01', 'AT-F01-005', 'Protège-tibias légers', 'Accessoires', 'Nike', 'Enfants', 17.99, 'photo-1597630907602-356d09900200', 'Une protection discrète et légère qui reste bien en place pendant le jeu.'),
  product('F01', 'AT-F01-006', 'Chasuble d’entraînement', 'Vêtements', 'Decathlon', 'Famille', 8.99, 'photo-1518604666860-9ed391f76460', 'Chasuble facile à enfiler et très visible pour organiser les équipes à l’entraînement.'),
  product('F01', 'AT-F01-007', 'Ballon de basketball Indoor', 'Équipements', 'Spalding', 'Famille', 29.99, 'photo-1546519638-68e109498ffc', 'Un toucher agréable et un rebond régulier pour les séances en salle ou en extérieur.'),
  product('F01', 'AT-F01-008', 'Ballon de volleyball Soft Touch', 'Équipements', 'Mikasa', 'Famille', 26.99, 'photo-1504450758481-7338eba7524a', 'Ballon souple et équilibré pour jouer en équipe, au gymnase ou sur la plage.'),

  product('F02', 'AT-F02-001', 'Haltères réglables 2 × 10 kg', 'Équipements', 'Domyos', 'Famille', 69.99, 'photo-1517836357463-d25dfeac3438', 'Une paire compacte et modulable pour composer des séances de renforcement à domicile.'),
  product('F02', 'AT-F02-002', 'Barre olympique 20 kg', 'Équipements', 'Bodytone', 'Homme', 149.99, 'photo-1583454110551-21f2fa2afe61', 'Barre robuste conçue pour les mouvements de force et les entraînements réguliers.'),
  product('F02', 'AT-F02-003', 'Disques de musculation 5 kg', 'Équipements', 'Domyos', 'Famille', 24.99, 'photo-1518611012118-696072aa579a', 'Disques résistants avec une prise en main pratique pour ajuster progressivement la charge.'),
  product('F02', 'AT-F02-004', 'Banc de musculation inclinable', 'Équipements', 'Bodytone', 'Famille', 119.99, 'photo-1579758629938-03607ccdbaba', 'Banc stable avec plusieurs positions pour varier vos exercices du haut du corps.'),
  product('F02', 'AT-F02-005', 'Tapis de fitness confort', 'Accessoires', 'Domyos', 'Femme', 24.99, 'photo-1581009146145-b5ef050c2e1e', 'Un tapis antidérapant et confortable pour les étirements, le yoga et le renforcement.'),
  product('F02', 'AT-F02-006', 'Bandes élastiques de résistance', 'Accessoires', 'Nike', 'Femme', 19.99, 'photo-1584735935682-2f2b69dff9d2', 'Trois niveaux de résistance pour travailler la mobilité et renforcer tout le corps.'),
  product('F02', 'AT-F02-007', 'Corde à sauter réglable', 'Accessoires', 'Adidas', 'Famille', 14.99, 'photo-1526506118085-60ce8714f8c5', 'Corde légère et ajustable pour un échauffement efficace ou un entraînement cardio.'),
  product('F02', 'AT-F02-008', 'Gants de training respirants', 'Accessoires', 'Under Armour', 'Homme', 22.99, 'photo-1517963879433-6ad2b056d712', 'Paume renforcée et tissu aéré pour protéger les mains lors des exercices avec charges.'),
  product('F02', 'AT-F02-009', 'T-shirt training Dry', 'Vêtements', 'Puma', 'Femme', 29.99, 'photo-1571019613454-1cb2f99b2d8b', 'T-shirt doux et respirant qui évacue l’humidité pendant vos séances les plus intenses.'),

  product('F03', 'AT-F03-001', 'Chaussures running amorti', 'Chaussures', 'Asics', 'Homme', 109.99, 'photo-1538805060514-97d9cc17730c', 'Un amorti confortable et une foulée fluide pour vos sorties quotidiennes sur route.'),
  product('F03', 'AT-F03-002', 'T-shirt running léger', 'Vêtements', 'Nike', 'Femme', 34.99, 'photo-1476480862126-209bfaa8edc8', 'Un haut technique léger qui sèche rapidement et accompagne vos sorties par temps chaud.'),
  product('F03', 'AT-F03-003', 'Short de course respirant', 'Vêtements', 'Adidas', 'Homme', 32.99, 'photo-1502904550040-7534597429ae', 'Coupe confortable et tissu aéré pour garder toute votre liberté de mouvement.'),
  product('F03', 'AT-F03-004', 'Legging running maintien', 'Vêtements', 'Under Armour', 'Femme', 59.99, 'photo-1617085606193-6b17105cff2a', 'Legging extensible avec maintien confortable pour les entraînements et la récupération.'),
  product('F03', 'AT-F03-005', 'Veste running coupe-vent', 'Vêtements', 'Asics', 'Homme', 79.99, 'photo-1461896836934-ffe607ba8211', 'Veste légère qui protège du vent et se range facilement lorsque le temps s’améliore.'),
  product('F03', 'AT-F03-006', 'Montre GPS Active', 'Accessoires', 'Garmin', 'Famille', 199.99, 'photo-1523275335684-37898b6baf30', 'Suivez vos parcours, votre allure et vos progrès avec une montre GPS simple à utiliser.'),
  product('F03', 'AT-F03-007', 'Gourde sport 750 ml', 'Accessoires', 'Decathlon', 'Famille', 12.99, 'photo-1602143407151-7111542de6e8', 'Gourde réutilisable facile à transporter pour rester hydraté durant vos sorties.'),
  product('F03', 'AT-F03-008', 'Ceinture porte-bidon', 'Accessoires', 'Salomon', 'Famille', 29.99, 'photo-1769867626413-2b80e1d27e93', 'Ceinture ajustable avec rangement pratique pour emporter eau et petits essentiels.'),
  product('F03', 'AT-F03-009', 'Casquette running Air', 'Accessoires', 'New Balance', 'Enfants', 19.99, 'photo-1588850561407-ed78c282e89b', 'Casquette légère à séchage rapide pour courir confortablement sous le soleil.'),

  product('F04', 'AT-F04-001', 'VTT Trail 29 pouces', 'Équipements', 'Trek', 'Homme', 799.99, 'photo-1485965120184-e220f721d03e', 'Un VTT polyvalent et stable pour explorer les chemins et profiter des sorties tout-terrain.'),
  product('F04', 'AT-F04-002', 'Vélo de route Endurance', 'Équipements', 'Giant', 'Femme', 1199.99, 'photo-1511994298241-608e28f14fde', 'Un vélo de route équilibré pour enchaîner les kilomètres avec confort et efficacité.'),
  product('F04', 'AT-F04-003', 'Vélo urbain City', 'Équipements', 'Btwin', 'Famille', 449.99, 'photo-1601971360277-7b4c8aa60894', 'Un vélo pratique pour les trajets quotidiens, avec une position de conduite confortable.'),
  product('F04', 'AT-F04-004', 'Casque vélo ajustable', 'Accessoires', 'Giro', 'Enfants', 59.99, 'photo-1591511275477-88f079d88154', 'Casque ventilé avec réglage simple pour un maintien fiable sur vos trajets.'),
  product('F04', 'AT-F04-005', 'Gants vélo Gel', 'Accessoires', 'Giro', 'Homme', 24.99, 'photo-1645445470303-f96692cf1217', 'Gants rembourrés pour améliorer le confort et la prise en main du guidon.'),
  product('F04', 'AT-F04-006', 'Maillot cyclisme respirant', 'Vêtements', 'Castelli', 'Homme', 74.99, 'photo-1517649763962-0c623066013b', 'Maillot technique avec poches arrière pour les sorties sur route et les longues distances.'),
  product('F04', 'AT-F04-007', 'Cuissard cyclisme confort', 'Vêtements', 'Castelli', 'Femme', 89.99, 'photo-1558618666-fcd25c85cd64', 'Cuissard extensible avec assise confortable pour vos sorties régulières à vélo.'),
  product('F04', 'AT-F04-008', 'Pompe à vélo compacte', 'Accessoires', 'Lezyne', 'Famille', 34.99, 'photo-1576435728678-68d0fbf94e91'),
  product('F04', 'AT-F04-009', 'Chambre à air universelle', 'Accessoires', 'Btwin', 'Famille', 6.99, 'photo-1564982752979-3f7bc974d29a'),
  product('F04', 'AT-F04-010', 'Éclairage vélo rechargeable', 'Accessoires', 'Knog', 'Famille', 39.99, 'photo-1532298229144-0ec0c57515c7'),

  product('F05', 'AT-F05-001', 'Maillot de bain endurance', 'Vêtements', 'Speedo', 'Femme', 44.99, 'photo-1560090995-01632a28895b', 'Maillot confortable et résistant au chlore, pensé pour les entraînements réguliers.'),
  product('F05', 'AT-F05-002', 'Lunettes de natation Clear', 'Accessoires', 'Speedo', 'Enfants', 18.99, 'photo-1555836685-31706a63b6f4', 'Lunettes avec sangle réglable et vision claire pour petits et grands nageurs.'),
  product('F05', 'AT-F05-003', 'Bonnet de bain silicone', 'Accessoires', 'Arena', 'Famille', 9.99, 'photo-1576013551627-0cc20b96c2a7', 'Bonnet souple facile à enfiler pour protéger les cheveux pendant la baignade.'),
  product('F05', 'AT-F05-004', 'Palmes courtes d’entraînement', 'Équipements', 'Arena', 'Homme', 34.99, 'photo-1566356767553-e118792cae7f', 'Palmes courtes pour améliorer le travail des jambes et la technique de nage.'),
  product('F05', 'AT-F05-005', 'Planche de natation', 'Équipements', 'Decathlon', 'Enfants', 16.99, 'photo-1576610616656-d3aa5d1f4534', 'Planche flottante légère pour apprendre à nager et travailler les battements.'),
  product('F05', 'AT-F05-006', 'Pull-buoy ergonomique', 'Équipements', 'Arena', 'Famille', 19.99, 'photo-1519315901367-f34ff9154487'),
  product('F05', 'AT-F05-007', 'Masque snorkeling panoramique', 'Accessoires', 'Cressi', 'Famille', 39.99, 'photo-1610636358304-bb6d5d6000b0'),
  product('F05', 'AT-F05-008', 'Tuba flexible Easy Breath', 'Accessoires', 'Cressi', 'Homme', 24.99, 'photo-1500375592092-40eb2168fd21'),
  product('F05', 'AT-F05-009', 'Serviette microfibre XL', 'Accessoires', 'Decathlon', 'Famille', 22.99, 'photo-1520256862855-398228c41684'),

  product('F06', 'AT-F06-001', 'Tente de randonnée 3 places', 'Équipements', 'Quechua', 'Famille', 179.99, 'photo-1496545672447-f699b503d270', 'Tente légère et protectrice avec un espace généreux pour les nuits en pleine nature.'),
  product('F06', 'AT-F06-002', 'Sac à dos trekking 40 L', 'Accessoires', 'Osprey', 'Homme', 129.99, 'photo-1635745488837-ffa006eaf9cf', 'Sac ergonomique avec rangements accessibles pour partir en randonnée toute la journée.'),
  product('F06', 'AT-F06-003', 'Sac de couchage confort 5 °C', 'Équipements', 'Quechua', 'Famille', 89.99, 'photo-1558477280-1bfed08ea5db', 'Sac de couchage compact conçu pour des nuits confortables en camping trois saisons.'),
  product('F06', 'AT-F06-004', 'Matelas de camping gonflable', 'Équipements', 'Therm-a-Rest', 'Famille', 74.99, 'photo-1470770841072-f978cf4d019e'),
  product('F06', 'AT-F06-005', 'Chaussures randonnée imperméables', 'Chaussures', 'Salomon', 'Femme', 119.99, 'photo-1583629543678-831664d12af1', 'Chaussures adhérentes avec protection contre l’humidité pour avancer sereinement sur les sentiers.'),
  product('F06', 'AT-F06-006', 'Bâtons trekking carbone', 'Équipements', 'Leki', 'Homme', 99.99, 'photo-1464822759023-fed622ff2c3b'),
  product('F06', 'AT-F06-007', 'Lampe frontale rechargeable', 'Accessoires', 'Petzl', 'Famille', 49.99, 'photo-1515444744559-7be63e1600de'),
  product('F06', 'AT-F06-008', 'Gourde inox randonnée 1 L', 'Accessoires', 'Hydro Flask', 'Famille', 29.99, 'photo-1544003484-3cd181d17917'),
  product('F06', 'AT-F06-009', 'Réchaud compact Trek', 'Équipements', 'MSR', 'Famille', 64.99, 'photo-1522041350204-22285237eeca'),
  product('F06', 'AT-F06-010', 'Veste imperméable randonnée', 'Vêtements', 'The North Face', 'Enfants', 89.99, 'photo-1603047485681-e8cd5cf1723d'),
]

export const productCategories: ProductCategory[] = ['Chaussures', 'Vêtements', 'Équipements', 'Accessoires']
export const productAudiences: ProductAudience[] = ['Homme', 'Femme', 'Enfants', 'Famille']
export const catalogBrands = [...new Set(catalogProducts.map((item) => item.brand))].sort((a, b) => a.localeCompare(b, 'fr'))
