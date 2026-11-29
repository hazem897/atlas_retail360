import type * as Icon from 'lucide-react'

type IconName = keyof typeof Icon

export type MenuLeafSubItem = {
  label: string
  href: string
  activePath?: string
  badge?: string
  badgeClassName?: string
  target?: '_blank' | '_self' | '_parent' | '_top'
}

export type MenuGroupSubItem = {
  label: string
  childItems: MenuLeafSubItem[]
}

export type MenuSubItem = MenuLeafSubItem | MenuGroupSubItem

export type MenuItem = {
  icon: IconName
  label: string
} & (
  | {
      href: string
      badge?: string
      badgeClassName?: string
      childItems?: never
      target?: '_blank' | '_self' | '_parent' | '_top'
    }
  | {
      href?: never
      badge?: string
      badgeClassName?: string
      childItems: MenuSubItem[]
    }
)

export type NavItem = {
  groupLabel?: string
  items: MenuItem[]
}

export const navItems: NavItem[] = [
  {
    groupLabel: "VUE D'ENSEMBLE & BI",
    items: [
      {
        icon: 'Home',
        label: 'Accueil Plateforme',
        href: '/home',
      },
      {
        icon: 'LayoutDashboard',
        label: 'Dashboard 360',
        href: '/dashboard',
      },
      {
        icon: 'TrendingUp',
        label: 'Ventes & Performance',
        href: '/dashboard',
      },
      {
        icon: 'BadgePercent',
        label: 'Finance & Devises',
        href: '/dashboard',
      },
    ],
  },
  {
    groupLabel: 'GESTION OPÉRATIONNELLE',
    items: [
      {
        icon: 'Store',
        label: 'Réseau Magasins',
        href: '/stores',
      },
      {
        icon: 'Package',
        label: 'Catalogue Produits',
        href: '/products',
      },
      {
        icon: 'ShoppingBag',
        label: 'Notre Produit',
        href: '/notre-produit',
      },
      {
        icon: 'Users',
        label: 'Clients & Segments',
        href: '/products',
      },
    ],
  },
  {
    groupLabel: 'DÉCISIONNEL & ADMIN',
    items: [
      {
        icon: 'BarChart3',
        label: 'Rapports Power BI',
        href: '/reports',
      },
      {
        icon: 'ShieldCheck',
        label: 'Data Quality & File Validation',
        href: '/data-quality',
      },
      {
        icon: 'Shield',
        label: 'Administration & Logs',
        href: '/admin',
      },
      {
        icon: 'UserCheck',
        label: 'Mon Profil',
        href: '/profile',
      },
    ],
  },
]
