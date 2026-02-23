import type { Agent } from '../types';

export const defaultAgents: Agent[] = [
  {
    id: 'websites',
    name: 'Websites',
    icon: 'Globe',
    description: 'Manage and develop GitHub website projects',
    color: '#3b82f6',
  },
  {
    id: 'infoimage',
    name: 'InfoIMAGE',
    icon: 'Building2',
    description: 'InfoIMAGE business operations and content',
    color: '#0ea5e9',
    subAgents: [
      {
        id: 'seo-articles',
        name: 'Website SEO & Articles',
        description: 'SEO optimization, article writing, keyword research',
        icon: 'Search',
      },
      {
        id: 'marketing-branding',
        name: 'Marketing & Branding',
        description: 'Marketing content, brand assets, campaigns',
        icon: 'Megaphone',
      },
      {
        id: 'ui-mockups',
        name: 'UI Mockups & Figma',
        description: 'Design mockups, UI prototypes, Figma work',
        icon: 'Palette',
      },
    ],
  },
];
