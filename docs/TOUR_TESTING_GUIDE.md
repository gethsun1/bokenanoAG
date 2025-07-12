# Tour System Testing Guide

## Quick Testing Checklist

### Prerequisites
1. Development server running (`npm run dev`)
2. Browser with developer tools open
3. Test with both admin and client user roles

### Admin/Inspector Role Testing

#### 1. Admin Dashboard Tour
- [ ] Navigate to admin dashboard (login as admin)
- [ ] Click help icon (?) in header
- [ ] Select "Admin Dashboard Tour"
- [ ] Verify all steps work:
  - [ ] Welcome message appears
  - [ ] Header navigation highlighted
  - [ ] Logo click explanation
  - [ ] Project summary section highlighted
  - [ ] Create project button highlighted
  - [ ] Project grid highlighted
  - [ ] AI Assistant highlighted

#### 2. Report Creation Tour
- [ ] Navigate to report creation page
- [ ] Start "Report Creation Guide" tour
- [ ] Verify steps:
  - [ ] Report sections highlighted
  - [ ] Photo upload area highlighted
  - [ ] Observations textarea highlighted
  - [ ] Report preview buttons highlighted

#### 3. Inspector Workflow Tour
- [ ] Start "Complete Inspector Workflow" tour
- [ ] Verify comprehensive workflow steps
- [ ] Check cross-page navigation works

### Client Role Testing

#### 1. Client Dashboard Tour
- [ ] Login as client user
- [ ] Access tour menu from header
- [ ] Start "Client Portal Tour"
- [ ] Verify steps:
  - [ ] Welcome message
  - [ ] Header navigation
  - [ ] Logo explanation
  - [ ] Reports section highlighted
  - [ ] Menu button highlighted
  - [ ] Theme toggle highlighted
  - [ ] Language toggle highlighted

#### 2. Client Reports Tour
- [ ] Navigate to reports page
- [ ] Start "Reports Management" tour
- [ ] Verify filtering and search highlights

### Universal Tours Testing

#### 1. AI Assistant Tour
- [ ] Test from both admin and client roles
- [ ] Verify AI assistant button highlighted
- [ ] Check chat interface and suggestions

#### 2. Platform Navigation Tour
- [ ] Test navigation elements
- [ ] Verify theme and language toggles

### Tour Menu Testing

#### Tour Menu Functionality
- [ ] Help icon visible in both headers
- [ ] Tour menu opens correctly
- [ ] Available tours listed by role
- [ ] Tour progress indicators work
- [ ] Settings panel functions:
  - [ ] Auto-start toggle
  - [ ] Disable all tours toggle
  - [ ] Reset progress button

### Responsive Testing

#### Mobile Testing (< 768px)
- [ ] Tours work on mobile devices
- [ ] Touch interactions function
- [ ] Tour tooltips fit screen
- [ ] Navigation remains accessible

#### Tablet Testing (768px - 1024px)
- [ ] Tours adapt to tablet layout
- [ ] Touch targets appropriate size
- [ ] Content remains readable

#### Desktop Testing (> 1024px)
- [ ] Full desktop experience
- [ ] Hover interactions work
- [ ] Multiple screen sizes tested

### Error Handling Testing

#### Missing Elements
- [ ] Tour handles missing target elements gracefully
- [ ] Error messages in console are helpful
- [ ] Tour can continue or stop appropriately

#### State Management
- [ ] Tour state persists across page refreshes
- [ ] Completed tours marked correctly
- [ ] Reset functionality works

### Performance Testing

#### Load Testing
- [ ] Tours don't impact initial page load
- [ ] Tour assets load quickly
- [ ] No memory leaks during tour usage

#### Interaction Testing
- [ ] Tours don't interfere with normal app usage
- [ ] Can exit tours at any time
- [ ] App remains functional during tours

## Test Scenarios

### Scenario 1: New Admin User
1. Login as admin for first time
2. Start admin dashboard tour
3. Complete entire workflow tour
4. Verify understanding of key features

### Scenario 2: Returning Client User
1. Login as client
2. Check completed tours in menu
3. Start new feature tour if available
4. Verify previous progress maintained

### Scenario 3: Multi-language Testing
1. Switch language to German
2. Start any tour
3. Verify tour content in correct language
4. Switch back to English during tour

### Scenario 4: Cross-device Testing
1. Start tour on desktop
2. Continue on mobile device
3. Verify state synchronization
4. Complete tour on different device

## Common Issues and Solutions

### Issue: Tour doesn't start
**Check:**
- Target elements exist in DOM
- Data-tour attributes correctly set
- User role matches tour requirements
- No JavaScript errors in console

### Issue: Steps don't highlight correctly
**Check:**
- CSS z-index conflicts
- Element visibility
- Selector accuracy
- Responsive layout issues

### Issue: Tour state not persisting
**Check:**
- localStorage functionality
- TourProvider properly wrapped
- State management logic
- Browser storage permissions

## Automated Testing Considerations

### Unit Tests
- Tour configuration validation
- Context state management
- Component rendering

### Integration Tests
- Tour flow completion
- Cross-component interactions
- State persistence

### E2E Tests
- Complete user workflows
- Multi-role scenarios
- Responsive behavior

## Reporting Issues

When reporting tour system issues, include:

1. **Environment Details:**
   - Browser and version
   - Screen size/device
   - User role being tested

2. **Steps to Reproduce:**
   - Exact sequence of actions
   - Expected vs actual behavior
   - Screenshots or recordings

3. **Console Output:**
   - JavaScript errors
   - Warning messages
   - Network issues

4. **Tour Information:**
   - Specific tour being tested
   - Step number where issue occurs
   - Tour configuration details

## Success Criteria

A tour system test is successful when:

- [ ] All tours start and complete without errors
- [ ] Target elements are correctly highlighted
- [ ] Navigation between steps works smoothly
- [ ] Tour state is properly managed
- [ ] Responsive design functions across devices
- [ ] User can exit tours at any time
- [ ] Performance impact is minimal
- [ ] Accessibility requirements are met
- [ ] Multi-language support works correctly
- [ ] Tour menu provides good user experience

## Next Steps After Testing

1. **Document Issues:** Record any problems found
2. **Prioritize Fixes:** Determine critical vs nice-to-have fixes
3. **Update Tours:** Modify tours based on testing feedback
4. **User Feedback:** Gather feedback from actual users
5. **Iterate:** Continuously improve based on usage data
