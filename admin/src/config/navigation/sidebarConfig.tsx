
import {
  FiHome,
  FiUsers,
  FiSettings,
  FiTag,
  FiBox,
  FiLayers,
  FiPercent,
  FiClipboard,
  FiBarChart2,
  FiShield,
  FiList,
  FiPlusSquare,
  FiAlertTriangle,
  FiUpload,
  FiStar,
  FiCornerUpLeft,
} from 'react-icons/fi';
import { type NavItem, type NavGroup } from '../../components/sidebar/AdminSidebar';

export const sidebarGroups: NavGroup[] = [
  {
    title: 'Main',
    items: [
      { name: 'Dashboard', href: '/admin', icon: <FiHome /> },
    ]
  },
  {
    title: 'Catalog',
    items: [
      {
        name: 'Products',
        href: '/admin/products',
        icon: <FiBox />,
        children: [
          { name: 'All Products', href: '/admin/products', icon: <FiList /> },
          { name: 'Add Product', href: '/admin/products/new', icon: <FiPlusSquare /> },
          { name: 'Bulk Import', href: '/admin/products/import', icon: <FiUpload /> },
          { name: 'Low Stock', href: '/admin/products/low-stock', icon: <FiAlertTriangle /> },
        ],
      },
      {
        name: 'Categories',
        href: '/admin/categories',
        icon: <FiLayers />,
        children: [
          { name: 'All Categories', href: '/admin/categories', icon: <FiList /> },
          { name: 'Add Category', href: '/admin/categories/new', icon: <FiPlusSquare /> },
        ],
      },
      {
        name: 'Tag Categories',
        href: '/admin/tag-categories',
        icon: <FiTag />,
        children: [
          { name: 'All Tags', href: '/admin/tag-categories', icon: <FiList /> },
          { name: 'Add Tag', href: '/admin/tag-categories/new', icon: <FiPlusSquare /> },
        ],
      },
      { name: 'Coupons', href: '/admin/coupons', icon: <FiPercent /> },
      { name: 'Reviews', href: '/admin/reviews', icon: <FiStar /> },
    ]
  },
  {
    title: 'Business',
    items: [
      { name: 'Orders', href: '/admin/orders', icon: <FiClipboard /> },
      { name: 'Returns', href: '/admin/returns', icon: <FiCornerUpLeft /> },
      { name: 'Users', href: '/admin/users', icon: <FiUsers /> },
    ]
  },
  {
    title: 'System',
    items: [
      { name: 'Admin Management', href: '/admin/admins', icon: <FiShield />, requireSuperAdmin: true },
      { name: 'Analytics', href: '/admin/analytics', icon: <FiBarChart2 /> },
      { name: 'Settings', href: '/admin/settings', icon: <FiSettings /> },
    ]
  }
];

// Flatten for lookup helpers
export const sidebarConfig: NavItem[] = sidebarGroups.flatMap(group => group.items);

