
// This file is kept as a compatibility layer for components that haven't been migrated yet.
// It re-exports the auth context from the new location.

import { AuthProvider, useAuth } from './auth';

export { AuthProvider, useAuth };
export default { AuthProvider, useAuth };
