export const TEAM_PAGE = {
  title: 'Team',
  description: 'Manage team logins, their roles and what each role can access',
  addButton: 'Add Team Member',
  createRoleButton: 'Create Role',
  filters: {
    search: 'Search by name or email',
    allRoles: 'All roles',
    allStatuses: 'All statuses',
  },
  empty: 'No team members yet',
  table: {
    name: 'Name',
    email: 'Email',
    role: 'Role',
    status: 'Status',
    lastLogin: 'Last Login',
  },
  status: {
    active: 'Active',
    inactive: 'Inactive',
  },
  roleLabels: {
    ADMIN: 'Admin',
    SUPPORT: 'Support',
    SALES: 'Sales Executive',
    OPERATOR: 'Operator',
  },
  schoolsModal: {
    title: 'Assigned Schools',
    hint: 'Everyone except the Super Admin only sees the schools assigned to them here.',
    assign: 'Assign School',
    empty: 'No schools assigned yet',
    remove: 'Remove',
  },
} as const;

export const CREATE_TEAM_MEMBER_FORM = {
  title: 'Add Team Member',
  labels: {
    first_name: 'First Name',
    last_name: 'Last Name',
    email: 'Email',
    phone: 'Mobile number',
    password: 'Password',
    role: 'Role',
  },
  placeholders: {
    first_name: 'Ramesh',
    last_name: 'Kumar',
    email: 'ramesh@company.com',
    password: 'Optional',
  },
  submit: {
    idle: 'Create',
    loading: 'Creating…',
  },
  passwordHint: 'Leave empty to email an invite link so they set their own password',
  cancel: 'Cancel',
} as const;

export const TEAM_INVITE = {
  pending: 'Invite pending',
  resend: 'Resend invite',
  sending: (email: string) => `Sending invite email to ${email}…`,
  emailed: (email: string) => `Email sent to ${email}`,
  notEmailed: 'Email not sent',
  linkTitle: (name: string) => `Invite link for ${name}`,
  linkDescription: 'The invite email could not be sent. Share this link with them directly — it lets them set a password and expires in 3 days.',
  copy: 'Copy link',
  copied: 'Invite link copied',
  close: 'Done',
} as const;
