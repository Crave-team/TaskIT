/**
 * Copy for the Privacy Policy and Terms of Service pages. Placeholder
 * wording written for TaskIT as it works today — have it reviewed by a
 * lawyer before launch.
 */
export const LEGAL_UPDATED = 'October 8, 2026';

export const LEGAL = {
  privacy: {
    icon: 'shield',
    eyebrow: 'Your data, explained',
    title: 'Privacy Policy',
    intro:
      'TaskIT exists to help you organise work, not to collect data about you. This page explains what we store, why, and the choices you have.',
    other: { to: '/terms', label: 'Terms of Service' },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        body: [
          'This policy applies to the TaskIT website and the TaskIT workspace you use after signing in. By creating an account you agree to the practices described here.',
          'We keep things simple: we only handle the information needed to run your workspace, and we never sell it.',
        ],
      },
      {
        id: 'collect',
        title: 'Information we collect',
        body: ['We collect three kinds of information:'],
        list: [
          'Account details — your name, email address, password and account role (member or admin).',
          'Workspace content — the tasks, projects, comments, files, reminders, announcements and team messages you create or upload.',
          'Preferences — settings such as light or dark mode, whether you have seen the product tour, and whether your sidebar is collapsed.',
        ],
      },
      {
        id: 'use',
        title: 'How we use it',
        body: ['Your information is used only to:'],
        list: [
          'Sign you in and keep your account secure.',
          'Show you your tasks, deadlines, notifications and reports.',
          'Let you collaborate with the teams you belong to.',
          'Remember your preferences between visits.',
        ],
      },
      {
        id: 'sharing',
        title: 'Who can see your information',
        body: [
          'Personal tasks and projects are visible to you. Content you post inside a team — chat messages, announcements and assigned tasks — is visible to that team’s members, and to its admins.',
          'Site administrators can manage accounts and view the audit log so that the workspace stays accountable. We do not sell or rent personal information to anyone.',
        ],
      },
      {
        id: 'retention',
        title: 'Keeping and deleting data',
        body: [
          'We keep your information for as long as your account is active. An administrator can deactivate or remove an account, and you can ask us to delete yours at any time by writing to hello@taskit.app.',
        ],
      },
      {
        id: 'security',
        title: 'Security',
        body: [
          'Access to the workspace requires a password, accounts can be suspended by an administrator, and sensitive actions are recorded in an activity log. No system is perfectly secure, so please choose a strong password and keep it private.',
        ],
      },
      {
        id: 'rights',
        title: 'Your choices',
        body: ['You can update your profile and change your password from Profile & settings at any time. You may also ask us to:'],
        list: ['Send you a copy of the information we hold about you.', 'Correct anything that is wrong.', 'Delete your account and its content.'],
      },
      {
        id: 'contact',
        title: 'Contact us',
        body: ['Questions about this policy? Email hello@taskit.app and we will get back to you.'],
      },
    ],
  },

  terms: {
    icon: 'file',
    eyebrow: 'The ground rules',
    title: 'Terms of Service',
    intro:
      'These terms are the agreement between you and TaskIT. They are short on purpose — please read them before creating an account.',
    other: { to: '/privacy', label: 'Privacy Policy' },
    sections: [
      {
        id: 'acceptance',
        title: 'Accepting these terms',
        body: [
          'By creating an account or using TaskIT you agree to these terms. If you do not agree, please do not use the service.',
        ],
      },
      {
        id: 'accounts',
        title: 'Your account',
        body: ['To use TaskIT you need an account. You agree to:'],
        list: [
          'Provide accurate information when you sign up.',
          'Keep your password private and tell us if you think someone else has used your account.',
          'Be responsible for everything that happens under your account.',
        ],
      },
      {
        id: 'use',
        title: 'Acceptable use',
        body: ['You agree not to:'],
        list: [
          'Use TaskIT for anything unlawful, harmful or abusive.',
          'Upload content you do not have the right to share.',
          'Try to break, overload or gain unauthorised access to the service or other people’s accounts.',
          'Harass other members of your teams.',
        ],
      },
      {
        id: 'content',
        title: 'Your content',
        body: [
          'You own the tasks, projects, files and messages you create. You give TaskIT permission to store and display them as needed to run the service for you and your teams.',
        ],
      },
      {
        id: 'teams',
        title: 'Teams and admins',
        body: [
          'Anyone can create a team and becomes its admin. Team admins are responsible for the members, join requests, tasks and announcements in their team. Site administrators may review activity to keep the workspace safe.',
        ],
      },
      {
        id: 'suspension',
        title: 'Suspension and ending your account',
        body: [
          'You can stop using TaskIT at any time. An administrator may suspend or remove an account that breaks these terms or puts others at risk.',
        ],
      },
      {
        id: 'liability',
        title: 'Availability and liability',
        body: [
          'We work hard to keep TaskIT running smoothly, but it is provided “as is” and we cannot promise it will always be available or error-free. To the extent the law allows, TaskIT is not liable for indirect losses arising from your use of the service.',
        ],
      },
      {
        id: 'changes',
        title: 'Changes to these terms',
        body: [
          'We may update these terms from time to time. The date at the top of this page shows when they last changed, and continuing to use TaskIT means you accept the update.',
        ],
      },
      {
        id: 'contact',
        title: 'Contact us',
        body: ['Questions about these terms? Email hello@taskit.app.'],
      },
    ],
  },
};
