# MiCamp Partner/ISO Tracker

A comprehensive web application for tracking partners, ISO agreements, deals, follow-ups, and software bugs. Built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

### Core Functionality
- **Partner Management**: Add, edit, duplicate, and delete partners
- **ISO Agreement Tracking**: Monitor agreement status (Not Sent, Sent, Signed, N/A)
- **Deal Probability**: Track deal probability percentages with color-coded indicators
- **Follow-up Management**: Set and track next follow-up dates with overdue alerts
- **Owner Assignment**: Assign partners to team members (Adam, Micah, Mandi, Dante, Britt, Steph)
- **Bug Tracking**: Comprehensive bug management system with status, severity, and priority tracking

### Advanced Features
- **Inline Editing**: Click any cell to edit values directly in the table
- **Bulk Operations**: Select multiple partners for batch status updates or deletion
- **Advanced Filtering**: Search by name, contact, notes, tags, owner, status, and source
- **Sorting**: Sort by any column (ascending/descending)
- **Context Menu**: Right-click for quick actions
- **Keyboard Shortcuts**: Navigate and perform actions using keyboard
- **Real-time Notifications**: Get alerts for overdue follow-ups and high-value opportunities

### Data Management
- **CSV Import/Export**: Import and export partner data
- **Local Storage**: Data persists between sessions
- **Seed Data**: Pre-populated with sample partners
- **Data Reset**: Option to restore original seed data

## 🛠️ Technology Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **State Management**: React Hooks (useState, useEffect)
- **Data Persistence**: LocalStorage
- **Development**: Hot Module Replacement (HMR)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/adamanderson166/micamp-tracker.git
   cd micamp-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## 🎯 Usage

### Adding Partners
- Click the "Add Partner" button in the toolbar
- Fill out the partner details form
- Save to add to your tracking system

### Editing Partners
- **Inline Editing**: Click any cell in the table to edit directly
- **Full Edit**: Click the edit icon for comprehensive partner details
- **Bulk Edit**: Select multiple partners and update their status simultaneously

### Managing Follow-ups
- Set next follow-up dates for partners
- Get visual alerts for overdue follow-ups
- Use the dashboard to see follow-up statistics

### Bug Tracking
- **Add New Bugs**: Create comprehensive bug reports with all required fields
- **Track Status**: Monitor bugs through Open → In Progress → Fixed → Closed workflow
- **Priority Management**: Set P1 (Critical) to P4 (Low) priority levels
- **Severity Classification**: Categorize bugs as Critical, Major, Minor, or Low
- **Assignment Tracking**: Assign bugs to developers (Dennis, Hellyton, Kevin Casas)
- **Environment Tracking**: Record iOS, Safari, Chrome, and other platform details
- **Comprehensive Fields**: Include steps to reproduce, expected vs actual results, attachments, and test results

### Filtering and Searching
- Use the search bar to find partners by name, contact, or notes
- Apply filters by owner, status, source, or follow-up due dates
- Toggle advanced filters for more granular control
- **Bug Filters**: Filter by status, severity, priority, assignee, and search terms

### Keyboard Shortcuts
- **↑↓**: Navigate between rows
- **Enter**: Edit selected partner
- **E**: Edit partner
- **C**: Duplicate partner
- **Delete**: Remove partner

## 📊 Dashboard Features

- **Key Metrics**: Total partners, active, prospecting, signed, high risk, overdue follow-ups
- **Probability Overview**: Average probability and breakdown by value tiers
- **Status Distribution**: Visual representation of partner statuses
- **Quick Actions**: Fast access to common tasks

## 🔧 Configuration

The application uses TypeScript interfaces for type safety:

```typescript
interface Partner {
  id: string;
  partnerName: string;
  contact: string;
  email?: string;
  phone?: string;
  status: PartnerStatus;
  isoAgreement: ISOAgreementStatus;
  probability: number;
  owner: Owner;
  source: Source;
  nextFollowUp?: string;
  notes?: string;
  tags: string[];
}
```

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Sidebar.tsx         # Navigation sidebar
│   ├── PartnerTable.tsx    # Main data table
│   ├── PartnerModal.tsx    # Add/edit partner form
│   ├── Toolbar.tsx         # Search, filters, actions
│   ├── NotificationCenter.tsx  # Real-time notifications
│   ├── DashboardSummary.tsx   # Analytics dashboard
│   └── BugTracker.tsx        # Bug tracking system
├── types/              # TypeScript type definitions
├── data/               # Seed data and utilities
│   ├── seedData.ts         # Partner seed data
│   └── bugData.ts          # Bug seed data
├── utils/              # Helper functions
└── App.tsx             # Main application component
```

## 🚀 Deployment

The application can be deployed to any static hosting service:

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your hosting service

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Adam Anderson** - [GitHub](https://github.com/adamanderson166)

## 🙏 Acknowledgments

- Built with [React](https://reactjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Icons from [Lucide React](https://lucide.dev/)
- Built and bundled with [Vite](https://vitejs.dev/)

---

**MiCamp Partner/ISO Tracker** - Streamline your partner management workflow with this powerful, intuitive application.
