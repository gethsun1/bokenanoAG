import { TourConfig } from '../contexts/TourContext';

// Custom styles for tour tooltips to match platform design
const tourStyles = {
  options: {
    primaryColor: '#3B82F6', // primary-500
    backgroundColor: '#1F2937', // dark-800
    textColor: '#F9FAFB', // gray-50
    overlayColor: 'rgba(0, 0, 0, 0.7)',
    spotlightShadow: '0 0 15px rgba(59, 130, 246, 0.4)',
    zIndex: 10000,
  },
  tooltip: {
    backgroundColor: '#1F2937',
    borderRadius: '12px',
    color: '#F9FAFB',
    fontSize: '14px',
    padding: '20px',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
    border: '1px solid #374151',
  },
  tooltipTitle: {
    color: '#3B82F6',
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '8px',
  },
  tooltipContent: {
    lineHeight: '1.5',
  },
  buttonNext: {
    backgroundColor: '#3B82F6',
    borderRadius: '8px',
    color: '#FFFFFF',
    fontSize: '14px',
    fontWeight: '500',
    padding: '8px 16px',
    border: 'none',
    cursor: 'pointer',
  },
  buttonBack: {
    backgroundColor: 'transparent',
    borderRadius: '8px',
    color: '#9CA3AF',
    fontSize: '14px',
    fontWeight: '500',
    padding: '8px 16px',
    border: '1px solid #374151',
    cursor: 'pointer',
  },
  buttonSkip: {
    backgroundColor: 'transparent',
    color: '#9CA3AF',
    fontSize: '14px',
    fontWeight: '500',
    padding: '8px 16px',
    border: 'none',
    cursor: 'pointer',
  },
  spotlight: {
    borderRadius: '8px',
  },
};

// Admin Dashboard Tour
export const adminDashboardTour: TourConfig = {
  id: 'admin-dashboard',
  name: 'Admin Dashboard Tour',
  description: 'Learn how to navigate and use the admin dashboard effectively',
  role: 'admin',
  continuous: true,
  showProgress: true,
  showSkipButton: true,
  scrollToFirstStep: true,
  steps: [
    {
      target: 'body',
      content: 'Welcome to your Building Inspection Platform! Let\'s take a quick tour to help you get started with managing your inspection projects.',
      title: 'Welcome to BOKE NANO AG',
      placement: 'center',
      disableBeacon: true,
      styles: tourStyles,
    },
    {
      target: '[data-tour="admin-header"]',
      content: 'This is your main navigation header. Click the menu button to access different sections of the platform.',
      title: 'Navigation Header',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="project-summary"]',
      content: 'Here you can see a quick overview of your active and completed projects, along with total revenue.',
      title: 'Project Summary',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="create-project-btn"]',
      content: 'Click here to create a new inspection project. You can add client details, project information, and start building reports.',
      title: 'Create New Project',
      placement: 'left',
      styles: tourStyles,
    },
    {
      target: '[data-tour="project-grid"]',
      content: 'Your projects are displayed here. Click on any project to view details, manage reports, or generate invoices.',
      title: 'Project Management',
      placement: 'top',
      styles: tourStyles,
    },
    {
      target: '[data-tour="ai-assistant"]',
      content: 'Need help? The AI Assistant can help you write professional observations, translate text, and guide you through the platform.',
      title: 'AI Assistant',
      placement: 'left',
      styles: tourStyles,
    },
  ],
};

// Client Dashboard Tour
export const clientDashboardTour: TourConfig = {
  id: 'client-dashboard',
  name: 'Client Portal Tour',
  description: 'Discover how to view your inspection reports and manage your account',
  role: 'client',
  continuous: true,
  showProgress: true,
  showSkipButton: true,
  scrollToFirstStep: true,
  steps: [
    {
      target: 'body',
      content: 'Welcome to your Client Portal! Here you can view your inspection reports, track project progress, and manage your account.',
      title: 'Welcome to Your Portal',
      placement: 'center',
      disableBeacon: true,
      styles: tourStyles,
    },
    {
      target: '[data-tour="client-header"]',
      content: 'Use the navigation menu to access different sections: reports, invoices, and account settings. Click the help icon anytime to access tours.',
      title: 'Navigation Header',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="main-logo"]',
      content: 'Click the BOKE NANO AG logo anytime to return to your main dashboard.',
      title: 'Home Navigation',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="reports-section"]',
      content: 'All your inspection projects are displayed here. Each card shows project status, available reports, and action buttons.',
      title: 'Your Projects',
      placement: 'top',
      styles: tourStyles,
    },
    {
      target: '[data-tour="menu-button"]',
      content: 'Access additional features like viewing all reports, invoices, and account settings through this menu.',
      title: 'Main Menu',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="theme-toggle"]',
      content: 'Switch between light and dark themes to match your preference.',
      title: 'Theme Settings',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="language-toggle"]',
      content: 'Change the platform language between German and English.',
      title: 'Language Settings',
      placement: 'bottom',
      styles: tourStyles,
    },
  ],
};

// Report Creation Tour
export const reportCreationTour: TourConfig = {
  id: 'report-creation',
  name: 'Report Creation Guide',
  description: 'Learn how to create comprehensive inspection reports',
  role: 'admin',
  continuous: true,
  showProgress: true,
  showSkipButton: true,
  scrollToFirstStep: true,
  steps: [
    {
      target: '[data-tour="report-sections"]',
      content: 'Start by creating sections for different areas of the property (e.g., Kitchen, Bathroom, Living Room).',
      title: 'Create Report Sections',
      placement: 'right',
      styles: tourStyles,
    },
    {
      target: '[data-tour="photo-upload"]',
      content: 'Upload photos for each section. You can annotate images to highlight specific issues or findings.',
      title: 'Upload & Annotate Photos',
      placement: 'top',
      styles: tourStyles,
    },
    {
      target: '[data-tour="observations"]',
      content: 'Add detailed observations and findings. Use the AI Assistant to help write professional descriptions.',
      title: 'Add Observations',
      placement: 'left',
      styles: tourStyles,
    },
    {
      target: '[data-tour="report-preview"]',
      content: 'Preview your report before finalizing. You can generate a PDF or send it directly to the client.',
      title: 'Preview & Export',
      placement: 'top',
      styles: tourStyles,
    },
  ],
};

// AI Assistant Tour
export const aiAssistantTour: TourConfig = {
  id: 'ai-assistant',
  name: 'AI Assistant Guide',
  description: 'Learn how to use the AI Assistant for writing and translation',
  role: 'all',
  continuous: true,
  showProgress: true,
  showSkipButton: true,
  scrollToFirstStep: true,
  steps: [
    {
      target: '[data-tour="ai-assistant"]',
      content: 'The AI Assistant is your intelligent helper for creating professional inspection reports.',
      title: 'Meet Your AI Assistant',
      placement: 'left',
      styles: tourStyles,
    },
    {
      target: '[data-tour="ai-chat"]',
      content: 'Type your observations or questions here. The AI can help you write professional descriptions of findings.',
      title: 'Chat Interface',
      placement: 'top',
      styles: tourStyles,
    },
    {
      target: '[data-tour="ai-suggestions"]',
      content: 'Click on these suggestion buttons for quick help with common tasks like writing observations or translating text.',
      title: 'Quick Suggestions',
      placement: 'top',
      styles: tourStyles,
    },
  ],
};

// Client Reports Tour
export const clientReportsTour: TourConfig = {
  id: 'client-reports',
  name: 'Reports Management',
  description: 'Learn how to view, filter, and download your inspection reports',
  role: 'client',
  continuous: true,
  showProgress: true,
  showSkipButton: true,
  scrollToFirstStep: true,
  steps: [
    {
      target: 'body',
      content: 'This is your reports center where you can view all your inspection reports, filter them, and download PDFs.',
      title: 'Reports Management',
      placement: 'center',
      disableBeacon: true,
      styles: tourStyles,
    },
    {
      target: '[data-tour="report-filters"]',
      content: 'Use these filters to search for specific reports by name or filter by status (All, Sent, Finalized).',
      title: 'Search & Filter Reports',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="reports-section"]',
      content: 'Each report card shows the project name, report number, creation date, and status. Click on any report to view or download it.',
      title: 'Report Cards',
      placement: 'top',
      styles: tourStyles,
    },
  ],
};

// Inspector Workflow Tour
export const inspectorWorkflowTour: TourConfig = {
  id: 'inspector-workflow',
  name: 'Complete Inspector Workflow',
  description: 'Learn the complete workflow from project creation to report delivery',
  role: 'admin',
  continuous: true,
  showProgress: true,
  showSkipButton: true,
  scrollToFirstStep: true,
  steps: [
    {
      target: 'body',
      content: 'Let\'s walk through the complete inspector workflow: from creating projects to delivering professional reports.',
      title: 'Inspector Workflow Guide',
      placement: 'center',
      disableBeacon: true,
      styles: tourStyles,
    },
    {
      target: '[data-tour="create-project-btn"]',
      content: 'Step 1: Create a new project by clicking here. Add client details, project information, and inspection requirements.',
      title: 'Create New Project',
      placement: 'left',
      styles: tourStyles,
    },
    {
      target: '[data-tour="project-grid"]',
      content: 'Step 2: Your projects appear here. Click on any project to start creating reports and managing documentation.',
      title: 'Manage Projects',
      placement: 'top',
      styles: tourStyles,
    },
    {
      target: '[data-tour="report-sections"]',
      content: 'Step 3: In the report creation page, organize your findings into sections (e.g., Kitchen, Bathroom, Living Room).',
      title: 'Organize Report Sections',
      placement: 'right',
      styles: tourStyles,
    },
    {
      target: '[data-tour="photo-upload"]',
      content: 'Step 4: Upload and annotate photos for each section to provide visual documentation of your findings.',
      title: 'Document with Photos',
      placement: 'top',
      styles: tourStyles,
    },
    {
      target: '[data-tour="observations"]',
      content: 'Step 5: Write detailed observations and findings. Use the AI Assistant for help with professional language.',
      title: 'Record Observations',
      placement: 'left',
      styles: tourStyles,
    },
    {
      target: '[data-tour="ai-assistant"]',
      content: 'Step 6: Use the AI Assistant to help write professional observations, translate text, and improve report quality.',
      title: 'AI-Powered Assistance',
      placement: 'left',
      styles: tourStyles,
    },
    {
      target: '[data-tour="report-preview"]',
      content: 'Step 7: Preview your report and generate PDFs in German or English for client delivery.',
      title: 'Preview & Export',
      placement: 'top',
      styles: tourStyles,
    },
  ],
};

// Platform Navigation Tour
export const platformNavigationTour: TourConfig = {
  id: 'platform-navigation',
  name: 'Platform Navigation',
  description: 'Learn how to navigate through different sections of the platform',
  role: 'all',
  continuous: true,
  showProgress: true,
  showSkipButton: true,
  scrollToFirstStep: true,
  steps: [
    {
      target: '[data-tour="main-logo"]',
      content: 'Click the logo anytime to return to your main dashboard.',
      title: 'Home Navigation',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="menu-button"]',
      content: 'This menu gives you access to all platform features. The available options depend on your user role.',
      title: 'Main Menu',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="theme-toggle"]',
      content: 'Switch between light and dark themes to match your preference.',
      title: 'Theme Settings',
      placement: 'bottom',
      styles: tourStyles,
    },
    {
      target: '[data-tour="language-toggle"]',
      content: 'Change the platform language between German and English.',
      title: 'Language Settings',
      placement: 'bottom',
      styles: tourStyles,
    },
  ],
};

// Export all tour configurations
export const allTours: TourConfig[] = [
  adminDashboardTour,
  clientDashboardTour,
  clientReportsTour,
  reportCreationTour,
  inspectorWorkflowTour,
  aiAssistantTour,
  platformNavigationTour,
];

// Helper function to get tours by role
export const getToursByRole = (role: 'admin' | 'client'): TourConfig[] => {
  return allTours.filter(tour => tour.role === role || tour.role === 'all');
};

// Helper function to get tour by ID
export const getTourById = (id: string): TourConfig | undefined => {
  return allTours.find(tour => tour.id === id);
};
