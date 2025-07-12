# Building Inspection Platform - Tour System Documentation

## Overview

The Building Inspection Platform includes a comprehensive guided tour system built with React Joyride that helps users learn the platform's features and workflows. The system provides role-specific tours for different user types (admin/inspector and client) with interactive step-by-step guidance.

## Architecture

### Core Components

1. **TourContext** (`src/contexts/TourContext.tsx`)
   - Manages tour state and configuration
   - Provides tour control functions (start, stop, next, previous)
   - Handles tour completion tracking and user preferences
   - Persists tour state in localStorage

2. **TourComponent** (`src/components/Tour/TourComponent.tsx`)
   - React Joyride wrapper component
   - Handles tour rendering and user interactions
   - Applies custom styling to match platform design
   - Manages tour callbacks and state updates

3. **TourMenu** (`src/components/Tour/TourMenu.tsx`)
   - User interface for accessing available tours
   - Shows tour progress and completion status
   - Provides tour settings and preferences
   - Allows users to reset tour progress

4. **Tour Configurations** (`src/config/tourConfigs.ts`)
   - Defines all available tours and their steps
   - Specifies target elements using data-tour attributes
   - Configures tour behavior and styling

### Integration Points

- **App Component**: TourComponent is included at the root level
- **Main.tsx**: TourProvider wraps the entire application
- **Headers**: AdminHeader and ClientHeader include tour menu buttons
- **UI Components**: Tour data attributes added to key elements

## Available Tours

### Admin/Inspector Tours

1. **Admin Dashboard Tour** (`admin-dashboard`)
   - Welcome and overview
   - Navigation header explanation
   - Project summary section
   - Create project button
   - Project grid management
   - AI Assistant introduction

2. **Report Creation Tour** (`report-creation`)
   - Report sections organization
   - Photo upload and annotation
   - Observations and findings
   - Report preview and export

3. **Inspector Workflow Tour** (`inspector-workflow`)
   - Complete end-to-end workflow
   - Project creation to report delivery
   - Best practices and tips

### Client Tours

1. **Client Dashboard Tour** (`client-dashboard`)
   - Portal welcome and overview
   - Navigation and menu usage
   - Project status understanding
   - Settings and preferences

2. **Client Reports Tour** (`client-reports`)
   - Reports management interface
   - Search and filtering options
   - Report viewing and downloading

### Universal Tours

1. **AI Assistant Tour** (`ai-assistant`)
   - AI Assistant features
   - Chat interface usage
   - Quick suggestions and commands

2. **Platform Navigation Tour** (`platform-navigation`)
   - General navigation principles
   - Theme and language settings
   - Common UI patterns

## Implementation Guide

### Adding Tour Data Attributes

To make UI elements targetable by tours, add `data-tour` attributes:

```jsx
// Example: Making a button targetable
<button 
  className="btn-primary"
  data-tour="create-project-btn"
  onClick={handleCreateProject}
>
  Create Project
</button>
```

### Creating New Tours

1. **Define Tour Configuration**:
```typescript
export const newTour: TourConfig = {
  id: 'new-tour',
  name: 'New Feature Tour',
  description: 'Learn about the new feature',
  role: 'admin', // 'admin', 'client', or 'all'
  continuous: true,
  showProgress: true,
  showSkipButton: true,
  scrollToFirstStep: true,
  steps: [
    {
      target: '[data-tour="target-element"]',
      content: 'This is the new feature explanation.',
      title: 'New Feature',
      placement: 'bottom',
      styles: tourStyles,
    },
    // Add more steps...
  ],
};
```

2. **Add to Tours Array**:
```typescript
export const allTours: TourConfig[] = [
  // existing tours...
  newTour,
];
```

3. **Add Data Attributes to Target Elements**:
```jsx
<div data-tour="target-element">
  Content to highlight
</div>
```

### Tour Control Functions

The TourContext provides these functions:

- `startTour(tourId: string)` - Start a specific tour
- `stopTour()` - Stop the current tour
- `nextStep()` - Move to next step
- `previousStep()` - Move to previous step
- `skipTour()` - Skip the current tour
- `markTourCompleted(tourId: string)` - Mark tour as completed
- `isTourCompleted(tourId: string)` - Check if tour is completed
- `resetAllTours()` - Reset all tour progress

### Accessing Tours

Users can access tours through:

1. **Tour Menu Button**: Help icon in navigation headers
2. **Programmatic Start**: Using `startTour()` function
3. **Auto-start**: Tours can be configured to start automatically

## Styling and Customization

### Tour Styling

Tours use custom styling defined in `tourConfigs.ts`:

```typescript
const tourStyles = {
  options: {
    primaryColor: '#3B82F6', // primary-500
    backgroundColor: '#1F2937', // dark-800
    textColor: '#F9FAFB', // gray-50
    overlayColor: 'rgba(0, 0, 0, 0.7)',
    spotlightShadow: '0 0 15px rgba(59, 130, 246, 0.4)',
    zIndex: 10000,
  },
  // Additional styling options...
};
```

### Responsive Design

Tours are designed to work across different screen sizes:
- Mobile-first approach
- Responsive placement options
- Touch-friendly controls
- Appropriate sizing for different devices

## Best Practices

### Tour Design

1. **Keep Steps Focused**: Each step should cover one specific feature
2. **Use Clear Language**: Write concise, actionable instructions
3. **Logical Flow**: Order steps in a natural workflow sequence
4. **Visual Hierarchy**: Use titles and descriptions effectively

### Data Attributes

1. **Descriptive Names**: Use clear, descriptive data-tour values
2. **Consistent Naming**: Follow naming conventions across components
3. **Unique Identifiers**: Ensure each tour target has a unique identifier
4. **Stable Elements**: Target stable UI elements that won't change frequently

### Performance

1. **Lazy Loading**: Tours are loaded dynamically when needed
2. **State Persistence**: Tour progress is saved in localStorage
3. **Minimal Impact**: Tours don't affect normal application performance

## Troubleshooting

### Common Issues

1. **Tour Not Starting**:
   - Check if target elements exist in DOM
   - Verify data-tour attributes are correctly set
   - Ensure tour role matches user role

2. **Steps Not Highlighting**:
   - Confirm target selectors are correct
   - Check if elements are visible and not hidden
   - Verify z-index conflicts

3. **Tour State Issues**:
   - Clear localStorage tour data for testing
   - Check TourProvider is properly wrapped around app
   - Verify tour configurations are correctly imported

### Debugging

Enable tour debugging by checking browser console for:
- Tour state changes
- Target element availability
- Configuration errors

## Maintenance

### Regular Tasks

1. **Update Tours**: Keep tours current with UI changes
2. **Test Functionality**: Regularly test all tours across user roles
3. **Monitor Usage**: Track tour completion rates and user feedback
4. **Update Documentation**: Keep this documentation current

### Version Updates

When updating React Joyride or related dependencies:
1. Test all existing tours
2. Check for breaking changes in API
3. Update styling if needed
4. Verify responsive behavior

## Future Enhancements

Potential improvements for the tour system:

1. **Analytics Integration**: Track tour usage and completion rates
2. **Dynamic Tours**: Create tours based on user behavior
3. **Interactive Elements**: Allow users to interact with elements during tours
4. **Video Integration**: Include video explanations in tour steps
5. **Multilingual Support**: Expand language support for tour content
6. **Conditional Tours**: Show different tours based on user permissions
7. **Tour Scheduling**: Automatically show tours for new features
8. **Feedback Collection**: Gather user feedback on tour effectiveness

## Support

For questions or issues with the tour system:
1. Check this documentation first
2. Review the React Joyride documentation
3. Check existing tour configurations for examples
4. Test in different browsers and screen sizes
