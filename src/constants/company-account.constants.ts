export const ACCOUNT_PAGE = {
  title: 'My Profile',
  subtitle: 'Your admin panel account',
  details: 'Personal details',
  security: 'Password',
  labels: {
    first_name: 'First name',
    last_name: 'Last name',
    email: 'Email',
    phone: 'Mobile number',
    role: 'Role',
    schools: 'Assigned schools',
    allSchools: 'All schools',
    lastLogin: 'Last sign-in',
    memberSince: 'Member since',
    current_password: 'Current password',
    new_password: 'New password',
    confirm_password: 'Confirm new password',
  },
  emailHint: 'Ask your Super Admin to change the sign-in email',
  save: 'Save changes',
  saved: 'Profile updated',
  changePassword: 'Change password',
  passwordChanged: 'Password changed — please sign in again',
  passwordHint: 'Changing your password signs you out on every device',
} as const;

const JOIN_COMMON = {
  checking: 'Checking your invite…',
  missing: 'Open the link from your invite to continue.',
  password: 'Password',
  confirm: 'Confirm password',
  submit: 'Set password',
  backToLogin: 'Go to sign in',
  subtitle: (name: string, login: string) => `Hi ${name}, set a password for ${login} to finish setting up your account`,
} as const;

export const JOIN_PAGE = {
  team: {
    ...JOIN_COMMON,
    title: 'Join the admin panel',
    invalid: 'This invite link is invalid or has expired. Ask your Super Admin to send a new one.',
    done: 'Password set — sign in with your email and new password',
  },
  staff: {
    ...JOIN_COMMON,
    title: 'Set your password',
    invalid: 'This invite link is invalid or has expired. Ask your school to send a new one.',
    done: 'Password set — sign in with your mobile number and new password',
  },
} as const;
